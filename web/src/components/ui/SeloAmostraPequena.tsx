import clsx from 'clsx'
import { contagemDaAmostra } from './BadgeBase'
import { Icone } from './Icone'

const UNIDADES = {
  item: ['item', 'itens'],
  sprint: ['sprint', 'sprints'],
  frente: ['frente', 'frentes'],
  avaliacao: ['avaliação', 'avaliações'],
  chamado: ['chamado', 'chamados'],
} as const

type ChaveSelo = keyof typeof UNIDADES
/** Uma das chaves de atalho (compatibilidade) ou a unidade da base em texto livre (`base.unidade`, no plural). */
export type UnidadeSelo = ChaveSelo | (string & {})

interface PropsBase {
  /** O que se conta: a `base.unidade` do cartão (K-826); sem ela, "item(ns)". As chaves antigas seguem aceitas. */
  unidade?: UnidadeSelo | undefined
  /** Frase final do selo; o padrão é "Use com cuidado." O T2 diz o efeito na porcentagem. */
  efeito?: string
  className?: string
}

/**
 * União discriminada (K-884): ou há `texto` próprio (a série mensal, com um n por mês), ou há `n`.
 * Sem os dois o tsc barra, em vez de o selo mostrar "0 itens".
 */
type Props = PropsBase &
  (
    | {
        /** Texto próprio antes da frase final, no lugar de "Amostra pequena: <n> <unidade>.". */
        texto: string
        n?: number
      }
    | {
        /** Quantos entraram (vem do servidor). */
        n: number
        texto?: undefined
      }
  )

function textoDaContagem(n: number, unidade: UnidadeSelo | undefined): string {
  const u = unidade?.trim()
  if (u && u in UNIDADES) {
    const [singular, plural] = UNIDADES[u as ChaveSelo]
    return contagemDaAmostra(n, n === 1 ? singular : plural)
  }
  return contagemDaAmostra(n, u || undefined)
}

/**
 * Selo de amostra pequena (critério 10, decisão 11a): fica junto do título, em texto sempre visível, com ícone.
 * Não diz "mínimo de 20 itens". Quem decide se a amostra é pequena é o servidor; este componente só mostra o
 * aviso quando o chamador o renderiza.
 */
export function SeloAmostraPequena(props: Props) {
  const { unidade, efeito = 'Use com cuidado.', className } = props
  const texto = props.texto ?? `Amostra pequena: ${textoDaContagem(props.n, unidade)}.`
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
        {texto} {efeito}
      </span>
    </p>
  )
}
