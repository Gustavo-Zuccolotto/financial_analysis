import { createClient } from '@/lib/supabase/server'
import KpiCards from '@/components/admin/KpiCards'
import HorasChart from '@/components/admin/HorasChart'
import CustoChart from '@/components/admin/CustoChart'
import ContratoGauge from '@/components/admin/ContratoGauge'
import AlocacaoTimeline from '@/components/admin/AlocacaoTimeline'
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

  // Load project list for selector
  const { data: projetos } = await supabase
    .from('projetos')
    .select('id, codigo')
    .order('codigo') as { data: Pick<Projeto, 'id' | 'codigo'>[] | null }

  const selectedId = projetoId ?? projetos?.[0]?.id

  if (!selectedId || !projetos?.length) {
    return <p className="text-gray-500">Nenhum projeto cadastrado.</p>
  }

  // Load all data in parallel
  const [kpiRes, horasRes, custoRes, timelineRes, contratoRes] = await Promise.all([
    supabase.rpc('get_resumo_projeto', { p_projeto_id: selectedId }),
    supabase.from('v_horas_projeto_mes')
      .select('*').eq('projeto_id', selectedId).eq('ano', ano).order('mes'),
    supabase.from('v_custo_projeto_mes')
      .select('*').eq('projeto_id', selectedId).eq('ano', ano).order('mes'),
    supabase.from('v_alocacao_timeline')
      .select('*').eq('projeto_id', selectedId),
    supabase.from('v_consumo_contrato')
      .select('*')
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
      {/* Selectors */}
      <div className="flex gap-4 items-end">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Projeto</label>
          <form method="GET">
            <select name="projeto" defaultValue={selectedId}
              onChange={e => e.target.form?.submit()}
              className="border rounded px-3 py-1.5 text-sm">
              {projetos.map(p => (
                <option key={p.id} value={p.id}>{p.codigo}</option>
              ))}
            </select>
            <input type="hidden" name="ano" value={ano} />
          </form>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Ano</label>
          <form method="GET">
            <select name="ano" defaultValue={ano}
              onChange={e => e.target.form?.submit()}
              className="border rounded px-3 py-1.5 text-sm">
              {anos.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
            <input type="hidden" name="projeto" value={selectedId} />
          </form>
        </div>
      </div>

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
