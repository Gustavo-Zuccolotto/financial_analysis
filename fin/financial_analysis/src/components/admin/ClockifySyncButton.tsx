'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function ClockifySyncButton() {
  const [status,  setStatus]  = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSync() {
    setLoading(true); setStatus(null)

    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    const token = session?.access_token ?? ''

    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'
    const res = await fetch(`${apiUrl}/api/clockify-sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })
    const json = await res.json()
    setLoading(false)
    if (json.error) { setStatus('Erro: ' + json.error); return }
    setStatus(`Sincronizado: ${json.synced} entradas — ${new Date(json.timestamp).toLocaleString('pt-BR')}`)
  }

  return (
    <div className="flex items-center gap-4">
      <button onClick={handleSync} disabled={loading}
        className="bg-green-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-green-700 disabled:opacity-50">
        {loading ? 'Sincronizando...' : 'Sincronizar Clockify'}
      </button>
      {status && <p className="text-sm text-gray-600">{status}</p>}
    </div>
  )
}
