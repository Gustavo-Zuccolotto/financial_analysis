-- get_membro_id: maps the current auth user to their membros.id
-- security definer so it can always read the membros table
create or replace function get_membro_id()
returns uuid language sql stable security definer
set search_path = ''
as $$
  select id from public.membros where auth_user_id = auth.uid()
$$;

-- is_admin: returns true if the current auth user is an admin
create or replace function is_admin()
returns boolean language sql stable security definer
set search_path = ''
as $$
  select coalesce(
    (select is_admin from public.membros where auth_user_id = auth.uid()),
    false
  )
$$;

-- v_horas_projeto_mes: planned vs real hours per project per calendar month
-- Planned hours = sum of (horas_semana × active_days_in_month / 7) for each allocation
-- Real hours = sum of Clockify entries for that project + month
create or replace view v_horas_projeto_mes
with (security_invoker = on) as
with meses as (
  select generate_series(
    date_trunc('month', '2023-01-01'::date),
    date_trunc('month', current_date),
    '1 month'::interval
  )::date as mes_inicio
),
alocacao_expandida as (
  select
    a.projeto_id,
    m.mes_inicio,
    a.horas_semana,
    greatest(
      (
        least(coalesce(a.data_fim, current_date),
              (m.mes_inicio + interval '1 month' - interval '1 day')::date)
        - greatest(a.data_inicio, m.mes_inicio) + 1
      )::numeric, 0
    ) as dias_ativos
  from alocacao a
  cross join meses m
  where a.data_inicio <= (m.mes_inicio + interval '1 month' - interval '1 day')::date
    and (a.data_fim is null or a.data_fim >= m.mes_inicio)
),
horas_plan as (
  select
    projeto_id,
    extract(year  from mes_inicio)::int as ano,
    extract(month from mes_inicio)::int as mes,
    round(sum(horas_semana * dias_ativos / 7.0), 2) as horas_planejadas
  from alocacao_expandida
  group by projeto_id, mes_inicio
),
horas_real as (
  select
    projeto_id,
    extract(year  from data)::int as ano,
    extract(month from data)::int as mes,
    round(sum(horas_reais), 2) as horas_reais
  from clockify
  group by projeto_id, ano, mes
)
select
  hp.projeto_id,
  hp.ano,
  hp.mes,
  hp.horas_planejadas,
  coalesce(hr.horas_reais, 0) as horas_reais
from horas_plan hp
left join horas_real hr
  on  hp.projeto_id = hr.projeto_id
  and hp.ano        = hr.ano
  and hp.mes        = hr.mes;

-- v_custo_projeto_mes: planned vs real cost (BRL) per project per month
-- Salary is resolved by finding the latest salarios_membros row with data_inicio <= 15th of the month
create or replace view v_custo_projeto_mes
with (security_invoker = on) as
with meses as (
  select generate_series(
    date_trunc('month', '2023-01-01'::date),
    date_trunc('month', current_date),
    '1 month'::interval
  )::date as mes_inicio
),
alocacao_com_custo as (
  select
    a.projeto_id,
    m.mes_inicio,
    a.horas_semana,
    greatest(
      (
        least(coalesce(a.data_fim, current_date),
              (m.mes_inicio + interval '1 month' - interval '1 day')::date)
        - greatest(a.data_inicio, m.mes_inicio) + 1
      )::numeric, 0
    ) as dias_ativos,
    -- salary valid on the 15th of the month
    (select sm.custo_hora from salarios_membros sm
     where sm.membro_id = a.membro_id
       and sm.data_inicio <= (m.mes_inicio + interval '14 days')::date
     order by sm.data_inicio desc limit 1) as custo_hora
  from alocacao a
  cross join meses m
  where a.data_inicio <= (m.mes_inicio + interval '1 month' - interval '1 day')::date
    and (a.data_fim is null or a.data_fim >= m.mes_inicio)
),
custo_plan as (
  select
    projeto_id,
    extract(year  from mes_inicio)::int as ano,
    extract(month from mes_inicio)::int as mes,
    round(sum(horas_semana * dias_ativos / 7.0 * coalesce(custo_hora, 0)), 2) as custo_planejado
  from alocacao_com_custo
  group by projeto_id, mes_inicio
),
clockify_com_custo as (
  select
    c.projeto_id,
    c.data,
    c.horas_reais,
    coalesce(sm.custo_hora, 0) as custo_hora
  from clockify c
  left join lateral (
    select custo_hora from salarios_membros sm
    where sm.membro_id = c.membro_id and sm.data_inicio <= c.data
    order by sm.data_inicio desc limit 1
  ) sm on true
),
custo_real as (
  select
    projeto_id,
    extract(year  from data)::int as ano,
    extract(month from data)::int as mes,
    round(sum(horas_reais * custo_hora), 2) as custo_real
  from clockify_com_custo
  group by projeto_id, ano, mes
)
select
  cp.projeto_id,
  cp.ano,
  cp.mes,
  cp.custo_planejado,
  coalesce(cr.custo_real, 0) as custo_real
