import { NextRequest, NextResponse } from 'next/server';
import { getServiceClient } from '@/lib/supabase';
import { isAdminRequest } from '@/lib/admin-auth';

type MenuItemInsert = {
  category: string;
  category_icon?: string;
  sort_order?: number;
  name: string;
  description?: string;
  price_cop: number;
  tag?: string | null;
  spicy?: number | null;
  image_url?: string | null;
  is_hidden?: boolean;
};

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const service = getServiceClient();
  const { data, error } = await service
    .from('menu_items')
    .select('*')
    .order('category', { ascending: true })
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data || [] });
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  const body = (await req.json()) as MenuItemInsert;
  const category = (body.category || '').trim();
  const name = (body.name || '').trim();

  if (!category || !name) {
    return NextResponse.json({ error: 'category y name son obligatorios' }, { status: 400 });
  }

  if (typeof body.price_cop !== 'number' || body.price_cop < 0) {
    return NextResponse.json({ error: 'price_cop invalido' }, { status: 400 });
  }

  const service = getServiceClient();
  const payload = {
    category,
    category_icon: (body.category_icon || '🍽️').trim() || '🍽️',
    sort_order: typeof body.sort_order === 'number' ? body.sort_order : 0,
    name,
    description: (body.description || '').trim(),
    price_cop: body.price_cop,
    tag: body.tag ?? null,
    spicy: body.spicy ?? null,
    image_url: body.image_url?.trim() || null,
    is_hidden: !!body.is_hidden,
  };

  const { data, error } = await service.from('menu_items').insert(payload).select('*').single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  const body = (await req.json()) as Partial<MenuItemInsert> & { id?: string };
  const id = (body.id || '').trim();
  if (!id) return NextResponse.json({ error: 'id requerido' }, { status: 400 });

  const patch: Record<string, unknown> = {};
  if (typeof body.category === 'string') patch.category = body.category.trim();
  if (typeof body.category_icon === 'string') patch.category_icon = body.category_icon.trim() || '🍽️';
  if (typeof body.sort_order === 'number') patch.sort_order = body.sort_order;
  if (typeof body.name === 'string') patch.name = body.name.trim();
  if (typeof body.description === 'string') patch.description = body.description.trim();
  if (typeof body.price_cop === 'number') patch.price_cop = body.price_cop;
  if (body.tag !== undefined) patch.tag = body.tag;
  if (body.spicy !== undefined) patch.spicy = body.spicy;
  if (body.image_url !== undefined) patch.image_url = body.image_url?.trim() || null;
  if (typeof body.is_hidden === 'boolean') patch.is_hidden = body.is_hidden;

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: 'Nada para actualizar' }, { status: 400 });
  }

  const service = getServiceClient();
  const { data, error } = await service.from('menu_items').update(patch).eq('id', id).select('*').single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function DELETE(req: NextRequest) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  const body = (await req.json()) as { id?: string };
  const id = (body.id || '').trim();
  if (!id) return NextResponse.json({ error: 'id requerido' }, { status: 400 });

  const service = getServiceClient();
  const { error } = await service.from('menu_items').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

