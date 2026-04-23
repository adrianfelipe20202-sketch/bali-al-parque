import { NextRequest, NextResponse } from 'next/server';
import { supabase, getServiceClient } from '@/lib/supabase';
import { LARGE_GROUP_THRESHOLD, getConflictingTimeSlots, isWeekendBlocked } from '@/lib/types';
import { ZONES } from '@/lib/zones-data';
import { isAdminRequest } from '@/lib/admin-auth';

function isAdmin(req: NextRequest): boolean {
  return isAdminRequest(req);
}

const MON_TO_WED_BLOCKED_ZONE_SLUGS = new Set(['vip', 'suggarnasa', 'zona-4', 'pantalla']);

function isMonToWed(dateStr: string): boolean {
  const day = new Date(`${dateStr}T12:00:00`).getDay();
  return day >= 1 && day <= 3;
}

function isSameDaySaturdayAfter7pmBogota(targetDate: string): boolean {
  // Sin timezone explícito: tomamos el runtime (Vercel suele estar UTC).
  // Convertimos a hora Colombia (UTC-5) de forma simple.
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const bogota = new Date(utcMs - 5 * 60 * 60000);
  const bogotaDate = bogota.toISOString().slice(0, 10);
  const day = bogota.getUTCDay(); // ok porque bogota ya está ajustado
  const hour = bogota.getUTCHours();
  return bogotaDate === targetDate && day === 6 && hour >= 19;
}

