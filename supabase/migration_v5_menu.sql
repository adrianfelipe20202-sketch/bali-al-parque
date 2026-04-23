-- Menu editable desde Admin
-- Ejecutar en Supabase SQL Editor

create extension if not exists pgcrypto;

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  category_icon text not null default '🍽️',
  sort_order int not null default 0,
  name text not null,
  description text not null default '',
  price_cop int not null default 0,
  tag text null,
  spicy int null,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Updated at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_menu_items_updated_at on public.menu_items;
create trigger trg_menu_items_updated_at
before update on public.menu_items
for each row execute function public.set_updated_at();

-- Indexes
create index if not exists idx_menu_items_category on public.menu_items (category);
create index if not exists idx_menu_items_hidden on public.menu_items (is_hidden);
create index if not exists idx_menu_items_sort on public.menu_items (category, sort_order, name);

-- RLS: lectura publica; escritura solo service role (bypassa RLS)
alter table public.menu_items enable row level security;

drop policy if exists "menu_items_select_public" on public.menu_items;
create policy "menu_items_select_public"
on public.menu_items
for select
to anon, authenticated
using (true);

