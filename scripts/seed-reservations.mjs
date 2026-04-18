import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://knqfmtzxwjlxwbckesek.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseServiceKey) {
  console.error('Set SUPABASE_SERVICE_KEY env var');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const FIRST_NAMES = [
  'Juan','Carlos','Andrés','Santiago','Miguel','David','Daniel','José','Diego','Sebastián',
  'Alejandro','Nicolás','Felipe','Mateo','Valentina','Sofía','Isabella','Camila','Mariana','Laura',
  'Daniela','María','Andrea','Carolina','Natalia','Juliana','Paula','Ana','Gabriela','Luisa',
  'Ricardo','Fernando','Cristian','Jorge','Oscar','William','Harold','Brayan','Kevin','Esteban',
  'Tatiana','Viviana','Katherine','Ximena','Diana','Alejandra','Mónica','Claudia','Lorena','Paola',
];

const LAST_NAMES = [
  'García','Rodríguez','Martínez','López','González','Hernández','Pérez','Sánchez','Ramírez','Torres',
  'Flórez','Díaz','Vargas','Morales','Restrepo','Ospina','Mejía','Castro','Ortiz','Silva',
  'Jiménez','Muñoz','Romero','Ruiz','Álvarez','Mendoza','Gutiérrez','Arias','Acosta','Medina',
  'Parra','Guerrero','Cortés','Castaño','Herrera','Salazar','Suárez','Rincón','Cardona','Valencia',
];

const ZONES = [
  { slug: 'zona-1', name: 'Zona 1', tables: [
    { label: 'M9', capacity: 4 },{ label: 'M10', capacity: 4 },{ label: 'M11', capacity: 6 },
    { label: 'M12', capacity: 6 },{ label: 'M13', capacity: 6 },{ label: 'M14', capacity: 2 },
    { label: 'M15', capacity: 2 },{ label: 'M16', capacity: 2 },{ label: 'M17', capacity: 2 },
    { label: 'M18', capacity: 8 },
  ]},
  { slug: 'zona-2', name: 'Zona 2', tables: [
    { label: '19', capacity: 7 },{ label: '20', capacity: 7 },{ label: '21', capacity: 7 },
    { label: '22', capacity: 7 },{ label: '23', capacity: 4 },{ label: '24', capacity: 12 },
  ]},
  { slug: 'tempasar', name: 'Tempasar', tables: [
    { label: '25', capacity: 6 },{ label: '26', capacity: 6 },{ label: '27', capacity: 6 },
    { label: '28', capacity: 6 },{ label: '29', capacity: 3 },{ label: '30', capacity: 3 },
    { label: '30A', capacity: 6 },{ label: '30B', capacity: 3 },
  ]},
  { slug: 'zona-4', name: 'Zona 4', tables: [
    { label: 'M1', capacity: 4 },{ label: 'M2', capacity: 4 },{ label: 'M3', capacity: 4 },
    { label: 'M4', capacity: 4 },{ label: 'M5', capacity: 5 },
  ]},
  { slug: 'bar', name: 'Bar', tables: [
    { label: 'M40', capacity: 7 },{ label: 'M41', capacity: 7 },{ label: 'M42', capacity: 7 },
    { label: 'M43', capacity: 7 },{ label: 'M44', capacity: 7 },{ label: 'M45', capacity: 10 },
    { label: 'M46', capacity: 14 },{ label: 'M47', capacity: 10 },{ label: 'M50', capacity: 6 },
  ]},
  { slug: 'fuente', name: 'Fuente', tables: [
    { label: 'F1', capacity: 3 },{ label: 'F2', capacity: 3 },{ label: 'F3', capacity: 3 },
    { label: 'F4', capacity: 3 },{ label: 'F5', capacity: 3 },{ label: 'F6', capacity: 3 },
    { label: 'F7', capacity: 3 },{ label: 'F8', capacity: 3 },{ label: 'F9', capacity: 3 },
    { label: 'F10', capacity: 3 },{ label: 'F11', capacity: 3 },
  ]},
  { slug: 'vip', name: 'VIP', tables: [
    { label: 'V1', capacity: 6 },{ label: 'V2', capacity: 6 },{ label: 'V3', capacity: 6 },
  ]},
  { slug: 'templo', name: 'Templo', tables: [
    { label: 'K1', capacity: 4 },{ label: 'K2', capacity: 2 },{ label: 'K3', capacity: 2 },{ label: 'K4', capacity: 2 },
  ]},
  { slug: 'tarima', name: 'Tarima', tables: [{ label: 'T1', capacity: 12 }] },
  { slug: 'pantalla', name: 'Pantalla', tables: [{ label: 'P1', capacity: 20 }] },
  { slug: 'suggarnasa', name: 'Suggarnasa', tables: [
    { label: 'S1', capacity: 2 },{ label: 'S2', capacity: 2 },{ label: 'S3', capacity: 2 },{ label: 'S4', capacity: 2 },
  ]},
];

