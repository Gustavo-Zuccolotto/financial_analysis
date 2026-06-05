import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createMiddlewareClient } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request })
  const supabase = createMiddlewareClient(request, response)
  const { data: { user } } = await supabase.auth.getUser()
  const path = request.nextUrl.pathname

  // No session → send to login
  if (!user && path !== '/login') {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Has session on /login → redirect based on role
  if (user && path === '/login') {
    const { data: membro } = await supabase
      .from('membros')
      .select('is_admin')
      .eq('auth_user_id', user.id)
      .single()
    return NextResponse.redirect(
      new URL(membro?.is_admin ? '/admin' : '/membro', request.url)
    )
  }

  // Member trying to reach /admin → redirect to /membro
  if (user && path.startsWith('/admin')) {
    const { data: membro } = await supabase
      .from('membros')
      .select('is_admin')
      .eq('auth_user_id', user.id)
      .single()
    if (!membro?.is_admin) {
      return NextResponse.redirect(new URL('/membro', request.url))
    }
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api).*)'],
}
