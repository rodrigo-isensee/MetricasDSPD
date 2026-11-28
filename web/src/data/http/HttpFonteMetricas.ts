import type { z } from 'zod'
import {
  type ContratoMetricas,
  type Dominio,
  type EstadoColeta,
  type FiltrosFluxo,
  type MetricaId,
  type OpcoesFiltro,
  type PaginaColetas,
  type ResultadoDe,
  type VersaoCriterio,
} from '@metricas-dspd/contratos'
import type { FonteMetricas, ListasCards, OpcoesListaCards, OpcoesObter } from '../FonteMetricas'
import { ErroApi } from './ErroApi'
import { SemDadoRealErro } from './SemDadoRealErro'
import { filtrosParaQuery } from './filtrosParaQuery'

/** Itens do O2 pedidos por página (máximo da API): a tela usa só o total de `itensMeta` e uma amostra. */
export const PAGINA_O2 = 200
export const TEMPO_LIMITE_MS = 15_000

export interface OpcoesHttp {
  /** Base da API, relativa à origem (mesma origem, sem CORS). */
  base?: string
  /** Implementação de `fetch` (testes). */
  fetchImpl?: typeof fetch
  /** Tempo-limite por chamada, em ms (testes; padrão 15 s). */
  tempoLimiteMs?: number
}

/**
 * Fonte de dados pela API (GET /api/v1/...). Cada resposta é lida pela forma de leitura do Zod do
 * contrato (ADR 0036 S1): formato errado vira `ErroApi`, nunca dado na tela; chave nova em objeto fechado é
 * ignorada, não derruba a tela.
 * Cache e deduplicação: React Query (chave) e navegador (`Cache-Control`/`ETag`); nada próprio aqui.
 */
export class HttpFonteMetricas implements FonteMetricas {
  readonly tipo = 'api' as const
  private readonly base: string
  private readonly fetchImpl: typeof fetch
  private readonly tempoLimiteMs: number

  constructor({ base = '/api/v1', fetchImpl, tempoLimiteMs = TEMPO_LIMITE_MS }: OpcoesHttp = {}) {
    this.tempoLimiteMs = tempoLimiteMs
    this.base = base.replace(/\/+$/, '')
    this.fetchImpl = fetchImpl ?? ((...a) => fetch(...a))
  }

  private async buscar<T>(caminho: string, schema: z.ZodType<T>, signal?: AbortSignal): Promise<T> {
    const limite = AbortSignal.timeout(this.tempoLimiteMs)
    let resp: Response
    try {
      resp = await this.fetchImpl(`${this.base}${caminho}`, {
        headers: { Accept: 'application/json' },
        signal: signal ? AbortSignal.any([signal, limite]) : limite,
      })
    } catch (e) {
      // Cancelamento pelo Query (filtro trocou, cartão saiu): propaga como está, sem virar erro de tela.
      if (signal?.aborted) throw e
      throw new ErroApi(0, limite.aborted ? 'TEMPO_ESGOTADO' : 'REDE_INDISPONIVEL')
    }
    // Aborto ou tempo-limite durante a leitura do corpo não é "resposta fora do contrato".
    const lerCorpo = async (): Promise<unknown> => {
      try {
        return await resp.json()
      } catch (e) {
        if (signal?.aborted) throw e
        if (limite.aborted) throw new ErroApi(0, 'TEMPO_ESGOTADO')
        return null
      }
    }
    const requestId = resp.headers.get('X-Request-Id')
    if (!resp.ok) {
      const corpo = await lerCorpo()
      const code = (corpo as { error?: { code?: unknown } } | null)?.error?.code
      throw new ErroApi(
        resp.status,
        typeof code === 'string' ? code : `HTTP_${resp.status}`,
        requestId,
      )
    }
    const json = await lerCorpo()
    const r = schema.safeParse(json)
    if (!r.success) {
      // Sem o corpo: pode conter dado do servidor; só o código e o request id.
      console.error('Resposta fora do contrato', caminho, requestId)
      throw new ErroApi(resp.status, 'RESPOSTA_INVALIDA', requestId)
    }
    return r.data
  }

