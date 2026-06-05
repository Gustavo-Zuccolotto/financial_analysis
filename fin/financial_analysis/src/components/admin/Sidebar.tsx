'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const links = [
  { href: '/admin',           label: 'Projetos'  },
  { href: '/admin/empresas',  label: 'Empresas'  },
  { href: '/admin/contratos', label: 'Contratos' },
  { href: '/admin/dados',     label: 'Dados'     },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router   = useRouter()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <nav className="w-48 min-h-screen bg-gray-900 text-white flex flex-col p-4">
      <h1 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6">
        Financeiro
      </h1>
      <ul className="flex-1 space-y-1">
        {links.map(({ href, label }) => (
          <li key={href}>
            <Link href={href}
              className={`block px-3 py-2 rounded text-sm ${
                pathname === href
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800'
              }`}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
      <button onClick={handleSignOut}
        className="mt-4 px-3 py-2 text-sm text-gray-400 hover:text-white text-left">
        Sair
      </button>
    </nav>
  )
}
