// Grammar Daily: Stripe webhook. Stripe calls this after a payment, a renewal or a cancellation,
// and it switches Premium on or off for the account that paid.
// Secrets (set in Supabase > Edge Functions > Secrets, never in the website):
//   STRIPE_SECRET_KEY      your Stripe secret key (starts with sk_ or rk_)
//   STRIPE_WEBHOOK_SECRET  the signing secret of this webhook in Stripe (starts with whsec_)
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.
// Turn OFF "Verify JWT" for this function: Stripe does not send a Supabase sign-in,
// and the Stripe signature check below is what protects it.
import Stripe from "npm:stripe@17";
import { createClient } from "npm:@supabase/supabase-js@2";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? "", {
  httpClient: Stripe.createFetchHttpClient(),
});
const cryptoProvider = Stripe.createSubtleCryptoProvider();
const db = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  { auth: { persistSession: false } },
);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// past_due keeps Premium on while Stripe retries the card; it ends when Stripe cancels.
const ON = new Set(["active", "trialing", "past_due"]);

function periodEnd(sub: Stripe.Subscription): string | null {
  // Newer API versions keep the period on the subscription item.
  // deno-lint-ignore no-explicit-any
  const s = sub as any;
  const t = s.items?.data?.[0]?.current_period_end ?? s.current_period_end;
  return typeof t === "number" ? new Date(t * 1000).toISOString() : null;
}

async function save(userId: string, sub: Stripe.Subscription) {
  const customer = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const { error } = await db.from("subscriptions").upsert({
    user_id: userId,
    customer_id: customer,
    subscription_id: sub.id,
    status: sub.status,
    current_period_end: periodEnd(sub),
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id" });
  if (error) throw error;
  const r = await db.rpc("stripe_set_pro", { uid: userId, turn_on: ON.has(sub.status) });
  if (r.error) throw r.error;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const sig = req.headers.get("stripe-signature");
  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      body, sig ?? "", Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? "", undefined, cryptoProvider,
    );
  } catch {
    return new Response("Bad signature", { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const s = event.data.object as Stripe.Checkout.Session;
      const userId = s.client_reference_id ?? "";
      if (s.mode === "subscription" && s.subscription && UUID.test(userId)) {
        const subId = typeof s.subscription === "string" ? s.subscription : s.subscription.id;
        await save(userId, await stripe.subscriptions.retrieve(subId));
      } else {
        console.log("checkout without a Grammar Daily account id", s.id);
      }
    } else if (
      event.type === "customer.subscription.updated" ||
      event.type === "customer.subscription.deleted"
    ) {
      const sent = event.data.object as Stripe.Subscription;
      const { data, error } = await db.from("subscriptions")
        .select("user_id").eq("subscription_id", sent.id).maybeSingle();
      if (error) throw error;
      // Not found: an older or unknown subscription. checkout.session.completed links new ones.
      if (data) await save(data.user_id, await stripe.subscriptions.retrieve(sent.id));
    }
  } catch (e) {
    console.error("webhook failed", event.type, event.id, e);
    return new Response("Try again", { status: 500 }); // Stripe retries
  }
  return new Response(JSON.stringify({ received: true }), {
    headers: { "Content-Type": "application/json" },
  });
});
