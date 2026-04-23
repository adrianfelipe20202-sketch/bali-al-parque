-- Soporte para imágenes en el menú
-- Ejecutar después de migration_v5_menu.sql

alter table public.menu_items
add column if not exists image_url text null;

create index if not exists idx_menu_items_image_url on public.menu_items (image_url);

