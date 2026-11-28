import { readFileSync } from 'node:fs'
import { CHAMADOS_FORA_DO_RECORTE_MOCK } from '@metricas-dspd/mock'
import { describe, expect, it, vi } from 'vitest'
import { MockFonteMetricas } from '../mock/MockFonteMetricas'
import { HttpFonteMetricas } from './HttpFonteMetricas'

// QA do F1 (K-594, pedido 113, renomeado no 118 W2-F9): o front no pin atual aceita a resposta do estado das coletas do back
// (foraDoRecorte preenchido ou null; K-598) e o O22 com foraDoCalculo (K-545), pelos schemas do próprio pacote.
const json = (corpo: unknown) =>
  new Response(JSON.stringify(corpo), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'X-Request-Id': 'req-12345678' },
  })
const FLUXO = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' as const } }

describe('contrato atual: estado das coletas', () => {
  it('o pin do web é exato (sem ^ nem ~) e a versão instalada é a mesma do pin, sem número fixo no teste', () => {
    const lido = (c: string) =>
      JSON.parse(readFileSync(c, 'utf8')) as {
        version?: string
        dependencies?: Record<string, string>
      }
    const pin = lido('package.json').dependencies?.['@metricas-dspd/contratos']
    expect(pin).toMatch(/^\d+\.\d+\.\d+$/)
    expect(lido('node_modules/@metricas-dspd/contratos/package.json').version).toBe(pin)
  })

  it.each([
    ['preenchido', { chamados: 7, medidoEm: '2026-11-24T10:00:00-03:00' }],
    ['null', null],
  ])('foraDoRecorte %s do back é aceito e chega intacto', async (_n, fora) => {
    const base = await new MockFonteMetricas({ latenciaMs: 0 }).estadoColeta('acelerato')
    const corpo = { ...base, foraDoRecorte: fora }
    const http = new HttpFonteMetricas({ fetchImpl: vi.fn().mockResolvedValue(json(corpo)) })
    expect((await http.estadoColeta('acelerato')).foraDoRecorte).toStrictEqual(fora)
  })

  it('resposta do back 0.5.0 (sem o campo) e foraDoRecorte com tipo errado viram RESPOSTA_INVALIDA', async () => {
    const base = await new MockFonteMetricas({ latenciaMs: 0 }).estadoColeta('acelerato')
    const { foraDoRecorte: _f, ...semCampo } = base
    for (const corpo of [
      semCampo,
      { ...base, foraDoRecorte: { chamados: -1, medidoEm: 'x' } },
      { ...base, foraDoRecorte: { chamados: '1', medidoEm: '2026-11-24T10:00:00-03:00' } },
      { ...base, foraDoRecorte: { chamados: 1, medidoEm: 5 } },
      { ...base, foraDoRecorte: { chamados: 1 } },
    ]) {
      vi.spyOn(console, 'error').mockImplementation(() => {})
      const http = new HttpFonteMetricas({ fetchImpl: vi.fn().mockResolvedValue(json(corpo)) })
      await expect(http.estadoColeta('acelerato')).rejects.toMatchObject({
        code: 'RESPOSTA_INVALIDA',
      })
    }
  })

  it('chave desconhecida em foraDoRecorte é ignorada pela forma de leitura (ADR 0036) e não chega à tela', async () => {
    const base = await new MockFonteMetricas({ latenciaMs: 0 }).estadoColeta('acelerato')
    const corpo = {
      ...base,
      foraDoRecorte: { chamados: 1, medidoEm: '2026-11-24T10:00:00-03:00', equipe: 'a' },
    }
    const http = new HttpFonteMetricas({ fetchImpl: vi.fn().mockResolvedValue(json(corpo)) })
    expect((await http.estadoColeta('acelerato')).foraDoRecorte).toStrictEqual({
      chamados: 1,
      medidoEm: '2026-11-24T10:00:00-03:00',
    })
  })

  it('o mock vem do pacote: BusinessMap sempre null e Acelerato com a contagem fictícia medida na última coleta ok (K-616)', async () => {
    const m = new MockFonteMetricas({ latenciaMs: 0 })
    expect((await m.estadoColeta('businessmap')).foraDoRecorte).toBeNull()
    const fora = (await m.estadoColeta('acelerato')).foraDoRecorte
    expect(fora?.chamados).toBe(CHAMADOS_FORA_DO_RECORTE_MOCK)
    expect(fora?.medidoEm).toMatch(/^\d{4}-\d{2}-\d{2}T/)
  })
})

describe('contrato atual: O22 com foraDoCalculo', () => {
  it.each([
    ['preenchido', { leituraIncompleta: 3, origemPendente: 2 }],
    ['ausente', undefined],
  ])('foraDoCalculo %s é aceito', async (_n, fora) => {
    const m = new MockFonteMetricas({ latenciaMs: 0 })
    const base = (await m.obter('O22', { ...FLUXO })) as Record<string, unknown>
    const { foraDoCalculo: _tirado, ...semFora } = base
    const corpo = fora ? { ...base, foraDoCalculo: fora } : semFora
    const http = new HttpFonteMetricas({ fetchImpl: vi.fn().mockResolvedValue(json(corpo)) })
    const r = (await http.obter('O22', FLUXO)) as unknown as { foraDoCalculo?: unknown }
    expect(r.foraDoCalculo).toStrictEqual(fora)
  })
})
