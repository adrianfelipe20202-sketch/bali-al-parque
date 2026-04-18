export interface ReservationFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  documentNumber: string;
  partySize: number;
  date: string;
  time: string;
  specialRequests: string;
  packageId: number | null;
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
  package_id: number | null;
  package_name: string | null;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no_show';
  customer_id: string | null;
  assigned_by_admin: boolean;
  cancelled_by: 'client' | 'admin' | null;
  modified_by_client: boolean;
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

export const TIME_SLOTS: string[] = [];
for (let h = 12; h <= 23; h++) {
  TIME_SLOTS.push(`${h.toString().padStart(2, '0')}:00`);
  if (h < 23) TIME_SLOTS.push(`${h.toString().padStart(2, '0')}:30`);
}

export const LARGE_GROUP_THRESHOLD = 12;

export const TABLE_BLOCK_MINUTES = 90;

export function getConflictingTimeSlots(time: string): string[] {
  const [h, m] = time.split(':').map(Number);
  const targetMin = h * 60 + m;
  return TIME_SLOTS.filter(slot => {
    const [sh, sm] = slot.split(':').map(Number);
    const slotMin = sh * 60 + sm;
    return Math.abs(slotMin - targetMin) < TABLE_BLOCK_MINUTES;
  });
}
