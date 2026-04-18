import { NextRequest, NextResponse } from 'next/server';
import { getServiceClient } from '@/lib/supabase';
import * as XLSX from 'xlsx';

function toRow(r: Record<string, unknown>, i: number) {
  return {
    '#': i + 1,
    'Hora': r.reservation_time,
    'Nombre': `${r.first_name} ${r.last_name}`,
    'Personas': r.party_size,
    'Zona': r.zone_name || 'Por asignar',
    'Mesa': r.merged_tables ? (r.merged_tables as string[]).join(' + ') : (r.table_label || 'Por asignar'),
    'Capacidad': r.total_capacity || '-',
    'Telefono': r.phone,
    'Documento': r.document_number,
    'Email': r.email,
    'Paquete': r.package_name || '-',
    'Notas': r.special_requests || '-',
    'Estado': r.status === 'pending' ? 'Pendiente' : r.status === 'confirmed' ? 'Confirmada' : r.status as string,
  };
}

const COL_WIDTHS = [
  { wch: 4 }, { wch: 8 }, { wch: 25 }, { wch: 10 },
  { wch: 15 }, { wch: 15 }, { wch: 10 }, { wch: 15 },
  { wch: 15 }, { wch: 25 }, { wch: 20 }, { wch: 30 }, { wch: 12 },
];

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || authHeader !== `Bearer ${process.env.ADMIN_PASSWORD}`) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const date = searchParams.get('date') || new Date().toISOString().split('T')[0];

  const serviceClient = getServiceClient();
  const { data: reservations, error } = await serviceClient
    .from('reservations')
    .select('*')
    .eq('reservation_date', date)
    .neq('status', 'cancelled')
    .order('reservation_time', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const all = reservations || [];
  const lunch = all.filter(r => {
    const h = parseInt(r.reservation_time.split(':')[0]);
    return h >= 12 && h < 18;
  });
  const night = all.filter(r => {
    const h = parseInt(r.reservation_time.split(':')[0]);
    return h >= 18;
  });

  const wb = XLSX.utils.book_new();

  const wsLunch = XLSX.utils.json_to_sheet(lunch.map((r, i) => toRow(r, i)));
  wsLunch['!cols'] = COL_WIDTHS;
  XLSX.utils.book_append_sheet(wb, wsLunch, `Almuerzo 12-18h`);

  const wsNight = XLSX.utils.json_to_sheet(night.map((r, i) => toRow(r, i)));
  wsNight['!cols'] = COL_WIDTHS;
  XLSX.utils.book_append_sheet(wb, wsNight, `Noche 18-00h`);

  const arrayBuf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  const uint8 = new Uint8Array(arrayBuf);

  return new NextResponse(uint8, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="reservas-bali-${date}.xlsx"`,
    },
  });
}
