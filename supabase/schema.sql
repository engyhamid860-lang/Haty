-- حياتي الشيخ — Supabase Database Schema & Row Level Security (RLS)
-- Project: https://imfyzdpxawlsreoxjzch.supabase.co
-- شغّل هذا الملف مرة واحدة داخل Supabase Dashboard → SQL Editor

create table if not exists public.orders (
  id text primary key,
  customer_name text not null,
  phone text not null,
  city text not null,
  address text not null,
  payment_method text not null default 'cod' check (payment_method in ('cod', 'card', 'bank_transfer')),
  notes text not null default '',
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  shipping_fee numeric(10, 2) not null default 0 check (shipping_fee >= 0),
  total numeric(10, 2) not null check (total >= 0),
  status text not null default 'pending' check (status in ('pending', 'preparing', 'shipped', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id text primary key,
  label text not null,
  icon_key text not null default 'grills',
  icon_image text,
  sort_order integer not null default 0
);

create table if not exists public.quantity_options (
  id text primary key,
  label text not null,
  extra numeric(10, 2) not null default 0,
  sort_order integer not null default 0
);

create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null,
  category_label text not null,
  price numeric(10, 2) not null check (price >= 0),
  unit text not null default 'وجبة',
  description text not null default '',
  ingredients text not null default '',
  image text,
  in_stock boolean not null default true,
  is_spicy boolean not null default false,
  is_popular boolean not null default false,
  discount_percent integer,
  available_addons jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.banners (
  id text primary key,
  cta_text text not null default 'اطلب الآن',
  image text not null,
  linked_product_id text,
  sort_order integer not null default 0
);

create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  store_name text not null default 'حياتي الشيخ',
  logo_image text not null default '/assets/aistudio/images_334da44e.png',
  google_review_url text not null default '',
  inline_promo jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS) on all tables
alter table public.orders enable row level security;
alter table public.categories enable row level security;
alter table public.quantity_options enable row level security;
alter table public.products enable row level security;
alter table public.banners enable row level security;
alter table public.store_settings enable row level security;

-- Public storefront can READ catalog tables
drop policy if exists "public_read_categories" on public.categories;
create policy "public_read_categories" on public.categories for select using (true);
drop policy if exists "public_read_quantities" on public.quantity_options;
create policy "public_read_quantities" on public.quantity_options for select using (true);
drop policy if exists "public_read_products" on public.products;
create policy "public_read_products" on public.products for select using (true);
drop policy if exists "public_read_banners" on public.banners;
create policy "public_read_banners" on public.banners for select using (true);
drop policy if exists "public_read_settings" on public.store_settings;
create policy "public_read_settings" on public.store_settings for select using (true);

-- Public storefront can INSERT new customer orders (status must start as 'pending')
drop policy if exists "public_insert_orders" on public.orders;
create policy "public_insert_orders" on public.orders
  for insert
  with check (status = 'pending');

-- Authenticated admin users can manage orders and catalog
-- (Create an admin user inside Supabase Auth → Users to manage orders securely)
drop policy if exists "auth_read_orders" on public.orders;
create policy "auth_read_orders" on public.orders
  for select to authenticated using (true);
drop policy if exists "auth_update_orders" on public.orders;
create policy "auth_update_orders" on public.orders
  for update to authenticated using (true) with check (true);
drop policy if exists "auth_delete_orders" on public.orders;
create policy "auth_delete_orders" on public.orders
  for delete to authenticated using (true);

drop policy if exists "auth_manage_categories" on public.categories;
create policy "auth_manage_categories" on public.categories
  for all to authenticated using (true) with check (true);
drop policy if exists "auth_manage_quantities" on public.quantity_options;
create policy "auth_manage_quantities" on public.quantity_options
  for all to authenticated using (true) with check (true);
drop policy if exists "auth_manage_products" on public.products;
create policy "auth_manage_products" on public.products
  for all to authenticated using (true) with check (true);
drop policy if exists "auth_manage_banners" on public.banners;
create policy "auth_manage_banners" on public.banners
  for all to authenticated using (true) with check (true);
drop policy if exists "auth_manage_settings" on public.store_settings;
create policy "auth_manage_settings" on public.store_settings
  for all to authenticated using (true) with check (true);

-- Seed default categories & quantity options
insert into public.categories (id, label, icon_key, sort_order) values
  ('grills', 'المشويات', 'grills', 1),
  ('meals', 'الوجبات', 'meals', 2),
  ('plates', 'الأطباق', 'plates', 3),
  ('tajines', 'الطواجن', 'tajines', 4),
  ('sandwiches', 'السندوشات', 'sandwiches', 5),
  ('soups', 'الشورب والسلطات', 'soups', 6),
  ('trays', 'الصواني', 'trays', 7),
  ('chicken', 'الفراخ', 'chicken', 8),
  ('pigeon', 'الحمام والموزة', 'pigeon', 9),
  ('kawarea', 'الكوارع', 'kawarea', 10),
  ('waraq', 'ركن الورق', 'waraq', 11)
on conflict (id) do nothing;

insert into public.quantity_options (id, label, extra, sort_order) values
  ('kilo', 'كيلو', 260, 1),
  ('half', 'نصف كيلو', 120, 2),
  ('quarter', 'ربع كيلو', 0, 3),
  ('eighth', '1/8 كيلو', -45, 4)
on conflict (id) do nothing;

-- Cross-device synced storefront state (logo, banners, products, categories, settings, payment methods)
create table if not exists public.site_state (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_state enable row level security;

drop policy if exists "public_read_site_state" on public.site_state;
create policy "public_read_site_state" on public.site_state
  for select using (true);

drop policy if exists "auth_manage_site_state" on public.site_state;
create policy "auth_manage_site_state" on public.site_state
  for all to authenticated using (true) with check (true);
