import { Link } from 'react-router'
import { TEXTO_LINK_PERCENTIL } from '@/content/termos-base'
import { textoJanela } from '@/lib/formatar'

/**
 * Rodapé dos percentis (janela, só itens entregues, link): único texto, usado pela régua e pela legenda
 * para a frase não divergir até a legenda sair (CA-25).
 */
export function RodapeJanelaPercentis({
  janela,
  className = 'mt-1',
  testId,
}: {
  janela: { unidade: 'semanas' | 'meses'; quantidade: number }
  className?: string
  testId?: string
}) {
  return (
    <p className={`${className} text-xs text-texto-2`} data-testid={testId}>
      {janela.unidade === 'meses' ? 'Últimos' : 'Últimas'} {textoJanela(janela)} · só itens
      entregues ·{' '}
      <Link to={'/ajuda#percentis'} className="alvo inline-flex items-center text-acento underline">
        {TEXTO_LINK_PERCENTIL}
      </Link>
    </p>
  )
}
