import { render, screen } from '@testing-library/react'
import MembroKpiCards from '../MembroKpiCards'

describe('MembroKpiCards', () => {
  it('shows planned and real hours', () => {
    render(<MembroKpiCards horasPlanejadas={80} horasReais={72.5} />)
    expect(screen.getByText('80,00 h')).toBeInTheDocument()
    expect(screen.getByText('72,50 h')).toBeInTheDocument()
  })
})
