-- Grammar Daily: paid Premium ($4.99 a month) through Stripe.
-- Run this once in Supabase > SQL Editor, after setup.sql.
-- Only the stripe-webhook function (which uses the server-only service role) writes here.

create table if not exists public.subscriptions (
  user_id            uuid primary key references auth.users (id) on delete cascade,
  customer_id        text not null,
  subscription_id    text not null unique,
  status             text not null,
  current_period_end timestamptz,
  updated_at         timestamptz not null default now()
);
alter table public.subscriptions enable row level security;
revoke all on public.subscriptions from anon, authenticated;
grant select on public.subscriptions to authenticated;
drop policy if exists "subscriptions: read own" on public.subscriptions;
create policy "subscriptions: read own" on public.subscriptions for select to authenticated using ((select auth.uid()) = user_id);

-- Turn Premium on or off for a payer. A Premium that came from an access code is never switched off here.
create or replace function public.stripe_set_pro(uid uuid, turn_on boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if turn_on then
    insert into public.entitlements (user_id, pro, source, updated_at) values (uid, true, 'stripe', now())
    on conflict (user_id) do update
      set pro = true,
          source = case when public.entitlements.pro and public.entitlements.source = 'code' then 'code' else 'stripe' end,
          updated_at = now();
  else
    update public.entitlements set pro = false, updated_at = now()
     where user_id = uid and source = 'stripe';
  end if;
end;
$$;
revoke all on function public.stripe_set_pro(uuid, boolean) from public, anon, authenticated;
grant execute on function public.stripe_set_pro(uuid, boolean) to service_role;
