import clsx from 'clsx'
import { fmtInteiro } from '@/lib/formatar'
import { Icone } from './Icone'

const UNIDADES = {
  item: ['item', 'itens'],
  sprint: ['sprint', 'sprints'],
  frente: ['frente', 'frentes'],
  avaliacao: ['avaliação', 'avaliações'],
  chamado: ['chamado', 'chamados'],
} as const

export type UnidadeSelo = keyof typeof UNIDADES

interface Props {
  /** Quantos entraram (vem do servidor). */
  n: number
  /** O que se conta: o padrão é "item"; sprints, frentes, avaliações e chamados dizem a sua. */
  unidade?: UnidadeSelo
  /** Frase final do selo; o padrão é "Use com cuidado." O T2 diz o efeito na porcentagem. */
  efeito?: string
  className?: string
}

/**
 * Selo de amostra pequena (critério 10, decisão 11a): fica junto do título, em texto sempre visível, com ícone.
 * Não diz "mínimo de 20 itens". Quem decide se a amostra é pequena é o servidor; este componente só mostra o
 * aviso quando o chamador o renderiza.
 */
export function SeloAmostraPequena({
  n,
  unidade = 'item',
  efeito = 'Use com cuidado.',
  className,
}: Props) {
  const [singular, plural] = UNIDADES[unidade]
  return (
    <p
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-md border border-atencao bg-atencao-fundo px-2 py-0.5 text-xs font-medium text-atencao',
        className,
      )}
      data-testid="selo-amostra-pequena"
    >
      <Icone nome="alerta" className="size-3.5" />
      <span>
        Amostra pequena: {fmtInteiro(n)} {n === 1 ? singular : plural}. {efeito}
      </span>
    </p>
  )
}
