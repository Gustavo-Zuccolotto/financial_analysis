import { createClient } from '@/lib/supabase/server'
import ContratoGauge from '@/components/admin/ContratoGauge'
import type { ConsumoContrato, Empresa } from '@/lib/types'

export default async function ContratosPage() {
  const supabase = await createClient()
  const [{ data: consumos }, { data: empresas }] = await Promise.all([
    supabase.from('v_consumo_contrato').select('*').order('data_inicio', { ascending: false }),
    supabase.from('empresas').select('id, nome, sigla'),
  ])

  const consumoList = (consumos  ?? []) as ConsumoContrato[]
  const empresaMap  = new Map((empresas ?? [] as Empresa[]).map(e => [e.id, e]))

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-800">Contratos</h2>
      {consumoList.length === 0 && (
        <p className="text-gray-500 text-sm">Nenhum contrato cadastrado.</p>
      )}
      <div className="grid grid-cols-3 gap-6">
        {consumoList.map(c => {
          const empresa = empresaMap.get(c.empresa_id)
          return (
            <div key={c.contrato_id} className="space-y-2">
              <p className="text-sm font-medium text-gray-700">
                {empresa?.sigla ?? '—'} — {c.area}
              </p>
              <p className="text-xs text-gray-400">
                {new Date(c.data_inicio).toLocaleDateString('pt-BR')} –{' '}
                {new Date(c.data_fim).toLocaleDateString('pt-BR')}
              </p>
              <ContratoGauge data={c} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
