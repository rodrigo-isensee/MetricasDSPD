import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO, horasUteisEntre, instanteDeIso, diasUteis } from '../core/calendario'
import { marcacoesNoPeriodo } from '../core/criterios'
import { calcularEIBM, calcularO2, calcularO3, calcularO9, calcularT7 } from './index'
import { criarContextoBM } from './indice'
import { relogiosDe } from './relogios'
import { HOJE_TESTE, umaBase, type EspecCard } from './testing'

// Pedido 113, E18.51 (decisão 32a): Equipe parte da saída do backlog; Ciclo parte do compromisso; ambos até a entrega. O3, O2 e T7 não mudam.
const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const cal = CALENDARIO_PADRAO
const t = (iso: string) => instanteDeIso(iso, cal)
const du = (a: string, b: string) => diasUteis(horasUteisEntre(t(a), t(b), cal), cal)

const CRIADO = '2026-09-01T09:00-03:00'
const SAIDA = '2026-09-02T09:00-03:00'
const COMP = '2026-09-04T09:00-03:00'
const INI = '2026-09-08T09:00-03:00'
const FIM = '2026-09-10T09:00-03:00'
const umaSaida = (id: string, fim = FIM): EspecCard => ({
  id,
  criado: CRIADO,
  trilha: [
    ['Aguardando priorização', CRIADO],
    ['Aguardando revisão', SAIDA],
    ['Pronto para desenvolver', COMP],
    ['Em desenvolvimento', INI],
    ['Entregue', fim],
  ],
})
const vinte = Array.from({ length: 20 }, (_, i) => umaSaida(`C${i}`))
const ctxDe = (e: EspecCard[]) => criarContextoBM(umaBase(e), HOJE_TESTE, cal)
const marcosDe = (e: EspecCard[], id: string) => {
  const c = ctxDe(e)
  return { c, m: c.idx.marcosPorId.get(id)! }
}

describe('relogiosDe: Equipe da saída do backlog, Ciclo do compromisso', () => {
  it('cada relógio parte do seu marco e termina na entrega', () => {
    const { c, m } = marcosDe([umaSaida('A')], 'A')
    expect(m.saidaBacklog).toBe(t(SAIDA))
    const r = relogiosDe(c, m)
    expect(r).toEqual({ cliente: du(CRIADO, FIM), equipe: du(SAIDA, FIM), ciclo: du(COMP, FIM) })
    expect(r!.cliente).toBeGreaterThan(r!.equipe)
    expect(r!.equipe).toBeGreaterThan(r!.ciclo)
  })
  it('sem saída do backlog (sem referência), fica fora, sem inferir', () => {
    const { c, m } = marcosDe([umaSaida('A')], 'A')
    expect(relogiosDe(c, { ...m, saidaBacklog: null })).toBeNull()
  })
  it('reaberto: o intervalo entregue não entra no Ciclo (P10)', () => {
    const e: EspecCard = {
      ...umaSaida('R', '2026-09-11T09:00-03:00'),
      trilha: [
        ['Aguardando priorização', CRIADO],
        ['Pronto para desenvolver', COMP],
        ['Em desenvolvimento', INI],
        ['Entregue', '2026-09-09T09:00-03:00'],
        ['Em desenvolvimento', '2026-09-10T09:00-03:00'],
        ['Entregue', '2026-09-11T09:00-03:00'],
      ],
    }
    const { c, m } = marcosDe([e], 'R')
    const r = relogiosDe(c, m)!
    const cheio = du(COMP, '2026-09-11T09:00-03:00')
    expect(r.ciclo).toBeLessThan(cheio)
    expect(r.ciclo).toBeCloseTo(cheio - du('2026-09-09T09:00-03:00', '2026-09-10T09:00-03:00'), 5)
  })
  it('reaberto por coluna de fila: o intervalo entregue também não entra no Ciclo (S1, borda 2a)', () => {
    const e: EspecCard = {
      ...umaSaida('S', '2026-09-11T09:00-03:00'),
      trilha: [
        ['Aguardando priorização', CRIADO],
        ['Pronto para desenvolver', COMP],
        ['Em desenvolvimento', INI],
        ['Entregue', '2026-09-09T09:00-03:00'],
        ['Aguardando revisão', '2026-09-10T09:00-03:00'],
        ['Entregue', '2026-09-11T09:00-03:00'],
      ],
    }
    const { c, m } = marcosDe([e], 'S')
    const r = relogiosDe(c, m)!
    const cheio = du(COMP, '2026-09-11T09:00-03:00')
    expect(r.ciclo).toBeCloseTo(cheio - du('2026-09-09T09:00-03:00', '2026-09-10T09:00-03:00'), 5)
    expect(r.ciclo).toBeLessThan(cheio)
  })
})

