import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getConflictingTimeSlots, isWeekendBlocked } from '@/lib/types';

const MON_TO_WED_BLOCKED_ZONE_SLUGS = ['vip', 'suggarnasa', 'zona-4', 'pantalla'];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get('date');
  const time = searchParams.get('time');
  const zoneSlug = searchParams.get('zone');

  if (!date || !time) {
    return NextResponse.json({ error: 'date and time are required' }, { status: 400 });
  }

  const blocked = isWeekendBlocked(date, time);

  const conflictingSlots = getConflictingTimeSlots(time);

  let query = supabase
    .from('reservations')
    .select('table_label, merged_tables, zone_slug')
    .eq('reservation_date', date)
    .in('reservation_time', conflictingSlots)
    .in('status', ['pending', 'confirmed', 'seated']);

  if (zoneSlug) {
    query = query.eq('zone_slug', zoneSlug);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const [disabledTablesRes, disabledZonesRes, blocksRes] = await Promise.all([
    supabase.from('disabled_tables').select('zone_slug, table_label'),
    supabase.from('disabled_zones').select('zone_slug'),
    supabase.from('operational_time_blocks').select('id, block_date, start_time, end_time, zone_slug, reason').eq('block_date', date),
  ]);

  const reservedTables: Record<string, string[]> = {};
  (data || []).forEach(r => {
    if (!r.zone_slug) return;
    if (!reservedTables[r.zone_slug]) reservedTables[r.zone_slug] = [];
    if (r.table_label) reservedTables[r.zone_slug].push(r.table_label);
    if (r.merged_tables) {
      r.merged_tables.forEach((t: string) => reservedTables[r.zone_slug].push(t));
    }
  });

  (disabledTablesRes.data || []).forEach(d => {
    if (!reservedTables[d.zone_slug]) reservedTables[d.zone_slug] = [];
    if (!reservedTables[d.zone_slug].includes(d.table_label)) {
      reservedTables[d.zone_slug].push(d.table_label);
    }
  });

  const disabledZones = (disabledZonesRes.data || []).map(z => z.zone_slug);
  const day = new Date(`${date}T12:00:00`).getDay();
  if (day >= 1 && day <= 3) {
    for (const blocked of MON_TO_WED_BLOCKED_ZONE_SLUGS) {
      if (!disabledZones.includes(blocked)) disabledZones.push(blocked);
    }
  }

  const anyBlockedNow = (blocksRes.data || []).some(b => {
    const bZone = b.zone_slug as string | null;
    if (zoneSlug && bZone && bZone !== zoneSlug) return false;
    // compare HH:MM strings works for 24h format
    return (b.start_time as string).slice(0, 5) <= time && time < (b.end_time as string).slice(0, 5);
  });

  return NextResponse.json({
    reservedTables,
    disabledZones,
    weekendBlocked: blocked,
    operationalBlocked: anyBlockedNow,
    operationalBlocks: blocksRes.data || [],
  });
}
