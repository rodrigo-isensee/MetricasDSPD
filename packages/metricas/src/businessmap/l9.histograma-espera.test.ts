import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao'
import { CALENDARIO_PADRAO, instanteDeIso } from '../core/calendario'
import {
  calcularEIBM,
  calcularO22,
  calcularO3,
  calcularT7,
  EXTENSAO_TAMBEM_BM_VAZIA,
} from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'

// K-592 L9 (ADR 0039, decisão 11a; achados A1 a A3 da auditoria): T7, série mensal das EI e série/variação do P85 do O3
// mostram o valor de 1 a 19 itens, no irmão de amostra pequena com `n`; com 20 ou mais, só o campo velho; com 0, nada.
const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const ctxDe = (e: EspecCard[]) => criarContextoBM(umaBase(e), HOJE_TESTE, CALENDARIO_PADRAO)
const dia2 = (d: number) => String(d).padStart(2, '0')
const entregues = (n: number, mes = '2026-09', prefixo = 'E'): EspecCard[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `${prefixo}${i}`,
    tipo: 'Melhoria',
    criado: `${mes}-01T09:00-03:00`,
    trilha: trilhaSimples(
      `${mes}-01T09:00-03:00`,
      `${mes}-01T10:00-03:00`,
      `${mes}-02T08:00-03:00`,
      `${mes}-${dia2(3 + (i % 8))}T17:00-03:00`,
    ),
  }))

describe('L9 T7: histograma das frentes concluídas', () => {
  const frentes = (n: number): EspecCard[] => [
    {
      id: 'P1',
      gran: 'projeto',
      criado: '2026-06-01T09:00-03:00',
      trilha: [['Em desenvolvimento', '2026-06-20T09:00-03:00']],
    },
    ...Array.from({ length: n }, (_, i) => ({
      id: `F${i}`,
      gran: 'frente' as const,
      pai: 'P1',
      criado: '2026-09-01T09:00-03:00',
      trilha: trilhaSimples(
        '2026-09-01T09:00-03:00',
        '2026-09-01T10:00-03:00',
        '2026-09-02T08:00-03:00',
        `2026-09-${dia2(3 + (i % 8))}T17:00-03:00`,
      ),
    })),
  ]
  it.each([1, 5, 19])('n %i: estatística insuficiente com as faixas e n', (n) => {
    const r = calcularT7(ctxDe(frentes(n)), F)
    expect(r.histograma).toMatchObject({ status: 'insuficiente', n, minimo: 20 })
    const v = r.histograma.status === 'insuficiente' ? r.histograma.valor : undefined
    expect(v?.faixas.reduce((s, x) => s + x.contagem, 0)).toBe(n)
    expect(SCHEMAS_RESULTADO.T7.safeParse(r).success).toBe(true)
  })
  it('n 20: ok, as faixas somam 20', () => {
    const r = calcularT7(ctxDe(frentes(20)), F)
    expect(r.histograma.status).toBe('ok')
    const v = r.histograma.status === 'ok' ? r.histograma.valor : undefined
    expect(v?.faixas.reduce((s, x) => s + x.contagem, 0)).toBe(20)
  })
  it('n 0: sem valor', () => {
    const r = calcularT7(ctxDe(frentes(0)), F)
    expect(r.histograma).toMatchObject({ status: 'insuficiente', n: 0 })
    expect(r.histograma).not.toHaveProperty('valor')
  })
})

describe('L9 O22: abaixo de 20 o histograma segue null (irmão pendente, ADR 0036)', () => {
  it.each([1, 5, 19])('n %i: histograma null', (n) => {
    const t = (iso: string) => instanteDeIso(iso, CALENDARIO_PADRAO)
    const cards: EspecCard[] = Array.from({ length: n }, (_, i) => ({
      id: `Q${i}`,
      tipo: 'Requisição',
      criado: '2026-09-01T08:00:00-03:00',
      trilha: trilhaSimples(
        '2026-09-01T08:00:00-03:00',
        '2026-09-02T08:00:00-03:00',
        '2026-09-03T08:00:00-03:00',
        '2026-09-30T10:00:00-03:00',
      ),
    }))
    const toques = Object.fromEntries(cards.map((c) => [c.id, t('2026-09-02T08:00:00-03:00')]))
    const r = calcularO22(ctxDe(cards), F, { ...EXTENSAO_TAMBEM_BM_VAZIA, primeiroToque: toques })
    expect(r.porTipo[0]?.histograma).toBeNull()
    expect(SCHEMAS_RESULTADO.O22.safeParse(r).success).toBe(true)
  })
})

