import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo, TipoCard } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'
import {
  calcularE1,
  calcularE2,
  calcularE5,
  calcularT2,
  calcularT3,
  calcularT5,
  type BaseBM,
} from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'

// K-592 L3b (ADR 0039, decisão 11a): T2, T3, T5, E1, E2 e E5. Campo velho igual com 20 ou mais; de 1 a 19 o irmão
// `<campo>AmostraPequena { n, valor }`; com 0 item, nada.
const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const ctxDe = (base: BaseBM) => criarContextoBM(base, HOJE_TESTE, CALENDARIO_PADRAO)
const dia = (i: number) => `2026-09-0${1 + (i % 9)}`
const entregue = (id: string, extra: Partial<EspecCard> = {}, d = '2026-09-02'): EspecCard => ({
  id,
  criado: d + 'T08:00-03:00',
  trilha: trilhaSimples(
    d + 'T08:00-03:00',
    d + 'T09:00-03:00',
    d + 'T10:00-03:00',
    d + 'T16:00-03:00',
  ),
  ...extra,
})
const varios = (n: number, f: (i: number) => EspecCard) => Array.from({ length: n }, (_, i) => f(i))
const projetos = (n: number) =>
  varios(n, (i) => entregue(`P${i}`, { gran: 'projeto', tipo: 'Iniciativa' }, dia(i)))
const nenhum = (o: object, ...ks: string[]) => ks.forEach((k) => expect(o, k).not.toHaveProperty(k))

describe('T2: sleAmostraPequena', () => {
  const media = (n: number) =>
    calcularT2(ctxDe(umaBase(varios(n, (i) => entregue(`L${i}`)))), F).classes.find(
      (c) => c.classe === 'Média',
    )
  it.each([1, 19])('n %i: sle segue null; o irmão traz o SLE com n', (n) => {
    const c = media(n)
    expect(c?.sle).toBeNull()
    expect(c?.sleAmostraPequena?.n).toBe(n)
    expect(c?.sleAmostraPequena?.valor).toEqual({
      diasUteis: expect.any(Number),
      publicadoEm: expect.any(String),
    })
  })
  it('n 20: sle como sempre, sem irmão; n 0: sem irmão', () => {
    const c = media(20)
    expect(c?.sle).not.toBeNull()
    nenhum(c ?? {}, 'sleAmostraPequena')
    nenhum(media(0) ?? {}, 'sleAmostraPequena')
  })
})

describe('T3: pctAmostraPequena por fatia', () => {
  const tipado = (n: number, tipo: TipoCard, p: string) =>
    varios(n, (i) => entregue(`${p}${i}`, { tipo }, dia(i)))
  const fatia = (r: ReturnType<typeof calcularT3>, nome: string) =>
    r.naturezas.find((x) => x.natureza === nome)
  it('fatia de 1 a 19: pct null e irmão com n da fatia, em itens e em tempo', () => {
    const base = umaBase([
      ...tipado(30, 'Trabalho de produto', 'P'),
      ...tipado(19, 'Habilitador', 'H'),
    ])
    const r = calcularT3(ctxDe(base), F)
    const h = fatia(r, 'Habilitador')
    expect(h?.itens.pct).toBeNull()
    expect(h?.itens.pctAmostraPequena?.n).toBe(19)
    expect(h?.itens.pctAmostraPequena?.valor).toBeCloseTo((19 / 49) * 100, 1)
    expect(h?.tempo.pct).toBeNull()
    expect(h?.tempo.pctAmostraPequena?.n).toBe(19)
    nenhum(fatia(r, 'Correção em produção')?.itens ?? {}, 'pctAmostraPequena') // 0 item
  })
  it('fatia de 20 ou mais: igual a antes, sem irmão', () => {
    const base = umaBase([
      ...tipado(30, 'Trabalho de produto', 'P'),
      ...tipado(20, 'Habilitador', 'H'),
    ])
    const r = calcularT3(ctxDe(base), F)
    for (const n of ['Produto', 'Habilitador']) {
      expect(fatia(r, n)?.itens.pct).not.toBeNull()
      nenhum(fatia(r, n)?.itens ?? {}, 'pctAmostraPequena')
      nenhum(fatia(r, n)?.tempo ?? {}, 'pctAmostraPequena')
    }
  })
  it('total de 19 (tudo em uma fatia): o irmão sai', () => {
    const r = calcularT3(ctxDe(umaBase(tipado(19, 'Habilitador', 'H'))), F)
    expect(fatia(r, 'Habilitador')?.itens.pctAmostraPequena).toEqual({ n: 19, valor: 100 })
  })
})

