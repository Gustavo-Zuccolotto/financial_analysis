/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server'

// Mock Supabase middleware client
const mockGetUser = jest.fn()
const mockFrom    = jest.fn()
jest.mock('@/lib/supabase/middleware', () => ({
  createMiddlewareClient: () => ({
    auth: { getUser: mockGetUser },
    from:  mockFrom,
  }),
}))

// Import after mocks
import { proxy } from './proxy'

function makeRequest(path: string) {
  return new NextRequest(`http://localhost${path}`)
}

describe('proxy', () => {
  beforeEach(() => { mockGetUser.mockClear(); mockFrom.mockClear() })

  it('redirects unauthenticated user to /login', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })
    const res = await proxy(makeRequest('/admin'))
    expect(res.headers.get('location')).toContain('/login')
  })

  it('redirects admin from /login to /admin', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'uid1' } } })
    mockFrom.mockReturnValue({ select: () => ({ eq: () => ({ single: () => ({ data: { is_admin: true } }) }) }) })
    const res = await proxy(makeRequest('/login'))
    expect(res.headers.get('location')).toContain('/admin')
  })

  it('redirects member from /login to /membro', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'uid2' } } })
    mockFrom.mockReturnValue({ select: () => ({ eq: () => ({ single: () => ({ data: { is_admin: false } }) }) }) })
    const res = await proxy(makeRequest('/login'))
    expect(res.headers.get('location')).toContain('/membro')
  })

  it('redirects member trying to access /admin to /membro', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'uid2' } } })
    mockFrom.mockReturnValue({ select: () => ({ eq: () => ({ single: () => ({ data: { is_admin: false } }) }) }) })
    const res = await proxy(makeRequest('/admin'))
    expect(res.headers.get('location')).toContain('/membro')
  })
})
