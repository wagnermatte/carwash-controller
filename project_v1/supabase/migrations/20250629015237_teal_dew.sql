/*
  # Fix database structure migration

  1. New Business Structure
    - Create `wash_businesses` table for wash owners
    - Create `dealership_businesses` table for dealership owners
    - Update user roles to `wash_owner`, `dealership_owner`, `admin`

  2. Data Migration
    - Migrate existing dealerships to new structure
    - Create proper user ownership relationships
    - Update all foreign key references

  3. Security
    - Update all RLS policies for new structure
    - Maintain data integrity throughout migration
*/

-- Step 1: Drop all policies that depend on the role column
DROP POLICY IF EXISTS "Admins can read all users" ON users;
DROP POLICY IF EXISTS "Admins can manage all users" ON users;
DROP POLICY IF EXISTS "Users can read own data" ON users;
DROP POLICY IF EXISTS "Users can update own data" ON users;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON users;

-- Step 2: Drop policies on other tables that reference user roles
DROP POLICY IF EXISTS "Dealership users can read own vehicles" ON vehicles;
DROP POLICY IF EXISTS "Dealership users can manage own vehicles" ON vehicles;
DROP POLICY IF EXISTS "Wash team and admins can read all vehicles" ON vehicles;
DROP POLICY IF EXISTS "Wash team can update vehicle status" ON vehicles;
DROP POLICY IF EXISTS "Admins can manage all vehicles" ON vehicles;

DROP POLICY IF EXISTS "Dealership users can read own appointments" ON appointments;
DROP POLICY IF EXISTS "Dealership users can create appointments" ON appointments;
DROP POLICY IF EXISTS "Wash team and admins can read all appointments" ON appointments;
DROP POLICY IF EXISTS "Wash team can update appointment status" ON appointments;
DROP POLICY IF EXISTS "Admins can manage all appointments" ON appointments;

DROP POLICY IF EXISTS "Admins and wash_team can read all services" ON services;
DROP POLICY IF EXISTS "Admins and wash_team can manage services" ON services;
DROP POLICY IF EXISTS "Users can read active services" ON services;

DROP POLICY IF EXISTS "Dealership users can read own service orders" ON service_orders;
DROP POLICY IF EXISTS "Wash team and admins can read all service orders" ON service_orders;
DROP POLICY IF EXISTS "Wash team can create service orders" ON service_orders;
DROP POLICY IF EXISTS "Admins can manage all service orders" ON service_orders;