  async obter<K extends MetricaId>(
    id: K,
    filtros: ContratoMetricas[K]['filtros'],
    opcoes?: OpcoesObter,
  ): Promise<ResultadoDe<K>> {
    // Os 46 schemas de resultado ficam fora do chunk inicial: só a fonte `api` os baixa, na 1a métrica.
    // Forma de leitura (ADR 0036 S1): chave nova em objeto fechado é ignorada, não derruba a tela.
    const { SCHEMAS_RESULTADO_LEITURA, resultadoO2PaginadoLeitura, semDadoRealLeitura } =
      await import('@metricas-dspd/contratos/validacao')
    const o2 = id === 'O2'
    const q = filtrosParaQuery(filtros, o2 ? { pageSize: String(PAGINA_O2) } : {})
    const schema = (o2 ? resultadoO2PaginadoLeitura : SCHEMAS_RESULTADO_LEITURA[id]) as z.ZodType<
      ResultadoDe<K>
    >
    // Métrica sem fonte real: a API responde 200 com o estado `sem-dado-real` e o motivo, sem resultado (pedido 060, P3).
    const r = await this.buscar(
      `/metricas/${id}${q ? `?${q}` : ''}`,
      semDadoRealLeitura.or(schema),
      opcoes?.signal,
    )
    if ('estado' in r) throw new SemDadoRealErro(r.metrica, r.motivo)
    return r
  }

  async listaCards<L extends keyof ListasCards>(
    id: L,
    filtros: FiltrosFluxo,
    { page, pageSize, signal }: OpcoesListaCards,
  ): Promise<ListasCards[L]> {
    const { SCHEMAS_LISTA_CARDS_LEITURA, semDadoRealLeitura } =
      await import('@metricas-dspd/contratos/validacao')
    const q = filtrosParaQuery(filtros, { page: String(page), pageSize: String(pageSize) })
    const r = await this.buscar(
      `/metricas/${id}/cards?${q}`,
      semDadoRealLeitura.or(
        SCHEMAS_LISTA_CARDS_LEITURA[id] as unknown as z.ZodType<ListasCards[L]>,
      ),
      signal,
    )
    if ('estado' in r) throw new SemDadoRealErro(r.metrica, r.motivo)
    return r
  }

  async opcoesFiltro<D extends Dominio>(
    dominio: D,
  ): Promise<Extract<OpcoesFiltro, { dominio: D }>> {
    const { opcoesFiltroFluxoLeitura, opcoesFiltroSustentacaoLeitura } =
      await import('@metricas-dspd/contratos/validacao')
    // O schema é o do domínio pedido: resposta de outro domínio vira RESPOSTA_INVALIDA.
    const schema = (
      dominio === 'businessmap' ? opcoesFiltroFluxoLeitura : opcoesFiltroSustentacaoLeitura
    ) as z.ZodType<OpcoesFiltro>
    return this.buscar(`/filtros/${dominio}`, schema) as Promise<
      Extract<OpcoesFiltro, { dominio: D }>
    >
  }

  async criterios(): Promise<VersaoCriterio[]> {
    const { versaoCriterioLeitura } = await import('@metricas-dspd/contratos/validacao')
    return this.buscar('/criterios', versaoCriterioLeitura.array())
  }

  async dataReferencia(): Promise<string> {
    const { referenciaLeitura } = await import('@metricas-dspd/contratos/validacao')
    return (await this.buscar('/referencia', referenciaLeitura)).dataReferencia
  }

  async estadoColeta(dominio: Dominio): Promise<EstadoColeta> {
    const { estadoColetaLeitura } = await import('@metricas-dspd/contratos/validacao')
    return this.buscar(`/fontes/${dominio}/estado`, estadoColetaLeitura)
  }

  async historicoColetas(dominio: Dominio, pagina: number): Promise<PaginaColetas> {
    const { paginaColetasLeitura } = await import('@metricas-dspd/contratos/validacao')
    return this.buscar(`/fontes/${dominio}/coletas?pagina=${pagina}`, paginaColetasLeitura)
  }
}
