'use client'
import { useRouter, useSearchParams } from 'next/navigation'

interface Props {
  projetos:   { id: string; codigo: string }[]
  anos:       number[]
  selectedId: string
  ano:        number
}

export default function ProjetoSelector({ projetos, anos, selectedId, ano }: Props) {
  const router       = useRouter()
  const searchParams = useSearchParams()

  function navigate(newProjeto: string, newAno: number) {
    const params = new URLSearchParams(searchParams.toString())
    params.set('projeto', newProjeto)
    params.set('ano', String(newAno))
    router.push(`/admin?${params.toString()}`)
  }

  return (
    <div className="flex gap-4 items-end">
      <div>
        <label className="block text-xs text-gray-500 mb-1">Projeto</label>
        <select
          value={selectedId}
          onChange={e => navigate(e.target.value, ano)}
          className="border rounded px-3 py-1.5 text-sm"
        >
          {projetos.map(p => (
            <option key={p.id} value={p.id}>{p.codigo}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs text-gray-500 mb-1">Ano</label>
        <select
          value={ano}
          onChange={e => navigate(selectedId, parseInt(e.target.value))}
          className="border rounded px-3 py-1.5 text-sm"
        >
          {anos.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>
    </div>
  )
}
