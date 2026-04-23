export interface TableData {
  label: string;
  capacity: number;
  type?: 'normal' | 'tablon';
  canMerge?: boolean;
  mergeGroup?: string;
}

export interface MergeRule {
  tables: string[];
  mergedCapacity: number;
  description: string;
}

export interface ZoneData {
  name: string;
  slug: string;
  description: string;
  availableDays: number[]; // 0=Sun, 1=Mon...6=Sat
  canMergeTables: boolean;
  maxCapacityMerged?: number;
  tables: TableData[];
  mergeRules?: MergeRule[];
  positionOrder: number;
}

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
const THU_TO_SUN = [0, 4, 5, 6]; // Dom, Jue, Vie, Sab

export const ZONES: ZoneData[] = [
  {
    name: 'Zona 1',
    slug: 'zona-1',
    description: 'Zona principal con variedad de mesas para grupos pequeños y medianos',
    availableDays: ALL_DAYS,
    canMergeTables: false,
    positionOrder: 1,
    tables: [
      { label: 'M9', capacity: 4 },
      { label: 'M10', capacity: 4 },
      { label: 'M11', capacity: 6 },
      { label: 'M12', capacity: 6 },
      { label: 'M13', capacity: 6 },
      { label: 'M14', capacity: 2 },
      { label: 'M15', capacity: 2 },
      { label: 'M16', capacity: 2 },
      { label: 'M17', capacity: 2 },
      { label: 'M18', capacity: 8 },
    ],
  },
  {
    name: 'Zona 2',
    slug: 'zona-2',
    description: 'Zona central cerca de la tarima, ideal para disfrutar del show en vivo',
    availableDays: ALL_DAYS,
    canMergeTables: false,
    positionOrder: 2,
    tables: [
      { label: '19', capacity: 7 },
      { label: '20', capacity: 7 },
      { label: '21', capacity: 7 },
      { label: '22', capacity: 7 },
      { label: '23', capacity: 4 },
      { label: '24', capacity: 12 },
    ],
  },
  {
    name: 'Tempasar',
    slug: 'tempasar',
    description: 'Junto a la tarima. Mesas combinables para grupos grandes',
    availableDays: ALL_DAYS,
    canMergeTables: true,
    maxCapacityMerged: 35,
    positionOrder: 3,
    tables: [
      { label: '25', capacity: 6, canMerge: true, mergeGroup: 'tempasar-main' },
      { label: '26', capacity: 6, canMerge: true, mergeGroup: 'tempasar-main' },
      { label: '27', capacity: 6, canMerge: true, mergeGroup: 'tempasar-main' },
      { label: '28', capacity: 6, canMerge: true, mergeGroup: 'tempasar-main' },
      { label: '29', capacity: 3, canMerge: true, mergeGroup: 'tempasar-ext' },
      { label: '30', capacity: 3, canMerge: true, mergeGroup: 'tempasar-ext' },
      { label: '30A', capacity: 6, canMerge: true, mergeGroup: 'tempasar-ext' },
      { label: '30B', capacity: 3, canMerge: true, mergeGroup: 'tempasar-ext' },
    ],
    mergeRules: [
      { tables: ['25', '26', '27', '28'], mergedCapacity: 22, description: 'Mesas 25-28 pegadas' },
      { tables: ['25', '26', '27', '28', '29', '30', '30A', '30B'], mergedCapacity: 35, description: 'Todas las mesas de Tempasar' },
    ],
  },
  {
    name: 'Zona 4',
    slug: 'zona-4',
    description: 'Zona acogedora para grupos pequeños',
    availableDays: THU_TO_SUN,
    canMergeTables: false,
    positionOrder: 4,
    tables: [
      { label: 'M1', capacity: 4 },
      { label: 'M2', capacity: 4 },
      { label: 'M3', capacity: 4 },
      { label: 'M4', capacity: 4 },
      { label: 'M5', capacity: 5 },
    ],
  },
  {
    name: 'Bar',
    slug: 'bar',
    description: 'Zona del bar con mesas y tablones. Ideal para grupos grandes',
    availableDays: ALL_DAYS,
    canMergeTables: true,
    maxCapacityMerged: 30,
    positionOrder: 5,
    tables: [
      { label: 'M40', capacity: 7, type: 'normal', canMerge: true, mergeGroup: 'bar-mesas' },
      { label: 'M41', capacity: 7, type: 'normal', canMerge: true, mergeGroup: 'bar-mesas' },
      { label: 'M42', capacity: 7, type: 'normal', canMerge: true, mergeGroup: 'bar-mesas' },
      { label: 'M43', capacity: 7, type: 'normal', canMerge: true, mergeGroup: 'bar-mesas' },
      { label: 'M44', capacity: 7, type: 'normal', canMerge: true, mergeGroup: 'bar-mesas' },
      { label: 'M45', capacity: 10, type: 'tablon', canMerge: true, mergeGroup: 'bar-tablones' },
      { label: 'M46', capacity: 14, type: 'tablon', canMerge: true, mergeGroup: 'bar-tablones' },
      { label: 'M47', capacity: 10, type: 'tablon', canMerge: true, mergeGroup: 'bar-tablones' },
      { label: 'M50', capacity: 6, type: 'normal', canMerge: false },
    ],
    mergeRules: [
      { tables: ['M46', 'M47'], mergedCapacity: 18, description: 'Tablones M46+M47' },
      { tables: ['M40', 'M41', 'M42'], mergedCapacity: 20, description: 'Mesas M40-M42 pegadas' },
      { tables: ['M40', 'M41', 'M42', 'M43', 'M44'], mergedCapacity: 30, description: 'Mesas M40-M44 pegadas' },
    ],
  },
  {
    name: 'Fuente',
    slug: 'fuente',
    description: 'Zona de la fuente, mesas intimas para parejas o grupos pequeños',
    availableDays: ALL_DAYS,
    canMergeTables: false,
    positionOrder: 6,
    tables: Array.from({ length: 11 }, (_, i) => ({
      label: `F${i + 1}`,
      capacity: 3,
    })),
  },
  {
    name: 'VIP',
    slug: 'vip',
    description: 'Zona exclusiva con servicio premium. Mesas combinables',
    availableDays: THU_TO_SUN,
    canMergeTables: true,
    maxCapacityMerged: 20,
    positionOrder: 7,
    tables: [
      { label: 'V1', capacity: 6, canMerge: true, mergeGroup: 'vip' },
      { label: 'V2', capacity: 6, canMerge: true, mergeGroup: 'vip' },
      { label: 'V3', capacity: 6, canMerge: true, mergeGroup: 'vip' },
    ],
    mergeRules: [
      { tables: ['V1', 'V2'], mergedCapacity: 12, description: '2 mesas VIP pegadas' },
      { tables: ['V1', 'V2', 'V3'], mergedCapacity: 20, description: '3 mesas VIP pegadas' },
    ],
  },
  {
    name: 'Templo',
    slug: 'templo',
    description: 'Zona del templo, ambiente unico y reservado',
    availableDays: THU_TO_SUN,
    canMergeTables: false,
    positionOrder: 8,
    tables: [
      { label: 'K1', capacity: 4 },
      { label: 'K2', capacity: 2 },
      { label: 'K3', capacity: 2 },
      { label: 'K4', capacity: 2 },
    ],
  },
  {
    name: 'Tarima',
    slug: 'tarima',
    description: 'Mesa especial junto a la tarima del show',
    availableDays: ALL_DAYS,
    canMergeTables: false,
    positionOrder: 9,
    tables: [
      { label: 'T1', capacity: 12 },
    ],
  },
  {
    name: 'Pantalla',
    slug: 'pantalla',
    description: 'Zona frente a la pantalla gigante, ideal para eventos y grupos grandes',
    availableDays: THU_TO_SUN,
    canMergeTables: false,
    positionOrder: 10,
    tables: [
      { label: 'P1', capacity: 20 },
    ],
  },
  {
    name: 'Suggarnasa',
    slug: 'suggarnasa',
    description: 'Zona exclusiva Suggarnasa, ambiente intimo',
    availableDays: THU_TO_SUN,
    canMergeTables: false,
    positionOrder: 11,
    tables: [
      { label: 'S1', capacity: 2 },
      { label: 'S2', capacity: 2 },
      { label: 'S3', capacity: 2 },
      { label: 'S4', capacity: 2 },
    ],
  },
];

