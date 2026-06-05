import { apiGet } from '@/lib/api'
import ContratoGauge from '@/components/admin/ContratoGauge'
import type { ConsumoContrato } from '@/lib/types'

export default async function ContratosPage() {
  const contratos = await apiGet<(ConsumoContrato & { empresa_nome: string; empresa_sigla: string })[]>('/api/contratos')

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-800">Contratos</h2>
      {contratos.length === 0 && (
        <p className="text-gray-500 text-sm">Nenhum contrato cadastrado.</p>
      )}
      <div className="grid grid-cols-3 gap-6">
        {contratos.map(c => (
          <div key={c.contrato_id} className="space-y-2">
            <p className="text-sm font-medium text-gray-700">
              {c.empresa_sigla} — {c.area}
            </p>
            <p className="text-xs text-gray-400">
              {new Date(c.data_inicio).toLocaleDateString('pt-BR')} –{' '}
              {new Date(c.data_fim).toLocaleDateString('pt-BR')}
            </p>
            <ContratoGauge data={c} />
          </div>
        ))}
      </div>
    </div>
  )
}
