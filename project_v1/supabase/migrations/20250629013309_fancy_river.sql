/*
  # Criar tabela de concessionárias

  1. Nova Tabela
    - `dealerships`
      - `id` (uuid, chave primária)
      - `name` (text, único, não nulo)
      - `address` (text, opcional)
      - `phone` (text, opcional)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Segurança
    - Habilitar RLS na tabela `dealerships`
    - Adicionar políticas para usuários autenticados
*/

CREATE TABLE IF NOT EXISTS dealerships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  address text,
  phone text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE dealerships ENABLE ROW LEVEL SECURITY;

-- Política para permitir que usuários autenticados leiam todas as concessionárias
CREATE POLICY "Users can read dealerships"
  ON dealerships
  FOR SELECT
  TO authenticated
  USING (true);

-- Política para permitir que apenas admins criem concessionárias
CREATE POLICY "Admins can create dealerships"
  ON dealerships
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.uid() = auth.users.id
      AND auth.users.raw_user_meta_data->>'role' = 'admin'
    )
  );

-- Política para permitir que apenas admins atualizem concessionárias
CREATE POLICY "Admins can update dealerships"
  ON dealerships
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.uid() = auth.users.id
      AND auth.users.raw_user_meta_data->>'role' = 'admin'
    )
  );