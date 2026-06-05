import type { ResumoProjetoKpi } from '@/lib/types'

function fmt(n: number, suffix: string) {
  return `${n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${suffix}`
}

function Card({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-white rounded-lg shadow p-5">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-gray-800">{value}</p>
      {sub && <p className="mt-1 text-sm text-gray-500">{sub}</p>}
    </div>
  )
}

export default function KpiCards({ data }: { data: ResumoProjetoKpi }) {
  return (
    <div className="grid grid-cols-3 gap-4">
      <Card label="Horas Planejadas" value={fmt(data.total_horas_planejadas, 'h')} />
      <Card label="Horas Reais"      value={fmt(data.total_horas_reais, 'h')} />
      <Card label="Desvio"           value={fmt(data.desvio_percentual, '%')} />
    </div>
  )
}
