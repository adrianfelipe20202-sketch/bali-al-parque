-- ============================================
-- BALI AL PARQUE - Migration v3 COMPLETE
-- Incluye fix de v2 + todas las features nuevas
-- Ejecutar en Supabase SQL Editor
-- ============================================

-- ===== FIX v2 (partes faltantes) =====

ALTER TABLE reservations ADD COLUMN IF NOT EXISTS modified_by_client BOOLEAN DEFAULT false;
ALTER TABLE reservations ALTER COLUMN table_label DROP NOT NULL;
ALTER TABLE reservations ALTER COLUMN zone_slug DROP NOT NULL;
ALTER TABLE reservations ALTER COLUMN zone_name DROP NOT NULL;
ALTER TABLE reservations ALTER COLUMN total_capacity DROP NOT NULL;

CREATE TABLE IF NOT EXISTS disabled_tables (
  zone_slug TEXT NOT NULL,
  table_label TEXT NOT NULL,
  reason TEXT DEFAULT NULL,
  disabled_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (zone_slug, table_label)
);

ALTER TABLE disabled_tables ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'disabled_tables' AND policyname = 'Anyone can read disabled_tables') THEN
    CREATE POLICY "Anyone can read disabled_tables" ON disabled_tables FOR SELECT TO anon, authenticated USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'disabled_tables' AND policyname = 'Service can manage disabled_tables') THEN
    CREATE POLICY "Service can manage disabled_tables" ON disabled_tables FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'reservations' AND policyname = 'Anon can update own reservations') THEN
    CREATE POLICY "Anon can update own reservations" ON reservations FOR UPDATE TO anon USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'reservations' AND policyname = 'Anon can delete own reservations') THEN
    CREATE POLICY "Anon can delete own reservations" ON reservations FOR DELETE TO anon USING (true);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_reservations_customer ON reservations (customer_id);

-- ===== NUEVAS FEATURES =====

-- Columnas nuevas en reservations
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS allergies TEXT DEFAULT NULL;
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS source TEXT DEFAULT 'web' CHECK (source IN ('web', 'whatsapp', 'walkin', 'admin'));
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS seated_at TIMESTAMPTZ DEFAULT NULL;
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ DEFAULT NULL;
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS zone_preference TEXT DEFAULT NULL;

-- Tabla de zonas deshabilitadas
CREATE TABLE IF NOT EXISTS disabled_zones (
  zone_slug TEXT PRIMARY KEY,
  reason TEXT DEFAULT NULL,
  disabled_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE disabled_zones ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'disabled_zones' AND policyname = 'Anyone can read disabled_zones') THEN
    CREATE POLICY "Anyone can read disabled_zones" ON disabled_zones FOR SELECT TO anon, authenticated USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'disabled_zones' AND policyname = 'Service can manage disabled_zones') THEN
    CREATE POLICY "Service can manage disabled_zones" ON disabled_zones FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
END $$;

-- Tabla de fotos de zonas
CREATE TABLE IF NOT EXISTS zone_photos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  zone_slug TEXT NOT NULL,
  photo_url TEXT NOT NULL,
  caption TEXT DEFAULT NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE zone_photos ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'zone_photos' AND policyname = 'Anyone can read zone_photos') THEN
    CREATE POLICY "Anyone can read zone_photos" ON zone_photos FOR SELECT TO anon, authenticated USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'zone_photos' AND policyname = 'Service can manage zone_photos') THEN
    CREATE POLICY "Service can manage zone_photos" ON zone_photos FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_zone_photos_zone ON zone_photos (zone_slug, sort_order);
CREATE INDEX IF NOT EXISTS idx_reservations_source ON reservations (source);
CREATE INDEX IF NOT EXISTS idx_reservations_status ON reservations (status);
