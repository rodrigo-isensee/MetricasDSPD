import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'
import {
  calcularO10,
  calcularO11,
  calcularO14,
  calcularO15,
  calcularO16,
  calcularO8,
  calcularO9,
} from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'

// K-592 L3a (ADR 0039, decisão 11a): O8, O9, O10, O11, O14, O15 e O16. Por métrica, n = 19 mostra o campo velho como hoje
// (null/0/vazio) e o irmão `<campo>AmostraPequena` com n e valor; n = 20 sem irmão.
const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const ctxDe = (e: EspecCard[]) => criarContextoBM(umaBase(e), HOJE_TESTE, CALENDARIO_PADRAO)
const dia2 = (d: number) => String(d).padStart(2, '0')
const entregues = (n: number, extra: Partial<EspecCard> = {}): EspecCard[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `E${i}`,
    tipo: 'Melhoria' as const,
    criado: '2026-09-01T09:00-03:00',
    trilha: trilhaSimples(
      '2026-09-01T09:00-03:00',
      '2026-09-01T10:00-03:00',
      '2026-09-02T08:00-03:00',
      '2026-09-' + dia2(3 + (i % 8)) + 'T17:00-03:00',
    ),
    ...extra,
  }))
const semIrmao = (o: object) =>
  expect(Object.keys(o).filter((k) => k.endsWith('AmostraPequena'))).toEqual([])

describe('L3a O8: mediana por tamanho', () => {
  const porTamanho = (n: number) => {
    const base = umaBase(entregues(n))
    const ctx = criarContextoBM(
      { ...base, cards: base.cards.map((c) => ({ ...c, tamanho_declarado: 'M' as const })) },
      HOJE_TESTE,
      CALENDARIO_PADRAO,
    )
    return calcularO8(ctx, F).tipos[0]?.porTamanho?.find((t) => t.tamanho === 'M')
  }
  it('n 19: mediana null e irmão com n e valor', () => {
    const m = porTamanho(19)
    expect(m?.mediana).toBeNull()
    expect(m?.medianaAmostraPequena?.n).toBe(19)
    expect(m?.medianaAmostraPequena?.valor).toEqual(expect.any(Number))
  })
  it('n 20: mediana publicada e sem irmão', () => {
    const m = porTamanho(20)
    expect(m?.mediana).toEqual(expect.any(Number))
    semIrmao(m as object)
  })
})

describe('L3a O9: P50/P85 por relógio na série mensal', () => {
  const mes = (n: number) =>
    calcularO9(ctxDe(entregues(n)), F)
      .classes.find((c) => c.tipo === 'Melhoria')
      ?.serieMensal.find((m) => m.n === n)
  it('n 19: relógios null e irmãos com n e {p50, p85}', () => {
    const m = mes(19)
    expect(m).toBeDefined()
    for (const k of ['cliente', 'equipe', 'ciclo'] as const) {
      expect(m?.[k]).toBeNull()
    }
    for (const irmao of [
      m?.clienteAmostraPequena,
      m?.equipeAmostraPequena,
      m?.cicloAmostraPequena,
    ]) {
      expect(irmao?.n).toBe(19)
      expect(irmao?.valor).toEqual({ p50: expect.any(Number), p85: expect.any(Number) })
    }
  })
  it('n 20: relógios publicados e sem irmão', () => {
    const m = mes(20)
    expect(m?.cliente).not.toBeNull()
    semIrmao(m as object)
  })
})

describe('L3a O10: P50/P85 do backlog por mês', () => {
  const backlog = (n: number): EspecCard[] =>
    Array.from({ length: n }, (_, i) => ({
      id: `B${i}`,
      tipo: 'Melhoria' as const,
      criado: '2026-08-01T09:00-03:00',
      trilha: [['Aguardando priorização', '2026-08-01T09:00-03:00']] as [string, string][],
    }))
  const ultima = (n: number) =>
    calcularO10(ctxDe(backlog(n)), F)
      .evolucao.find((e) => e.tipo === 'Melhoria')
      ?.serie.find((s) => s.n === n)
  it('n 19: p50 e p85 null e irmãos com n e valor', () => {
    const s = ultima(19)
    expect(s).toBeDefined()
    expect(s?.p50).toBeNull()
    expect(s?.p85).toBeNull()
    expect(s?.p50AmostraPequena?.n).toBe(19)
    expect(s?.p85AmostraPequena).toEqual({ n: 19, valor: expect.any(Number) })
  })
  it('n 20: p50 e p85 publicados e sem irmão', () => {
    const s = ultima(20)
    expect(s?.p50).not.toBeNull()
    semIrmao(s as object)
  })
})

