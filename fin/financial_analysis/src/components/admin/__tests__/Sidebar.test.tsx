import { render, screen } from '@testing-library/react'
import Sidebar from '../Sidebar'

jest.mock('@/lib/supabase/client', () => ({
  createClient: () => ({ auth: { signOut: jest.fn() } }),
}))
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => '/admin',
}))

describe('Sidebar', () => {
  it('renders all navigation links in Portuguese', () => {
    render(<Sidebar />)
    expect(screen.getByText('Projetos')).toBeInTheDocument()
    expect(screen.getByText('Empresas')).toBeInTheDocument()
    expect(screen.getByText('Contratos')).toBeInTheDocument()
    expect(screen.getByText('Dados')).toBeInTheDocument()
    expect(screen.getByText('Sair')).toBeInTheDocument()
  })
})
