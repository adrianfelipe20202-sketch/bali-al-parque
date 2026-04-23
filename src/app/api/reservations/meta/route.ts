import { NextRequest, NextResponse } from 'next/server';
import { getServiceClient } from '@/lib/supabase';
import { isAdminRequest } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const date = searchParams.get('date');
  if (!date) {
    return NextResponse.json({ error: 'date is required' }, { status: 400 });
  }

  const service = getServiceClient();

  const { data: latest, error: latestError } = await service
    .from('reservations')
    .select('updated_at')
    .eq('reservation_date', date)
    .order('updated_at', { ascending: false })
    .limit(1);

  if (latestError) {
    return NextResponse.json({ error: latestError.message }, { status: 500 });
  }

  const { count: unassignedCount, error: unassignedError } = await service
    .from('reservations')
    .select('id', { count: 'exact', head: true })
    .eq('reservation_date', date)
    .is('table_label', null)
    .neq('status', 'cancelled');

  if (unassignedError) {
    return NextResponse.json({ error: unassignedError.message }, { status: 500 });
  }

  return NextResponse.json({
    date,
    latestUpdatedAt: latest?.[0]?.updated_at || null,
    unassignedCount: unassignedCount || 0,
  });
}

