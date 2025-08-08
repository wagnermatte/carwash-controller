/*
  # Criar tabela de serviços

  1. Nova Tabela
    - `services`
      - `id` (uuid, chave primária)
      - `name` (text, único, não nulo)
      - `description` (text, opcional)
      - `price` (decimal, não nulo)
      - `duration` (integer, em minutos)
      - `category` (enum: basic, complete, premium)
      - `active` (boolean, padrão true)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Segurança
    - Habilitar RLS na tabela `services`
    - Adicionar políticas baseadas em roles
*/

-- Criar enum para categorias de serviço
DO $$ BEGIN
  CREATE TYPE service_category AS ENUM ('basic', 'complete', 'premium');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text,
  price decimal(10,2) NOT NULL DEFAULT 0.00,
  duration integer NOT NULL DEFAULT 30,
  category service_category NOT NULL DEFAULT 'basic',
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE services ENABLE ROW LEVEL SECURITY;

-- Política para todos os usuários autenticados lerem serviços ativos
CREATE POLICY "Users can read active services"
  ON services
  FOR SELECT
  TO authenticated
  USING (active = true);

-- Política para admins e wash_team lerem todos os serviços
CREATE POLICY "Admins and wash_team can read all services"
  ON services
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('admin', 'wash_team')
    )
  );

-- Política para admins e wash_team gerenciarem serviços
CREATE POLICY "Admins and wash_team can manage services"
  ON services
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('admin', 'wash_team')
    )
  );

-- Inserir serviços padrão
INSERT INTO services (name, description, price, duration, category) VALUES
  ('Lavagem Simples', 'Lavagem externa básica com sabão neutro', 25.00, 30, 'basic'),
  ('Lavagem Completa', 'Lavagem externa e interna com aspiração', 45.00, 60, 'complete'),
  ('Lavagem Premium', 'Lavagem completa + enceramento + pneu pretinho', 80.00, 90, 'premium'),
  ('Apenas Aspiração', 'Limpeza interna com aspiração profissional', 20.00, 20, 'basic'),
  ('Higienização Interna', 'Limpeza profunda dos bancos e carpetes', 60.00, 75, 'complete')
ON CONFLICT (name) DO NOTHING;