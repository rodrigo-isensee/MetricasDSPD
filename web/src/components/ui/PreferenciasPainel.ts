import { createContext, useContext } from 'react'
import type { CartaoCatalogo, CartaoId, Lugar, PainelComCartoes } from '@metricas-dspd/contratos'

export interface PreferenciasPainel {
  painel: PainelComCartoes
  cartoes: readonly CartaoCatalogo[]
  ocultos: ReadonlySet<CartaoId>
  /**
   * F7b do 122: os contadores seguem o LUGAR efetivo e a habilitada, não o grupo do catálogo. `visiveis` de `total` conta
   * o que está no painel (lugar `painel`); `complementaresVisiveis` de `complementaresTotal`, o que está em "Mais
   * métricas" (lugar `complementares`). Visível = nem oculta pela pessoa nem desabilitada para todos (a aberta nesta
   * visita conta). A pesquisa de percepção fica fora dos dois.
   */
  visiveis: number
  total: number
  complementaresVisiveis: number
  complementaresTotal: number
  /** Lugar efetivo do cartão (marcação; sem ela, o catálogo). */
  lugar: (id: CartaoId) => Lugar
  /** Habilitada efetiva: a marcação para todos, mais o que a pessoa abriu nesta visita (P6 = 6a). */
  habilitada: (id: CartaoId) => boolean
  /** Desabilitada para todos na marcação, sem olhar a visita: é o que a faixa, o marcador e os contadores leem. */
  desabilitadaParaTodos: (id: CartaoId) => boolean
  /** Cartões do painel desabilitados para todos (P-122-S1 = a: a faixa do topo diz quantas e desde quando). */
  desabilitadas: readonly CartaoCatalogo[]
  /** Quantas das desabilitadas são do NÚCLEO (P3 = 3a): o contador do aviso. */
  desabilitadasNucleo: number
  /** "Mostrar nesta visita" de uma desabilitada para todos (P6 = 6a): só em memória, vale até recarregar. */
  mostrarDesabilitada: (id: CartaoId) => void
  /** Quando a marcação foi gravada pela última vez (`atualizadoEm`); `null` = sem registro (padrão ou migração). */
  desabilitadasDesde: string | null
  /** Seção "Mais métricas deste painel": aberta nesta visita (disclosure por visita, nunca preferência). */
  secaoAberta: boolean
  definirSecaoAberta: (aberta: boolean) => void
  /** Cartão complementar que o "Leia junto" ou o catálogo pediu: a seção abre, rola até ele e o foco vai ao título. */
  alvoComplementar: string | null
  irParaComplementar: (id: CartaoId) => void
  alvoAtendido: () => void
  /** O painel inteiro está oculto (CA-12). */
  tudoOculto: boolean
  estaOculto: (id: CartaoId) => boolean
  /** A métrica está oculta no padrão da pessoa (gravado neste navegador), não só nesta visita. */
  ocultoNoPadrao: (id: CartaoId) => boolean
  /** Desenha o marcador no lugar da métrica oculta (padrão); `false` = a pessoa escondeu os marcadores (K-445). */
  marcadoresVisiveis?: boolean
  /** "Ocultar esta métrica": anuncia e leva o foco ao próximo título. */
  ocultarCartao: (id: CartaoId) => void
  /**
   * "Mostrar O2 nesta visita" (botão que sai da tela): sem anúncio; o foco vai ao título do cartão ou ao rótulo do número.
   * Na faixa "Pede atenção" (`'faixa'`) o botão vira o link "Ver O2" do mesmo item e o foco vai a ele, sem saltar na página (K-516).
   */
  mostrar: (id: CartaoId, de?: 'faixa') => void
  /** "Mostrar" do marcador: devolve o cartão e leva o foco ao título dele. */
  mostrarNoLugar: (id: CartaoId) => void
  /** Mostra várias de uma vez ('Mostrar métricas da seção'). */
  mostrarVarios: (ids: readonly CartaoId[]) => void
  alternar: (id: CartaoId, visivel: boolean) => void
  /** "Mostrar todas" (nesta visita): a confirmação nomeia o que muda; `desfazerMostrarTodas` volta ao recorte de antes, sem prazo. */
  mostrarTodas: () => void
  /** Há um "Mostrar todas" para desfazer (some quando o recorte muda por outro caminho). */
  podeDesfazerMostrarTodas: boolean
  /** Códigos que o "Mostrar todas" revelou e o Desfazer volta a ocultar. */
  codigosDoMostrarTodas: readonly string[]
  desfazerMostrarTodas: () => void
  usarMinhas: () => void
}

export const ContextoPreferenciasPainel = createContext<PreferenciasPainel | null>(null)

/** `null` fora de um painel com cartões (Visão geral, testes isolados): nada é recortado. */
export function usePreferenciasPainel(): PreferenciasPainel | null {
  return useContext(ContextoPreferenciasPainel)
}

/** Fora de um painel com preferências todo cartão é visível. */
export function useCartaoVisivel(id: CartaoId): boolean {
  const p = useContext(ContextoPreferenciasPainel)
  return !p || !p.estaOculto(id)
}
