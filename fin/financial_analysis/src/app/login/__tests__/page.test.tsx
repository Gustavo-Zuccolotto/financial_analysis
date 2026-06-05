import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import LoginPage from '../page'

const mockSignIn = jest.fn()
const mockResetPassword = jest.fn()
jest.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      signInWithPassword: mockSignIn,
      resetPasswordForEmail: mockResetPassword,
    },
  }),
}))

const mockRefresh = jest.fn()
jest.mock('next/navigation', () => ({ useRouter: () => ({ refresh: mockRefresh }) }))

describe('LoginPage', () => {
  beforeEach(() => { mockSignIn.mockClear(); mockRefresh.mockClear(); mockResetPassword.mockClear() })

  it('renders Portuguese labels', () => {
    render(<LoginPage />)
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Senha')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument()
    expect(screen.getByText('Esqueci minha senha')).toBeInTheDocument()
  })

  it('calls signInWithPassword and refreshes on success', async () => {
    mockSignIn.mockResolvedValue({ error: null })
    render(<LoginPage />)
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'a@b.com' } })
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'pass' } })
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith({ email: 'a@b.com', password: 'pass' })
      expect(mockRefresh).toHaveBeenCalled()
    })
  })

  it('shows error message on failed login', async () => {
    mockSignIn.mockResolvedValue({ error: { message: 'bad' } })
    render(<LoginPage />)
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'a@b.com' } })
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'wrong' } })
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    await waitFor(() => {
      expect(screen.getByText('Email ou senha incorretos.')).toBeInTheDocument()
    })
  })
})
