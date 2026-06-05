'use client'
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts'
import type { ConsumoContrato } from '@/lib/types'

const BRL = (v: number) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`

export default function ContratoGauge({ data }: { data: ConsumoContrato | null }) {
  if (!data) {
    return (
      <div className="bg-white rounded-lg shadow p-5 flex items-center justify-center h-40">
        <p className="text-gray-400 text-sm">Sem contrato</p>
      </div>
    )
  }

  const pct  = data.percentual_consumido
  const fill = pct >= 90 ? '#ef4444' : pct >= 70 ? '#f59e0b' : '#10b981'

  return (
    <div className="bg-white rounded-lg shadow p-5">
      <h3 className="text-sm font-medium text-gray-700 mb-2">Consumo do Contrato ({data.area})</h3>
      <div className="relative">
        <ResponsiveContainer width="100%" height={160}>
          <RadialBarChart
            innerRadius="70%" outerRadius="100%"
            data={[{ value: pct, fill }]}
            startAngle={180} endAngle={0}
          >
            <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
            <RadialBar dataKey="value" cornerRadius={4} background />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
          <span className="text-2xl font-bold" style={{ color: fill }}>
            {pct.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}%
          </span>
        </div>
      </div>
      <div className="flex justify-between text-xs text-gray-500 mt-2">
        <span>Gasto: {BRL(data.total_gasto)}</span>
        <span>Cota: {BRL(data.valor_cota)}</span>
      </div>
    </div>
  )
}