describe('T5: variacaoSemestre com semestre anterior de 1 a 19 itens', () => {
  const base = (nAnt: number) => {
    const b = umaBase([
      ...varios(25, (i) => entregue(`A${i}`, {}, dia(i))),
      ...varios(nAnt, (i) => entregue(`B${i}`, {}, '2026-02-10')),
    ])
    // 5 de falha no atual (20%) e, no anterior, metade (50%)
    b.cards.forEach((c) => {
      const k = Number(c.card_id.slice(1))
      const falha =
        (c.card_id.startsWith('A') && k < 5) || (c.card_id.startsWith('B') && k % 2 === 0)
      if (falha) c.origem_demanda = 'Erro em entrega anterior'
    })
    return b
  }
  it('anterior com 10 itens: campos velhos null, irmãos com n = 10', () => {
    const v = calcularT5(ctxDe(base(10)), F).variacaoSemestre[0]
    expect(v?.anteriorPct).toBeNull()
    expect(v?.variacaoPct).toBeNull()
    expect(v?.anteriorPctAmostraPequena).toEqual({ n: 10, valor: 50 })
    expect(v?.variacaoPctAmostraPequena).toEqual({ n: 10, valor: -60 })
  })
  it('anterior com 20: igual a antes, sem irmãos; sem anterior: sem irmãos', () => {
    const v = calcularT5(ctxDe(base(20)), F).variacaoSemestre[0]
    expect(v?.anteriorPct).not.toBeNull()
    nenhum(v ?? {}, 'anteriorPctAmostraPequena', 'variacaoPctAmostraPequena')
    const sem = calcularT5(ctxDe(base(0)), F).variacaoSemestre[0]
    nenhum(sem ?? {}, 'anteriorPctAmostraPequena', 'variacaoPctAmostraPequena')
  })
})

describe('E1: variacaoMediana com janela de 1 a 19 projetos', () => {
  const seg = (n: number) => calcularE1(ctxDe(umaBase(projetos(n))), F).segmentos[0]
  it.each([1, 19])('n %i: atual null e irmão com n; sem anterior, sem variação', (n) => {
    const v = seg(n)?.variacaoMediana
    expect(v?.atual).toBeNull()
    expect(v?.atualAmostraPequena?.n).toBe(n)
    expect(v?.atualAmostraPequena?.valor).toEqual(expect.any(Number))
    nenhum(v ?? {}, 'anteriorAmostraPequena', 'variacaoPctAmostraPequena')
  })
  it('n 20: atual como sempre, sem irmão; n 0: sem irmão', () => {
    const v = seg(20)?.variacaoMediana
    expect(v?.atual).not.toBeNull()
    nenhum(v ?? {}, 'atualAmostraPequena')
    nenhum(seg(0)?.variacaoMediana ?? {}, 'atualAmostraPequena')
  })
})

describe('E2: pctAmostraPequena por segmento do trimestre', () => {
  const trim = (n: number) =>
    calcularE2(ctxDe(umaBase(varios(n, (i) => entregue(`E${i}`, {}, dia(i))))), F).trimestres.find(
      (t) => t.n > 0,
    )
  it.each([1, 19])('n %i: pct null e irmão com n do trimestre', (n) => {
    const t = trim(n)
    expect(t?.n).toBe(n)
    const s = t?.segmentos.find((x) => x.n === n)
    expect(s?.pct).toBeNull()
    expect(s?.pctAmostraPequena).toEqual({ n, valor: 100 })
  })
  it('n 20: pct como sempre, sem irmão', () => {
    for (const s of trim(20)?.segmentos ?? []) nenhum(s, 'pctAmostraPequena')
    expect(trim(20)?.segmentos.some((s) => s.pct !== null)).toBe(true)
  })
})

describe('E5: vazaoSemanal.medianaAmostraPequena', () => {
  const vazao = (n: number) =>
    calcularE5(ctxDe(umaBase(varios(n, (i) => entregue(`F${i}`, { gran: 'frente' }, dia(i))))), F)
      .vazaoSemanal
  it.each([1, 19])('n %i: mediana null e irmão com n', (n) => {
    const v = vazao(n)
    expect(v.mediana).toBeNull()
    expect(v.medianaAmostraPequena?.n).toBe(n)
    expect(v.medianaAmostraPequena?.valor).toEqual(expect.any(Number))
  })
  it('n 20: mediana como sempre, sem irmão; n 0: sem irmão', () => {
    expect(vazao(20).mediana).not.toBeNull()
    nenhum(vazao(20), 'medianaAmostraPequena')
    nenhum(vazao(0), 'medianaAmostraPequena')
  })
})

describe('L3b: n = 0 em T3, T5 e E2 não gera irmão AmostraPequena', () => {
  const chaves = (v: unknown, a: string[] = []): string[] => {
    if (Array.isArray(v)) v.forEach((x) => chaves(x, a))
    else if (v && typeof v === 'object')
      for (const [k, x] of Object.entries(v)) {
        if (k.endsWith('AmostraPequena')) a.push(k)
        chaves(x, a)
      }
    return a
  }
  const ctx = ctxDe(umaBase([]))
  it('T3', () => expect(chaves(calcularT3(ctx, F))).toEqual([]))
  it('T5', () => expect(chaves(calcularT5(ctx, F))).toEqual([]))
  it('E2', () => expect(chaves(calcularE2(ctx, F))).toEqual([]))
})
