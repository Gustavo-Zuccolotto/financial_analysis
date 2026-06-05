import { render, screen } from '@testing-library/react'
import KpiCards from '../KpiCards'
import type { ResumoProjetoKpi } from '@/lib/types'

const kpi: ResumoProjetoKpi = {
  total_horas_planejadas: 160,
  total_horas_reais: 145,
  desvio_percentual: -9.38,
  total_custo_planejado: 10000,
  total_custo_real: 9062.5,
  consumo_contrato_percentual: 35.5,
}

describe('KpiCards', () => {
  it('displays planned hours, real hours, and deviation', () => {
    render(<KpiCards data={kpi} />)
    expect(screen.getByText('160,00 h')).toBeInTheDocument()
    expect(screen.getByText('145,00 h')).toBeInTheDocument()
    expect(screen.getByText('-9,38 %')).toBeInTheDocument()
  })
})
