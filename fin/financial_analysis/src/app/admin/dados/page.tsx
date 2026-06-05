import { createClient } from '@/lib/supabase/server'
import AlocacaoForm from '@/components/admin/AlocacaoForm'
import ClockifySyncButton from '@/components/admin/ClockifySyncButton'
import type { Membro, Projeto } from '@/lib/types'

export default async function DadosPage() {
  const supabase = await createClient()
  const [{ data: membros }, { data: projetos }] = await Promise.all([
    supabase.from('membros').select('id, nome, sigla').order('nome'),
    supabase.from('projetos').select('id, codigo').order('codigo'),
  ])

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Sincronizar Clockify</h2>
        <ClockifySyncButton />
      </section>
      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Nova Alocação</h2>
        <AlocacaoForm
          membros={ (membros as Pick<Membro, 'id'|'nome'|'sigla'>[] | null) ?? [] }
          projetos={ (projetos as Pick<Projeto,'id'|'codigo'>[] | null) ?? [] }
          onSaved={() => {}}
        />
      </section>
    </div>
  )
}
