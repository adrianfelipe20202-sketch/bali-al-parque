-- ============================================
-- BALI AL PARQUE - Schema de Base de Datos
-- Ejecutar en Supabase SQL Editor
-- ============================================

-- Tabla de reservas
CREATE TABLE IF NOT EXISTS reservations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  table_label TEXT NOT NULL,
  zone_slug TEXT NOT NULL,
  zone_name TEXT NOT NULL,
  merged_tables TEXT[] DEFAULT NULL,
  total_capacity INTEGER NOT NULL,
  reservation_date DATE NOT NULL,
  reservation_time TEXT NOT NULL,
  party_size INTEGER NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  document_number TEXT NOT NULL,
  special_requests TEXT,
  package_id INTEGER,
  package_name TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed', 'no_show')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indices para consultas frecuentes
CREATE INDEX idx_reservations_date ON reservations (reservation_date);
CREATE INDEX idx_reservations_status ON reservations (status);
CREATE INDEX idx_reservations_zone ON reservations (zone_slug);
CREATE INDEX idx_reservations_table_date ON reservations (table_label, reservation_date, reservation_time);

-- RLS: habilitar
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;

-- Politica: cualquiera puede crear reservas
CREATE POLICY "Anyone can insert reservations"
  ON reservations FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Politica: solo authenticated puede ver todas las reservas (admin)
CREATE POLICY "Authenticated can view all reservations"
  ON reservations FOR SELECT
  TO authenticated
  USING (true);

-- Politica: anon puede ver sus propias reservas por email (futuro)
CREATE POLICY "Anon can check reservation by id"
  ON reservations FOR SELECT
  TO anon
  USING (true);

-- Politica: solo authenticated puede actualizar
CREATE POLICY "Authenticated can update reservations"
  ON reservations FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Politica: solo authenticated puede eliminar
CREATE POLICY "Authenticated can delete reservations"
  ON reservations FOR DELETE
  TO authenticated
  USING (true);

-- Funcion para actualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER reservations_updated_at
  BEFORE UPDATE ON reservations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
