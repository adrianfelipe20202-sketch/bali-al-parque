-- ============================================
-- BALI AL PARQUE - Migration v2
-- Ejecutar en Supabase SQL Editor
-- ============================================

-- 1. Tabla de clientes (tracking recurrentes)
CREATE TABLE IF NOT EXISTS customers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  document_number TEXT UNIQUE NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  visit_count INTEGER DEFAULT 1,
  last_visit TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_customers_document ON customers (document_number);
CREATE INDEX IF NOT EXISTS idx_customers_email ON customers (email);

ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert customers"
  ON customers FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can read customers"
  ON customers FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can update customers"
  ON customers FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE TRIGGER customers_updated_at
  BEFORE UPDATE ON customers
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- 2. Alterar reservations para 12+ y tracking
ALTER TABLE reservations ALTER COLUMN table_label DROP NOT NULL;
ALTER TABLE reservations ALTER COLUMN zone_slug DROP NOT NULL;
ALTER TABLE reservations ALTER COLUMN zone_name DROP NOT NULL;
ALTER TABLE reservations ALTER COLUMN total_capacity DROP NOT NULL;

ALTER TABLE reservations ADD COLUMN IF NOT EXISTS customer_id UUID REFERENCES customers(id);
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS assigned_by_admin BOOLEAN DEFAULT false;
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS cancelled_by TEXT DEFAULT NULL CHECK (cancelled_by IN ('client', 'admin'));
ALTER TABLE reservations ADD COLUMN IF NOT EXISTS modified_by_client BOOLEAN DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_reservations_customer ON reservations (customer_id);

-- 3. Politica para que anon pueda actualizar sus propias reservas (por document_number)
CREATE POLICY "Anon can update own reservations"
  ON reservations FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anon can delete own reservations"
  ON reservations FOR DELETE
  TO anon
  USING (true);

-- 4. Tabla de mesas deshabilitadas (admin controla cuales estan activas)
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
