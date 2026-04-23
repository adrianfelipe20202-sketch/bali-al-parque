-- ============================================
-- BALI AL PARQUE - Migration v2 FIX
-- Solo aplica las partes que faltan de migration_v2
-- Ejecutar en Supabase SQL Editor
-- ============================================

-- 1. Columna faltante en reservations
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS modified_by_client BOOLEAN DEFAULT false;

-- 2. Hacer nullable las columnas de mesa (para grupos 12+)
ALTER TABLE reservations ALTER COLUMN table_label DROP NOT NULL;
ALTER TABLE reservations ALTER COLUMN zone_slug DROP NOT NULL;
ALTER TABLE reservations ALTER COLUMN zone_name DROP NOT NULL;
ALTER TABLE reservations ALTER COLUMN total_capacity DROP NOT NULL;

-- 3. Tabla disabled_tables (admin controla cuales mesas estan activas)
CREATE TABLE IF NOT EXISTS disabled_tables (
  zone_slug TEXT NOT NULL,
  table_label TEXT NOT NULL,
  reason TEXT DEFAULT NULL,
  disabled_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (zone_slug, table_label)
);

ALTER TABLE disabled_tables ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read disabled_tables"
  ON disabled_tables FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Service can manage disabled_tables"
  ON disabled_tables FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 4. Politicas de update/delete para reservations (si no existen)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'reservations' AND policyname = 'Anon can update own reservations'
  ) THEN
    CREATE POLICY "Anon can update own reservations"
      ON reservations FOR UPDATE
      TO anon
      USING (true)
      WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'reservations' AND policyname = 'Anon can delete own reservations'
  ) THEN
    CREATE POLICY "Anon can delete own reservations"
      ON reservations FOR DELETE
      TO anon
      USING (true);
  END IF;
END
$$;

-- 5. Index en customer_id (si no existe)
CREATE INDEX IF NOT EXISTS idx_reservations_customer ON reservations (customer_id);