from custo_plan cp
left join custo_real cr
  on  cp.projeto_id = cr.projeto_id
  and cp.ano        = cr.ano
  and cp.mes        = cr.mes;

-- v_consumo_contrato: budget consumption per active contract
create or replace view v_consumo_contrato
with (security_invoker = on) as
select
  c.id as contrato_id,
  c.empresa_id,
  c.area,
  c.data_inicio,
  c.data_fim,
  c.valor_cota,
  coalesce(gasto.total_gasto, 0) as total_gasto,
  case when c.valor_cota > 0
    then round(coalesce(gasto.total_gasto, 0) / c.valor_cota * 100, 2)
    else 0
  end as percentual_consumido
from contratos c
left join lateral (
  select sum(ck.horas_reais * coalesce(sm.custo_hora, 0)) as total_gasto
  from clockify ck
  join projetos p on p.id = ck.projeto_id
  left join lateral (
    select custo_hora from salarios_membros sm
    where sm.membro_id = ck.membro_id and sm.data_inicio <= ck.data
    order by sm.data_inicio desc limit 1
  ) sm on true
  where p.empresa_id = c.empresa_id
    and p.area       = c.area
    and ck.data between c.data_inicio and c.data_fim
) gasto on true;

-- v_alocacao_timeline: member allocation windows per project (for Gantt chart)
create or replace view v_alocacao_timeline
with (security_invoker = on) as
select
  a.id,
  a.projeto_id,
  a.membro_id,
  mb.nome  as membro_nome,
  mb.sigla as membro_sigla,
  a.data_inicio,
  coalesce(a.data_fim, current_date) as data_fim,
  a.horas_semana
from alocacao a
join membros mb on mb.id = a.membro_id;

-- v_horas_membro_mes: per member per project per month — used by member dashboard
-- RLS on underlying alocacao/clockify tables automatically restricts to own rows
create or replace view v_horas_membro_mes
with (security_invoker = on) as
with meses as (
  select generate_series(
    date_trunc('month', '2023-01-01'::date),
    date_trunc('month', current_date),
    '1 month'::interval
  )::date as mes_inicio
),
alocacao_expandida as (
  select
    a.membro_id,
    a.projeto_id,
    m.mes_inicio,
    a.horas_semana,
    greatest(
      (
        least(coalesce(a.data_fim, current_date),
              (m.mes_inicio + interval '1 month' - interval '1 day')::date)
        - greatest(a.data_inicio, m.mes_inicio) + 1
      )::numeric, 0
    ) as dias_ativos
  from alocacao a
  cross join meses m
  where a.data_inicio <= (m.mes_inicio + interval '1 month' - interval '1 day')::date
    and (a.data_fim is null or a.data_fim >= m.mes_inicio)
),
horas_plan as (
  select
    membro_id, projeto_id,
    extract(year  from mes_inicio)::int as ano,
    extract(month from mes_inicio)::int as mes,
    round(sum(horas_semana * dias_ativos / 7.0), 2) as horas_planejadas
  from alocacao_expandida
  group by membro_id, projeto_id, mes_inicio
),
horas_real as (
  select
    membro_id, projeto_id,
    extract(year  from data)::int as ano,
    extract(month from data)::int as mes,
    round(sum(horas_reais), 2) as horas_reais
  from clockify
  group by membro_id, projeto_id, ano, mes
)
select
  hp.membro_id,
  hp.projeto_id,
  coalesce(p.codigo, hp.projeto_id::text) as projeto_codigo,
  hp.ano,
  hp.mes,
  hp.horas_planejadas,
  coalesce(hr.horas_reais, 0) as horas_reais
from horas_plan hp
left join projetos p on p.id = hp.projeto_id
left join horas_real hr
  on  hp.membro_id  = hr.membro_id
  and hp.projeto_id = hr.projeto_id
  and hp.ano        = hr.ano
  and hp.mes        = hr.mes;
