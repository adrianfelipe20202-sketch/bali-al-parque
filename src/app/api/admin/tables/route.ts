import { NextRequest, NextResponse } from 'next/server';
import { getServiceClient } from '@/lib/supabase';

function isAdmin(req: NextRequest): boolean {
  const authHeader = req.headers.get('authorization');
  return !!authHeader && authHeader === `Bearer ${process.env.ADMIN_PASSWORD}`;
}

export async function GET(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const serviceClient = getServiceClient();
  const { data, error } = await serviceClient
    .from('disabled_tables')
    .select('*');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data || []);
}

export async function POST(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const body = await req.json();
  const { zone_slug, table_label, reason } = body;

  if (!zone_slug || !table_label) {
    return NextResponse.json({ error: 'zone_slug y table_label requeridos' }, { status: 400 });
  }

  const serviceClient = getServiceClient();
  const { error } = await serviceClient
    .from('disabled_tables')
    .upsert({ zone_slug, table_label, reason: reason || null });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const body = await req.json();
  const { zone_slug, table_label } = body;

  if (!zone_slug || !table_label) {
    return NextResponse.json({ error: 'zone_slug y table_label requeridos' }, { status: 400 });
  }

  const serviceClient = getServiceClient();
  const { error } = await serviceClient
    .from('disabled_tables')
    .delete()
    .eq('zone_slug', zone_slug)
    .eq('table_label', table_label);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
