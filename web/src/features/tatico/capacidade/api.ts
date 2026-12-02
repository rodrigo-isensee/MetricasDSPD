import type { RespostaCapacidadeV2 } from '@metricas-dspd/contratos'
import { ErroApi } from '@/data/http/ErroApi'
import type { ConsultaCapacidade, FonteCapacidade } from './types'

export const TEMPO_LIMITE_MS = 15_000
const CAMINHO = '/api/v2/tatico/capacidade'

/** Query da rota (estrita): `equipe` só quando existe (nunca `todas`), depois `de`, `ate` e `mes`. */
export function consultaParaQuery(c: ConsultaCapacidade): string {
  const q = new URLSearchParams()
  if (c.equipe && c.equipe !== 'todas') q.set('equipe', c.equipe)
  q.set('de', c.de)
  q.set('ate', c.ate)
  q.set('mes', c.mes)
  return q.toString()
}

export interface OpcoesHttpCapacidade {
  caminho?: string
  /** Implementação de `fetch` (testes). */
  fetchImpl?: typeof fetch
  tempoLimiteMs?: number
}

/**
 * Fonte pela rota real. `no-store` porque a resposta traz nome de pessoa (nada vai a `localStorage`). A resposta passa pela
 * leitura tolerante do contrato (`respostaCapacidadeV2Leitura`, ADR 0036 S1): forma errada vira `RESPOSTA_INVALIDA`, sem o
 * corpo no log.
 */
export function criarFonteHttpCapacidade({
  caminho = CAMINHO,
  fetchImpl,
  tempoLimiteMs = TEMPO_LIMITE_MS,
}: OpcoesHttpCapacidade = {}): FonteCapacidade {
  const chamar = async (query: string, signal?: AbortSignal): Promise<Response> => {
    const limite = AbortSignal.timeout(tempoLimiteMs)
    try {
      return await (fetchImpl ?? ((...a) => fetch(...a)))(`${caminho}?${query}`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: signal ? AbortSignal.any([signal, limite]) : limite,
      })
    } catch (e) {
      if (signal?.aborted) throw e
      throw new ErroApi(0, limite.aborted ? 'TEMPO_ESGOTADO' : 'REDE_INDISPONIVEL')
    }
  }
  const codigoDoErro = async (resp: Response): Promise<string> => {
    try {
      const corpo = (await resp.json()) as { error?: { code?: unknown } } | null
      const code = corpo?.error?.code
      return typeof code === 'string' ? code : `HTTP_${resp.status}`
    } catch {
      return `HTTP_${resp.status}`
    }
  }
  return {
    async buscar(consulta, signal): Promise<RespostaCapacidadeV2> {
      const resp = await chamar(consultaParaQuery(consulta), signal)
      if (!resp.ok) throw new ErroApi(resp.status, await codigoDoErro(resp))
      let json: unknown = null
      try {
        json = await resp.json()
      } catch {
        if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
      }
      const { respostaCapacidadeV2Leitura } = await import('@metricas-dspd/contratos/validacao')
      const r = respostaCapacidadeV2Leitura.safeParse(json)
      if (!r.success) throw new ErroApi(resp.status, 'RESPOSTA_INVALIDA')
      return r.data
    },
  }
}

export const fonteHttpCapacidade: FonteCapacidade = criarFonteHttpCapacidade()

/** Modo mock: a fixture de `packages/mock`, sem rede e sem guardar nada. O gerador não depende do filtro. */
export const fonteMockCapacidade: FonteCapacidade = {
  async buscar(): Promise<RespostaCapacidadeV2> {
    // ADR 0030 D6: no build, VITE_FONTE vira constante ('api' por padrão) e o ramo do mock sai do bundle.
    if (import.meta.env.VITE_FONTE !== 'api') {
      const mock = await import('@metricas-dspd/mock')
      return mock.gerarCapacidadeMockV2({ hoje: mock.CONFIG_PADRAO.hoje })
    }
    throw new Error('Fonte mock indisponível com VITE_FONTE=api')
  },
}