-- Step 3: Create new business tables first
CREATE TABLE IF NOT EXISTS wash_businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  business_name text NOT NULL,
  cnpj text UNIQUE NOT NULL,
  address text NOT NULL,
  phone text,
  email text,
  
  -- Horário de funcionamento
  opening_time time NOT NULL DEFAULT '08:00',
  closing_time time NOT NULL DEFAULT '18:00',
  working_days text[] NOT NULL DEFAULT ARRAY['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
  
  -- Capacidade operacional
  max_simultaneous_services integer NOT NULL DEFAULT 3,
  service_bay_count integer NOT NULL DEFAULT 2,
  
  -- Status e configurações
  is_active boolean DEFAULT true,
  accepts_appointments boolean DEFAULT true,
  auto_confirm_appointments boolean DEFAULT false,
  buffer_time_minutes integer DEFAULT 15,
  
  -- Dados bancários para recebimento
  bank_account text,
  pix_key text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS dealership_businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  business_name text NOT NULL,
  cnpj text UNIQUE NOT NULL,
  address text NOT NULL,
  phone text,
  email text,
  
  -- Informações específicas da concessionária
  brand text NOT NULL, -- Marca dos veículos (Honda, Toyota, etc.)
  authorized_dealer_code text,
  
  -- Configurações de operação
  is_active boolean DEFAULT true,
  preferred_wash_business_id uuid REFERENCES wash_businesses(id),
  
  -- Limites e configurações
  monthly_service_limit integer DEFAULT 100,
  credit_limit decimal(10,2) DEFAULT 5000.00,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Step 4: Create a mapping table to track old to new dealership IDs
CREATE TEMP TABLE dealership_mapping (
  old_dealership_id uuid,
  new_dealership_business_id uuid
);

-- Step 5: Migrate existing dealership data with proper owner assignment
DO $$
DECLARE
  dealership_record RECORD;
  new_dealership_id uuid;
  admin_user_id uuid;
  dealership_user_id uuid;
  auth_user_id uuid;
BEGIN
  -- Get an admin user to assign orphaned dealerships
  SELECT id INTO admin_user_id FROM users WHERE role = 'admin' LIMIT 1;
  
  -- If no admin exists, we need to create users in auth.users first
  IF admin_user_id IS NULL THEN
    -- Insert into auth.users first
    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      created_at,
      updated_at,
      raw_app_meta_data,
      raw_user_meta_data,
      is_super_admin,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      gen_random_uuid(),
      'authenticated',
      'authenticated',
      'migration@admin.temp',
      crypt('temp_password', gen_salt('bf')),
      now(),
      now(),
      now(),
      '{"provider": "email", "providers": ["email"]}',
      '{}',
      false,
      '',
      '',
      '',
      ''
    )
    RETURNING id INTO auth_user_id;
    
    -- Now insert into public.users
    INSERT INTO users (id, name, email, role, active)
    VALUES (
      auth_user_id,
      'Migration Admin',
      'migration@admin.temp',
      'admin',
      true
    )
    RETURNING id INTO admin_user_id;
  END IF;
  
  FOR dealership_record IN SELECT * FROM dealerships LOOP
    -- Try to find an existing dealership user for this dealership
    SELECT id INTO dealership_user_id 
    FROM users 
    WHERE dealership_id = dealership_record.id 
    AND role = 'dealership' 
    LIMIT 1;
    
    -- If no specific user found, create a new dealership owner
    IF dealership_user_id IS NULL THEN
      -- Insert into auth.users first
      INSERT INTO auth.users (
        instance_id,
        id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        created_at,
        updated_at,
        raw_app_meta_data,
        raw_user_meta_data,
        is_super_admin,
        confirmation_token,
        email_change,
        email_change_token_new,
        recovery_token
      ) VALUES (
        '00000000-0000-0000-0000-000000000000',
        gen_random_uuid(),
        'authenticated',
        'authenticated',
        'owner@' || LOWER(REPLACE(dealership_record.name, ' ', '')) || '.temp',
        crypt('temp_password', gen_salt('bf')),
        now(),
        now(),
        now(),
        '{"provider": "email", "providers": ["email"]}',
        '{}',
        false,
        '',
        '',
        '',
        ''
      )
      RETURNING id INTO auth_user_id;
      
      -- Now insert into public.users
      INSERT INTO users (
        id, 
        name, 
        email, 
        role, 
        active
      )
      VALUES (
        auth_user_id,
        'Owner of ' || dealership_record.name,
        'owner@' || LOWER(REPLACE(dealership_record.name, ' ', '')) || '.temp',
        'dealership',
        true
      )
      RETURNING id INTO dealership_user_id;
    END IF;
    
    -- Create dealership business record
    INSERT INTO dealership_businesses (
      business_name, 
      cnpj, 
      address, 
      phone, 
      email,
      brand,
      owner_id
    ) 
    VALUES (
      dealership_record.name,
      'TEMP_' || dealership_record.id::text,
      COALESCE(dealership_record.address, 'Endereço não informado'),
      dealership_record.phone,
      'contato@' || LOWER(REPLACE(dealership_record.name, ' ', '')) || '.com',
      'Multimarca',
      dealership_user_id
    ) 
    RETURNING id INTO new_dealership_id;
    
    -- Store the mapping for later use
    INSERT INTO dealership_mapping (old_dealership_id, new_dealership_business_id)
    VALUES (dealership_record.id, new_dealership_id);
    
    RAISE NOTICE 'Migrated dealership: % with owner: %', dealership_record.name, dealership_user_id;
  END LOOP;
