import { apiGet } from '@/lib/api'
import KpiCards from '@/components/admin/KpiCards'
import HorasChart from '@/components/admin/HorasChart'
import CustoChart from '@/components/admin/CustoChart'
import ContratoGauge from '@/components/admin/ContratoGauge'
import AlocacaoTimeline from '@/components/admin/AlocacaoTimeline'
import ProjetoSelector from '@/components/admin/ProjetoSelector'
import type { DashboardResponse } from '@/lib/types'

interface Props {
  searchParams: Promise<{ projeto?: string; ano?: string }>
}

export default async function AdminPage({ searchParams }: Props) {
  const { projeto: projetoId, ano: anoStr } = await searchParams
  const ano = anoStr ? parseInt(anoStr) : new Date().getFullYear()

  const projetos = await apiGet<{ id: string; codigo: string; empresa_id: string; area: string }[]>('/api/projects')

  const selectedId = projetoId ?? projetos[0]?.id

  if (!selectedId || !projetos.length) {
    return <p className="text-gray-500">Nenhum projeto cadastrado.</p>
  }

  const selected = projetos.find(p => p.id === selectedId) ?? projetos[0]

  const data = await apiGet<DashboardResponse>(`/api/dashboard?projectId=${selected.id}&year=${ano}`)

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

      {data.kpi && <KpiCards data={data.kpi} />}

      <div className="grid grid-cols-2 gap-6">
        <HorasChart data={data.horas} />
        <CustoChart data={data.custo} />
      </div>

      <div className="grid grid-cols-3 gap-6">
        <ContratoGauge data={data.contrato} />
        <div className="col-span-2">
          <AlocacaoTimeline data={data.timeline} />
        </div>
      </div>
    </div>
  )
}
