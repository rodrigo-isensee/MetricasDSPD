import type { ReactNode } from 'react'
import './faixa-marca.css'

/**
 * K-988: faixa índigo com borda inferior amarela, de ponta a ponta, que abre uma aba. Componente único das abas
 * (F1 Operacional; F2 a F5 reaproveitam). Só cor de marca: nunca estado, nunca fonte de dado.
 * Quem a usa marca a página com a classe `marca-tema` (título de seção e abas internas) e põe nela o `h1`
 * com `faixa-marca-h1` e a pergunta com `faixa-marca-titulo`.
 */
export function FaixaMarca({
  rotulo,
  children,
  testId = 'faixa-marca',
}: {
  /** Rótulo amarelo no alto da faixa; diz a fonte quando a aba é de uma só (Acelerato nunca se mistura com o fluxo). */
  rotulo: string
  children: ReactNode
  testId?: string
}) {
  return (
    <div className="faixa-marca" data-testid={testId}>
      <p className="faixa-marca-rotulo" data-testid="rotulo-faixa-marca">
        {rotulo}
      </p>
      {children}
    </div>
  )
}
