/*
  # Inserir dados de exemplo

  1. Dados de Exemplo
    - Concessionárias
    - Usuários de exemplo
    - Veículos de exemplo
    - Agendamentos de exemplo
    - Ordens de serviço de exemplo

  2. Observações
    - Os dados são inseridos apenas se não existirem
    - Senhas são hasheadas pelo Supabase Auth
*/

-- Inserir concessionárias de exemplo
INSERT INTO dealerships (id, name, address, phone) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 'Honda Premium', 'Av. Paulista, 1000 - São Paulo, SP', '(11) 3000-1000'),
  ('550e8400-e29b-41d4-a716-446655440002', 'Toyota Center', 'Rua Augusta, 500 - São Paulo, SP', '(11) 3000-2000'),
  ('550e8400-e29b-41d4-a716-446655440003', 'Ford Premium', 'Av. Faria Lima, 2000 - São Paulo, SP', '(11) 3000-3000'),
  ('550e8400-e29b-41d4-a716-446655440004', 'Chevrolet Plus', 'Rua Oscar Freire, 300 - São Paulo, SP', '(11) 3000-4000'),
  ('550e8400-e29b-41d4-a716-446655440005', 'Hyundai Motors', 'Av. Rebouças, 1500 - São Paulo, SP', '(11) 3000-5000')
ON CONFLICT (name) DO NOTHING;

-- Inserir veículos de exemplo
INSERT INTO vehicles (plate, model, brand, year, color, dealership_id, status) VALUES
  ('ABC-1234', 'Civic', 'Honda', 2023, 'Branco', '550e8400-e29b-41d4-a716-446655440001', 'available'),
  ('DEF-5678', 'Corolla', 'Toyota', 2022, 'Prata', '550e8400-e29b-41d4-a716-446655440002', 'in_service'),
  ('GHI-9012', 'Ka', 'Ford', 2021, 'Vermelho', '550e8400-e29b-41d4-a716-446655440003', 'completed'),
  ('JKL-3456', 'Onix', 'Chevrolet', 2023, 'Azul', '550e8400-e29b-41d4-a716-446655440004', 'available'),
  ('MNO-7890', 'HB20', 'Hyundai', 2022, 'Preto', '550e8400-e29b-41d4-a716-446655440005', 'in_service'),
  ('PQR-1357', 'Fit', 'Honda', 2023, 'Branco', '550e8400-e29b-41d4-a716-446655440001', 'available'),
  ('STU-2468', 'Yaris', 'Toyota', 2022, 'Cinza', '550e8400-e29b-41d4-a716-446655440002', 'available'),
  ('VWX-3691', 'EcoSport', 'Ford', 2021, 'Azul', '550e8400-e29b-41d4-a716-446655440003', 'completed'),
  ('YZA-4702', 'Tracker', 'Chevrolet', 2023, 'Branco', '550e8400-e29b-41d4-a716-446655440004', 'available'),
  ('BCD-5813', 'Creta', 'Hyundai', 2022, 'Vermelho', '550e8400-e29b-41d4-a716-446655440005', 'available')
ON CONFLICT (plate) DO NOTHING;