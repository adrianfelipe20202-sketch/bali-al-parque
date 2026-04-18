import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getConflictingTimeSlots } from '@/lib/types';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get('date');
  const time = searchParams.get('time');
  const zoneSlug = searchParams.get('zone');

  if (!date || !time) {
    return NextResponse.json({ error: 'date and time are required' }, { status: 400 });
  }

  const conflictingSlots = getConflictingTimeSlots(time);

  let query = supabase
    .from('reservations')
    .select('table_label, merged_tables, zone_slug')
    .eq('reservation_date', date)
    .in('reservation_time', conflictingSlots)
    .in('status', ['pending', 'confirmed']);

  if (zoneSlug) {
    query = query.eq('zone_slug', zoneSlug);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const { data: disabledData } = await supabase
    .from('disabled_tables')
    .select('zone_slug, table_label');

  const reservedTables: Record<string, string[]> = {};
  (data || []).forEach(r => {
    if (!r.zone_slug) return;
    if (!reservedTables[r.zone_slug]) reservedTables[r.zone_slug] = [];
    if (r.table_label) reservedTables[r.zone_slug].push(r.table_label);
    if (r.merged_tables) {
      r.merged_tables.forEach((t: string) => reservedTables[r.zone_slug].push(t));
    }
  });

  (disabledData || []).forEach(d => {
    if (!reservedTables[d.zone_slug]) reservedTables[d.zone_slug] = [];
    if (!reservedTables[d.zone_slug].includes(d.table_label)) {
      reservedTables[d.zone_slug].push(d.table_label);
    }
  });

  return NextResponse.json(reservedTables);
}