async function isOperationallyBlocked(date: string, time: string, zoneSlug?: string | null): Promise<{ blocked: boolean; reason?: string }> {
  const { data } = await supabase
    .from('operational_time_blocks')
    .select('start_time, end_time, zone_slug, reason')
    .eq('block_date', date);

  const t = time.slice(0, 5);
  const match = (data || []).find(b => {
    const bZone = (b.zone_slug as string | null) || null;
    if (zoneSlug && bZone && bZone !== zoneSlug) return false;
    return (b.start_time as string).slice(0, 5) <= t && t < (b.end_time as string).slice(0, 5);
  });
  return match ? { blocked: true, reason: (match.reason as string | null) || undefined } : { blocked: false };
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

async function upsertCustomer(body: Record<string, unknown>) {
  const rawDoc = typeof body.document_number === 'string' ? body.document_number.trim() : '';
  if (!rawDoc) return null;
  const doc = rawDoc;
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

async function findBestTableForTwo(date: string, time: string) {
  const conflictingSlots = getConflictingTimeSlots(time);

  const { data: reserved } = await supabase
    .from('reservations')
    .select('table_label, merged_tables, zone_slug')
    .eq('reservation_date', date)
    .in('reservation_time', conflictingSlots)
    .in('status', ['pending', 'confirmed', 'seated']);

  const { data: disabledTables } = await supabase
    .from('disabled_tables')
    .select('zone_slug, table_label');

  const { data: disabledZones } = await supabase
    .from('disabled_zones')
    .select('zone_slug');

  const reservedSet = new Set<string>();
  (reserved || []).forEach(r => {
    if (r.table_label) reservedSet.add(`${r.zone_slug}:${r.table_label}`);
    if (r.merged_tables) r.merged_tables.forEach((t: string) => reservedSet.add(`${r.zone_slug}:${t}`));
  });
  (disabledTables || []).forEach(d => reservedSet.add(`${d.zone_slug}:${d.table_label}`));

  const disabledZoneSet = new Set((disabledZones || []).map(z => z.zone_slug));

  const selectedDate = new Date(date + 'T12:00:00');
  const dayOfWeek = selectedDate.getDay();

  for (const zone of ZONES.sort((a, b) => a.positionOrder - b.positionOrder)) {
    if (disabledZoneSet.has(zone.slug)) continue;
    if (!zone.availableDays.includes(dayOfWeek)) continue;

    for (const table of zone.tables) {
      if (table.capacity >= 2 && table.capacity <= 4) {
        if (!reservedSet.has(`${zone.slug}:${table.label}`)) {
          return { tableLabel: table.label, zoneSlug: zone.slug, zoneName: zone.name, capacity: table.capacity };
        }
      }
    }
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const admin = isAdmin(req);
    const isLargeGroup = body.party_size > LARGE_GROUP_THRESHOLD;
    const source = body.source || 'web';

    // Bloqueo inteligente: si es sábado después de 7pm (hora Colombia),
    // bloquear reservas WEB para ese mismo sábado.
    if (!admin && source === 'web' && isSameDaySaturdayAfter7pmBogota(body.reservation_date)) {
      return NextResponse.json(
        { error: 'Las reservas en línea para hoy (sábado) están cerradas después de las 7:00 PM. Escríbenos por WhatsApp y el administrador creará tu reserva.' },
        { status: 403 }
      );
    }

    if (!admin && source === 'web' && isWeekendBlocked(body.reservation_date, body.reservation_time)) {
      return NextResponse.json(
        { error: 'Las reservas en linea estan bloqueadas los viernes y sabados a partir de las 7:00 PM. Puedes enviar tus datos por WhatsApp y el administrador creara tu reserva.' },
        { status: 403 }
      );
    }

    // Bloqueo operativo (aplica a todos, excepto admin si decide ignorarlo: por ahora admin también respeta)
    const op = await isOperationallyBlocked(body.reservation_date, body.reservation_time, body.zone_slug || null);
    if (op.blocked && !admin) {
      return NextResponse.json(
        { error: op.reason ? `Horario bloqueado: ${op.reason}` : 'Horario bloqueado por operación del restaurante' },
        { status: 403 }
      );
    }

    const required = ['reservation_date', 'reservation_time', 'party_size', 'first_name', 'last_name', 'phone'];
    if (!admin) {
      required.push('email');
    }
    if (!isLargeGroup && !admin && body.table_label) {
      // table selected by client
    }

    for (const field of required) {
      if (!body[field]) {
        return NextResponse.json({ error: `Campo requerido: ${field}` }, { status: 400 });
      }
    }

    if (body.zone_slug && isMonToWed(body.reservation_date) && MON_TO_WED_BLOCKED_ZONE_SLUGS.has(String(body.zone_slug))) {
      return NextResponse.json(
        { error: 'La zona seleccionada no esta disponible de lunes a miercoles.' },
        { status: 400 }
      );
    }

    if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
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
    if (body.document_number && (typeof body.document_number !== 'string' || !/^[\d\w-]{5,20}$/.test(body.document_number))) {
      return NextResponse.json({ error: 'Documento invalido' }, { status: 400 });
    }

    let autoAssigned = false;
    let assignedTable = body.table_label;
    let assignedZoneSlug = body.zone_slug;
    let assignedZoneName = body.zone_name;
    let assignedCapacity = body.total_capacity;

    if (!isLargeGroup && !body.table_label && body.party_size <= 2) {
      const best = await findBestTableForTwo(body.reservation_date, body.reservation_time);
      if (best) {
        assignedTable = best.tableLabel;
        assignedZoneSlug = best.zoneSlug;
        assignedZoneName = best.zoneName;
        assignedCapacity = best.capacity;
        autoAssigned = true;
      }
    }

    if (!isLargeGroup && assignedTable) {
      const conflictingSlots = getConflictingTimeSlots(body.reservation_time);
      const { data: conflicts } = await supabase
        .from('reservations')
        .select('id')
        .eq('reservation_date', body.reservation_date)
        .in('reservation_time', conflictingSlots)
        .in('status', ['pending', 'confirmed', 'seated'])
        .or(`table_label.eq.${assignedTable}${body.merged_tables ? `,table_label.in.(${body.merged_tables.join(',')})` : ''}`);

      if (conflicts && conflicts.length > 0) {
        return NextResponse.json(
          { error: 'La mesa seleccionada ya tiene una reserva para ese horario. Por favor elige otra mesa.' },
          { status: 409 }
        );
      }
    }

    // Duplicados: misma fecha + cerca en el tiempo + mismo teléfono (y doc si existe)
    if (!admin) {
      const conflictingSlots = getConflictingTimeSlots(body.reservation_time);
      const dupQuery = supabase
        .from('reservations')
        .select('id')
        .eq('reservation_date', body.reservation_date)
        .in('reservation_time', conflictingSlots)
        .in('status', ['pending', 'confirmed', 'seated'])
        .eq('phone', body.phone.trim());

      const { data: dups } = await dupQuery;
      if (dups && dups.length > 0) {
        return NextResponse.json({ error: 'Ya existe una reserva similar para ese teléfono y horario.' }, { status: 409 });
      }
    }

    let customerId = null;
    if (body.document_number) {
      customerId = await upsertCustomer(body);
    }

    const insertData: Record<string, unknown> = {
      table_label: isLargeGroup ? null : (assignedTable || null),
      zone_slug: isLargeGroup ? null : (assignedZoneSlug || null),
      zone_name: isLargeGroup ? null : (assignedZoneName || null),
      merged_tables: body.merged_tables || null,
      total_capacity: isLargeGroup ? null : (assignedCapacity || null),
      reservation_date: body.reservation_date,
      reservation_time: body.reservation_time,
      party_size: body.party_size,
      first_name: body.first_name.trim(),
      last_name: body.last_name.trim(),
      email: body.email ? body.email.trim().toLowerCase() : '',
      phone: body.phone.trim(),
      document_number: typeof body.document_number === 'string' ? body.document_number.trim() : '',
      special_requests: body.special_requests || null,
      allergies: body.allergies || null,
      package_id: body.package_id || null,
      package_name: body.package_name || null,
      status: admin ? (body.status || 'confirmed') : 'pending',
      source: source,
      zone_preference: body.zone_preference || null,
      customer_id: customerId,
      assigned_by_admin: admin || autoAssigned,
    };

    if (source === 'walkin') {
      insertData.status = 'seated';
      insertData.seated_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('reservations')
      .insert(insertData)
      .select('*')
      .single();

    if (error) {
      console.error('Supabase insert error:', error);
      return NextResponse.json({ error: 'Error al guardar la reserva' }, { status: 500 });
    }

    await logAudit(
      data.id,
      admin ? 'admin' : 'client',
      'create',
      null,
      data
    );

    return NextResponse.json({
      id: data.id,
      message: 'Reserva creada exitosamente',
      auto_assigned: autoAssigned,
      table_label: assignedTable,
      zone_name: assignedZoneName,
    });
  } catch (err) {
    console.error('Reservation POST error:', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const date = searchParams.get('date');
  const status = searchParams.get('status');
  const lite = searchParams.get('lite') === '1';

  const serviceClient = getServiceClient();
  const liteSelect =
    'id,table_label,zone_slug,zone_name,merged_tables,total_capacity,reservation_date,reservation_time,party_size,first_name,last_name,email,phone,document_number,special_requests,allergies,package_id,package_name,status,source,zone_preference,customer_id,assigned_by_admin,cancelled_by,modified_by_client,seated_at,completed_at,created_at,updated_at';
  let query = serviceClient
    .from('reservations')
    .select(lite ? liteSelect : '*')
    .order('reservation_time', { ascending: true });

  if (date) query = query.eq('reservation_date', date);
  if (status) query = query.eq('status', status);

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
