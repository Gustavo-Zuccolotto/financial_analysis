'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg]           = useState<string | null>(null)
  const [msgType, setMsgType]   = useState<'error' | 'success'>('error')
  const [loading, setLoading]   = useState(false)
  const router   = useRouter()
  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setMsg(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setMsgType('error'); setMsg('Email ou senha incorretos.'); setLoading(false); return }
    setLoading(false)
    router.refresh()
  }

  async function handleForgotPassword() {
    if (!email) { setMsgType('error'); setMsg('Digite seu email para recuperar a senha.'); return }
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    })
    setMsgType('success')
    setMsg('Email de recuperação enviado.')
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-sm p-8 bg-white rounded-lg shadow">
        <h1 className="text-2xl font-semibold text-gray-800 mb-6">Entrar</h1>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
            <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)}
              required className="mt-1 w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">Senha</label>
            <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)}
              required className="mt-1 w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          {msg && (
            <p className={`text-sm ${msgType === 'error' ? 'text-red-600' : 'text-green-600'}`}>
              {msg}
            </p>
          )}
          <button type="submit" disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
        <button onClick={handleForgotPassword}
          className="mt-4 text-sm text-blue-600 hover:underline">
          Esqueci minha senha
        </button>
      </div>
    </main>
  )
}
