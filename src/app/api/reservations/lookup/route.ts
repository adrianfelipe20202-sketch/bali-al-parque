import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code')?.trim().toLowerCase();
  const doc = searchParams.get('doc')?.trim();

  if (!code || !doc) {
    return NextResponse.json({ error: 'Codigo de reserva y documento son requeridos' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('reservations')
    .select('*')
    .eq('document_number', doc)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const reservation = data?.find(r => r.id.slice(0, 8).toLowerCase() === code);

  if (!reservation) {
    return NextResponse.json({ error: 'No se encontro la reserva. Verifica el codigo y documento.' }, { status: 404 });
  }

  return NextResponse.json(reservation);
}