describe('L9 EI (BusinessMap): série mensal', () => {
  const ei = (n: number) =>
    calcularEIBM(
      ctxDe(
        Array.from({ length: n }, (_, i) => ({
          id: `E${i}`,
          criado: '2026-08-03T08:00-03:00',
          trilha: trilhaSimples(
            '2026-08-03T08:00-03:00',
            '2026-08-10T08:00-03:00',
            '2026-08-10T09:00-03:00',
            '2026-08-14T17:00-03:00',
          ),
        })),
      ),
      F,
      'FL1',
    )
  const pontos = (n: number) => (ei(n).segmentos[0]?.serie ?? []).filter((p) => p.n === n)
  it.each([1, 5, 19])('n %i: medianas nulas e irmão com n e valor', (n) => {
    const ps = pontos(n)
    expect(ps.length).toBeGreaterThan(0)
    for (const p of ps) {
      expect(p.cliente).toBeNull()
      expect(p.time).toBeNull()
      expect(p.indicePct).toBeNull()
      expect(p.medianasAmostraPequena?.n).toBe(n)
      expect(p.medianasAmostraPequena?.valor.cliente).toBeCloseTo(10, 5)
      expect(p.medianasAmostraPequena?.valor.time).toBeCloseTo(5, 5)
      expect(p.medianasAmostraPequena?.valor.indicePct).toBeCloseTo(50, 5)
    }
    expect(SCHEMAS_RESULTADO.EI_FL1.safeParse(ei(n)).success).toBe(true)
  })
  it('n 20: medianas publicadas e sem irmão', () => {
    const ps = pontos(20)
    expect(ps.length).toBeGreaterThan(0)
    for (const p of ps) {
      expect(p.cliente).not.toBeNull()
      expect(p).not.toHaveProperty('medianasAmostraPequena')
    }
  })
  it('mês sem itens: n 0, sem irmão', () => {
    const p0 = (ei(5).segmentos[0]?.serie ?? []).filter((p) => p.n === 0)
    for (const p of p0) expect(p).not.toHaveProperty('medianasAmostraPequena')
  })
})

describe('L9 O3: série semanal e variação do P85', () => {
  const classe = (atual: number, anterior: number) =>
    calcularO3(
      ctxDe([...entregues(atual), ...entregues(anterior, '2026-03', 'A')]),
      F,
    ).classes.find((c) => c.tipo === 'Melhoria')
  it.each([1, 5, 19])('n %i: série com p85 null e irmão com n e valor', (n) => {
    const c = classe(n, 0)
    const ps = (c?.serieP85 ?? []).filter((p) => p.n === n)
    expect(ps.length).toBeGreaterThan(0)
    for (const p of ps) {
      expect(p.p85).toBeNull()
      expect(p.p85AmostraPequena?.n).toBe(n)
      expect(p.p85AmostraPequena?.valor).toEqual(expect.any(Number))
    }
    expect(c?.variacaoP85.atual).toBeNull()
    expect(c?.variacaoP85.atualAmostraPequena?.n).toBe(n)
    // sem itens na janela anterior: não há variação a mostrar
    expect(c?.variacaoP85).not.toHaveProperty('anteriorAmostraPequena')
    expect(c?.variacaoP85).not.toHaveProperty('variacaoPctAmostraPequena')
  })
  it('n 20: série publicada e sem irmão', () => {
    const c = classe(20, 0)
    const ps = (c?.serieP85 ?? []).filter((p) => p.n === 20)
    expect(ps.length).toBeGreaterThan(0)
    for (const p of ps) {
      expect(p.p85).not.toBeNull()
      expect(p).not.toHaveProperty('p85AmostraPequena')
    }
    expect(c?.variacaoP85).not.toHaveProperty('atualAmostraPequena')
  })
  it('variação com os dois lados pequenos: valores com n de cada lado e variação com o menor n', () => {
    const c = classe(5, 3)
    const v = c?.variacaoP85
    expect(v?.atual).toBeNull()
    expect(v?.anterior).toBeNull()
    expect(v?.variacaoPct).toBeNull()
    expect(v?.atualAmostraPequena?.n).toBe(5)
    expect(v?.anteriorAmostraPequena?.n).toBe(3)
    const a = v?.atualAmostraPequena?.valor as number
    const b = v?.anteriorAmostraPequena?.valor as number
    expect(v?.variacaoPctAmostraPequena?.n).toBe(3)
    expect(v?.variacaoPctAmostraPequena?.valor).toBeCloseTo(((a - b) / b) * 100, 1)
  })
  it('um lado com 20 e o outro pequeno: o lado publicado não ganha irmão; a variação sai com o n do pequeno', () => {
    const c = classe(20, 4)
    const v = c?.variacaoP85
    expect(v?.atual).not.toBeNull()
    expect(v).not.toHaveProperty('atualAmostraPequena')
    expect(v?.anterior).toBeNull()
    expect(v?.anteriorAmostraPequena?.n).toBe(4)
    expect(v?.variacaoPct).toBeNull()
    expect(v?.variacaoPctAmostraPequena?.n).toBe(4)
  })
  it('20 dos dois lados: variação publicada e nenhum irmão', () => {
    const v = classe(20, 20)?.variacaoP85
    expect(v?.variacaoPct).not.toBeNull()
    expect(Object.keys(v ?? {}).filter((k) => k.endsWith('AmostraPequena'))).toEqual([])
  })
  it('o schema aceita o resultado com os irmãos', () => {
    const r = calcularO3(ctxDe([...entregues(5), ...entregues(3, '2026-03', 'A')]), F)
    expect(SCHEMAS_RESULTADO.O3.safeParse(r).success).toBe(true)
  })
})
