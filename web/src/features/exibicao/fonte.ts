import {
  lerMarcacaoExibicao,
  marcacaoExibicaoSchema,
  type MarcacaoExibicao,
} from '@metricas-dspd/contratos'
import { ErroApi } from '@/data/http/ErroApi'

/** Chave da cópia local da marcação (D6 do 117). Guarda só lugar e habilitada: nunca o código de edição. */
export const CHAVE_EXIBICAO = 'metricas-dspd:exibicao:v1'
/** Prazo para o `GET /exibicao` voltar antes de valer o padrão (D6 do 117). */
export const PRAZO_EXIBICAO_MS = 1500
export const TEMPO_LIMITE_EXIBICAO_MS = 15_000

/**
 * Porta da marcação de exibição, para todos (lugar e habilitada; ADR 0040, pedido 122). Só leitura neste lote.
 * Falha, resposta fora do contrato e prazo estourado nunca quebram o painel: quem usa a porta cai no padrão.
 */
export interface FonteExibicao {
  readonly tipo: 'api' | 'mock'
  /** Rejeita se a marcação não puder ser lida; quem chama decide o padrão (o `ProvedorExibicao`). */
  obter(signal?: AbortSignal): Promise<MarcacaoExibicao>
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
