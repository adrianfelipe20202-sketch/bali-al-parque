import { NextRequest, NextResponse } from 'next/server';
import { getServiceClient } from '@/lib/supabase';
import { isAdminRequest } from '@/lib/admin-auth';

function isAdmin(req: NextRequest): boolean {
  return isAdminRequest(req);
}

async function logAudit(reservationId: string, actor: 'admin' | 'client' | 'system', action: 'create' | 'update' | 'status' | 'assign' | 'cancel', before: any, after: any) {
  try {
    const service = getServiceClient();
    await service.from('reservation_audit').insert({
      reservation_id: reservationId,
      actor,
      action,
      before: before ?? null,
      after: after ?? null,
    });
  } catch {
    // Best effort
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const admin = isAdmin(req);
  const freeTable = admin && (body.free_table === true);

  const serviceClient = getServiceClient();

  if (!admin) {
    if (!body.phone) {
      return NextResponse.json({ error: 'Telefono requerido para verificacion' }, { status: 401 });
    }

    const { data: existing } = await serviceClient
      .from('reservations')
      .select('*')
      .eq('id', id)
      .single();

    if (!existing || existing.phone !== body.phone) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (existing.status === 'cancelled' || existing.status === 'completed' || existing.status === 'no_show') {
      return NextResponse.json({ error: 'Esta reserva no se puede modificar' }, { status: 400 });
    }

    const clientAllowed = ['reservation_time', 'reservation_date', 'party_size', 'special_requests', 'allergies', 'status'];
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

    await logAudit(id, 'client', body.status === 'cancelled' ? 'cancel' : 'update', existing, data);
    return NextResponse.json(data);
  }

  const { data: before } = await serviceClient
    .from('reservations')
    .select('*')
    .eq('id', id)
    .single();

  const allowed = [
    'status', 'table_label', 'zone_slug', 'zone_name', 'merged_tables',
    'total_capacity', 'special_requests', 'allergies', 'assigned_by_admin',
    'cancelled_by', 'reservation_time', 'reservation_date', 'party_size',
    'first_name', 'last_name', 'phone', 'email', 'document_number', 'package_id', 'package_name',
  ];
  const updates: Record<string, unknown> = {};
  for (const key of allowed) {
    if (body[key] !== undefined) updates[key] = body[key];
  }

  if (body.status === 'cancelled' && !body.cancelled_by) {
    updates.cancelled_by = 'admin';
  }

  if (body.status === 'seated') {
    updates.seated_at = new Date().toISOString();
  }

  if (body.status === 'completed') {
    updates.completed_at = new Date().toISOString();
    if (freeTable) {
      updates.table_label = null;
      updates.zone_slug = null;
      updates.zone_name = null;
      updates.merged_tables = null;
      updates.total_capacity = null;
    }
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

  const action =
    body.status === 'cancelled' ? 'cancel'
    : body.status ? 'status'
    : (body.table_label || body.zone_slug || body.merged_tables) ? 'assign'
    : 'update';
  await logAudit(id, 'admin', action, before || null, data);
  return NextResponse.json(data);
}
