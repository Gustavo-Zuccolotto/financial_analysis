'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Membro, Projeto } from '@/lib/types'

interface Props {
  membros:  Pick<Membro,  'id' | 'nome' | 'sigla'>[]
  projetos: Pick<Projeto, 'id' | 'codigo'>[]
  onSaved:  () => void
}

export default function AlocacaoForm({ membros, projetos, onSaved }: Props) {
  const [membroId,    setMembroId]    = useState('')
  const [projetoId,   setProjetoId]   = useState('')
  const [dataInicio,  setDataInicio]  = useState('')
  const [dataFim,     setDataFim]     = useState('')
  const [horasSemana, setHorasSemana] = useState(20)
  const [loading,     setLoading]     = useState(false)
  const [msg,         setMsg]         = useState<string | null>(null)
  const supabase = createClient()
  const router   = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setMsg(null)
    const { data: { session } } = await supabase.auth.getSession()
    const token = session?.access_token ?? ''
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'
    const res = await fetch(`${apiUrl}/api/alocacao`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        membro_id:    membroId,
        projeto_id:   projetoId,
        data_inicio:  dataInicio,
        data_fim:     dataFim || null,
        horas_semana: horasSemana,
      }),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Erro desconhecido' }))
      setMsg('Erro ao salvar: ' + (err.error ?? 'Erro desconhecido'))
      setLoading(false)
      return
    }
    setLoading(false)
    setMsg('Alocação salva com sucesso.')
    onSaved()
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-4 max-w-lg">
      <h3 className="text-base font-medium text-gray-800">Nova Alocação</h3>
      <div>
        <label htmlFor="membro" className="block text-sm font-medium text-gray-700">Membro</label>
        <select id="membro" value={membroId} onChange={e => setMembroId(e.target.value)} required
          className="mt-1 w-full border rounded px-3 py-2 text-sm">
          <option value="">Selecione...</option>
          {membros.map(m => <option key={m.id} value={m.id}>{m.nome} ({m.sigla})</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="projeto" className="block text-sm font-medium text-gray-700">Projeto</label>
        <select id="projeto" value={projetoId} onChange={e => setProjetoId(e.target.value)} required
          className="mt-1 w-full border rounded px-3 py-2 text-sm">
          <option value="">Selecione...</option>
          {projetos.map(p => <option key={p.id} value={p.id}>{p.codigo}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="inicio" className="block text-sm font-medium text-gray-700">Início</label>
          <input id="inicio" type="date" value={dataInicio} onChange={e => setDataInicio(e.target.value)} required
            className="mt-1 w-full border rounded px-3 py-2 text-sm" />
        </div>
        <div>
          <label htmlFor="fim" className="block text-sm font-medium text-gray-700">Fim (opcional)</label>
          <input id="fim" type="date" value={dataFim} onChange={e => setDataFim(e.target.value)}
            className="mt-1 w-full border rounded px-3 py-2 text-sm" />
        </div>
      </div>
      <div>
        <label htmlFor="horas" className="block text-sm font-medium text-gray-700">Horas/semana</label>
        <input id="horas" type="number" min={1} max={40} value={horasSemana}
          onChange={e => setHorasSemana(parseInt(e.target.value, 10))} required
          className="mt-1 w-full border rounded px-3 py-2 text-sm" />
      </div>
      {msg && <p className="text-sm text-gray-600">{msg}</p>}
      <button type="submit" disabled={loading}
        className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
        {loading ? 'Salvando...' : 'Salvar'}
      </button>
    </form>
  )
}
