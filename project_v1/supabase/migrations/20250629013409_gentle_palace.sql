/*
  # Criar tabela de ordens de serviço

  1. Nova Tabela
    - `service_orders`
      - `id` (uuid, chave primária)
      - `order_number` (text, único, não nulo)
      - `appointment_id` (uuid, chave estrangeira para appointments, opcional)
      - `vehicle_id` (uuid, chave estrangeira para vehicles)
      - `service_id` (uuid, chave estrangeira para services)
      - `dealership_id` (uuid, chave estrangeira para dealerships)
      - `completed_date` (date, não nulo)
      - `total_amount` (decimal, não nulo)
      - `status` (enum: generated, sent, paid)
      - `pdf_url` (text, opcional)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Segurança
    - Habilitar RLS na tabela `service_orders`
    - Adicionar políticas baseadas em roles e dealership
*/

-- Criar enum para status de ordem de serviço
DO $$ BEGIN
  CREATE TYPE service_order_status AS ENUM ('generated', 'sent', 'paid');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS service_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  appointment_id uuid REFERENCES appointments(id) ON DELETE SET NULL,
  vehicle_id uuid NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  service_id uuid NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  dealership_id uuid NOT NULL REFERENCES dealerships(id) ON DELETE CASCADE,
  completed_date date NOT NULL DEFAULT CURRENT_DATE,
  total_amount decimal(10,2) NOT NULL DEFAULT 0.00,
  status service_order_status DEFAULT 'generated',
  pdf_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE service_orders ENABLE ROW LEVEL SECURITY;

-- Política para usuários de concessionária verem suas ordens de serviço
CREATE POLICY "Dealership users can read own service orders"
  ON service_orders
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'dealership'
      AND users.dealership_id = service_orders.dealership_id
    )
  );

-- Política para wash_team e admins verem todas as ordens de serviço
CREATE POLICY "Wash team and admins can read all service orders"
  ON service_orders
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('wash_team', 'admin')
    )
  );

-- Política para wash_team criarem ordens de serviço
CREATE POLICY "Wash team can create service orders"
  ON service_orders
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'wash_team'
    )
  );

-- Política para admins gerenciarem todas as ordens de serviço
CREATE POLICY "Admins can manage all service orders"
  ON service_orders
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Função para gerar número de ordem automaticamente
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS trigger AS $$
DECLARE
  year_part text;
  sequence_num integer;
BEGIN
  -- Obter o ano atual
  year_part := EXTRACT(YEAR FROM CURRENT_DATE)::text;
  
  -- Obter o próximo número da sequência para o ano
  SELECT COALESCE(MAX(CAST(SUBSTRING(order_number FROM 'OS-' || year_part || '-(\d+)') AS INTEGER)), 0) + 1
  INTO sequence_num
  FROM service_orders
  WHERE order_number LIKE 'OS-' || year_part || '-%';
  
  -- Gerar o número da ordem
  NEW.order_number := 'OS-' || year_part || '-' || LPAD(sequence_num::text, 3, '0');
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para gerar número de ordem automaticamente
DROP TRIGGER IF EXISTS generate_order_number_trigger ON service_orders;
CREATE TRIGGER generate_order_number_trigger
  BEFORE INSERT ON service_orders
  FOR EACH ROW
  WHEN (NEW.order_number IS NULL OR NEW.order_number = '')
  EXECUTE FUNCTION generate_order_number();

-- Função para atualizar valor total baseado no serviço
CREATE OR REPLACE FUNCTION update_service_order_amount()
RETURNS trigger AS $$
BEGIN
  -- Atualizar valor total baseado no serviço selecionado
  SELECT price INTO NEW.total_amount
  FROM services
  WHERE id = NEW.service_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para atualizar valor total automaticamente
DROP TRIGGER IF EXISTS update_service_order_amount_trigger ON service_orders;
CREATE TRIGGER update_service_order_amount_trigger
  BEFORE INSERT OR UPDATE OF service_id ON service_orders
  FOR EACH ROW EXECUTE FUNCTION update_service_order_amount();