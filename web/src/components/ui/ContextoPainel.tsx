import {
  createContext,
  useCallback,
  useContext,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Icone } from './Icone'

export interface FiltroAtivo {
  /** Chave do filtro (equipe, tipo, sistema, periodo, prioridade). */
  chave: string
  /** Rótulo legível: "Equipe". */
  rotulo: string
  /** Valor legível: "Protheus". */
  valor: string
  /** Id do valor (o que a URL e `removerFiltro` entendem); `null` em filtros de valor único (período). */
  valorId?: string | null
}

export interface ContextoPainelValor {
  filtrosAtivos: readonly FiltroAtivo[]
  removerFiltro: (chave: string, valorId?: string) => void
  limparFiltros: () => void
  /** O primeiro erro de cartão da página é `role="alert"`; os demais, `status` (spec 6.4). */
  reivindicarAlerta: (id: string) => boolean
  /** O cartão informa que está atualizando (conteúdo anterior esmaecido); o painel anuncia uma vez. */
  reportarAtualizando: (id: string, atualizando: boolean) => void
  /** Escreve na região viva do painel (ex.: Expandir/Recolher de uma lista); no-op fora de painel. */
  anunciar: (texto: string) => void
}

const Ctx = createContext<ContextoPainelValor | null>(null)

interface Props {
  filtrosAtivos: readonly FiltroAtivo[]
  removerFiltro: (chave: string, valorId?: string) => void
  limparFiltros: () => void
  children: ReactNode
}

/**
 * Liga os cartões aos filtros do painel sem acoplá-los à feature de filtros: quem sabe quais
 * filtros estão ativos e como removê-los (a feature `filtros`) fornece; cartões e estados consomem.
 */
export function ProvedorContextoPainel({
  filtrosAtivos,
  removerFiltro,
  limparFiltros,
  children,
}: Props) {
  const primeiro = useRef<string | null>(null)
  const [ocupados, setOcupados] = useState<ReadonlySet<string>>(new Set())
  const [houve, setHouve] = useState(false)
  const [aviso, setAviso] = useState('')
  const anunciar = useCallback((texto: string) => setAviso(texto), [])
  const reportarAtualizando = useCallback((id: string, atualizando: boolean) => {
    setOcupados((atual) => {
      if (atual.has(id) === atualizando) return atual
      const prox = new Set(atual)
      if (atualizando) prox.add(id)
      else prox.delete(id)
      return prox
    })
    if (atualizando) {
      setHouve(true)
      setAviso('')
    }
  }, [])
  const valor = useMemo<ContextoPainelValor>(
    () => ({
      filtrosAtivos,
      removerFiltro,
      limparFiltros,
      reivindicarAlerta: (id) => {
        primeiro.current ??= id
        return primeiro.current === id
      },
      reportarAtualizando,
      anunciar,
    }),
    [filtrosAtivos, removerFiltro, limparFiltros, reportarAtualizando, anunciar],
  )
  const anuncio =
    ocupados.size > 0 ? 'Atualizando painel' : aviso || (houve ? 'Painel atualizado' : '')
  return (
    <Ctx.Provider value={valor}>
      {children}
      {/* Região única por painel: "Atualizando painel" ao começar e "Painel atualizado" ao terminar (6.1). */}
      <div
        role="status"
        aria-live="polite"
        className="sr-only"
        data-testid="anuncio-painel"
        data-atualizando={ocupados.size > 0}
      >
        {anuncio}
      </div>
    </Ctx.Provider>
  )
}

/** Um botão por filtro (não por valor): "Remover filtro Equipe" tira o filtro inteiro (spec 6.2). */
export function filtrosUnicos(filtros: readonly FiltroAtivo[]): FiltroAtivo[] {
  const vistos = new Set<string>()
  return filtros.filter((f) => (vistos.has(f.chave) ? false : (vistos.add(f.chave), true)))
}

/** Fora de um painel devolve um contexto vazio (os componentes funcionam isolados, ex.: testes). */
export function useContextoPainel(): ContextoPainelValor {
  return (
    useContext(Ctx) ?? {
      filtrosAtivos: [],
      removerFiltro: () => undefined,
      limparFiltros: () => undefined,
      reivindicarAlerta: () => true,
      reportarAtualizando: () => undefined,
      anunciar: () => undefined,
    }
  )
}

