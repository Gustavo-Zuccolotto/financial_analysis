import type { Alocacao, Projeto } from '@/lib/types'

interface Row { alocacao: Alocacao; projeto: Pick<Projeto, 'codigo'> }

export default function MembroProjetosTable({ rows }: { rows: Row[] }) {
  if (!rows.length) return <p className="text-gray-500 text-sm">Sem projetos.</p>
  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
          <tr>
            <th className="px-4 py-3 text-left">Projeto</th>
            <th className="px-4 py-3 text-left">Início</th>
            <th className="px-4 py-3 text-left">Fim</th>
            <th className="px-4 py-3 text-right">Horas/sem</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.map(({ alocacao: a, projeto: p }) => (
            <tr key={a.id}>
              <td className="px-4 py-3 font-medium">{p.codigo}</td>
              <td className="px-4 py-3">{new Date(a.data_inicio).toLocaleDateString('pt-BR')}</td>
              <td className="px-4 py-3">
                {a.data_fim ? new Date(a.data_fim).toLocaleDateString('pt-BR') : 'Atual'}
              </td>
              <td className="px-4 py-3 text-right">{a.horas_semana}h</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
