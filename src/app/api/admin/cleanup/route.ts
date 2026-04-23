import { NextRequest, NextResponse } from 'next/server';
import { getServiceClient } from '@/lib/supabase';
import { isAdminRequest } from '@/lib/admin-auth';

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const days = Number(searchParams.get('days') || '365');
  const safeDays = Number.isFinite(days) ? Math.min(Math.max(days, 30), 3650) : 365;
  const cutoff = new Date(Date.now() - safeDays * 24 * 60 * 60 * 1000).toISOString();

  const service = getServiceClient();

  const { data: deletedAudit, error: auditError } = await service
    .from('reservation_audit')
    .delete()
    .lt('created_at', cutoff)
    .select('id');

  if (auditError) {
    return NextResponse.json({ error: auditError.message }, { status: 500 });
  }

  const { data: deletedReservations, error: resError } = await service
    .from('reservations')
    .delete()
    .lt('reservation_date', cutoff.slice(0, 10))
    .select('id');

  if (resError) {
    return NextResponse.json({ error: resError.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    cutoff,
    deleted: {
      reservation_audit: deletedAudit?.length || 0,
      reservations: deletedReservations?.length || 0,
    },
  });
}

