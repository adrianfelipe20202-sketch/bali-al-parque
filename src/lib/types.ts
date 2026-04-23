export interface ReservationFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  partySize: number;
  date: string;
  time: string;
  specialRequests: string;
  allergies: string;
  packageId: number | null;
  zonePreference?: string;
}

export interface SelectedTable {
  label: string;
  capacity: number;
  zoneSlug: string;
  zoneName: string;
}

export interface ReservationPayload extends ReservationFormData {
  tableLabel: string;
  zoneSlug: string;
  zoneName: string;
  mergedTables: string[] | null;
  totalCapacity: number;
}

export interface DBReservation {
  id: string;
  table_label: string | null;
  zone_slug: string | null;
  zone_name: string | null;
  merged_tables: string[] | null;
  total_capacity: number | null;
  reservation_date: string;
  reservation_time: string;
  party_size: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  document_number: string;
  special_requests: string | null;
  allergies: string | null;
  package_id: number | null;
  package_name: string | null;
  status: 'pending' | 'confirmed' | 'seated' | 'cancelled' | 'completed' | 'no_show';
  source: 'web' | 'whatsapp' | 'walkin' | 'admin';
  zone_preference: string | null;
  customer_id: string | null;
  assigned_by_admin: boolean;
  cancelled_by: 'client' | 'admin' | null;
  modified_by_client: boolean;
  seated_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DBCustomer {
  id: string;
  document_number: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  visit_count: number;
  last_visit: string;
  created_at: string;
}

export interface AdminCustomTable {
  id: string;
  zone_slug: string;
  table_label: string;
  capacity: number;
  created_at: string;
}

// Almuerzo: 11:30 - 17:00, Cena: 17:00 - cierre
export const TIME_SLOTS: string[] = [];
TIME_SLOTS.push('11:30');
for (let h = 12; h <= 23; h++) {
  TIME_SLOTS.push(`${h.toString().padStart(2, '0')}:00`);
  if (h < 23) TIME_SLOTS.push(`${h.toString().padStart(2, '0')}:30`);
}

export function formatTime12(time24: string): string {
  const [hourRaw, minuteRaw] = time24.split(':');
  const hour = Number(hourRaw);
  const minute = Number(minuteRaw);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minute.toString().padStart(2, '0')} ${suffix}`;
}

export const TIME_SLOT_OPTIONS = TIME_SLOTS.map(slot => ({
  value: slot,
  label: formatTime12(slot),
}));

export const LUNCH_START = '11:30';
export const LUNCH_END = '17:00';
export const DINNER_START = '17:00';

export const LARGE_GROUP_THRESHOLD = 12;

export const TABLE_BLOCK_MINUTES = 120;

export function getConflictingTimeSlots(time: string): string[] {
  const [h, m] = time.split(':').map(Number);
  const targetMin = h * 60 + m;
  return TIME_SLOTS.filter(slot => {
    const [sh, sm] = slot.split(':').map(Number);
    const slotMin = sh * 60 + sm;
    return Math.abs(slotMin - targetMin) < TABLE_BLOCK_MINUTES;
  });
}

export function isWeekendBlocked(date: string, time: string): boolean {
  const d = new Date(date + 'T12:00:00');
  const day = d.getDay();
  if (day !== 5 && day !== 6) return false;
  const [h] = time.split(':').map(Number);
  return h >= 19;
}

export function getServiceType(time: string): 'almuerzo' | 'cena' {
  const [h, m] = time.split(':').map(Number);
  const mins = h * 60 + m;
  return mins < 17 * 60 ? 'almuerzo' : 'cena';
}
