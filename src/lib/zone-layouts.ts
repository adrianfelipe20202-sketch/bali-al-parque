export interface TablePosition {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  capacity: number;
  type?: 'normal' | 'tablon';
}

export interface ZoneLayout {
  viewBox: string;
  tables: TablePosition[];
  shape: 'diamond' | 'circle' | 'rectangle' | 'square';
  outlinePath?: string;
  centerLabel?: string;
  adjacencyGroups?: string[][];
}

// Bar: diamond shape, M41-42-43 top row, M40 left, M44 right, tablones center-bottom
const BAR_LAYOUT: ZoneLayout = {
  viewBox: '0 0 540 280',
  shape: 'diamond',
  outlinePath: 'M 50,0 L 490,0 L 540,140 L 490,260 L 50,260 L 0,140 Z',
  tables: [
    // Top row - mesas normales (pegables entre si)
    { label: 'M41', x: 100, y: 25, w: 80, h: 50, capacity: 7 },
    { label: 'M42', x: 220, y: 25, w: 80, h: 50, capacity: 7 },
    { label: 'M43', x: 340, y: 25, w: 80, h: 50, capacity: 7 },
    // Bottom corners - mesas normales
    { label: 'M40', x: 15, y: 150, w: 70, h: 50, capacity: 7 },
    { label: 'M44', x: 450, y: 150, w: 70, h: 50, capacity: 7 },
    // Center-bottom - tablones (pegables entre si)
    { label: 'M47', x: 115, y: 155, w: 65, h: 45, capacity: 10, type: 'tablon' },
    { label: 'M46', x: 210, y: 145, w: 110, h: 60, capacity: 14, type: 'tablon' },
    { label: 'M45', x: 350, y: 155, w: 65, h: 45, capacity: 10, type: 'tablon' },
    // M50 - mesa suelta cerca de la entrada
    { label: 'M50', x: 450, y: 80, w: 60, h: 40, capacity: 6 },
  ],
  adjacencyGroups: [
    // Grupo 1: mesas normales en fila (M40-M41-M42-M43-M44 siguiendo la pared)
    ['M40', 'M41', 'M42', 'M43', 'M44'],
    // Grupo 2: tablones en el centro
    ['M47', 'M46', 'M45'],
  ],
};

// Tempasar: diamond shape, 25-28 bottom row, 29-30-30A-30B inside
const TEMPASAR_LAYOUT: ZoneLayout = {
  viewBox: '0 0 520 360',
  shape: 'diamond',
  outlinePath: 'M 60,0 L 460,0 L 520,200 L 460,340 L 60,340 L 0,200 Z',
  tables: [
    // Inner tables (top area of diamond)
    { label: '30B', x: 80, y: 100, w: 65, h: 50, capacity: 3 },
    { label: '30A', x: 220, y: 40, w: 80, h: 55, capacity: 6 },
    { label: '30', x: 370, y: 80, w: 65, h: 50, capacity: 3 },
    { label: '29', x: 400, y: 175, w: 65, h: 50, capacity: 3 },
    // Bottom row - main tables (pegables en fila)
    { label: '25', x: 40, y: 270, w: 80, h: 55, capacity: 6 },
    { label: '26', x: 155, y: 270, w: 80, h: 55, capacity: 6 },
    { label: '27', x: 270, y: 270, w: 80, h: 55, capacity: 6 },
    { label: '28', x: 385, y: 270, w: 80, h: 55, capacity: 6 },
  ],
  adjacencyGroups: [
    // Fila principal abajo (se pegan en linea)
    ['25', '26', '27', '28'],
    // Mesas interiores (se pegan entre si)
    ['30B', '30A', '30', '29'],
  ],
};

// VIP: square shape, 3 tables in a row
const VIP_LAYOUT: ZoneLayout = {
  viewBox: '0 0 420 200',
  shape: 'square',
  outlinePath: 'M 0,0 L 420,0 L 420,200 L 0,200 Z',
  tables: [
    { label: 'V1', x: 30, y: 60, w: 95, h: 70, capacity: 6 },
    { label: 'V2', x: 160, y: 60, w: 95, h: 70, capacity: 6 },
    { label: 'V3', x: 290, y: 60, w: 95, h: 70, capacity: 6 },
  ],
  adjacencyGroups: [
    ['V1', 'V2', 'V3'],
  ],
};

