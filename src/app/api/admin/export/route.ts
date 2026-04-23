import { NextRequest, NextResponse } from 'next/server';
import { getServiceClient } from '@/lib/supabase';
import { isAdminRequest } from '@/lib/admin-auth';
import ExcelJS from 'exceljs';

function buildRestaurantComment(reservation: Record<string, unknown>): string {
  const parts: string[] = [];
  if (reservation.package_name) {
    parts.push(`pack: ${reservation.package_name as string}`);
  }
  if (reservation.special_requests) {
    parts.push(reservation.special_requests as string);
  }
  if (reservation.allergies) {
    parts.push(`alergias: ${reservation.allergies as string}`);
  }
  return parts.join(' | ');
}

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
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

  const all = (reservations || []).map((r: Record<string, unknown>) => ({
    nombres: `${r.first_name} ${r.last_name}`.trim(),
    pax: Number(r.party_size || 0),
    hora: String(r.reservation_time || ''),
    mesas: Array.isArray(r.merged_tables) && r.merged_tables.length > 0
      ? r.merged_tables.join(' + ')
      : String(r.table_label || 'Por asignar'),
    comentario: buildRestaurantComment(r),
  }));

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Bali al Parque';
  workbook.created = new Date();
  const ws = workbook.addWorksheet('Reporte Total Reservas');

  ws.addRow(['Reporte Total Reservas - Bali']);
  ws.mergeCells('A1:E1');
  ws.getCell('A1').font = { bold: true, size: 14 };
  ws.getCell('A1').alignment = { horizontal: 'center' };

  ws.addRow([`Fecha reporte: ${date}`]);
  ws.mergeCells('A2:E2');
  ws.getCell('A2').font = { size: 11, italic: true };

  ws.addRow([]);

  ws.columns = [
    { key: 'nombres', width: 32 },
    { key: 'pax', width: 10 },
    { key: 'hora', width: 10 },
    { key: 'mesas', width: 16 },
    { key: 'comentario', width: 45 },
  ];

  const tableStart = 4;
  const tableEnd = Math.max(5, all.length + 4);
  ws.addTable({
    name: 'ReporteReservasBali',
    ref: `A${tableStart}`,
    headerRow: true,
    style: { theme: 'TableStyleMedium9', showRowStripes: true },
    columns: [
      { name: 'Nombres' },
      { name: 'Pax' },
      { name: 'Hora' },
      { name: 'Mesa(s)' },
      { name: 'Comentario de restaurante' },
    ],
    rows: all.map(row => [row.nombres, row.pax, row.hora, row.mesas, row.comentario]),
  });

  const headerRow = ws.getRow(4);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF3A7F5A' } };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };

  for (let i = 5; i <= tableEnd; i++) {
    ws.getRow(i).alignment = { vertical: 'middle' };
    ws.getCell(`B${i}`).alignment = { horizontal: 'center' };
    ws.getCell(`C${i}`).alignment = { horizontal: 'center' };
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const uint8 = new Uint8Array(buffer as ArrayBuffer);

  return new NextResponse(uint8, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="reservas-bali-${date}.xlsx"`,
    },
  });
}