END $$;

-- Step 6: Now we can safely update the enum type
ALTER TYPE user_role RENAME TO user_role_old;

CREATE TYPE user_role AS ENUM ('wash_owner', 'dealership_owner', 'admin');

-- Step 7: Update the role column
ALTER TABLE users ALTER COLUMN role DROP DEFAULT;
ALTER TABLE users ALTER COLUMN role TYPE user_role USING 
  CASE 
    WHEN role::text = 'wash_team' THEN 'wash_owner'::user_role
    WHEN role::text = 'dealership' THEN 'dealership_owner'::user_role
    WHEN role::text = 'admin' THEN 'admin'::user_role
    ELSE 'dealership_owner'::user_role
  END;
ALTER TABLE users ALTER COLUMN role SET DEFAULT 'dealership_owner';

-- Step 8: Drop the old enum type
DROP TYPE user_role_old;

-- Step 9: Update vehicles table using the mapping
UPDATE vehicles 
SET dealership_id = dm.new_dealership_business_id
FROM dealership_mapping dm
WHERE vehicles.dealership_id = dm.old_dealership_id;

-- Step 10: Update appointments table using the mapping
UPDATE appointments 
SET dealership_id = dm.new_dealership_business_id
FROM dealership_mapping dm
WHERE appointments.dealership_id = dm.old_dealership_id;

-- Step 11: Update service orders table using the mapping
UPDATE service_orders 
SET dealership_id = dm.new_dealership_business_id
FROM dealership_mapping dm
WHERE service_orders.dealership_id = dm.old_dealership_id;

-- Step 12: Now rename the columns and update constraints
-- First drop the old foreign key constraints
ALTER TABLE vehicles DROP CONSTRAINT IF EXISTS vehicles_dealership_id_fkey;
ALTER TABLE appointments DROP CONSTRAINT IF EXISTS appointments_dealership_id_fkey;
ALTER TABLE service_orders DROP CONSTRAINT IF EXISTS service_orders_dealership_id_fkey;

-- Rename dealership_id columns to dealership_business_id
ALTER TABLE vehicles RENAME COLUMN dealership_id TO dealership_business_id;
ALTER TABLE appointments RENAME COLUMN dealership_id TO dealership_business_id;
ALTER TABLE service_orders RENAME COLUMN dealership_id TO dealership_business_id;

-- Add new foreign key constraints
ALTER TABLE vehicles ADD CONSTRAINT vehicles_dealership_business_id_fkey 
  FOREIGN KEY (dealership_business_id) REFERENCES dealership_businesses(id) ON DELETE CASCADE;
ALTER TABLE appointments ADD CONSTRAINT appointments_dealership_business_id_fkey 
  FOREIGN KEY (dealership_business_id) REFERENCES dealership_businesses(id) ON DELETE CASCADE;
ALTER TABLE service_orders ADD CONSTRAINT service_orders_dealership_business_id_fkey 
  FOREIGN KEY (dealership_business_id) REFERENCES dealership_businesses(id) ON DELETE CASCADE;

-- Add wash_business_id columns
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS wash_business_id uuid REFERENCES wash_businesses(id);
ALTER TABLE service_orders ADD COLUMN IF NOT EXISTS wash_business_id uuid REFERENCES wash_businesses(id);

-- Remove dealership_id from users table
ALTER TABLE users DROP COLUMN IF EXISTS dealership_id;

-- Step 13: Drop old dealerships table
DROP TABLE IF EXISTS dealerships CASCADE;

-- Step 14: Enable RLS on new tables
ALTER TABLE wash_businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE dealership_businesses ENABLE ROW LEVEL SECURITY;

-- Step 15: Create RLS policies for new tables

