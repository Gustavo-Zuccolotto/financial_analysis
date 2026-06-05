import { render, screen } from '@testing-library/react'
import ContratoGauge from '../ContratoGauge'
import type { ConsumoContrato } from '@/lib/types'

jest.mock('recharts', () => {
  const React = require('react')
  return {
    RadialBarChart: ({ children }: any) => <div data-testid="radial-chart">{children}</div>,
    RadialBar: () => null,
    PolarAngleAxis: () => null,
    ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  }
})

describe('ContratoGauge', () => {
  it('displays the consumption percentage and amounts', () => {
    const data: ConsumoContrato = {
      contrato_id: 'c1', empresa_id: 'e1', area: 'P&D',
      data_inicio: '2024-01-01', data_fim: '2024-12-31',
      valor_cota: 120000, total_gasto: 42300, percentual_consumido: 35.25,
    }
    render(<ContratoGauge data={data} />)
    expect(screen.getByText('35,25%')).toBeInTheDocument()
    expect(screen.getByTestId('radial-chart')).toBeInTheDocument()
  })

  it('shows "Sem contrato" when data is null', () => {
    render(<ContratoGauge data={null} />)
    expect(screen.getByText('Sem contrato')).toBeInTheDocument()
  })
})
