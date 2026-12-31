-- حياتي الشيخ — تحديث نظام الاستاف وصلاحيات المدير (Staff & Admin RLS)
-- شغّل هذا الكود مرة واحدة داخل Supabase Dashboard → SQL Editor

create table if not exists public.staff_accounts (
  id text primary key,
  user_id uuid unique references auth.users(id) on delete set null,
  full_name text not null,
  email text not null unique,
  role text not null default 'staff' check (role in ('admin', 'staff')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.staff_accounts enable row level security;

-- Helper functions (security definer so RLS policies stay fast and non-recursive)
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1
    from public.staff_accounts
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      and role = 'admin'
      and is_active = true
  );
$$;

create or replace function public.is_active_staff()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1
    from public.staff_accounts
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      and role in ('admin', 'staff')
      and is_active = true
  );
$$;

-- One-time safe claim for the very first Admin account only
create or replace function public.claim_initial_admin(p_full_name text default 'المدير')
returns boolean
language plpgsql
security definer
as $$
declare
  v_email text;
  v_uid uuid;
begin
  v_uid := auth.uid();
  v_email := lower(coalesce(auth.jwt() ->> 'email', ''));
  if v_uid is null or v_email = '' then
    return false;
  end if;

  if exists (select 1 from public.staff_accounts where role = 'admin') then
    return false;
  end if;

  insert into public.staff_accounts (id, user_id, full_name, email, role, is_active)
  values ('admin-' || substr(md5(v_email), 1, 8), v_uid, coalesce(nullif(trim(p_full_name), ''), 'المدير'), v_email, 'admin', true)
  on conflict (email) do update
    set user_id = excluded.user_id,
        role = 'admin',
        is_active = true;

  return true;
end;
$$;

grant execute on function public.claim_initial_admin(text) to authenticated;

-- staff_accounts policies
drop policy if exists "self_read_staff_account" on public.staff_accounts;
create policy "self_read_staff_account" on public.staff_accounts
  for select to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')) or public.is_admin());

drop policy if exists "admin_manage_staff_accounts" on public.staff_accounts;
create policy "admin_manage_staff_accounts" on public.staff_accounts
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Tighten orders policies: Staff can READ and UPDATE orders ONLY; Admin can also DELETE
drop policy if exists "auth_read_orders" on public.orders;
create policy "auth_read_orders" on public.orders
  for select to authenticated
  using (public.is_active_staff());

drop policy if exists "auth_update_orders" on public.orders;
create policy "auth_update_orders" on public.orders
  for update to authenticated
  using (public.is_active_staff())
  with check (public.is_active_staff());

drop policy if exists "auth_delete_orders" on public.orders;
create policy "auth_delete_orders" on public.orders
  for delete to authenticated
  using (public.is_admin());

-- Tighten catalog management to Admin ONLY
drop policy if exists "auth_manage_categories" on public.categories;
create policy "auth_manage_categories" on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "auth_manage_quantities" on public.quantity_options;
create policy "auth_manage_quantities" on public.quantity_options
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "auth_manage_products" on public.products;
create policy "auth_manage_products" on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "auth_manage_banners" on public.banners;
create policy "auth_manage_banners" on public.banners
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "auth_manage_settings" on public.store_settings;
create policy "auth_manage_settings" on public.store_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Allow custom payment methods configured from Admin Dashboard (e.g. vodafone_cash, instapay, etc.)
alter table public.orders drop constraint if exists orders_payment_method_check;

-- Safe public order tracking RPC (returns status & summary ONLY — never leaks full customer address/phone)
create or replace function public.track_order(p_order_id text)
returns table (
  id text,
  status text,
  payment_method text,
  items jsonb,
  subtotal numeric,
  shipping_fee numeric,
  total numeric,
  created_at timestamptz
)
language sql
security definer
stable
as $$
  select o.id, o.status, o.payment_method, o.items, o.subtotal, o.shipping_fee, o.total, o.created_at
  from public.orders o
  where o.id = trim(p_order_id)
  limit 1;
$$;

grant execute on function public.track_order(text) to anon, authenticated;
