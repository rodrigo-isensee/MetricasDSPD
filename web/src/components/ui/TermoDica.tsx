import { lazy, Suspense } from 'react'

// Textos longos dos termos só são baixados quando uma dica aparece (E2.381, ADR 0003): ficam fora do pacote inicial.
const TermoDicaConteudo = lazy(() => import('./TermoDicaConteudo'))

/** Dica de um termo da fonte única (`content/termos.ts`): "O que é P85?" com o texto padrão. */
export function TermoDica({ id }: { id: string }) {
  return (
    <Suspense fallback={null}>
      <TermoDicaConteudo id={id} />
    </Suspense>
  )
}