export const PACKAGES = [
  {
    id: 1,
    name: 'Celebración Básica',
    price: 25000,
    description: 'Decora tu mesa con globos para tu celebración especial',
    includes: 'Globos de cumpleaños o grado',
  },
  {
    id: 2,
    name: 'Celebración Plus',
    price: 45000,
    description: 'Globos más un toque especial para brindar',
    includes: 'Globo + postre o 2 cócteles',
  },
  {
    id: 3,
    name: 'Celebración Premium',
    price: 65000,
    description: 'La experiencia completa para tu celebración',
    includes: 'Globos + 2 cócteles + 1 postre',
  },
  {
    id: 4,
    name: 'Celebración Deluxe',
    price: 75000,
    description: 'Todo incluido con un toque romántico de pétalos',
    includes: 'Globos + 2 cócteles + 1 postre + pétalos',
  },
];

export function isZoneAvailable(zone: ZoneData, date: Date): boolean {
  const dayOfWeek = date.getDay();
  return zone.availableDays.includes(dayOfWeek);
}

export function getZoneCapacityRange(zone: ZoneData): { min: number; max: number } {
  const capacities = zone.tables.map(t => t.capacity);
  const min = Math.min(...capacities);
  const max = zone.maxCapacityMerged || Math.max(...capacities);
  return { min, max };
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(price);
}
