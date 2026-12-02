import { gerarCapacidadeMockV2, CONFIG_PADRAO } from '@metricas-dspd/mock'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ErroApi } from '@/data/http/ErroApi'
import { consultaParaQuery, criarFonteHttpCapacidade, fonteMockCapacidade } from './api'

const CONSULTA = { mes: '2026-09', de: '2026-09-01', ate: '2026-09-30' }
const resposta = () => gerarCapacidadeMockV2({ hoje: CONFIG_PADRAO.hoje })
const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } })

describe('consultaParaQuery', () => {
  it('só de, ate e mes; equipe=todas nunca vai', () => {
    expect(consultaParaQuery(CONSULTA)).toBe('de=2026-09-01&ate=2026-09-30&mes=2026-09')
    expect(consultaParaQuery({ ...CONSULTA, equipe: 'todas' })).toBe(
      'de=2026-09-01&ate=2026-09-30&mes=2026-09',
    )
  })

  it('uma equipe vai como slug', () => {
    expect(
      new URLSearchParams(consultaParaQuery({ ...CONSULTA, equipe: 'portal' })).get('equipe'),
    ).toBe('portal')
  })
})

describe('fonte HTTP da capacidade', () => {
  it('chama GET sem cache e devolve a resposta validada; nada em localStorage', async () => {
    const espiao = vi.spyOn(Storage.prototype, 'setItem')
    const fetchImpl = vi.fn(() => Promise.resolve(json(resposta())))
    const r = await criarFonteHttpCapacidade({ fetchImpl }).buscar(CONSULTA)
    expect(r.versaoContrato).toBe(2)
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('/api/v2/tatico/capacidade?de=2026-09-01&ate=2026-09-30&mes=2026-09')
    expect(init.cache).toBe('no-store')
    expect(espiao).not.toHaveBeenCalled()
  })

  it('resposta fora do schema dá RESPOSTA_INVALIDA', async () => {
    const fetchImpl = vi.fn(() => Promise.resolve(json({ nome: 'Fulana' })))
    await expect(criarFonteHttpCapacidade({ fetchImpl }).buscar(CONSULTA)).rejects.toMatchObject({
      code: 'RESPOSTA_INVALIDA',
    })
  })

  it('erro HTTP leva o código do corpo padrão', async () => {
    const fetchImpl = vi.fn(() =>
      Promise.resolve(json({ error: { code: 'PERIODO_INVALIDO' } }, 400)),
    )
    const e = await criarFonteHttpCapacidade({ fetchImpl })
      .buscar(CONSULTA)
      .catch((x: unknown) => x)
    expect(e).toBeInstanceOf(ErroApi)
    expect(e).toMatchObject({ status: 400, code: 'PERIODO_INVALIDO' })
  })

  it('rede fora do ar dá REDE_INDISPONIVEL', async () => {
    const fetchImpl = vi.fn(() => Promise.reject(new TypeError('falhou')))
    await expect(criarFonteHttpCapacidade({ fetchImpl }).buscar(CONSULTA)).rejects.toMatchObject({
      code: 'REDE_INDISPONIVEL',
    })
  })

  it('tempo esgotado dá TEMPO_ESGOTADO', async () => {
    const fetchImpl = vi.fn(
      (_u: string, init?: RequestInit) =>
        new Promise<Response>((_ok, falha) => {
          init?.signal?.addEventListener('abort', () =>
            falha(new DOMException('t', 'TimeoutError')),
          )
        }),
    )
    await expect(
      criarFonteHttpCapacidade({
        fetchImpl: fetchImpl as unknown as typeof fetch,
        tempoLimiteMs: 5,
      }).buscar(CONSULTA),
    ).rejects.toMatchObject({ code: 'TEMPO_ESGOTADO' })
  })
})

describe('fonte mock da capacidade', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('com VITE_FONTE=api a fonte mock rejeita e não devolve fixture', async () => {
    vi.stubEnv('VITE_FONTE', 'api')
    await expect(fonteMockCapacidade.buscar(CONSULTA)).rejects.toThrow(
      'Fonte mock indisponível com VITE_FONTE=api',
    )
  })

  it('sem VITE_FONTE=api devolve a fixture do mock', async () => {
    vi.stubEnv('VITE_FONTE', 'mock')
    const r = await fonteMockCapacidade.buscar(CONSULTA)
    expect(r.versaoContrato).toBe(2)
  })
})
