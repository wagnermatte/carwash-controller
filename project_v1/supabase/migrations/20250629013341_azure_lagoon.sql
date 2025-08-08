/*
  # Criar tabela de veículos

  1. Nova Tabela
    - `vehicles`
      - `id` (uuid, chave primária)
      - `plate` (text, único, não nulo)
      - `model` (text, não nulo)
      - `brand` (text, não nulo)
      - `year` (integer, não nulo)
      - `color` (text, não nulo)
      - `dealership_id` (uuid, chave estrangeira para dealerships)
      - `status` (enum: available, in_service, completed)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Segurança
    - Habilitar RLS na tabela `vehicles`
    - Adicionar políticas baseadas em roles e dealership
*/

-- Criar enum para status de veículo
DO $$ BEGIN
  CREATE TYPE vehicle_status AS ENUM ('available', 'in_service', 'completed');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plate text UNIQUE NOT NULL,
  model text NOT NULL,
  brand text NOT NULL,
  year integer NOT NULL,
  color text NOT NULL,
  dealership_id uuid NOT NULL REFERENCES dealerships(id) ON DELETE CASCADE,
  status vehicle_status DEFAULT 'available',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;

-- Política para usuários de concessionária verem apenas seus veículos
CREATE POLICY "Dealership users can read own vehicles"
  ON vehicles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'dealership'
      AND users.dealership_id = vehicles.dealership_id
    )
  );

-- Política para wash_team e admins verem todos os veículos
CREATE POLICY "Wash team and admins can read all vehicles"
  ON vehicles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('wash_team', 'admin')
    )
  );

-- Política para usuários de concessionária gerenciarem seus veículos
CREATE POLICY "Dealership users can manage own vehicles"
  ON vehicles
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'dealership'
      AND users.dealership_id = vehicles.dealership_id
    )
  );

-- Política para wash_team atualizarem status dos veículos
CREATE POLICY "Wash team can update vehicle status"
  ON vehicles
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

-- Política para admins gerenciarem todos os veículos
CREATE POLICY "Admins can manage all vehicles"
  ON vehicles
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );