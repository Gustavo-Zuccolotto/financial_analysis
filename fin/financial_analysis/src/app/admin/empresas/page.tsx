import { apiGet } from '@/lib/api'
import type { Empresa } from '@/lib/types'

export default async function EmpresasPage() {
  const empresas = await apiGet<(Empresa & { contratos_count: number; consumo_percentual: number })[]>('/api/empresas')

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-800">Empresas</h2>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3 text-left">Sigla</th>
              <th className="px-4 py-3 text-left">Nome</th>
              <th className="px-4 py-3 text-right">Contratos ativos</th>
              <th className="px-4 py-3 text-right">Consumo total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {empresas.map(e => (
              <tr key={e.id}>
                <td className="px-4 py-3 font-mono font-medium">{e.sigla}</td>
                <td className="px-4 py-3">{e.nome}</td>
                <td className="px-4 py-3 text-right">{e.contratos_count}</td>
                <td className="px-4 py-3 text-right">
                  {e.consumo_percentual > 0
                    ? `${e.consumo_percentual.toFixed(1)}%`
                    : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
