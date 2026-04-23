import { NextResponse } from 'next/server';
import { getServiceClient } from '@/lib/supabase';

export const revalidate = 60;

type MenuItemRow = {
  id: string;
  category: string;
  category_icon: string;
  sort_order: number;
  name: string;
  description: string;
  price_cop: number;
  tag: string | null;
  spicy: number | null;
  image_url: string | null;
  is_hidden: boolean;
};

export async function GET() {
  const service = getServiceClient();
  const { data, error } = await service
    .from('menu_items')
    .select('id, category, category_icon, sort_order, name, description, price_cop, tag, spicy, image_url, is_hidden')
    .order('category', { ascending: true })
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const visible = (data || []).filter((x: MenuItemRow) => !x.is_hidden);

  const categoriesMap = new Map<string, { name: string; icon: string; items: unknown[]; sort: number }>();
  visible.forEach((row: MenuItemRow) => {
    if (!categoriesMap.has(row.category)) {
      categoriesMap.set(row.category, { name: row.category, icon: row.category_icon || '🍽️', items: [], sort: row.sort_order ?? 0 });
    }
    categoriesMap.get(row.category)!.items.push({
      id: row.id,
      name: row.name,
      description: row.description,
      price: row.price_cop,
      tag: row.tag || undefined,
      spicy: row.spicy || undefined,
      imageUrl: row.image_url || undefined,
    });
  });

  const categories = Array.from(categoriesMap.values()).sort((a, b) => a.name.localeCompare(b.name, 'es'));
  return NextResponse.json({ categories });
}

