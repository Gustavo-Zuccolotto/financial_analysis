'use client'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import type { CustoProjetoMes } from '@/lib/types'

const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']
const BRL   = (v: number) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`

export default function CustoChart({ data }: { data: CustoProjetoMes[] }) {
  const chartData = data.map(d => ({
    name:        `${MESES[d.mes - 1]}/${d.ano}`,
    'Planejado': d.custo_planejado,
    'Real':      d.custo_real,
  }))

  return (
    <div className="bg-white rounded-lg shadow p-5">
      <h3 className="text-sm font-medium text-gray-700 mb-4">Custo Planejado vs Real (R$)</h3>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
          <YAxis tickFormatter={v => `R$${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
          <Tooltip formatter={(v: number) => BRL(v)} />
          <Legend />
          <Line type="monotone" dataKey="Planejado" stroke="#3b82f6" dot={false} />
          <Line type="monotone" dataKey="Real"      stroke="#10b981" dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