// Fuente: circle with tables around it
function buildFuenteLayout(): ZoneLayout {
  const cx = 200, cy = 200, r = 145;
  const tables: TablePosition[] = [];
  const angles = [
    { label: 'F1', angle: 30 },
    { label: 'F2', angle: 0 },
    { label: 'F3', angle: 330 },
    { label: 'F4', angle: 300 },
    { label: 'F5', angle: 270 },
    { label: 'F6', angle: 240 },
    { label: 'F7', angle: 210 },
    { label: 'F8', angle: 180 },
    { label: 'F9', angle: 155 },
    { label: 'F10', angle: 120 },
    { label: 'F11', angle: 75 },
  ];
  angles.forEach(({ label, angle }) => {
    const rad = (angle * Math.PI) / 180;
    tables.push({
      label,
      x: cx + r * Math.cos(rad) - 28,
      y: cy - r * Math.sin(rad) - 22,
      w: 56,
      h: 44,
      capacity: 3,
    });
  });
  return {
    viewBox: '0 0 400 400',
    shape: 'circle',
    centerLabel: 'FUENTE',
    tables,
  };
}

// Zona 1: rectangular room with tables
const ZONA1_LAYOUT: ZoneLayout = {
  viewBox: '0 0 500 350',
  shape: 'rectangle',
  outlinePath: 'M 0,0 L 500,0 L 500,350 L 0,350 Z',
  tables: [
    { label: 'M9', x: 30, y: 30, w: 75, h: 55, capacity: 4 },
    { label: 'M10', x: 140, y: 30, w: 75, h: 55, capacity: 4 },
    { label: 'M11', x: 260, y: 30, w: 85, h: 55, capacity: 6 },
    { label: 'M12', x: 390, y: 30, w: 85, h: 55, capacity: 6 },
    { label: 'M13', x: 30, y: 140, w: 85, h: 55, capacity: 6 },
    { label: 'M18', x: 170, y: 140, w: 110, h: 60, capacity: 8 },
    { label: 'M14', x: 330, y: 140, w: 60, h: 45, capacity: 2 },
    { label: 'M15', x: 420, y: 140, w: 60, h: 45, capacity: 2 },
    { label: 'M16', x: 30, y: 260, w: 60, h: 45, capacity: 2 },
    { label: 'M17', x: 130, y: 260, w: 60, h: 45, capacity: 2 },
  ],
};

// Zona 2: rectangular with large tables
const ZONA2_LAYOUT: ZoneLayout = {
  viewBox: '0 0 500 250',
  shape: 'rectangle',
  outlinePath: 'M 0,0 L 500,0 L 500,250 L 0,250 Z',
  tables: [
    { label: '19', x: 20, y: 30, w: 90, h: 55, capacity: 7 },
    { label: '20', x: 140, y: 30, w: 90, h: 55, capacity: 7 },
    { label: '21', x: 260, y: 30, w: 90, h: 55, capacity: 7 },
    { label: '22', x: 380, y: 30, w: 90, h: 55, capacity: 7 },
    { label: '23', x: 20, y: 150, w: 75, h: 55, capacity: 4 },
    { label: '24', x: 180, y: 140, w: 140, h: 70, capacity: 12 },
  ],
};

// Zona 4: small rectangular
const ZONA4_LAYOUT: ZoneLayout = {
  viewBox: '0 0 460 180',
  shape: 'rectangle',
  outlinePath: 'M 0,0 L 460,0 L 460,180 L 0,180 Z',
  tables: [
    { label: 'M1', x: 20, y: 55, w: 70, h: 55, capacity: 4 },
    { label: 'M2', x: 110, y: 55, w: 70, h: 55, capacity: 4 },
    { label: 'M3', x: 200, y: 55, w: 70, h: 55, capacity: 4 },
    { label: 'M4', x: 290, y: 55, w: 70, h: 55, capacity: 4 },
    { label: 'M5', x: 380, y: 55, w: 70, h: 55, capacity: 5 },
  ],
};

