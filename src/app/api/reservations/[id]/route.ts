import { NextRequest, NextResponse } from 'next/server';
import { getServiceClient } from '@/lib/supabase';

function isAdmin(req: NextRequest): boolean {
  const authHeader = req.headers.get('authorization');
  return !!authHeader && authHeader === `Bearer ${process.env.ADMIN_PASSWORD}`;
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const admin = isAdmin(req);

  const serviceClient = getServiceClient();

  if (!admin) {
    if (!body.document_number) {
      return NextResponse.json({ error: 'Documento requerido para verificacion' }, { status: 401 });
    }

    const { data: existing } = await serviceClient
      .from('reservations')
      .select('id, document_number, status')
      .eq('id', id)
      .single();

    if (!existing || existing.document_number !== body.document_number) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (existing.status === 'cancelled' || existing.status === 'completed' || existing.status === 'no_show') {
      return NextResponse.json({ error: 'Esta reserva no se puede modificar' }, { status: 400 });
    }

    const clientAllowed = ['reservation_time', 'reservation_date', 'party_size', 'special_requests', 'status'];
    const updates: Record<string, unknown> = {};
    for (const key of clientAllowed) {
      if (body[key] !== undefined) updates[key] = body[key];
    }

    if (body.status === 'cancelled') {
      updates.cancelled_by = 'client';
    } else {
      updates.modified_by_client = true;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'Nada que actualizar' }, { status: 400 });
    }

    const { data, error } = await serviceClient
      .from('reservations')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  }

  const allowed = ['status', 'table_label', 'zone_slug', 'zone_name', 'merged_tables', 'total_capacity', 'special_requests', 'assigned_by_admin', 'cancelled_by', 'reservation_time', 'reservation_date'];
  const updates: Record<string, unknown> = {};
  for (const key of allowed) {
    if (body[key] !== undefined) updates[key] = body[key];
  }

  if (body.status === 'cancelled' && !body.cancelled_by) {
    updates.cancelled_by = 'admin';
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: 'Nada que actualizar' }, { status: 400 });
  }

  const { data, error } = await serviceClient
    .from('reservations')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
