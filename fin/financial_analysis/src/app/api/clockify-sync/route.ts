import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const CLOCKIFY_BASE = 'https://api.clockify.me/api/v1'

function parseDuration(iso: string): number {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?/)
  if (!match) return 0
  const h = parseFloat(match[1] || '0')
  const m = parseFloat(match[2] || '0')
  const s = parseFloat(match[3] || '0')
  return h + m / 60 + s / 3600
}

export async function POST() {
  const apiKey      = process.env.CLOCKIFY_API_KEY
  const workspaceId = process.env.CLOCKIFY_WORKSPACE_ID

  if (!apiKey || !workspaceId) {
    return NextResponse.json(
      { error: 'CLOCKIFY_API_KEY ou CLOCKIFY_WORKSPACE_ID não configurados.' },
      { status: 500 }
    )
  }

  const supabase = await createClient()

  const { data: membros  } = await supabase.from('membros').select('id, clockify_user_id')
  const { data: projetos } = await supabase.from('projetos').select('id, clockify_project_id')

  const membroMap  = new Map(membros?.map(m => [m.clockify_user_id,  m.id]) ?? [])
  const projetoMap = new Map(projetos?.map(p => [p.clockify_project_id, p.id]) ?? [])

  const start = new Date()
  start.setDate(start.getDate() - 90)

  const res = await fetch(
    `${CLOCKIFY_BASE}/workspaces/${workspaceId}/time-entries?start=${start.toISOString()}&page-size=500`,
    { headers: { 'X-Api-Key': apiKey } }
  )

  if (!res.ok) {
    return NextResponse.json({ error: 'Erro ao buscar dados do Clockify.' }, { status: 502 })
  }

  const entries: Record<string, unknown>[] = await res.json()

  const rows = entries
    .filter(e =>
      e.timeInterval && (e.timeInterval as Record<string, unknown>).duration &&
      membroMap.has(e.userId as string) &&
      projetoMap.has(e.projectId as string)
    )
    .map(e => {
      const interval = e.timeInterval as Record<string, string>
      return {
        clockify_entry_id: e.id as string,
        membro_id:         membroMap.get(e.userId as string)!,
        projeto_id:        projetoMap.get(e.projectId as string)!,
        data:              interval.start.slice(0, 10),
        horas_reais:       Math.round(parseDuration(interval.duration) * 100) / 100,
      }
    })

  if (rows.length === 0) {
    return NextResponse.json({ synced: 0, message: 'Nenhuma entrada correspondente encontrada.' })
  }

  const { error, count } = await supabase
    .from('clockify')
    .upsert(rows, { onConflict: 'clockify_entry_id', count: 'exact' })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ synced: count, timestamp: new Date().toISOString() })
}