describe('relogiosDe: lacunas do review e do QA do pedido 113 (K-635)', () => {
  const D = (dia: number) => `2026-09-${String(dia).padStart(2, '0')}T09:00-03:00`
  const card = (id: string, trilha: [string, string][]): EspecCard => ({
    id,
    criado: CRIADO,
    trilha,
  })

  it('A1: card com saída do backlog e entrega, sem compromisso, fica fora (null)', () => {
    const e = card('SC', [
      ['Aguardando priorização', CRIADO],
      ['Em desenvolvimento', INI],
      ['Entregue', FIM],
    ])
    const { c, m } = marcosDe([e], 'SC')
    expect(m.entrega).not.toBeNull()
    expect(m.compromisso).toBeNull()
    expect(relogiosDe(c, m)).toBeNull()
  })

  it('A2 (D6): reaberto várias vezes, por fila e por trabalho, acumula sem contar duas vezes', () => {
    // Entregas em 09, 11 e 15; reaberturas em 10 (trabalho) e 14 (fila): saem os dois intervalos entregues do ciclo cheio de COMP a 15.
    const e = card('V', [
      ['Aguardando priorização', CRIADO],
      ['Pronto para desenvolver', COMP],
      ['Em desenvolvimento', INI],
      ['Entregue', D(9)],
      ['Em desenvolvimento', D(10)],
      ['Entregue', D(11)],
      ['Aguardando revisão', D(14)],
      ['Entregue', D(15)],
    ])
    const { c, m } = marcosDe([e], 'V')
    const r = relogiosDe(c, m)!
    const entregue = du(D(9), D(10)) + du(D(11), D(14))
    expect(r.ciclo).toBeCloseTo(du(COMP, D(15)) - entregue, 5)
    expect(r.ciclo).toBeLessThan(du(COMP, D(15)))
  })

  it('A2 (D8): entregue e reaberto antes do compromisso, o ciclo fica cheio e não quebra', () => {
    const e = card('AC', [
      ['Aguardando priorização', CRIADO],
      ['Entregue', D(2)],
      ['Aguardando revisão', D(3)],
      ['Pronto para desenvolver', COMP],
      ['Em desenvolvimento', INI],
      ['Entregue', FIM],
    ])
    const { c, m } = marcosDe([e], 'AC')
    expect(m.compromisso).toBe(t(COMP))
    expect(relogiosDe(c, m)!.ciclo).toBeCloseTo(du(COMP, FIM), 5)
  })

  it('S2: reaberto por fila e depois em trabalho; só o intervalo entregue sai (Ciclo 4 d.u.)', () => {
    const e = card('S2', [
      ['Aguardando priorização', CRIADO],
      ['Pronto para desenvolver', COMP],
      ['Em desenvolvimento', INI],
      ['Entregue', D(9)],
      ['Aguardando revisão', D(10)],
      ['Em desenvolvimento', D(11)],
      ['Entregue', D(14)],
    ])
    const { c, m } = marcosDe([e], 'S2')
    const r = relogiosDe(c, m)!
    expect(du(COMP, D(14))).toBeCloseTo(5, 5)
    expect(r.ciclo).toBeCloseTo(4, 5)
  })
})

describe('relogiosDe: ramos de borda das transições (dado sintético)', () => {
  type Idx = ReturnType<typeof ctxDe>['idx']
  const comIdx = (c: ReturnType<typeof ctxDe>, idx: Partial<Idx>) => ({
    ...c,
    idx: { ...c.idx, ...idx },
  })
  const tr = (coluna_destino: string, ts: string) =>
    ({ coluna_destino, timestamp: t(ts) }) as unknown as Idx['transicoesPorCard'] extends Map<
      string,
      (infer F)[]
    >
      ? F
      : never
  const papeis = (mapa: Record<string, string>) =>
    ((_q: string, col: string) =>
      mapa[col] === undefined ? undefined : { papel: mapa[col] }) as unknown as Idx['papelDe']

  it('card sem nenhuma transição: nada a descontar, o Ciclo fica cheio', () => {
    const { c, m } = marcosDe([umaSaida('A')], 'A')
    const r = relogiosDe(comIdx(c, { transicoesPorCard: new Map() }), m)!
    expect(r.ciclo).toBe(du(COMP, FIM))
  })
  it('coluna sem definição de papel: a transição é ignorada, sem inferir', () => {
    const { c, m } = marcosDe([umaSaida('A')], 'A')
    const trs = new Map([[m.card.card_id, [tr('X', '2026-09-09T09:00-03:00')]]])
    const r = relogiosDe(comIdx(c, { transicoesPorCard: trs, papelDe: papeis({}) }), m)!
    expect(r.ciclo).toBe(du(COMP, FIM))
  })
  it('reabertura antes do compromisso: o intervalo entregue anterior não entra', () => {
    const { c, m } = marcosDe([umaSaida('A')], 'A')
    const trs = new Map([
      [m.card.card_id, [tr('E', '2026-09-02T09:00-03:00'), tr('T', '2026-09-03T09:00-03:00')]],
    ])
    const r = relogiosDe(
      comIdx(c, { transicoesPorCard: trs, papelDe: papeis({ E: 'entrega', T: 'trabalho' }) }),
      m,
    )!
    expect(r.ciclo).toBe(du(COMP, FIM))
  })
  it('entregue antes do compromisso e reaberto depois: só o trecho após o compromisso sai (D8)', () => {
    const { c, m } = marcosDe([umaSaida('A')], 'A')
    const trs = new Map([
      [m.card.card_id, [tr('E', '2026-09-02T09:00-03:00'), tr('T', '2026-09-08T09:00-03:00')]],
    ])
    const r = relogiosDe(
      comIdx(c, { transicoesPorCard: trs, papelDe: papeis({ E: 'entrega', T: 'trabalho' }) }),
      m,
    )!
    expect(r.ciclo).toBeCloseTo(du(COMP, FIM) - du(COMP, '2026-09-08T09:00-03:00'), 5)
  })
  it('duas entregas seguidas sem reabertura: o intervalo parte da primeira (D6)', () => {
    const { c, m } = marcosDe([umaSaida('A')], 'A')
    const trs = new Map([
      [
        m.card.card_id,
        [
          tr('E', '2026-09-08T09:00-03:00'),
          tr('E', '2026-09-09T09:00-03:00'),
          tr('T', '2026-09-10T09:00-03:00'),
        ],
      ],
    ])
    const r = relogiosDe(
      comIdx(c, { transicoesPorCard: trs, papelDe: papeis({ E: 'entrega', T: 'trabalho' }) }),
      m,
    )!
    expect(r.ciclo).toBeCloseTo(du(COMP, FIM) - du('2026-09-08T09:00-03:00', FIM), 5)
  })
})

