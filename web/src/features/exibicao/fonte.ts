import {
  lerMarcacaoExibicao,
  marcacaoExibicaoSchema,
  type CorpoMarcacaoExibicao,
  type MarcacaoExibicao,
} from '@metricas-dspd/contratos'
import { ErroApi } from '@/data/http/ErroApi'

/** Chave da cópia local da marcação (D6 do 117). Guarda só lugar e habilitada: nunca o código de edição. */
export const CHAVE_EXIBICAO = 'metricas-dspd:exibicao:v1'
/** Prazo para o `GET /exibicao` voltar antes de valer o padrão (D6 do 117). */
export const PRAZO_EXIBICAO_MS = 1500
export const TEMPO_LIMITE_EXIBICAO_MS = 15_000

/**
 * Porta da marcação de exibição, para todos (lugar e habilitada; ADR 0040, pedido 122): lê (`obter`) e grava (`gravar`).
 * Falha, resposta fora do contrato e prazo estourado nunca quebram o painel: quem usa a porta cai no padrão.
 */
export interface FonteExibicao {
  readonly tipo: 'api' | 'mock'
  /** Rejeita se a marcação não puder ser lida; quem chama decide o padrão (o `ProvedorExibicao`). */
  obter(signal?: AbortSignal): Promise<MarcacaoExibicao>
  /**
   * `PUT /exibicao` (F8b do 122): grava os dois controles de uma vez, com a `revisao` da última leitura.
   * Rejeita com `ErroApi` (409 = a marcação mudou desde a leitura). Devolve a marcação gravada.
   */
  gravar(corpo: CorpoMarcacaoExibicao, signal?: AbortSignal): Promise<MarcacaoExibicao>
}

/**
 * A estrutura que o contrato lê sem cair no padrão: objeto com `versao` 1 ou 2 e `revisao` válida,
 * conferida pelo schema do contrato (`marcacaoExibicaoSchema`), sem repetir a regra aqui.
 */
export function temEstruturaValida(bruto: unknown): boolean {
  if (typeof bruto !== 'object' || bruto === null) return false
  const { versao, revisao } = bruto as { versao?: unknown; revisao?: unknown }
  return (
    (versao === 1 || versao === 2) &&
    marcacaoExibicaoSchema.shape.revisao.safeParse(revisao).success
  )
}

export interface OpcoesHttpExibicao {
  /** Base da API, relativa à origem (mesma origem, sem CORS). */
  base?: string
  fetchImpl?: typeof fetch
  tempoLimiteMs?: number
}

/** `GET /exibicao`, sem login e sem cabeçalho de edição. Leitura tolerante pelo contrato (id desconhecido descarta só a entrada). */
export class HttpFonteExibicao implements FonteExibicao {
  readonly tipo = 'api' as const
  private readonly base: string
  private readonly fetchImpl: typeof fetch
  private readonly tempoLimiteMs: number

  constructor({
    base = '/api/v1',
    fetchImpl,
    tempoLimiteMs = TEMPO_LIMITE_EXIBICAO_MS,
  }: OpcoesHttpExibicao = {}) {
    this.base = base.replace(/\/+$/, '')
    this.tempoLimiteMs = tempoLimiteMs
    this.fetchImpl = fetchImpl ?? ((...a) => fetch(...a))
  }

  async obter(signal?: AbortSignal): Promise<MarcacaoExibicao> {
    const limite = AbortSignal.timeout(this.tempoLimiteMs)
    let resp: Response
    try {
      resp = await this.fetchImpl(`${this.base}/exibicao`, {
        headers: { Accept: 'application/json' },
        signal: signal ? AbortSignal.any([signal, limite]) : limite,
      })
    } catch (e) {
      if (signal?.aborted) throw e
      throw new ErroApi(0, limite.aborted ? 'TEMPO_ESGOTADO' : 'REDE_INDISPONIVEL')
    }
    if (!resp.ok)
      throw new ErroApi(resp.status, `HTTP_${resp.status}`, resp.headers.get('X-Request-Id'))
    let corpo: unknown
    try {
      corpo = await resp.json()
    } catch (e) {
      if (signal?.aborted) throw e
      throw new ErroApi(resp.status, 'RESPOSTA_INVALIDA', resp.headers.get('X-Request-Id'))
    }
    // Estrutura inválida não é "marcação vazia": rejeita, para não trocar uma cópia válida pelo padrão.
    if (!temEstruturaValida(corpo))
      throw new ErroApi(resp.status, 'RESPOSTA_INVALIDA', resp.headers.get('X-Request-Id'))
    return lerMarcacaoExibicao(corpo)
  }

  /**
   * `PUT /exibicao` sem cabeçalho de edição: pela decisão do dono de 29/11 10:26 não há senha nem código por enquanto
   * (o acesso é o da homologação). O 200 é lido pelo contrato; erro vira `ErroApi` com o `error.code` do corpo.
   */
  async gravar(corpo: CorpoMarcacaoExibicao, signal?: AbortSignal): Promise<MarcacaoExibicao> {
    const limite = AbortSignal.timeout(this.tempoLimiteMs)
    let resp: Response
    try {
      resp = await this.fetchImpl(`${this.base}/exibicao`, {
        method: 'PUT',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(corpo),
        signal: signal ? AbortSignal.any([signal, limite]) : limite,
      })
    } catch (e) {
      if (signal?.aborted) throw e
      throw new ErroApi(0, limite.aborted ? 'TEMPO_ESGOTADO' : 'REDE_INDISPONIVEL')
    }
    const requestId = resp.headers.get('X-Request-Id')
    let json: unknown
    try {
      json = await resp.json()
    } catch (e) {
      if (signal?.aborted) throw e
      throw new ErroApi(
        resp.status,
        resp.ok ? 'RESPOSTA_INVALIDA' : `HTTP_${resp.status}`,
        requestId,
      )
    }
    if (!resp.ok)
      throw new ErroApi(resp.status, codigoDoErro(json) ?? `HTTP_${resp.status}`, requestId)
    if (!temEstruturaValida(json)) throw new ErroApi(resp.status, 'RESPOSTA_INVALIDA', requestId)
    return lerMarcacaoExibicao(json)
  }
}

/** `error.code` do corpo padrão `{ error: { code, message } }`, ou `undefined`. */
function codigoDoErro(json: unknown): string | undefined {
  if (typeof json !== 'object' || json === null) return undefined
  const erro = (json as { error?: unknown }).error
  if (typeof erro !== 'object' || erro === null) return undefined
  const { code } = erro as { code?: unknown }
  return typeof code === 'string' && /^[A-Z0-9_]{1,64}$/.test(code) ? code : undefined
}

type Armazenamento = Pick<Storage, 'getItem' | 'setItem'>

/** Cópia local da última marcação válida. Ausente, ilegível ou de estrutura inválida = sem cópia (`null`). */
export function lerCopiaLocal(armazenamento: Armazenamento): MarcacaoExibicao | null {
  try {
    const bruto = armazenamento.getItem(CHAVE_EXIBICAO)
    if (bruto === null) return null
    const json: unknown = JSON.parse(bruto)
    return temEstruturaValida(json) ? lerMarcacaoExibicao(json) : null
  } catch {
    return null
  }
}

/** Falha de gravação (cota cheia, armazenamento bloqueado) é ignorada: a cópia é só um acelerador. */
export function gravarCopiaLocal(armazenamento: Armazenamento, m: MarcacaoExibicao): void {
  try {
    armazenamento.setItem(CHAVE_EXIBICAO, JSON.stringify(m))
  } catch {
    /* sem cópia na próxima carga; o painel segue */
  }
}
