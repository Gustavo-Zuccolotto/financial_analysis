'use client'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import type { AlocacaoTimeline as TAlocacaoTimeline } from '@/lib/types'

const COLORS = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4']

export default function AlocacaoTimeline({ data }: { data: TAlocacaoTimeline[] }) {
  const chartData = data.map((a, i) => {
    const start = new Date(a.data_inicio).getTime()
    const end   = new Date(a.data_fim).getTime()
    return {
      name:   a.membro_nome,
      // Stacked bar: first bar is transparent offset, second bar is the visible duration
      offset:   start,
      duration: end - start,
      horas:    a.horas_semana,
      color:    COLORS[i % COLORS.length],
    }
  })

  return (
    <div className="bg-white rounded-lg shadow p-5">
      <h3 className="text-sm font-medium text-gray-700 mb-4">Alocação — Linha do Tempo</h3>
      <ul className="sr-only" aria-label="membros alocados">
        {data.map(a => (
          <li key={a.id}>{a.membro_nome}</li>
        ))}
      </ul>
      <ResponsiveContainer width="100%" height={Math.max(data.length * 40, 120)}>
        <BarChart layout="vertical" data={chartData} margin={{ left: 80 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" domain={['dataMin', 'dataMax']}
            tickFormatter={v =>
              new Date(v).toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' })
            }
            tick={{ fontSize: 10 }} />
          <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={80} />
          <Tooltip
            formatter={(_: any, __: any, props: any) =>
              [`${props.payload.horas}h/sem`, 'Horas/semana']
            }
            labelFormatter={label => label}
          />
          {/* Invisible offset bar pushes the visible bar to the correct start position */}
          <Bar dataKey="offset" stackId="a" fill="transparent" />
          <Bar dataKey="duration" stackId="a" minPointSize={4}>
            {chartData.map((entry, i) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
