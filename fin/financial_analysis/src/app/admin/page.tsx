import { createClient } from '@/lib/supabase/server'
import KpiCards from '@/components/admin/KpiCards'
import HorasChart from '@/components/admin/HorasChart'
import CustoChart from '@/components/admin/CustoChart'
import ContratoGauge from '@/components/admin/ContratoGauge'
import AlocacaoTimeline from '@/components/admin/AlocacaoTimeline'
import ProjetoSelector from '@/components/admin/ProjetoSelector'
import type {
  Projeto, HorasProjetoMes, CustoProjetoMes,
  ConsumoContrato, AlocacaoTimeline as TAlocacaoTimeline,
  ResumoProjetoKpi,
} from '@/lib/types'

interface Props {
  searchParams: Promise<{ projeto?: string; ano?: string }>
}

export default async function AdminPage({ searchParams }: Props) {
  const { projeto: projetoId, ano: anoStr } = await searchParams
  const supabase = await createClient()
  const ano = anoStr ? parseInt(anoStr) : new Date().getFullYear()

  // Fetch projects including empresa_id + area for contract resolution
  const { data: projetos } = await supabase
    .from('projetos')
    .select('id, codigo, empresa_id, area')
    .order('codigo') as { data: Pick<Projeto, 'id' | 'codigo' | 'empresa_id' | 'area'>[] | null }

  const selectedId = projetoId ?? projetos?.[0]?.id

  if (!selectedId || !projetos?.length) {
    return <p className="text-gray-500">Nenhum projeto cadastrado.</p>
  }

  const selected = projetos.find(p => p.id === selectedId) ?? projetos[0]

  // Load all data in parallel
  const [kpiRes, horasRes, custoRes, timelineRes, contratoRes] = await Promise.all([
    supabase.rpc('get_resumo_projeto', { p_projeto_id: selected.id }),
    supabase.from('v_horas_projeto_mes')
      .select('*').eq('projeto_id', selected.id).eq('ano', ano).order('mes'),
    supabase.from('v_custo_projeto_mes')
      .select('*').eq('projeto_id', selected.id).eq('ano', ano).order('mes'),
    supabase.from('v_alocacao_timeline')
      .select('*').eq('projeto_id', selected.id),
    // Contract resolved by empresa_id + area (how contracts are keyed in the DB)
    supabase.from('v_consumo_contrato')
      .select('*')
      .eq('empresa_id', selected.empresa_id)
      .eq('area', selected.area)
      .filter('data_inicio', 'lte', `${ano}-12-31`)
      .filter('data_fim',    'gte', `${ano}-01-01`)
      .limit(1),
  ])

  const kpi      = (kpiRes.data?.[0]       ?? null) as ResumoProjetoKpi | null
  const horas    = (horasRes.data   ?? []) as HorasProjetoMes[]
  const custo    = (custoRes.data   ?? []) as CustoProjetoMes[]
  const timeline = (timelineRes.data ?? []) as TAlocacaoTimeline[]
  const contrato = (contratoRes.data?.[0] ?? null) as ConsumoContrato | null

  const anos = Array.from(
    { length: new Date().getFullYear() - 2022 },
    (_, i) => 2023 + i
  )

  return (
    <div className="space-y-6">
      <ProjetoSelector
        projetos={projetos}
        anos={anos}
        selectedId={selected.id}
        ano={ano}
      />

      {kpi && <KpiCards data={kpi} />}

      <div className="grid grid-cols-2 gap-6">
        <HorasChart data={horas} />
        <CustoChart data={custo} />
      </div>

      <div className="grid grid-cols-3 gap-6">
        <ContratoGauge data={contrato} />
        <div className="col-span-2">
          <AlocacaoTimeline data={timeline} />
        </div>
      </div>
    </div>
  )
}