const TIME_BLOCKS = [
  '12:00','13:30','15:00','16:30','18:00','19:30','21:00','22:30',
];

function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function genDoc() { return String(randInt(10000000, 1200000000)); }
function genPhone() { return `3${randInt(10, 25)}${randInt(1000000, 9999999)}`; }
function genEmail(first, last) { return `${first.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}.${last.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}${randInt(1,99)}@gmail.com`; }

async function main() {
  const DATE = '2026-04-18';

  const usedTables = {};
  TIME_BLOCKS.forEach(t => { usedTables[t] = new Set(); });

  const reservations = [];
  let totalPeople = 0;
  let id = 0;

  while (totalPeople < 200) {
    const timeSlot = rand(TIME_BLOCKS);
    const zone = rand(ZONES);

    const availableTables = zone.tables.filter(t => !usedTables[timeSlot].has(`${zone.slug}:${t.label}`));
    if (availableTables.length === 0) continue;

    const table = rand(availableTables);
    const partySize = Math.min(table.capacity, randInt(1, table.capacity));

    const firstName = rand(FIRST_NAMES);
    const lastName = rand(LAST_NAMES);
    const doc = genDoc();

    reservations.push({
      reservation_date: DATE,
      reservation_time: timeSlot,
      party_size: partySize,
      first_name: firstName,
      last_name: lastName,
      email: genEmail(firstName, lastName),
      phone: genPhone(),
      document_number: doc,
      table_label: table.label,
      zone_slug: zone.slug,
      zone_name: zone.name,
      total_capacity: table.capacity,
      status: rand(['pending', 'pending', 'confirmed', 'confirmed', 'confirmed']),
      special_requests: Math.random() < 0.15 ? rand([
        'Cumpleaños','Mesa cerca de la tarima','Silla para bebé','Vegetariano','Sin gluten',
        'Celebración de grado','Aniversario','Cerca de la pantalla','Necesitamos enchufes','Sorpresa para mi esposa',
      ]) : null,
      package_id: Math.random() < 0.1 ? randInt(1, 4) : null,
      package_name: null,
    });

    if (reservations[reservations.length-1].package_id) {
      const pkgNames = { 1: 'Celebración Básica', 2: 'Celebración Plus', 3: 'Celebración Premium', 4: 'Celebración Deluxe' };
      reservations[reservations.length-1].package_name = pkgNames[reservations[reservations.length-1].package_id];
    }

    usedTables[timeSlot].add(`${zone.slug}:${table.label}`);

    const conflicting = TIME_BLOCKS.filter(t => {
      const [h1,m1] = timeSlot.split(':').map(Number);
      const [h2,m2] = t.split(':').map(Number);
      return t !== timeSlot && Math.abs((h1*60+m1)-(h2*60+m2)) < 90;
    });
    conflicting.forEach(t => usedTables[t].add(`${zone.slug}:${table.label}`));

    totalPeople += partySize;
    id++;
  }

  console.log(`Generated ${reservations.length} reservations, ${totalPeople} total people`);

  const BATCH_SIZE = 50;
  for (let i = 0; i < reservations.length; i += BATCH_SIZE) {
    const batch = reservations.slice(i, i + BATCH_SIZE);
    const { data, error } = await supabase
      .from('reservations')
      .insert(batch)
      .select('id');

    if (error) {
      console.error(`Batch ${i / BATCH_SIZE + 1} error:`, error.message);
      if (error.message.includes('column') || error.message.includes('relation')) {
        console.error('\nThe migration_v2.sql may not have been run yet. Run it in Supabase SQL Editor first.');
        process.exit(1);
      }
    } else {
      console.log(`Batch ${i / BATCH_SIZE + 1}: inserted ${data.length} reservations`);
    }
  }

  console.log('\nDone! Reservations seeded for', DATE);

  const byTime = {};
  reservations.forEach(r => {
    if (!byTime[r.reservation_time]) byTime[r.reservation_time] = { count: 0, people: 0 };
    byTime[r.reservation_time].count++;
    byTime[r.reservation_time].people += r.party_size;
  });
  console.log('\nDistribution by time:');
  Object.entries(byTime).sort().forEach(([time, stats]) => {
    console.log(`  ${time}: ${stats.count} reservas, ${stats.people} personas`);
  });
}

main().catch(console.error);
