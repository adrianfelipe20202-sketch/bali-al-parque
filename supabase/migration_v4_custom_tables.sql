-- Mesas extra creadas desde admin por zona
create table if not exists custom_tables (
  id uuid primary key default gen_random_uuid(),
  zone_slug text not null,
  table_label text not null,
  capacity int not null check (capacity > 0 and capacity <= 30),
  created_at timestamptz not null default now(),
  unique (zone_slug, table_label)
);

alter table custom_tables enable row level security;

drop policy if exists "service_role_manage_custom_tables" on custom_tables;
create policy "service_role_manage_custom_tables"
  on custom_tables
  for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');