-- Policies for wash_businesses
CREATE POLICY "Wash owners can manage own business"
  ON wash_businesses
  FOR ALL
  TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Public can read active wash businesses"
  ON wash_businesses
  FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Admins can manage all wash businesses"
  ON wash_businesses
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Policies for dealership_businesses
CREATE POLICY "Dealership owners can manage own business"
  ON dealership_businesses
  FOR ALL
  TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Wash owners can read dealership businesses"
  ON dealership_businesses
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'wash_owner'
    )
  );

CREATE POLICY "Admins can manage all dealership businesses"
  ON dealership_businesses
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Step 16: Recreate policies for existing tables with new role types

-- Policies for users table
CREATE POLICY "Users can read own data"
  ON users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own data"
  ON users
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Enable insert for authenticated users"
  ON users
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can manage all users"
  ON users
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users users_1
      WHERE users_1.id = auth.uid()
      AND users_1.role = 'admin'
    )
  );

-- Policies for vehicles
CREATE POLICY "Dealership owners can manage own vehicles"
  ON vehicles
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u
      JOIN dealership_businesses db ON db.owner_id = u.id
      WHERE u.id = auth.uid()
      AND u.role = 'dealership_owner'
      AND db.id = vehicles.dealership_business_id
    )
  );

CREATE POLICY "Wash owners can read and update vehicles"
  ON vehicles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'wash_owner'
    )
  );

CREATE POLICY "Wash owners can update vehicle status"
  ON vehicles
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'wash_owner'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'wash_owner'
    )
  );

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

-- Policies for appointments
CREATE POLICY "Dealership owners can manage own appointments"
  ON appointments
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u
      JOIN dealership_businesses db ON db.owner_id = u.id
      WHERE u.id = auth.uid()
      AND u.role = 'dealership_owner'
      AND db.id = appointments.dealership_business_id
    )
  );

CREATE POLICY "Wash owners can read and update appointments"
  ON appointments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'wash_owner'
    )
  );

CREATE POLICY "Wash owners can update appointment status"
  ON appointments
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'wash_owner'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'wash_owner'
    )
  );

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

-- Policies for services
CREATE POLICY "Wash owners can manage services"
  ON services
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'wash_owner'
    )
  );

CREATE POLICY "Users can read active services"
  ON services
  FOR SELECT
  TO authenticated
  USING (active = true);

CREATE POLICY "Admins can manage all services"
  ON services
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Policies for service orders
CREATE POLICY "Dealership owners can read own service orders"
  ON service_orders
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u
      JOIN dealership_businesses db ON db.owner_id = u.id
      WHERE u.id = auth.uid()
      AND u.role = 'dealership_owner'
      AND db.id = service_orders.dealership_business_id
    )
  );

CREATE POLICY "Wash owners can manage service orders"
  ON service_orders
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'wash_owner'
    )
  );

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

-- Step 17: Create CNPJ validation function
CREATE OR REPLACE FUNCTION validate_cnpj(cnpj_input text)
RETURNS boolean AS $$
BEGIN
  -- Remover caracteres não numéricos
  cnpj_input := regexp_replace(cnpj_input, '[^0-9]', '', 'g');
  
  -- Verificar se tem 14 dígitos
  IF length(cnpj_input) != 14 THEN
    RETURN false;
  END IF;
  
  -- Verificar se não são todos os dígitos iguais
  IF cnpj_input ~ '^(.)\1{13}$' THEN
    RETURN false;
  END IF;
  
  RETURN true;
END;
$$ LANGUAGE plpgsql;

-- Step 18: Add CNPJ validation constraints
ALTER TABLE wash_businesses ADD CONSTRAINT valid_cnpj_wash 
  CHECK (validate_cnpj(cnpj));

ALTER TABLE dealership_businesses ADD CONSTRAINT valid_cnpj_dealership 
  CHECK (validate_cnpj(cnpj));