import { NextRequest, NextResponse } from 'next/server';
import { getServiceClient } from '@/lib/supabase';
import { isAdminRequest } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const serviceClient = getServiceClient();

  const [tablesRes, zonesRes, customTablesRes, blocksRes] = await Promise.all([
    serviceClient.from('disabled_tables').select('*'),
    serviceClient.from('disabled_zones').select('*'),
    serviceClient.from('custom_tables').select('*').order('created_at', { ascending: true }),
    serviceClient.from('operational_time_blocks').select('*').order('block_date', { ascending: false }).order('start_time', { ascending: true }),
  ]);

  return NextResponse.json({
    disabled_tables: tablesRes.data || [],
    disabled_zones: zonesRes.data || [],
    custom_tables: customTablesRes.data || [],
    operational_blocks: blocksRes.data || [],
  });
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const body = await req.json();
  const serviceClient = getServiceClient();

  if (body.type === 'time_block') {
    const { block_date, start_time, end_time, zone_slug, reason } = body;
    if (!block_date || !start_time || !end_time) {
      return NextResponse.json({ error: 'block_date, start_time y end_time requeridos' }, { status: 400 });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(block_date)) {
      return NextResponse.json({ error: 'block_date invalido' }, { status: 400 });
    }
    if (!/^\d{2}:\d{2}$/.test(start_time) || !/^\d{2}:\d{2}$/.test(end_time)) {
      return NextResponse.json({ error: 'start_time/end_time invalido (HH:MM)' }, { status: 400 });
    }
    const { error } = await serviceClient
      .from('operational_time_blocks')
      .insert({
        block_date,
        start_time,
        end_time,
        zone_slug: zone_slug || null,
        reason: reason || null,
      });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (body.type === 'custom_table') {
    const { zone_slug, table_label, capacity } = body;
    if (!zone_slug || !table_label || !capacity) {
      return NextResponse.json({ error: 'zone_slug, table_label y capacity requeridos' }, { status: 400 });
    }

    if (typeof table_label !== 'string' || table_label.trim().length < 1 || table_label.trim().length > 20) {
      return NextResponse.json({ error: 'table_label invalido' }, { status: 400 });
    }
    if (typeof capacity !== 'number' || capacity < 1 || capacity > 30) {
      return NextResponse.json({ error: 'capacity invalido' }, { status: 400 });
    }

    const cleanLabel = table_label.trim().toUpperCase();
    const { error } = await serviceClient
      .from('custom_tables')
      .insert({ zone_slug, table_label: cleanLabel, capacity });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  }

  if (body.type === 'zone') {
    const { zone_slug, reason } = body;
    if (!zone_slug) {
      return NextResponse.json({ error: 'zone_slug requerido' }, { status: 400 });
    }
    const { error } = await serviceClient
      .from('disabled_zones')
      .upsert({ zone_slug, reason: reason || null });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  }

  const { zone_slug, table_label, reason } = body;
  if (!zone_slug || !table_label) {
    return NextResponse.json({ error: 'zone_slug y table_label requeridos' }, { status: 400 });
  }

  const { error } = await serviceClient
    .from('disabled_tables')
    .upsert({ zone_slug, table_label, reason: reason || null });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const body = await req.json();
  const serviceClient = getServiceClient();

  if (body.type === 'time_block') {
    const { id } = body;
    if (!id) return NextResponse.json({ error: 'id requerido' }, { status: 400 });
    const { error } = await serviceClient.from('operational_time_blocks').delete().eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (body.type === 'custom_table') {
    const { zone_slug, table_label } = body;
    if (!zone_slug || !table_label) {
      return NextResponse.json({ error: 'zone_slug y table_label requeridos' }, { status: 400 });
    }

    const { error } = await serviceClient
      .from('custom_tables')
      .delete()
      .eq('zone_slug', zone_slug)
      .eq('table_label', table_label);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  }

  if (body.type === 'zone') {
    const { zone_slug } = body;
    if (!zone_slug) {
      return NextResponse.json({ error: 'zone_slug requerido' }, { status: 400 });
    }
    const { error } = await serviceClient
      .from('disabled_zones')
      .delete()
      .eq('zone_slug', zone_slug);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  }

  const { zone_slug, table_label } = body;
  if (!zone_slug || !table_label) {
    return NextResponse.json({ error: 'zone_slug y table_label requeridos' }, { status: 400 });
  }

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
