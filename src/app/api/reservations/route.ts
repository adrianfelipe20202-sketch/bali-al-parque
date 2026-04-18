import { NextRequest, NextResponse } from 'next/server';
import { supabase, getServiceClient } from '@/lib/supabase';
import { LARGE_GROUP_THRESHOLD, getConflictingTimeSlots } from '@/lib/types';

async function upsertCustomer(body: Record<string, unknown>) {
  const doc = (body.document_number as string).trim();
  const serviceClient = getServiceClient();

  const { data: existing } = await serviceClient
    .from('customers')
    .select('id, visit_count')
    .eq('document_number', doc)
    .single();

  if (existing) {
    await serviceClient
      .from('customers')
      .update({
        first_name: (body.first_name as string).trim(),
        last_name: (body.last_name as string).trim(),
        email: (body.email as string).trim().toLowerCase(),
        phone: (body.phone as string).trim(),
        visit_count: existing.visit_count + 1,
        last_visit: new Date().toISOString(),
      })
      .eq('id', existing.id);
    return existing.id;
  }

  const { data: newCustomer } = await serviceClient
    .from('customers')
    .insert({
      document_number: doc,
      first_name: (body.first_name as string).trim(),
      last_name: (body.last_name as string).trim(),
      email: (body.email as string).trim().toLowerCase(),
      phone: (body.phone as string).trim(),
    })
    .select('id')
    .single();

  return newCustomer?.id || null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const isLargeGroup = body.party_size > LARGE_GROUP_THRESHOLD;

    const required = ['reservation_date', 'reservation_time', 'party_size', 'first_name', 'last_name', 'email', 'phone', 'document_number'];
    if (!isLargeGroup) {
      required.push('table_label', 'zone_slug', 'zone_name');
    }

    for (const field of required) {
      if (!body[field]) {
        return NextResponse.json({ error: `Campo requerido: ${field}` }, { status: 400 });
      }
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
      return NextResponse.json({ error: 'Email invalido' }, { status: 400 });
    }

    if (typeof body.party_size !== 'number' || body.party_size < 1 || body.party_size > 100) {
      return NextResponse.json({ error: 'Numero de personas invalido' }, { status: 400 });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(body.reservation_date)) {
      return NextResponse.json({ error: 'Formato de fecha invalido' }, { status: 400 });
    }
    if (!/^\d{2}:\d{2}$/.test(body.reservation_time)) {
      return NextResponse.json({ error: 'Formato de hora invalido' }, { status: 400 });
    }
    if (typeof body.first_name !== 'string' || body.first_name.length > 100 ||
        typeof body.last_name !== 'string' || body.last_name.length > 100) {
      return NextResponse.json({ error: 'Nombre invalido' }, { status: 400 });
    }
    if (typeof body.phone !== 'string' || !/^[\d\s+()-]{7,20}$/.test(body.phone)) {
      return NextResponse.json({ error: 'Telefono invalido' }, { status: 400 });
    }
    if (typeof body.document_number !== 'string' || !/^[\d\w-]{5,20}$/.test(body.document_number)) {
      return NextResponse.json({ error: 'Documento invalido' }, { status: 400 });
    }

    if (!isLargeGroup && body.table_label) {
      const conflictingSlots = getConflictingTimeSlots(body.reservation_time);
      const { data: conflicts } = await supabase
        .from('reservations')
        .select('id')
        .eq('reservation_date', body.reservation_date)
        .in('reservation_time', conflictingSlots)
        .in('status', ['pending', 'confirmed'])
        .or(`table_label.eq.${body.table_label}${body.merged_tables ? `,table_label.in.(${body.merged_tables.join(',')})` : ''}`);

      if (conflicts && conflicts.length > 0) {
        return NextResponse.json(
          { error: 'La mesa seleccionada ya tiene una reserva para ese horario. Por favor elige otra mesa.' },
          { status: 409 }
        );
      }
    }

    const customerId = await upsertCustomer(body);

    const { data, error } = await supabase
      .from('reservations')
      .insert({
        table_label: isLargeGroup ? null : body.table_label,
        zone_slug: isLargeGroup ? null : body.zone_slug,
        zone_name: isLargeGroup ? null : body.zone_name,
        merged_tables: body.merged_tables || null,
        total_capacity: isLargeGroup ? null : body.total_capacity,
        reservation_date: body.reservation_date,
        reservation_time: body.reservation_time,
        party_size: body.party_size,
        first_name: body.first_name.trim(),
        last_name: body.last_name.trim(),
        email: body.email.trim().toLowerCase(),
        phone: body.phone.trim(),
        document_number: body.document_number.trim(),
        special_requests: body.special_requests || null,
        package_id: body.package_id || null,
        package_name: body.package_name || null,
        status: 'pending',
        customer_id: customerId,
        assigned_by_admin: false,
      })
      .select('id')
      .single();

    if (error) {
      console.error('Supabase insert error:', error);
      return NextResponse.json({ error: 'Error al guardar la reserva' }, { status: 500 });
    }

    return NextResponse.json({ id: data.id, message: 'Reserva creada exitosamente' });
  } catch (err) {
    console.error('Reservation POST error:', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || authHeader !== `Bearer ${process.env.ADMIN_PASSWORD}`) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const date = searchParams.get('date');
  const status = searchParams.get('status');

  const serviceClient = getServiceClient();
  let query = serviceClient.from('reservations').select('*').order('reservation_time', { ascending: true });

  if (date) query = query.eq('reservation_date', date);
  if (status) query = query.eq('status', status);

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