describe('O9 e EI_FL1 com os relógios novos; O3, O2 e T7 não mudam de número', () => {
  it('O9: P50 de cada relógio vem do marco novo', () => {
    const c = ctxDe(vinte)
    const r = calcularO9(c, F).classes.find((x) => x.tipo === 'Melhoria')!.relogios
    expect(r.status).toBe('ok')
    const v = (
      r as unknown as {
        valor: { cliente: { p50: number }; equipe: { p50: number }; ciclo: { p50: number } }
      }
    ).valor
    expect(v.cliente.p50).toBeCloseTo(du(CRIADO, FIM), 5)
    expect(v.equipe.p50).toBeCloseTo(du(SAIDA, FIM), 5)
    expect(v.ciclo.p50).toBeCloseTo(du(COMP, FIM), 5)
  })
  it('EI_FL1: a visão do time é o Equipe novo; espera = (cliente - equipe) / cliente', () => {
    const c = ctxDe(vinte)
    const seg = calcularEIBM(c, F, 'FL1')
    const v = (
      seg.segmentos[0]?.estatistica as unknown as {
        valor: { cliente: number; time: number; indicePct: number }
      }
    ).valor
    expect(v.cliente).toBeCloseTo(du(CRIADO, FIM), 5)
    expect(v.time).toBeCloseTo(du(SAIDA, FIM), 5)
    expect(v.indicePct).toBeCloseTo(((v.cliente - v.time) / v.cliente) * 100, 1)
  })
  it('sem a saída do backlog o O9 e o EI mudam; O3, O2 e T7 ficam idênticos', () => {
    const base = umaBase(vinte)
    const sem = { ...base, cards: base.cards.map((x) => ({ ...x, saiu_backlog_em: null })) }
    const a = criarContextoBM(base, HOJE_TESTE, cal)
    const b = criarContextoBM(sem, HOJE_TESTE, cal)
    expect(JSON.stringify(calcularO3(b, F))).toBe(JSON.stringify(calcularO3(a, F)))
    expect(JSON.stringify(calcularO2(b, F))).toBe(JSON.stringify(calcularO2(a, F)))
    expect(JSON.stringify(calcularT7(b, F))).toBe(JSON.stringify(calcularT7(a, F)))
    expect(JSON.stringify(calcularO9(b, F))).not.toBe(JSON.stringify(calcularO9(a, F)))
    expect(JSON.stringify(calcularEIBM(b, F, 'FL1'))).not.toBe(
      JSON.stringify(calcularEIBM(a, F, 'FL1')),
    )
  })
  it('O3 segue do início do trabalho até a entrega (cicloHU)', () => {
    const { m } = marcosDe([umaSaida('A')], 'A')
    expect(diasUteis(m.cicloHU as number, cal)).toBeCloseTo(du(INI, FIM), 5)
  })
})

describe('versão de critério tres-relogios', () => {
  it('marca O9 e EI_FL1, e só eles, com texto em palavras simples', () => {
    const per = { inicio: '2026-11-01', fim: '2026-11-30' }
    const o9 = marcacoesNoPeriodo('O9', per, [])
    const v = o9.find((x) => x.id === 'criterio-2026-11-24-tres-relogios')
    expect(v?.descricao).toContain('Equipe passa a contar da saída do backlog')
    expect(v?.descricao).toContain('Ciclo passa a contar do compromisso')
    expect(marcacoesNoPeriodo('EI_FL1', per, []).some((x) => x.id === v?.id)).toBe(true)
    for (const m of ['O3', 'O2', 'T7'] as const)
      expect(marcacoesNoPeriodo(m, per, []).some((x) => x.id === v?.id)).toBe(false)
  })
})
