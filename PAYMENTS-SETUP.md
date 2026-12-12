# Turning on paid Premium ($4.99 a month)

The website code is ready. These steps are the parts only the site owner can do, because they open accounts, accept terms and hold secret keys. Do them in this order. Start in **test mode** in Stripe (the "Test mode" switch), check that a test payment turns Premium on, then repeat steps 3 to 6 in live mode.

Never put a secret key (anything starting with `sk_`, `rk_` or `whsec_`, or Supabase's `service_role` key) in the website or in this repository. They go only in the Supabase dashboard, in step 5.

## 1. Open a Stripe account
- Go to stripe.com and sign up. Stripe asks for your legal name, address, date of birth, bank account for payouts and tax number. If you are under 18, Stripe needs a parent or guardian to open the account.
- In Settings > Business details, set the support email to the address you want customers to write to.

## 2. Turn on Managed Payments
- In the Stripe Dashboard, open Settings > Managed Payments and turn it on. With it, Link (Stripe) is the seller of record: it charges sales tax and VAT in the countries it covers, sends receipts, and handles payment support and disputes. Stripe charges an extra fee for this; check the current price on that page.
- If Managed Payments is not offered to your account, tell Claude: the code also works with ordinary Stripe, but you would then have to handle sales tax yourself.

## 3. Make the product and the Payment Link
- Product catalog > Add product. Name: Grammar Daily Premium. Price: 4.99 USD, **Recurring, Monthly**. Tax code: a software-as-a-service or online-learning code that fits (Stripe suggests them).
- Payment Links > New. Choose that price. Turn on **Managed Payments** for the link.
- After payment: choose "Don't show confirmation page", redirect to `https://grammar-daily.github.io/app.html#premium`.
- Settings > Checkout: add your Terms (`https://grammar-daily.github.io/terms.html`) and Privacy (`https://grammar-daily.github.io/privacy.html`) links.
- Copy the link. It looks like `https://buy.stripe.com/...`.

## 4. Add the database table
- Supabase > SQL Editor > New query. Paste all of `supabase/payments.sql` and press Run.

## 5. Add the webhook function
- Supabase > Edge Functions > Deploy a new function > Via Editor. Name it `stripe-webhook`. Paste all of `supabase/functions/stripe-webhook/index.ts` and deploy.
- Open the function's settings and turn **off** "Verify JWT" (Stripe cannot sign in to Supabase; the Stripe signature check protects it instead).
- In Stripe: Developers > Webhooks > Add endpoint. URL: `https://fabstyxgahphwzvxstbj.supabase.co/functions/v1/stripe-webhook`. Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`. Save, then copy its **Signing secret** (starts with `whsec_`).
- In Stripe: Developers > API keys. Create a **restricted key** with Write access to Subscriptions and Checkout Sessions (Read is enough for the rest), or use the secret key.
- In Supabase: Edge Functions > Secrets. Add `STRIPE_WEBHOOK_SECRET` (the `whsec_` value) and `STRIPE_SECRET_KEY` (the key from the line above).

## 6. Put the link in the site
- In `app.html`, find `pay:''` and put the Payment Link between the quotes: `pay:'https://buy.stripe.com/...'`. Claude can do this for you, and must then update the page's security hash.
- Publish, sign in on the site with a test account, open Premium, pay with Stripe's test card `4242 4242 4242 4242`, come back and tap "I have paid: check my Premium". Premium should turn on. Then cancel the test plan in Stripe and check again: Premium should turn off.

## How it works
- The Premium page sends people to the Payment Link with their account number (`client_reference_id`) and email filled in. Paying requires being signed in.
- Stripe calls the webhook. It checks Stripe's signature, saves the plan in `subscriptions`, and turns `entitlements.pro` on or off. A Premium that came from an access code is never turned off by it.
- The app reads `entitlements` when it syncs. If a paid plan ends, Premium turns off on the device at the next sync.
- People cancel on link.com or through the "Cancel or change my plan" button (`PRO.manage`). You can swap that for your Stripe Customer Portal login link.
