import { render, screen } from '@testing-library/react'
import HorasChart from '../HorasChart'
import type { HorasProjetoMes } from '@/lib/types'

// Recharts uses SVG; mock to avoid jsdom SVG issues
jest.mock('recharts', () => {
  const React = require('react')
  return {
    BarChart: ({ children }: any) => <div data-testid="bar-chart">{children}</div>,
    Bar: () => null,
    XAxis: () => null,
    YAxis: () => null,
    CartesianGrid: () => null,
    Tooltip: () => null,
    Legend: () => null,
    ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  }
})

const data: HorasProjetoMes[] = [
  { projeto_id: 'p1', ano: 2024, mes: 1, horas_planejadas: 80, horas_reais: 72 },
  { projeto_id: 'p1', ano: 2024, mes: 2, horas_planejadas: 80, horas_reais: 85 },
]

describe('HorasChart', () => {
  it('renders a chart with the provided data', () => {
    render(<HorasChart data={data} />)
    expect(screen.getByTestId('bar-chart')).toBeInTheDocument()
  })
})
