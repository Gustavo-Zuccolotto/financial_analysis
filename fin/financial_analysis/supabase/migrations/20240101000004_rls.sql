-- Enable RLS on all tables
alter table public.empresas         enable row level security;
alter table public.contratos        enable row level security;
alter table public.projetos         enable row level security;
alter table public.membros          enable row level security;
alter table public.salarios_membros enable row level security;
alter table public.alocacao         enable row level security;
alter table public.clockify         enable row level security;

-- Reference tables: all authenticated users can read
create policy "leitura_empresas"  on public.empresas  for select to authenticated using (true);
create policy "leitura_contratos" on public.contratos for select to authenticated using (true);
create policy "leitura_projetos"  on public.projetos  for select to authenticated using (true);
create policy "leitura_membros"   on public.membros   for select to authenticated using (true);

-- salarios_membros: admin sees all, member sees own
create policy "selecao_salarios" on public.salarios_membros for select to authenticated
  using (public.is_admin() or membro_id = public.get_membro_id());

-- alocacao: admin sees all, member sees own
create policy "selecao_alocacao" on public.alocacao for select to authenticated
  using (public.is_admin() or membro_id = public.get_membro_id());

-- clockify: admin sees all, member sees own
create policy "selecao_clockify" on public.clockify for select to authenticated
  using (public.is_admin() or membro_id = public.get_membro_id());

-- Write access: admin only on all tables
create policy "escrita_empresas"   on public.empresas         for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "escrita_contratos"  on public.contratos        for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "escrita_projetos"   on public.projetos         for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "escrita_membros"    on public.membros          for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "escrita_salarios"   on public.salarios_membros for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "escrita_alocacao"   on public.alocacao         for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "escrita_clockify"   on public.clockify         for all to authenticated using (public.is_admin()) with check (public.is_admin());
