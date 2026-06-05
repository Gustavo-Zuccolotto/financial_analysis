import { render, screen } from '@testing-library/react'
import CustoChart from '../CustoChart'
import type { CustoProjetoMes } from '@/lib/types'

jest.mock('recharts', () => {
  const React = require('react')
  return {
    LineChart: ({ children }: any) => <div data-testid="line-chart">{children}</div>,
    Line: () => null, XAxis: () => null, YAxis: () => null,
    CartesianGrid: () => null, Tooltip: () => null, Legend: () => null,
    ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  }
})

describe('CustoChart', () => {
  it('renders a line chart', () => {
    const data: CustoProjetoMes[] = [
      { projeto_id: 'p1', ano: 2024, mes: 1, custo_planejado: 5000, custo_real: 4500 },
    ]
    render(<CustoChart data={data} />)
    expect(screen.getByTestId('line-chart')).toBeInTheDocument()
  })
})
