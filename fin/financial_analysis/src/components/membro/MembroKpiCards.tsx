function fmt(n: number) {
  return `${n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} h`
}

export default function MembroKpiCards({
  horasPlanejadas, horasReais,
}: { horasPlanejadas: number; horasReais: number }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="bg-white rounded-lg shadow p-5">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Horas Planejadas</p>
        <p className="mt-1 text-2xl font-semibold text-gray-800">{fmt(horasPlanejadas)}</p>
      </div>
      <div className="bg-white rounded-lg shadow p-5">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Horas Reais</p>
        <p className="mt-1 text-2xl font-semibold text-gray-800">{fmt(horasReais)}</p>
      </div>
    </div>
  )
}
