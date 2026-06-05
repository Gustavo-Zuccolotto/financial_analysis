import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import MembroKpiCards from '@/components/membro/MembroKpiCards'
import MembroHorasChart from '@/components/membro/MembroHorasChart'
import MembroProjetosTable from '@/components/membro/MembroProjetosTable'
import MembroLogoutButton from '@/components/membro/MembroLogoutButton'
import type { HorasMembroMes, Alocacao, Projeto } from '@/lib/types'

export default async function MembroPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: membro } = await supabase
    .from('membros').select('id, nome').eq('auth_user_id', user.id).single()
  if (!membro) redirect('/login')

  const ano = new Date().getFullYear()

  const [horasRes, alocacaoRes] = await Promise.all([
    supabase.from('v_horas_membro_mes')
      .select('*').eq('membro_id', membro.id).eq('ano', ano).order('mes'),
    supabase.from('alocacao')
      .select('*, projetos(codigo)')
      .eq('membro_id', membro.id)
      .order('data_inicio', { ascending: false }),
  ])

  const horasBruto = (horasRes.data ?? []) as HorasMembroMes[]
  const alocacoes  = (alocacaoRes.data ?? []) as (Alocacao & { projetos: { codigo: string } | null })[]

  // v_horas_membro_mes is per (member, project, month) — aggregate to per month for chart/KPIs
  const horasPorMes = new Map<string, HorasMembroMes>()
  for (const h of horasBruto) {
    const key = `${h.ano}-${h.mes}`
    const existing = horasPorMes.get(key)
    if (existing) {
      existing.horas_planejadas += h.horas_planejadas
      existing.horas_reais      += h.horas_reais
    } else {
      horasPorMes.set(key, { ...h })
    }
  }
  const horas = Array.from(horasPorMes.values()).sort((a, b) => a.mes - b.mes)

  const totalPlanejado = horas.reduce((s, h) => s + h.horas_planejadas, 0)
  const totalReal      = horas.reduce((s, h) => s + h.horas_reais,      0)

  const rows = alocacoes.map(a => ({
    alocacao: a as Alocacao,
    projeto:  { codigo: a.projetos?.codigo ?? '—' } as Pick<Projeto, 'codigo'>,
  }))

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm px-8 py-4 flex justify-between items-center">
        <h1 className="text-lg font-semibold text-gray-800">Olá, {membro.nome}</h1>
        <MembroLogoutButton />
      </header>
      <div className="max-w-4xl mx-auto p-8 space-y-6">
        <MembroKpiCards horasPlanejadas={totalPlanejado} horasReais={totalReal} />
        <MembroHorasChart data={horas} />
        <div>
          <h2 className="text-base font-medium text-gray-800 mb-3">Meus Projetos</h2>
          <MembroProjetosTable rows={rows} />
        </div>
      </div>
    </div>
  )
}
