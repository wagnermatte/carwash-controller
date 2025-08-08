/*
  # Criar tabela de agendamentos

  1. Nova Tabela
    - `appointments`
      - `id` (uuid, chave primária)
      - `vehicle_id` (uuid, chave estrangeira para vehicles)
      - `service_id` (uuid, chave estrangeira para services)
      - `dealership_id` (uuid, chave estrangeira para dealerships)
      - `scheduled_date` (date, não nulo)
      - `scheduled_time` (time, não nulo)
      - `status` (enum: scheduled, in_progress, completed, cancelled)
      - `estimated_duration` (integer, em minutos)
      - `price` (decimal, não nulo)
      - `notes` (text, opcional)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Segurança
    - Habilitar RLS na tabela `appointments`
    - Adicionar políticas baseadas em roles e dealership
*/

-- Criar enum para status de agendamento
DO $$ BEGIN
  CREATE TYPE appointment_status AS ENUM ('scheduled', 'in_progress', 'completed', 'cancelled');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id uuid NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  service_id uuid NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  dealership_id uuid NOT NULL REFERENCES dealerships(id) ON DELETE CASCADE,
  scheduled_date date NOT NULL,
  scheduled_time time NOT NULL,
  status appointment_status DEFAULT 'scheduled',
  estimated_duration integer NOT NULL DEFAULT 30,
  price decimal(10,2) NOT NULL DEFAULT 0.00,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Política para usuários de concessionária verem seus agendamentos
CREATE POLICY "Dealership users can read own appointments"
  ON appointments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'dealership'
      AND users.dealership_id = appointments.dealership_id
    )
  );

-- Política para wash_team e admins verem todos os agendamentos
CREATE POLICY "Wash team and admins can read all appointments"
  ON appointments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('wash_team', 'admin')
    )
  );

-- Política para usuários de concessionária criarem agendamentos
CREATE POLICY "Dealership users can create appointments"
  ON appointments
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'dealership'
      AND users.dealership_id = appointments.dealership_id
    )
  );

-- Política para wash_team atualizarem status dos agendamentos
CREATE POLICY "Wash team can update appointment status"
  ON appointments
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'wash_team'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'wash_team'
    )
  );

-- Política para admins gerenciarem todos os agendamentos
CREATE POLICY "Admins can manage all appointments"
  ON appointments
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Função para atualizar preço automaticamente baseado no serviço
CREATE OR REPLACE FUNCTION update_appointment_price()
RETURNS trigger AS $$
BEGIN
  -- Atualizar preço e duração baseado no serviço selecionado
  SELECT price, duration INTO NEW.price, NEW.estimated_duration
  FROM services
  WHERE id = NEW.service_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para atualizar preço automaticamente
DROP TRIGGER IF EXISTS update_appointment_price_trigger ON appointments;
CREATE TRIGGER update_appointment_price_trigger
  BEFORE INSERT OR UPDATE OF service_id ON appointments
  FOR EACH ROW EXECUTE FUNCTION update_appointment_price();