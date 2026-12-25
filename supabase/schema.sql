-- Market Research Ha Noi - Supabase schema
-- Cach dung: Supabase Dashboard > SQL Editor > New query > dan toan bo file nay > Run.
-- Chi dung anon key o client. TUYET DOI khong dua service_role key vao web/GitHub.
-- Mo hinh: mot workspace dung chung cho nhom. Dang nhap trong web van la demo
-- phia client, chua phai Supabase Auth; vi vay policy duoi day cho phep anon
-- doc/ghi cac bang cong tac nay. Khong luu du lieu nhay cam vao cac bang nay.
-- Neu sau nay bat Supabase Auth, hay thay policy anon bang policy theo
-- auth.uid() / thanh vien workspace truoc khi dua du lieu rieng tu len.

create extension if not exists pgcrypto;

-- 1. Danh sach rut gon + ghi chu theo dia ban
create table if not exists public.shortlist_items (
  area_id text primary key check (char_length(area_id) between 1 and 80),
  note text not null default '' check (char_length(note) <= 4000),
  updated_by text not null default '' check (char_length(updated_by) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Nguon du lieu nguoi dung them
create table if not exists public.user_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 300),
  source_date date,
  coverage text not null default '' check (char_length(coverage) <= 300),
  note text not null default '' check (char_length(note) <= 2000),
  created_by text not null default '' check (char_length(created_by) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (name, source_date, coverage)
);

-- 3. Nhat ky thao tac (chi ghi them, khong sua/xoa qua API cong khai)
create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  action text not null check (char_length(action) between 1 and 80),
  detail jsonb not null default '{}'::jsonb
    check (pg_column_size(detail) <= 8192),
  actor text not null default '' check (char_length(actor) <= 120),
  created_at timestamptz not null default now()
);
create index if not exists activity_log_created_at_idx
  on public.activity_log (created_at desc);

-- 4. Du lieu nhap/import (payload gioi han kich thuoc, khong thay the file goc)
create table if not exists public.imported_datasets (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  kind text not null default 'json' check (char_length(kind) between 1 and 40),
  row_count integer not null default 0 check (row_count between 0 and 100000),
  payload jsonb not null default '{}'::jsonb
    check (pg_column_size(payload) <= 524288),
  created_by text not null default '' check (char_length(created_by) <= 120),
  created_at timestamptz not null default now()
);

-- 5. Trang thai dung chung: nganh dang chon, dia ban dang chon...
create table if not exists public.app_settings (
  key text primary key check (char_length(key) between 1 and 80),
  value jsonb not null default '{}'::jsonb
    check (pg_column_size(value) <= 8192),
  updated_by text not null default '' check (char_length(updated_by) <= 120),
  updated_at timestamptz not null default now()
);

-- Tu dong cap nhat updated_at
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists shortlist_items_touch on public.shortlist_items;
create trigger shortlist_items_touch before update on public.shortlist_items
  for each row execute function public.touch_updated_at();

drop trigger if exists user_sources_touch on public.user_sources;
create trigger user_sources_touch before update on public.user_sources
  for each row execute function public.touch_updated_at();

drop trigger if exists app_settings_touch on public.app_settings;
create trigger app_settings_touch before update on public.app_settings
  for each row execute function public.touch_updated_at();

-- Row Level Security
alter table public.shortlist_items enable row level security;
alter table public.user_sources enable row level security;
alter table public.activity_log enable row level security;
alter table public.imported_datasets enable row level security;
alter table public.app_settings enable row level security;

-- Shortlist: doc/them/sua, xoa tung dong (bo khoi danh sach rut gon).
-- Khong co quyen truncate/xoa toan bo bang qua PostgREST.
drop policy if exists shortlist_select on public.shortlist_items;
create policy shortlist_select on public.shortlist_items
  for select to anon, authenticated using (true);
drop policy if exists shortlist_insert on public.shortlist_items;
create policy shortlist_insert on public.shortlist_items
  for insert to anon, authenticated with check (true);
drop policy if exists shortlist_update on public.shortlist_items;
create policy shortlist_update on public.shortlist_items
  for update to anon, authenticated using (true) with check (true);
drop policy if exists shortlist_delete on public.shortlist_items;
create policy shortlist_delete on public.shortlist_items
  for delete to anon, authenticated using (true);

-- Nguon nguoi dung: doc/them/sua, khong xoa qua API cong khai.
drop policy if exists user_sources_select on public.user_sources;
create policy user_sources_select on public.user_sources
  for select to anon, authenticated using (true);
drop policy if exists user_sources_insert on public.user_sources;
create policy user_sources_insert on public.user_sources
  for insert to anon, authenticated with check (true);
drop policy if exists user_sources_update on public.user_sources;
create policy user_sources_update on public.user_sources
  for update to anon, authenticated using (true) with check (true);

-- Nhat ky: chi doc va ghi them.
drop policy if exists activity_log_select on public.activity_log;
create policy activity_log_select on public.activity_log
  for select to anon, authenticated using (true);
drop policy if exists activity_log_insert on public.activity_log;
create policy activity_log_insert on public.activity_log
  for insert to anon, authenticated with check (true);

-- Du lieu import: doc/them, khong sua/xoa qua API cong khai.
drop policy if exists imported_datasets_select on public.imported_datasets;
create policy imported_datasets_select on public.imported_datasets
  for select to anon, authenticated using (true);
drop policy if exists imported_datasets_insert on public.imported_datasets;
create policy imported_datasets_insert on public.imported_datasets
  for insert to anon, authenticated with check (true);

-- Cai dat dung chung: doc/them/sua tung khoa, khong xoa.
drop policy if exists app_settings_select on public.app_settings;
create policy app_settings_select on public.app_settings
  for select to anon, authenticated using (true);
drop policy if exists app_settings_insert on public.app_settings;
create policy app_settings_insert on public.app_settings
  for insert to anon, authenticated with check (true);
drop policy if exists app_settings_update on public.app_settings;
create policy app_settings_update on public.app_settings
  for update to anon, authenticated using (true) with check (true);

-- Data API grants (RLS policy o tren van la lop kiem soat dong)
grant select, insert, update, delete on public.shortlist_items to anon, authenticated;
grant select, insert, update on public.user_sources to anon, authenticated;
grant select, insert on public.activity_log to anon, authenticated;
grant select, insert on public.imported_datasets to anon, authenticated;
grant select, insert, update on public.app_settings to anon, authenticated;