// Templo: organic shape with small tables
const TEMPLO_LAYOUT: ZoneLayout = {
  viewBox: '0 0 350 220',
  shape: 'rectangle',
  outlinePath: 'M 20,0 L 330,0 L 350,110 L 330,220 L 20,220 L 0,110 Z',
  tables: [
    { label: 'K1', x: 30, y: 70, w: 80, h: 60, capacity: 4 },
    { label: 'K2', x: 150, y: 30, w: 60, h: 45, capacity: 2 },
    { label: 'K3', x: 250, y: 30, w: 60, h: 45, capacity: 2 },
    { label: 'K4', x: 200, y: 130, w: 60, h: 45, capacity: 2 },
  ],
};

// Tarima: single big table
const TARIMA_LAYOUT: ZoneLayout = {
  viewBox: '0 0 300 180',
  shape: 'rectangle',
  outlinePath: 'M 0,0 L 300,0 L 300,180 L 0,180 Z',
  centerLabel: 'TARIMA',
  tables: [
    { label: 'T1', x: 80, y: 55, w: 140, h: 70, capacity: 12 },
  ],
};

// Pantalla: single large area
const PANTALLA_LAYOUT: ZoneLayout = {
  viewBox: '0 0 350 200',
  shape: 'rectangle',
  outlinePath: 'M 0,0 L 350,0 L 350,200 L 0,200 Z',
  centerLabel: 'PANTALLA',
  tables: [
    { label: 'P1', x: 85, y: 55, w: 180, h: 80, capacity: 20 },
  ],
};

// Suggarnasa: small room
const SUGGARNASA_LAYOUT: ZoneLayout = {
  viewBox: '0 0 350 220',
  shape: 'rectangle',
  outlinePath: 'M 30,0 L 320,0 L 350,110 L 320,220 L 30,220 L 0,110 Z',
  tables: [
    { label: 'S1', x: 30, y: 30, w: 60, h: 45, capacity: 2 },
    { label: 'S2', x: 140, y: 30, w: 60, h: 45, capacity: 2 },
    { label: 'S3', x: 30, y: 130, w: 60, h: 45, capacity: 2 },
    { label: 'S4', x: 140, y: 130, w: 60, h: 45, capacity: 2 },
  ],
};

export const ZONE_LAYOUTS: Record<string, ZoneLayout> = {
  'zona-1': ZONA1_LAYOUT,
  'zona-2': ZONA2_LAYOUT,
  'tempasar': TEMPASAR_LAYOUT,
  'zona-4': ZONA4_LAYOUT,
  'bar': BAR_LAYOUT,
  'fuente': buildFuenteLayout(),
  'vip': VIP_LAYOUT,
  'templo': TEMPLO_LAYOUT,
  'tarima': TARIMA_LAYOUT,
  'pantalla': PANTALLA_LAYOUT,
  'suggarnasa': SUGGARNASA_LAYOUT,
};

// Adjacency validation: are these tables allowed to merge?
// Only consecutive tables within the same adjacency group can merge.
export function canMergeTables(zoneSlug: string, selectedLabels: string[]): boolean {
  const layout = ZONE_LAYOUTS[zoneSlug];
  if (!layout?.adjacencyGroups || selectedLabels.length < 2) return true;

  // All selected tables must be consecutive within ONE adjacency group
  for (const group of layout.adjacencyGroups) {
    const indices = selectedLabels
      .map(label => group.indexOf(label))
      .filter(i => i !== -1)
      .sort((a, b) => a - b);

    if (indices.length !== selectedLabels.length) continue;

    // Check consecutive
    let consecutive = true;
    for (let i = 1; i < indices.length; i++) {
      if (indices[i] - indices[i - 1] !== 1) {
        consecutive = false;
        break;
      }
    }
    if (consecutive) return true;
  }

  return false;
}

// Get which tables are adjacent to a given table
export function getAdjacentTables(zoneSlug: string, tableLabel: string): string[] {
  const layout = ZONE_LAYOUTS[zoneSlug];
  if (!layout?.adjacencyGroups) return [];

  const adjacent: string[] = [];
  for (const group of layout.adjacencyGroups) {
    const idx = group.indexOf(tableLabel);
    if (idx === -1) continue;
    if (idx > 0) adjacent.push(group[idx - 1]);
    if (idx < group.length - 1) adjacent.push(group[idx + 1]);
  }
  return adjacent;
}
