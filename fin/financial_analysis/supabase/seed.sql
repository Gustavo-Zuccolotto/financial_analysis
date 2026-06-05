-- Seed data for local development
-- Note: auth.users rows must be created manually via Supabase Auth UI or CLI before linking membros.auth_user_id

-- Company
insert into public.empresas (id, nome, sigla) values
  ('11111111-0000-0000-0000-000000000001', 'Landis+Gyr', 'L');

-- Contract (covers all of 2024)
insert into public.contratos (id, empresa_id, area, data_inicio, data_fim, valor_cota, horas_semana) values
  ('22222222-0000-0000-0000-000000000001',
   '11111111-0000-0000-0000-000000000001',
   'P&D', '2024-01-01', '2024-12-31', 120000.00, 20);

-- Projects
insert into public.projetos (id, codigo, empresa_id, area) values
  ('33333333-0000-0000-0000-000000000001', 'L001', '11111111-0000-0000-0000-000000000001', 'P&D'),
  ('33333333-0000-0000-0000-000000000002', 'L002', '11111111-0000-0000-0000-000000000001', 'P&D');

-- Members (auth_user_id left null — will be linked after auth users are created)
insert into public.membros (id, sigla, nome, is_admin) values
  ('44444444-0000-0000-0000-000000000001', 'ADM', 'Administrador', true),
  ('44444444-0000-0000-0000-000000000002', 'MBR', 'Membro Exemplo', false);

-- Salary for the regular member
insert into public.salarios_membros (membro_id, data_inicio, salario, custo_hora) values
  ('44444444-0000-0000-0000-000000000002', '2024-01-01', 8000.00, 62.50);

-- Allocation: member active on L001 all of 2024 (20h/week)
insert into public.alocacao (membro_id, projeto_id, data_inicio, data_fim, horas_semana) values
  ('44444444-0000-0000-0000-000000000002',
   '33333333-0000-0000-0000-000000000001',
   '2024-01-01', '2024-12-31', 20);

-- Clockify entries: Jan–Apr 2024
insert into public.clockify (membro_id, projeto_id, data, horas_reais) values
  ('44444444-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000001', '2024-01-15', 8.5),
  ('44444444-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000001', '2024-01-22', 7.0),
  ('44444444-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000001', '2024-02-12', 9.0),
  ('44444444-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000001', '2024-02-26', 8.0),
  ('44444444-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000001', '2024-03-08', 6.5),
  ('44444444-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000001', '2024-03-19', 7.5),
  ('44444444-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000001', '2024-04-03', 8.0);
