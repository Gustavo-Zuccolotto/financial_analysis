import { createClient } from '@/lib/supabase/server'
import type { Empresa, ConsumoContrato } from '@/lib/types'

export default async function EmpresasPage() {
  const supabase = await createClient()
  const [{ data: empresas }, { data: consumos }] = await Promise.all([
    supabase.from('empresas').select('*').order('nome'),
    supabase.from('v_consumo_contrato').select('*'),
  ])

  const empresaList  = (empresas  ?? []) as Empresa[]
  const consumoList  = (consumos  ?? []) as ConsumoContrato[]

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
            {empresaList.map(e => {
              const contratos  = consumoList.filter(c => c.empresa_id === e.id)
              const totalGasto = contratos.reduce((s, c) => s + c.total_gasto, 0)
              const totalCota  = contratos.reduce((s, c) => s + c.valor_cota,  0)
              return (
                <tr key={e.id}>
                  <td className="px-4 py-3 font-mono font-medium">{e.sigla}</td>
                  <td className="px-4 py-3">{e.nome}</td>
                  <td className="px-4 py-3 text-right">{contratos.length}</td>
                  <td className="px-4 py-3 text-right">
                    {totalCota > 0
                      ? `${((totalGasto / totalCota) * 100).toFixed(1)}%`
                      : '—'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
