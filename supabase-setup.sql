-- 在 Supabase 项目的 SQL Editor 里运行一次。
-- 页面会把整份仪表盘数据保存到 id = 'mini_program_dashboard' 这一条记录。

create table if not exists public.dashboard_data (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text
);

alter table public.dashboard_data enable row level security;

drop policy if exists dashboard_data_read on public.dashboard_data;
drop policy if exists dashboard_data_insert on public.dashboard_data;
drop policy if exists dashboard_data_update on public.dashboard_data;

create policy dashboard_data_read
on public.dashboard_data
for select
to anon
using (id = 'mini_program_dashboard');

create policy dashboard_data_insert
on public.dashboard_data
for insert
to anon
with check (id = 'mini_program_dashboard');

create policy dashboard_data_update
on public.dashboard_data
for update
to anon
using (id = 'mini_program_dashboard')
with check (id = 'mini_program_dashboard');
