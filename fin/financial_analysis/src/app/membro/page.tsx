import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { apiGet } from '@/lib/api'
import MembroKpiCards from '@/components/membro/MembroKpiCards'
import MembroHorasChart from '@/components/membro/MembroHorasChart'
import MembroProjetosTable from '@/components/membro/MembroProjetosTable'
import MembroLogoutButton from '@/components/membro/MembroLogoutButton'
import type { MemberDashboardResponse, Alocacao, Projeto } from '@/lib/types'

interface Props {
  searchParams: Promise<{ ano?: string }>
}

export default async function MembroPage({ searchParams }: Props) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { ano: anoStr } = await searchParams
  const ano = anoStr ? parseInt(anoStr) : new Date().getFullYear()

  const data = await apiGet<MemberDashboardResponse>(`/api/member-dashboard?year=${ano}`)

  const totalPlanejado = data.horas.reduce((s, h) => s + h.horas_planejadas, 0)
  const totalReal      = data.horas.reduce((s, h) => s + h.horas_reais, 0)

  const rows = data.alocacoes.map(a => ({
    alocacao: a as Alocacao,
    projeto:  { codigo: a.projeto_codigo } as Pick<Projeto, 'codigo'>,
  }))

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <h1 className="text-lg font-semibold text-gray-800">Olá, {data.membro.nome}</h1>
        <MembroLogoutButton />
      </header>
      <div className="max-w-4xl mx-auto p-8 space-y-6">
        <MembroKpiCards horasPlanejadas={totalPlanejado} horasReais={totalReal} />
        <MembroHorasChart data={data.horas} />
        <div>
          <h2 className="text-base font-medium text-gray-800 mb-3">Meus Projetos</h2>
          <MembroProjetosTable rows={rows} />
        </div>
      </div>
    </div>
  )
}
