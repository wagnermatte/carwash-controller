/*
  # Fix user registration trigger conflict

  1. Changes
    - Remove the automatic user creation trigger that's causing conflicts
    - Let the application handle user profile creation manually
    - This prevents the "Database error saving new user" issue

  2. Security
    - Maintain all existing RLS policies
    - Keep manual user profile creation in the application
*/

-- Remove the problematic trigger that's causing conflicts
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Remove the trigger function as well
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Update the users table policies to ensure proper access
-- (These should already exist, but ensuring they're correct)

-- Ensure the insert policy for users table allows our manual creation
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON users;
CREATE POLICY "Enable insert for authenticated users"
  ON users
  FOR INSERT
  TO authenticated
  WITH CHECK (true);