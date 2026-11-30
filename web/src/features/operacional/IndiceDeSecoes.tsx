import { useRef, type MouseEvent } from 'react'
import { usePreferenciasPainel, type ItemAtencao } from '@/components/ui'
import { focarSecao } from '@/lib/focarSecao'
import { useAlturaCss } from '@/lib/useAlturaCss'
import { useSecaoAoGirar } from '@/lib/useSecaoAoGirar'

export type SecaoDoIndice = readonly [id: string, nome: string, cartoes: readonly string[]]

/** Âncora de "Mais métricas": aparece quando há algum complementar visível. */
export const SECAO_MAIS_METRICAS: SecaoDoIndice = ['mais-metricas', 'Mais métricas', []]

/**
 * Índice "Ir para" da visão: só as seções dela, sem a que está toda oculta (CA-12). "Mais métricas" aparece
 * quando há complementar visível. Nenhum cálculo: só leva às âncoras.
 */
const SEM_REF = { current: null } as const

/**
 * Resumo curto da seção no índice (F8, U3): quantas métricas do "Pede atenção" caem nos cartões dela e quantas estão
 * ocultas. Só contagem do que a faixa já publica: sem nota, sem cor por equipe, sem cálculo novo.
 */
export function resumoDaSecao(
  cartoes: readonly string[],
  atencao: readonly Pick<ItemAtencao, 'id'>[],
  ocultos: number,
): string {
  const pedem = atencao.filter((i) => cartoes.includes(i.id)).length
  const partes: string[] = []
  if (pedem > 0) partes.push(`${pedem} ${pedem === 1 ? 'métrica pede' : 'métricas pedem'} atenção`)
  if (ocultos > 0)
    partes.push(`${ocultos} ${ocultos === 1 ? 'métrica oculta' : 'métricas ocultas'}`)
  return partes.join(', ')
}

/**
 * F11 (CA-F11-1 a 3): o Ir para leva o foco ao título da seção, também quando o hash já é o da seção (sem
 * hashchange o shell não reage). O hash segue atualizado; o scroll-padding-top da página cuida do cabeçalho e do
 * índice fixo, porque scrollIntoView o respeita.
 */
function irParaSecao(e: MouseEvent<HTMLAnchorElement>, id: string) {
  if (!document.getElementById(id)) return
  e.preventDefault()
  if (window.location.hash !== `#${id}`) window.location.hash = id
  focarSecao(id)
}

export function IndiceDeSecoes({
  secoes,
  fixo = false,
  atencao = [],
}: {
  secoes: readonly SecaoDoIndice[]
  /** Fixo sob o cabeçalho (md+). Só o Apontamento (K-416): nos painéis o índice fixo cobria alvos rolados. */
  fixo?: boolean
  /**
   * Itens que o "Pede atenção" da visão já publica; viram o resumo "Tempo (1 métrica pede atenção)" de cada seção.
   * `null` = a faixa ainda não sabe (carregando, erro, sem dado real): nenhum resumo, para não ler como "nada pede".
   */
  atencao?: readonly Pick<ItemAtencao, 'id'>[] | null
}) {
  const prefs = usePreferenciasPainel()
  const nav = useRef<HTMLElement>(null)
  useAlturaCss(fixo ? nav : SEM_REF, '--h-indice')
  useSecaoAoGirar() // F12e: Operacional, Sustentação e Apontamento montam este índice
  const visiveis = secoes.filter(([id, , ids]) => {
    if (!prefs) return true
    // F7b do 122: o lugar efetivo e a habilitada decidem, não o grupo do catálogo. Uma desabilitada para todos só
    // deixa a âncora quando há marcador para onde ir (com os marcadores escondidos, a seção não existe na tela).
    const alcancavel = (c: string) =>
      !prefs.estaOculto(c) && (prefs.habilitada(c) || prefs.marcadoresVisiveis !== false)
    if (id === SECAO_MAIS_METRICAS[0])
      return prefs.cartoes.some(
        (c) =>
          c.grupo !== 'percepcao' && prefs.lugar(c.id) === 'complementares' && alcancavel(c.id),
      )
    return ids.some((c) => prefs.lugar(c) === 'painel' && alcancavel(c))
  })
  return (
    // K-416 (medido; só com `fixo`, usado no Apontamento; Operacional e Sustentação seguem o fluxo): só o cabeçalho é fixo em md+ (a barra de filtros rola com o conteúdo, 048-03); sem isto o índice rola para baixo dele e os
    // alvos ficam cobertos (WCAG 2.5.8). Fixa logo abaixo do cabeçalho, pela variável CSS medida em execução.
    // Como o índice também é fixo, publica a própria altura em --h-indice: o scroll-padding-top de md+ a soma, para
    // que o título da seção e o foco por Tab não parem sob ele (WCAG 2.4.11). Abaixo de 768 px não é fixo e o
    // scroll-padding não a usa.
    <nav
      ref={nav}
      aria-label="Ir para"
      className={`flex flex-wrap items-center gap-2 bg-fundo text-sm ${fixo ? 'z-20 fixavel:sticky fixavel:top-[var(--h-cabecalho)]' : ''}`}
    >
      <span className="text-texto-2">Ir para:</span>
      <ul className="flex flex-wrap items-center gap-x-4 gap-y-1">
        {visiveis.map(([id, nome, ids]) => {
          const maisMetricas = id === SECAO_MAIS_METRICAS[0]
          const ocultos = prefs && !maisMetricas ? ids.filter((c) => prefs.estaOculto(c)).length : 0
          const resumo =
            maisMetricas || atencao === null ? '' : resumoDaSecao(ids, atencao, ocultos)
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={(e) => irParaSecao(e, id)}
                className="alvo inline-flex items-center text-acento underline"
              >
                {nome}
                {resumo && ' '}
                {resumo && <span className="font-normal text-texto-2">{`(${resumo})`}</span>}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