describe('L3a O11: semanas de backlog pronto', () => {
  // uma entrega por semana fechada, para a mediana semanal ser maior que 0
  const vazao = (n: number): EspecCard[] =>
    Array.from({ length: n }, (_, i) => {
      const dia = new Date(Date.UTC(2026, 6, 21 + 7 * (i % 11)))
      const iso = dia.toISOString().slice(0, 10)
      return {
        id: `V${i}`,
        tipo: 'Melhoria' as const,
        criado: '2026-07-01T09:00-03:00',
        trilha: trilhaSimples(
          '2026-07-01T09:00-03:00',
          '2026-07-01T10:00-03:00',
          '2026-07-02T08:00-03:00',
          iso + 'T17:00-03:00',
        ),
      }
    })
  const prontos: EspecCard = {
    id: 'P0',
    tipo: 'Melhoria',
    criado: '2026-09-01T09:00-03:00',
    trilha: [
      ['Aguardando priorização', '2026-09-01T09:00-03:00'],
      ['Pronto para desenvolver', '2026-09-01T10:00-03:00'],
    ],
  }
  it('n 19: campo velho null e irmão com n e valor', () => {
    const r = calcularO11(ctxDe([...vazao(19), prontos]), F)
    expect(r.semanasDeBacklogPronto).toBeNull()
    expect(r.semanasDeBacklogProntoAmostraPequena?.n).toBe(19)
    expect(r.semanasDeBacklogProntoAmostraPequena?.valor).toEqual(expect.any(Number))
  })
  it('n 20: campo publicado e sem irmão', () => {
    const r = calcularO11(ctxDe([...vazao(20), prontos]), F)
    expect(r.semanasDeBacklogPronto).toEqual(expect.any(Number))
    semIrmao(r)
  })
})

describe('L3a O14: ranking por origem', () => {
  const demandas = (n: number) => entregues(n, { origemCampo49: 'Configuração incorreta' })
  it('n 19: itens vazio e ranking no irmão com n', () => {
    const r = calcularO14(ctxDe(demandas(19)), F).porOrigem
    expect(r.itens).toEqual([])
    expect(r.itensAmostraPequena?.n).toBe(19)
    expect(r.itensAmostraPequena?.valor).toHaveLength(1)
    expect(r.itensAmostraPequena?.valor[0]?.entregues).toBe(19)
  })
  it('n 20: itens publicados e sem irmão', () => {
    const r = calcularO14(ctxDe(demandas(20)), F).porOrigem
    expect(r.itens).toHaveLength(1)
    semIrmao(r)
  })
})

describe('L3a O15: contagem por fase (P-K592-2 = c)', () => {
  const bugs = (n: number): EspecCard[] =>
    Array.from({ length: n }, (_, i) => ({
      id: `G${i}`,
      tipo: 'Bug interno' as const,
      fase: 'Desenvolvimento' as const,
      criado: '2026-09-10T09:00-03:00',
      trilha: [['Aguardando priorização', '2026-09-10T09:00-03:00']] as [string, string][],
    }))
  const fase = (n: number, qual: string) =>
    calcularO15(ctxDe(bugs(n)), F).fases.find((f) => f.fase === qual)
  it('n 19: contagem null e irmão com n e valor; fase sem bug sem irmão', () => {
    const f = fase(19, 'Desenvolvimento')
    expect(f?.contagem).toBeNull()
    expect(f?.contagemAmostraPequena).toEqual({ n: 19, valor: 19 })
    semIrmao(fase(19, 'Produção') as object)
  })
  it('n 20: contagem publicada e sem irmão', () => {
    const f = fase(20, 'Desenvolvimento')
    expect(f?.contagem).toBe(20)
    semIrmao(f as object)
  })
})

describe('L3a O16: densidade de bugs por entrega', () => {
  const cenario = (n: number): EspecCard[] => [
    ...entregues(n),
    {
      id: 'X0',
      tipo: 'Bug interno',
      origemBug: 'Código',
      criado: '2026-09-10T09:00-03:00',
      trilha: [['Aguardando priorização', '2026-09-10T09:00-03:00']],
    },
  ]
  const setembro = (n: number) =>
    calcularO16(ctxDe(cenario(n)), F).meses.find((m) => m.mes === '2026-09')
  it('n 19: densidade null e irmão com n e valor', () => {
    const m = setembro(19)
    expect(m?.densidade).toBeNull()
    expect(m?.densidadeAmostraPequena).toEqual({ n: 19, valor: expect.any(Number) })
  })
  it('n 20: densidade publicada e sem irmão', () => {
    const m = setembro(20)
    expect(m?.densidade).toEqual(expect.any(Number))
    semIrmao(m as object)
  })
})
