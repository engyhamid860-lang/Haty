-- حياتي الشيخ — مزامنة بيانات وصور المتجر بين جميع الأجهزة والمتصفحات
-- شغّل هذا الكود مرة واحدة داخل Supabase Dashboard → SQL Editor
-- (بعد تشغيل schema.sql و staff_schema.sql)

create table if not exists public.site_state (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_state enable row level security;

-- جميع الزوار والمتصفحات يمكنهم قراءة الشعار والبنرات والمنتجات والإعدادات
drop policy if exists "public_read_site_state" on public.site_state;
create policy "public_read_site_state" on public.site_state
  for select using (true);

-- فقط المدير المفعّل (admin) يمكنه الحفظ والتعديل (أو المستخدم المسجّل إذا لم يُنشأ جدول staff_accounts بعد)
drop policy if exists "admin_manage_site_state" on public.site_state;
create policy "admin_manage_site_state" on public.site_state
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());
