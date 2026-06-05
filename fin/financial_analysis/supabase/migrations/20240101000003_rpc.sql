-- get_resumo_projeto: all KPIs for a project in one RPC call
-- Returns totals across all time for the given project
create or replace function get_resumo_projeto(p_projeto_id uuid)
returns table (
  total_horas_planejadas  numeric,
  total_horas_reais       numeric,
  desvio_percentual       numeric,
  total_custo_planejado   numeric,
  total_custo_real        numeric,
  consumo_contrato_percentual numeric
)
language plpgsql stable security invoker as $$
declare
  v_empresa_id uuid;
  v_area       text;
begin
  select empresa_id, area into v_empresa_id, v_area
  from public.projetos where id = p_projeto_id;

  return query
  select
    coalesce(sum(h.horas_planejadas), 0)::numeric,
    coalesce(sum(h.horas_reais), 0)::numeric,
    case when coalesce(sum(h.horas_planejadas), 0) > 0
      then round(
        (coalesce(sum(h.horas_reais), 0) - sum(h.horas_planejadas))
        / sum(h.horas_planejadas) * 100, 2)
      else 0
    end::numeric,
    coalesce(sum(c.custo_planejado), 0)::numeric,
    coalesce(sum(c.custo_real), 0)::numeric,
    (select vc.percentual_consumido
     from public.v_consumo_contrato vc
     where vc.empresa_id = v_empresa_id
       and vc.area = v_area
       and current_date between vc.data_inicio and vc.data_fim
     limit 1)::numeric
  from public.v_horas_projeto_mes h
  full outer join public.v_custo_projeto_mes c
    on c.projeto_id = h.projeto_id and c.ano = h.ano and c.mes = h.mes
  where coalesce(h.projeto_id, c.projeto_id) = p_projeto_id;
end;
$$;

-- get_contrato_por_projeto: resolve which contract covers a project on a given date
create or replace function get_contrato_por_projeto(
  p_projeto_id uuid,
  p_data       date default current_date
)
returns table (
  contrato_id  uuid,
  valor_cota   numeric,
  horas_semana integer,
  data_inicio  date,
  data_fim     date
)
language plpgsql stable security invoker as $$
begin
  return query
  select c.id, c.valor_cota, c.horas_semana, c.data_inicio, c.data_fim
  from public.contratos c
  join public.projetos p on p.empresa_id = c.empresa_id and p.area = c.area
  where p.id = p_projeto_id
    and p_data between c.data_inicio and c.data_fim
  limit 1;
end;
$$;
