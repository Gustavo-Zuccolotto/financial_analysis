import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import AlocacaoForm from '../AlocacaoForm'

const mockInsert  = jest.fn()
const mockRefresh = jest.fn()
jest.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    from: () => ({ insert: mockInsert }),
  }),
}))
jest.mock('next/navigation', () => ({ useRouter: () => ({ refresh: mockRefresh }) }))

describe('AlocacaoForm', () => {
  const membros  = [{ id: 'm1', nome: 'Ana', sigla: 'A' }]
  const projetos = [{ id: 'p1', codigo: 'L001' }]

  beforeEach(() => mockInsert.mockClear())

  it('renders form fields in Portuguese', () => {
    render(<AlocacaoForm membros={membros} projetos={projetos} onSaved={jest.fn()} />)
    expect(screen.getByLabelText('Membro')).toBeInTheDocument()
    expect(screen.getByLabelText('Projeto')).toBeInTheDocument()
    expect(screen.getByLabelText('Início')).toBeInTheDocument()
    expect(screen.getByLabelText('Horas/semana')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Salvar' })).toBeInTheDocument()
  })

  it('calls insert on submit', async () => {
    mockInsert.mockResolvedValue({ error: null })
    render(<AlocacaoForm membros={membros} projetos={projetos} onSaved={jest.fn()} />)
    fireEvent.change(screen.getByLabelText('Membro'),    { target: { value: 'm1' } })
    fireEvent.change(screen.getByLabelText('Projeto'),   { target: { value: 'p1' } })
    fireEvent.change(screen.getByLabelText('Início'),    { target: { value: '2024-01-01' } })
    fireEvent.change(screen.getByLabelText('Horas/semana'), { target: { value: '20' } })
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(mockInsert).toHaveBeenCalled())
  })
})
