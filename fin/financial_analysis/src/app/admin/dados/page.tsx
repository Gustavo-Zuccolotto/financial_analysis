import { apiGet } from '@/lib/api'
import AlocacaoForm from '@/components/admin/AlocacaoForm'
import ClockifySyncButton from '@/components/admin/ClockifySyncButton'
import type { Membro, Projeto } from '@/lib/types'

export default async function DadosPage() {
  const { membros, projetos } = await apiGet<{
    membros: Pick<Membro, 'id' | 'nome' | 'sigla'>[]
    projetos: Pick<Projeto, 'id' | 'codigo'>[]
  }>('/api/form-data')

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Sincronizar Clockify</h2>
        <ClockifySyncButton />
      </section>
      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Nova Alocação</h2>
        <AlocacaoForm
          membros={membros}
          projetos={projetos}
          onSaved={() => {}}
        />
      </section>
    </div>
  )
}
