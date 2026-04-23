-- Bloqueos operativos por rango horario + auditoría de reservas
-- Ejecutar en Supabase SQL Editor

create extension if not exists pgcrypto;

-- 1) Bloqueos operativos (por fecha / rango horario / zona opcional)
create table if not exists public.operational_time_blocks (
  id uuid primary key default gen_random_uuid(),
  block_date date not null,
  start_time time not null,
  end_time time not null,
  zone_slug text null, -- si es null, aplica a todo el restaurante
  reason text null,
  created_at timestamptz not null default now()
);

create index if not exists idx_operational_time_blocks_date on public.operational_time_blocks (block_date);
create index if not exists idx_operational_time_blocks_zone on public.operational_time_blocks (zone_slug);

alter table public.operational_time_blocks enable row level security;
drop policy if exists "operational_time_blocks_select_admin_only" on public.operational_time_blocks;
create policy "operational_time_blocks_select_admin_only"
on public.operational_time_blocks
for select
to anon, authenticated
using (false);

-- 2) Auditoría de reservas (solo service role inserta; lectura no expuesta)
create table if not exists public.reservation_audit (
  id uuid primary key default gen_random_uuid(),
  reservation_id uuid not null,
  actor text not null check (actor in ('admin','client','system')),
  action text not null check (action in ('create','update','status','assign','cancel')),
  before jsonb null,
  after jsonb null,
  created_at timestamptz not null default now()
);

create index if not exists idx_reservation_audit_reservation on public.reservation_audit (reservation_id, created_at desc);

alter table public.reservation_audit enable row level security;
drop policy if exists "reservation_audit_select_none" on public.reservation_audit;
create policy "reservation_audit_select_none"
on public.reservation_audit
for select
to anon, authenticated
using (false);

