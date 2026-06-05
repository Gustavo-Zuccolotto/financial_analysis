'use client'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import type { HorasProjetoMes } from '@/lib/types'

const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']

export default function HorasChart({ data }: { data: HorasProjetoMes[] }) {
  const chartData = data.map(d => ({
    name:        `${MESES[d.mes - 1]}/${d.ano}`,
    'Planejado': d.horas_planejadas,
    'Real':      d.horas_reais,
  }))

  return (
    <div className="bg-white rounded-lg shadow p-5">
      <h3 className="text-sm font-medium text-gray-700 mb-4">Horas Planejadas vs Reais</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
          <YAxis unit="h" tick={{ fontSize: 11 }} />
          <Tooltip formatter={(v: number) => `${v.toFixed(1)} h`} />
          <Legend />
          <Bar dataKey="Planejado" fill="#3b82f6" />
          <Bar dataKey="Real"      fill="#10b981" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
