import { render, screen } from '@testing-library/react'
import AlocacaoTimeline from '../AlocacaoTimeline'
import type { AlocacaoTimeline as TAlocacaoTimeline } from '@/lib/types'

jest.mock('recharts', () => {
  const React = require('react')
  return {
    BarChart: ({ children }: any) => <div data-testid="gantt-chart">{children}</div>,
    Bar: () => null, XAxis: () => null, YAxis: () => null,
    CartesianGrid: () => null, Tooltip: () => null, Cell: () => null,
    ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  }
})

describe('AlocacaoTimeline', () => {
  it('renders Gantt chart with member names', () => {
    const data: TAlocacaoTimeline[] = [
      { id: '1', projeto_id: 'p1', membro_id: 'm1', membro_nome: 'Ana Silva',
        membro_sigla: 'AS', data_inicio: '2024-01-01', data_fim: '2024-06-30', horas_semana: 20 },
    ]
    render(<AlocacaoTimeline data={data} />)
    expect(screen.getByTestId('gantt-chart')).toBeInTheDocument()
    expect(screen.getByText('Ana Silva')).toBeInTheDocument()
  })
})