export interface ItemAviso {
  id: string
  /** O que o aviso trata, em poucas palavras ("calibração do BusinessMap"); entra no rótulo do botão. */
  resumo: string
  /** O aviso inteiro (faixa de calibração): vai dentro do grupo recolhível. */
  conteudo: ReactNode
}

/**
 * Texto do botão do grupo: "N avisos sobre estes dados: calibração do BusinessMap e do Acelerato". Quando todos os
 * resumos começam pela mesma palavra, ela aparece uma só vez (sem "calibração ... e calibração ...").
 */
export function rotuloGrupoAvisos(resumos: readonly string[]): string {
  const primeiras = resumos.map((r) => r.split(' ')[0])
  const comum = primeiras.every((w) => w === primeiras[0]) ? primeiras[0] : undefined
  const itens = comum ? resumos.map((r) => r.slice(comum.length).trim()) : [...resumos]
  const lista =
    itens.length > 2
      ? `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`
      : itens.join(' e ')
  return `${resumos.length} avisos sobre estes dados: ${comum ? `${comum} ` : ''}${lista}`
}

const CLASSE_BOTAO_GRUPO =
  'alvo inline-flex w-fit items-center gap-1 rounded-md border border-acento bg-acento-fundo px-2 py-1 text-sm font-semibold text-acento'

/**
 * Avisos de contexto do cabeçalho agrupados em "N avisos sobre estes dados: calibração do BusinessMap e do Acelerato"
 * (F7b). Só o que `itens` traz entra aqui (a calibração de cada fonte); "Dados fictícios", falha de coleta e
 * "consolidado de N equipes" são desenhados fora do grupo e nunca recolhem. Com um só aviso a faixa aparece direto,
 * sem botão (recolher um item custaria um clique sem ganho). Com dois ou mais, recolhido o conteúdo fica no DOM com
 * `hidden`: sai da árvore de acessibilidade e só aparece depois de abrir (Enter/Espaço no botão). `carregando` reserva a
 * altura do botão enquanto o estado das fontes não chegou, para o grupo não empurrar o conteúdo ao aparecer (ADR 0003).
 */
export function GrupoAvisos({
  itens,
  carregando = false,
  reserva,
}: {
  itens: readonly ItemAviso[]
  carregando?: boolean
  /** Os resumos esperados quando o estado chegar: a reserva usa o texto do botão real (mesma quebra de linha, mesma altura). */
  reserva?: readonly string[]
}) {
  const [aberto, setAberto] = useState(false)
  const idRegiao = useId()
  const n = itens.length
  // Com n=1 e a outra fonte ainda carregando, o grupo final pode virar botão: reserva a altura dele também (K-450).
  const reservaDoBotao = reserva && reserva.length >= 2
  if (n === 0 || (n === 1 && carregando && reservaDoBotao)) {
    return carregando ? (
      <div
        aria-hidden="true"
        className={`${CLASSE_BOTAO_GRUPO} invisible`}
        data-testid="grupo-avisos-reserva"
      >
        <Icone nome="info" className="size-3.5" />
        <span>{reservaDoBotao ? rotuloGrupoAvisos(reserva) : 'Avisos sobre estes dados'}</span>
        <Icone nome="chevron" className="size-3.5" />
      </div>
    ) : null
  }
  if (itens.length === 1) {
    return (
      <div className="flex flex-col gap-2" data-testid="grupo-avisos">
        {itens.map((i) => (
          <div key={i.id}>{i.conteudo}</div>
        ))}
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-2" data-testid="grupo-avisos">
      <button
        type="button"
        className={CLASSE_BOTAO_GRUPO}
        aria-expanded={aberto}
        aria-controls={idRegiao}
        onClick={() => setAberto((a) => !a)}
        data-testid="grupo-avisos-botao"
      >
        <Icone nome="info" className="size-3.5" />
        {rotuloGrupoAvisos(itens.map((i) => i.resumo))}
        <Icone nome="chevron" className={`size-3.5${aberto ? ' rotate-180' : ''}`} />
      </button>
      <div id={idRegiao} hidden={!aberto} className="flex flex-col gap-2">
        {itens.map((i) => (
          <div key={i.id}>{i.conteudo}</div>
        ))}
      </div>
    </div>
  )
}
