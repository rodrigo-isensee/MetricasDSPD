import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao'
import { gerarBaseBusinessMap, gerarBaseMock } from '@metricas-dspd/mock'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { marcacoesNoPeriodo } from '../core/criterios'
import {
  descartado,
  entregueAntesDeExcluir,
  descartadoNativo,
  instanteDeExcluido,
  instanteDoDescarte,
  motivoSemDescarte,
} from './descartado'
import { calcularO11, calcularO25, calcularT6 } from './index'
import { calcularO3 } from './o3'
import { calcularO4 } from './o4'
import { criarContextoBM, type ContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'
import type { DimCard } from './modelo'

const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const ctxDe = (cards: EspecCard[], ajuste: (c: DimCard) => DimCard = (c) => c): ContextoBM => {
  const base = umaBase(cards)
  return criarContextoBM({ ...base, cards: base.cards.map(ajuste) }, HOJE_TESTE, CALENDARIO_PADRAO)
}

/** Entregue em 22/09 (dentro das 12 semanas até 09/10). */
const entregue = (id: string, extra: Partial<EspecCard> = {}): EspecCard => ({
  id,
  criado: '2026-09-01T08:00:00-03:00',
  trilha: trilhaSimples(
    '2026-09-01T08:00:00-03:00',
    '2026-09-02T08:00:00-03:00',
    '2026-09-14T09:00:00-03:00',
    '2026-09-22T10:00:00-03:00',
  ),
  ...extra,
})
const entregues = (n: number) => Array.from({ length: n }, (_, i) => entregue(`e${i}`))
/** Descartado depois de iniciar: início 14/09 09:00, descarte 16/09 09:00 (2 dias úteis consumidos). */
const descartadoDepois = (id: string, extra: Partial<EspecCard> = {}): EspecCard => ({
  id,
  criado: '2026-09-01T08:00:00-03:00',
  trilha: [
    ['Aguardando priorização', '2026-09-01T08:00:00-03:00'],
    ['Pronto para desenvolver', '2026-09-02T08:00:00-03:00'],
    ['Em desenvolvimento', '2026-09-14T09:00:00-03:00'],
  ],
  descarte: '2026-09-16T09:00:00-03:00',
  ...extra,
})
/** Descartado ainda na fila: nunca iniciou. */
const descartadoAntes = (id: string, extra: Partial<EspecCard> = {}): EspecCard => ({
  id,
  criado: '2026-09-01T08:00:00-03:00',
  trilha: [['Aguardando priorização', '2026-09-01T08:00:00-03:00']],
  descarte: '2026-09-16T09:00:00-03:00',
  ...extra,
})
const muitos = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i))

describe('O25: descarte', () => {
  it('taxa = descartados / encerrados, só com n >= 20; abaixo, "k de n"', () => {
    const ok = calcularO25(
      ctxDe([
        ...entregues(17),
        ...muitos(2, (i) => descartadoDepois(`d${i}`)),
        descartadoAntes('a1'),
        descartadoAntes('a2'),
        descartadoAntes('a3'),
      ]),
      F,
    )
    expect(ok.encerrados).toMatchObject({ status: 'ok', k: 5, n: 22 })
    expect(ok.encerrados.status === 'ok' && ok.encerrados.pct).toBeCloseTo((5 / 22) * 100, 6)
    const pouco = calcularO25(ctxDe([...entregues(3), descartadoDepois('d1')]), F)
    expect(pouco.encerrados).toEqual({
      status: 'insuficiente',
      k: 1,
      n: 4,
      minimo: 20,
      pct: 25,
    })
    expect(JSON.stringify(pouco.encerrados)).toContain('pct')
    expect(ok.base).toMatchObject({ n: 22 })
    expect(SCHEMAS_RESULTADO.O25.safeParse(ok).success).toBe(true)
  })

  it('tempo consumido (D-13, CA-19): do início ao descarte; descartado antes do início fica à parte, com tempo zero', () => {
    const r = calcularO25(
      ctxDe([
        descartadoDepois('d1'),
        descartadoDepois('d2'),
        descartadoAntes('a1'),
        ...entregues(2),
      ]),
      F,
    )
    expect(r.consumido.antesDoInicio).toEqual({ itens: 1 })
    expect(r.consumido.depoisDoInicio).toMatchObject({ itens: 2, diasUteis: 4 })
    // 2 descartados depois do início no tipo: abaixo de 20, sem percentil
    const mel = r.consumido.depoisDoInicio.porTipo[0]!
    expect(mel).toMatchObject({ tipo: 'Melhoria', itens: 2, diasUteis: 4 })
    expect(mel.estatistica).toMatchObject({ status: 'insuficiente', n: 2 })
    expect(JSON.stringify(mel.estatistica)).toContain('p50')
  })

  it('com 20 descartados depois do início publica P50/P85/P95 do consumido; o antes do início não entra', () => {
    const r = calcularO25(
      ctxDe([
        ...muitos(20, (i) => descartadoDepois(`d${i}`)),
        ...muitos(5, (i) => descartadoAntes(`a${i}`)),
      ]),
      F,
    )
    expect(r.consumido.antesDoInicio.itens).toBe(5)
    expect(r.consumido.depoisDoInicio.segmentoPor).toBe('tipo')
    const e = r.consumido.depoisDoInicio.porTipo[0]!.estatistica
    expect(e).toMatchObject({ status: 'ok', n: 20, valor: { p50: 2, p85: 2, p95: 2 } })
    expect(r.consumido.depoisDoInicio.diasUteis).toBe(40)
  })

  it('regra 7: P50/P85 do consumido só dentro do tipo, com mínimo de 20 por tipo (19/20)', () => {
    const r = calcularO25(
      ctxDe([
        ...muitos(20, (i) => descartadoDepois(`m${i}`)),
        ...muitos(19, (i) => descartadoDepois(`i${i}`, { tipo: 'Incidente' })),
      ]),
      F,
    )
    const { porTipo, itens } = r.consumido.depoisDoInicio
    expect(itens).toBe(39) // soma e contagem juntam tipos; percentil nunca
    expect(porTipo.map((t) => t.tipo)).toEqual(['Incidente', 'Melhoria'])
    expect(porTipo[0]!.estatistica).toMatchObject({ status: 'insuficiente', n: 19 })
    expect(porTipo[1]!.estatistica).toMatchObject({ status: 'ok', n: 20 })
    expect(SCHEMAS_RESULTADO.O25.safeParse(r).success).toBe(true)
  })

  it('card excluído conta como descarte no instante da exclusão (o índice o tira dos demais cálculos)', () => {
    const ctx = ctxDe([entregue('e1'), descartadoAntes('x1')], (c) =>
      c.card_id === 'x1'
        ? {
            ...c,
            arquivado_em: null,
            motivo_descarte: null,
            excluido_em: c.criado_em + 2 * 86_400_000,
          }
        : c,
    )
    const r = calcularO25(ctx, F)
    expect(r.encerrados).toMatchObject({ k: 1, n: 2 })
    expect(r.consumido.antesDoInicio.itens).toBe(1)
    expect(r.instanteAproximado.itens).toBe(0)
    expect(r.avisoPreenchimento.itens).toBe(0)
  })

  it('card excluído sem nenhuma transição também conta (a reserva da última revisão cai na criação)', () => {
    const r = calcularO25(
      ctxDe([{ id: 'x1', criado: '2026-09-01T08:00:00-03:00', trilha: [] }], (c) => ({
        ...c,
        excluido_em: c.criado_em + 86_400_000,
      })),
      F,
    )
    expect(r.encerrados).toMatchObject({ k: 1, n: 1 })
    expect(r.consumido.antesDoInicio.itens).toBe(1)
  })

  it('excluído que iniciou conta tempo consumido até a exclusão', () => {
    const r = calcularO25(
      ctxDe([entregue('e1'), descartadoDepois('x1')], (c) =>
        c.card_id === 'x1'
          ? { ...c, arquivado_em: null, motivo_descarte: null, excluido_em: c.arquivado_em }
          : c,
      ),
      F,
    )
    expect(r.consumido.depoisDoInicio).toMatchObject({ itens: 1, diasUteis: 2 })
  })

  it('motivo preenchido sem descarte nem exclusão vira aviso e fica fora da taxa (CA-26)', () => {
    const r = calcularO25(
      ctxDe([entregue('e1'), entregue('e2'), entregue('e3'), descartadoDepois('d1')], (c) =>
        c.card_id === 'e2' || c.card_id === 'e3' ? { ...c, motivo_descarte: 'Duplicado' } : c,
      ),
      F,
    )
    expect(r.avisoPreenchimento).toEqual({ itens: 2 })
    // e2 e e3 não entram nem no numerador nem no denominador: sobram e1 (entregue) e d1 (descartado)
    expect(r.encerrados).toMatchObject({ k: 1, n: 2 })
  })

  it('B6-1: o aviso segue o período: entregues nele e abertos no fim dele; fora disso não conta', () => {
    const comMotivo = new Set(['A', 'B', 'C', 'D', 'E'])
    const trilha = (criado: string, fim: string | null): EspecCard['trilha'] => [
      ['Aguardando priorização', criado],
      ...(fim === null
        ? []
        : ([
            ['Pronto para desenvolver', criado],
            ['Em desenvolvimento', criado],
            ['Entregue', fim],
          ] as EspecCard['trilha'])),
    ]
    const c = (id: string, criado: string, fim: string | null): EspecCard => ({
      id,
      criado,
      trilha: trilha(criado, fim),
    })
    const r = calcularO25(
      ctxDe(
        [
          c('A', '2026-08-03T08:00:00-03:00', '2026-08-20T10:00:00-03:00'), // entregue no período
          c('B', '2026-09-01T08:00:00-03:00', null), // aberto no fim do período
          c('C', '2026-05-04T08:00:00-03:00', '2026-06-10T10:00:00-03:00'), // entregue antes do período
          c('D', '2026-09-20T08:00:00-03:00', null), // criado depois do fim do período
          c('E', '2026-09-01T08:00:00-03:00', '2026-09-22T10:00:00-03:00'), // atravessa o fim: aberto nele
        ],
        (x) => (comMotivo.has(x.card_id) ? { ...x, motivo_descarte: 'Duplicado' } : x),
      ),
      { ...F, periodo: { tipo: 'custom', de: '2026-08-01', ate: '2026-09-10' } },
    )
    expect(r.avisoPreenchimento).toEqual({ itens: 3 })
  })

  describe('O25(b) = B (2026-10-16): entregue e depois excluído não é descarte', () => {
    const excluidoDepoisDaEntrega = (c: DimCard): DimCard => ({
      ...c,
      excluido_em: (c.concluido_em as number) + 86_400_000,
    })

    it('segue como entrega: encerrado não descartado, ativo, com ciclo, na vazão e no tempo de ciclo', () => {
      const ctx = ctxDe([entregue('x1')], excluidoDepoisDaEntrega)
      const m = ctx.idx.marcos[0]!
      expect(m.descartado).toBe(false)
      expect(m.excluido).toBe(false)
      expect(m.ativo).toBe(true)
      expect(m.cicloHU).not.toBeNull()
      const r = calcularO25(ctx, F)
      expect(r.encerrados).toMatchObject({ k: 0, n: 1 })
      expect(r.consumido.antesDoInicio.itens + r.consumido.depoisDoInicio.itens).toBe(0)
      expect(calcularO3(ctx, F).base.n).toBe(1)
      expect(calcularO4(ctx, F).base.n).toBe(1)
    })

    it('excluído na mesma hora da entrega também é entregue; o que não estava entregue segue descarte', () => {
      const mesmaHora = ctxDe([entregue('x1')], (c) => ({ ...c, excluido_em: c.concluido_em }))
      expect(calcularO25(mesmaHora, F).encerrados).toMatchObject({ k: 0, n: 1 })
      // excluído antes de entregar (entrega vigente posterior à exclusão): é descarte
      const antes = ctxDe([entregue('x1')], (c) => ({
        ...c,
        excluido_em: (c.concluido_em as number) - 86_400_000,
      }))
      expect(antes.idx.marcos[0]!.excluido).toBe(true)
      expect(calcularO25(antes, F).encerrados).toMatchObject({ k: 1, n: 1 })
      // sem entrega vigente (reaberto) e depois excluído: descarte
      const reaberto = ctxDe(
        [
          {
            ...entregue('x1'),
            trilha: [
              ...trilhaSimples(
                '2026-09-01T08:00:00-03:00',
                '2026-09-02T08:00:00-03:00',
                '2026-09-14T09:00:00-03:00',
                '2026-09-22T10:00:00-03:00',
              ),
              ['Em desenvolvimento', '2026-09-23T10:00:00-03:00'],
            ],
          },
        ],
        (c) => ({ ...c, excluido_em: c.criado_em + 30 * 86_400_000 }),
      )
      expect(reaberto.idx.marcos[0]!.descartado).toBe(true)
      expect(calcularO25(reaberto, F).encerrados).toMatchObject({ k: 1, n: 1 })
    })

    it('T2.6: a mudança é uma versão de critério datada, com marca nos períodos que cruzam 2026-10-16', () => {
      const marcas = marcacoesNoPeriodo('O25', { inicio: '2026-10-01', fim: '2026-10-31' }, [])
      expect(marcas.map((m) => [m.id, m.data])).toContainEqual([
        'criterio-2026-10-16-excluido-entregue',
        '2026-10-16',
      ])
    })

    it('definições: entregueAntesDeExcluir, descartado e instante do descarte', () => {
      const base = umaBase([entregue('e1')]).cards[0] as DimCard
      const excl = { ...base, excluido_em: 10 }
      expect(entregueAntesDeExcluir(excl, 10)).toBe(true)
      expect(entregueAntesDeExcluir(excl, 11)).toBe(false)
      expect(entregueAntesDeExcluir(excl, null)).toBe(false)
      expect(entregueAntesDeExcluir(base, 5)).toBe(false)
      expect(descartado(excl, 5)).toBe(false)
      expect(descartado(excl, null)).toBe(true)
      expect(instanteDoDescarte(excl, 99, 5)).toBeNull()
      expect(instanteDoDescarte(excl, 99, null)).toEqual({ instante: 10, aproximado: false })
    })
  })

  it('porMotivo é nulo (CA-44) e nenhum campo de pessoa, motivo nem comentário sai no resultado', () => {
    const r = calcularO25(ctxDe([descartadoDepois('d1'), entregue('e1')]), F)
    expect(r.porMotivo).toBeNull()
    expect(Object.keys(r).sort()).toEqual([
      'avisoPreenchimento',
      'base',
      'consumido',
      'criterios',
      'encerrados',
      'instanteAproximado',
      'marcacoes',
      'meses',
      'porMotivo',
    ])
    const texto = JSON.stringify(r)
    expect(texto).not.toMatch(/Pessoa 01|Duplicado|discard_comment|responsave|usuario/)
  })

  it('série mensal por mês do instante do encerramento, com o mês corrente em andamento e as marcações do período', () => {
    const r = calcularO25(
      ctxDe([
        entregue('e1'),
        descartadoDepois('d1'),
        {
          ...entregue('e2'),
          criado: '2026-10-01T08:00:00-03:00',
          trilha: trilhaSimples(
            '2026-10-01T08:00:00-03:00',
            '2026-10-01T09:00:00-03:00',
            '2026-10-02T09:00:00-03:00',
            '2026-10-05T10:00:00-03:00',
          ),
        },
      ]),
      F,
    )
    const m = Object.fromEntries(r.meses.map((x) => [x.mes, x]))
    expect(m['2026-09']).toMatchObject({ emAndamento: false, taxa: { k: 1, n: 2 } })
    expect(m['2026-10']).toMatchObject({ emAndamento: true, taxa: { k: 0, n: 1 } })
    expect(r.marcacoes).toEqual([])
  })

  it('só story que é demanda: subtarefa, bug interno, frente e projeto ficam fora; filtros de equipe e tipo atuam', () => {
    const r = calcularO25(
      ctxDe([
        descartadoDepois('d-story'),
        descartadoDepois('d-bug', { tipo: 'Bug interno' }),
        descartadoDepois('d-sub', { subtarefa: true }),
        descartadoDepois('d-frente', { gran: 'frente' }),
        descartadoDepois('d-proj', { gran: 'projeto' }),
        descartadoDepois('d-eq', { equipe: 'Equipe B' }),
        descartadoDepois('d-inc', { tipo: 'Incidente' }),
      ]),
      F,
    )
    expect(r.encerrados).toMatchObject({ k: 3, n: 3 })
    const eq = calcularO25(
      ctxDe([descartadoDepois('d1'), descartadoDepois('d2', { equipe: 'Equipe B' })]),
      { ...F, equipe: ['equipe-b'] },
    )
    expect(eq.encerrados).toMatchObject({ k: 1, n: 1 })
    const ti = calcularO25(
      ctxDe([descartadoDepois('d1'), descartadoDepois('d2', { tipo: 'Incidente' })]),
      { ...F, tipo: ['Incidente'] },
    )
    expect(ti.encerrados).toMatchObject({ k: 1, n: 1 })
  })

  it('sem nenhum card: resultado vazio válido', () => {
    const r = calcularO25(ctxDe([]), F)
    expect(r.encerrados).toMatchObject({ k: 0, n: 0 })
    expect(r.avisoPreenchimento.itens).toBe(0)
    expect(SCHEMAS_RESULTADO.O25.safeParse(r).success).toBe(true)
  })

  describe('base do mock (B11a: alvos da fase 1 como asserção)', () => {
    const base = gerarBaseMock()
    const ctx = criarContextoBM(base.bm, HOJE_TESTE, CALENDARIO_PADRAO)
    const r = calcularO25(ctx, F)

    it('6% a 10% dos encerrados descartados, de 55% a 75% antes do início (cerca de 2/3), schema válido', () => {
      expect(SCHEMAS_RESULTADO.O25.safeParse(r).success).toBe(true)
      expect(r.encerrados.status).toBe('ok')
      const pct = r.encerrados.k / r.encerrados.n
      expect(pct).toBeGreaterThanOrEqual(0.06)
      expect(pct).toBeLessThanOrEqual(0.1)
      const antes = r.consumido.antesDoInicio.itens / r.encerrados.k
      expect(antes).toBeGreaterThanOrEqual(0.55)
      expect(antes).toBeLessThanOrEqual(0.75)
      expect(r.porMotivo).toBeNull()
    })

    it('ao menos 1 card de aviso (motivo e sem descarte) e ao menos 1 excluído no período', () => {
      expect(r.avisoPreenchimento.itens).toBeGreaterThanOrEqual(1)
      const excluidosNoPeriodo = base.bm.cards.filter(
        (c) => c.excluido_em !== null && c.excluido_em > ctx.hoje - 84 * 86_400_000,
      )
      expect(excluidosNoPeriodo.length).toBeGreaterThanOrEqual(1)
    })

    it('nenhum tipo chega a 20 descartados depois do início em 12 semanas: soma e contagem, sem percentil', () => {
      const { porTipo, itens } = r.consumido.depoisDoInicio
      expect(itens).toBeGreaterThan(0)
      for (const t of porTipo) {
        expect(t.itens).toBeLessThan(20)
        expect(t.estatistica.status).toBe('insuficiente')
      }
    })

    it('P-1 = A: sem o card de aviso, a definição nova e a antiga (motivo preenchido) coincidem em todo card', () => {
      const legado = (c: DimCard) => c.motivo_descarte !== null
      const semAviso = gerarBaseBusinessMap(base.config, { omitir: ['aviso'] })
      expect(semAviso.cards.every((c) => descartado(c, null) === legado(c))).toBe(true)
      const avisos = base.bm.cards.filter((c) => descartado(c, null) !== legado(c))
      expect(avisos.length).toBeGreaterThanOrEqual(1)
      expect(avisos.every((c) => motivoSemDescarte(c, null) && c.excluido_em === null)).toBe(true)
      // os cards de aviso seguem nos cálculos (ativos), o que a Q6 impedia
      const ativos = new Set(ctx.idx.marcos.filter((m) => m.ativo).map((m) => m.card.card_id))
      expect(avisos.every((c) => ativos.has(c.card_id))).toBe(true)
    })
  })
})

describe("descartado.ts: definição nativa do descarte (R-2', P-1)", () => {
  const base = umaBase([entregue('e1')]).cards[0] as DimCard
  const com = (p: Partial<DimCard>): DimCard => ({ ...base, ...p })

  it('descartado = estado nativo (projeção: motivo e arquivamento juntos) ou excluído', () => {
    expect(descartadoNativo(base, null)).toBe(false)
    expect(descartadoNativo(com({ motivo_descarte: 'X', arquivado_em: 5 }), null)).toBe(true)
    expect(descartadoNativo(com({ excluido_em: 5 }), null)).toBe(true)
    // arquivado sem motivo: fim normal de card entregue, não é descarte
    expect(descartadoNativo(com({ arquivado_em: 5 }), null)).toBe(false)
    expect(descartadoNativo(com({ motivo_descarte: 'X' }), null)).toBe(false)
  })

  it('P-1 = A: descartado() é a definição nativa; motivo preenchido sozinho não tira o card dos cálculos', () => {
    expect(descartado(com({ motivo_descarte: 'X' }), null)).toBe(false)
    expect(descartado(com({ motivo_descarte: 'X', arquivado_em: 5 }), null)).toBe(true)
    expect(descartado(com({ excluido_em: 5 }), null)).toBe(true)
    expect(descartado(base, null)).toBe(false)
  })

  it('motivo sem descarte nem exclusão é aviso', () => {
    expect(motivoSemDescarte(com({ motivo_descarte: 'X' }), null)).toBe(true)
    expect(motivoSemDescarte(com({ motivo_descarte: 'X', arquivado_em: 5 }), null)).toBe(false)
    expect(motivoSemDescarte(com({ motivo_descarte: 'X', excluido_em: 5 }), null)).toBe(false)
    expect(motivoSemDescarte(base, null)).toBe(false)
  })

  it('instante: exclusão no excluído, arquivamento no descartado, nulo se não descartado', () => {
    expect(
      instanteDoDescarte(com({ excluido_em: 7, arquivado_em: 5, motivo_descarte: 'X' }), 99, null),
    ).toEqual({ instante: 7, aproximado: false })
    expect(instanteDoDescarte(com({ arquivado_em: 5, motivo_descarte: 'X' }), 99, null)).toEqual({
      instante: 5,
      aproximado: false,
    })
    expect(instanteDoDescarte(base, 99, null)).toBeNull()
  })

  it('sem o instante da exclusão, usa a última revisão e marca como aproximado', () => {
    expect(instanteDeExcluido(7, 99)).toEqual({ instante: 7, aproximado: false })
    expect(instanteDeExcluido(null, 99)).toEqual({ instante: 99, aproximado: true })
  })
})

describe('O4 conta Bug interno (K-728, decisão do dono P-S1-2)', () => {
  it('um Bug interno entregue entra na vazão, como no O3, e a versão de critério marca o O4', () => {
    const ctx = ctxDe([entregue('d1'), entregue('b1', { tipo: 'Bug interno' })])
    const r = calcularO4(ctx, F)
    const total = r.semanas.reduce((s, x) => s + x.itens, 0)
    expect(total).toBe(2)
    expect(r.semanas.flatMap((x) => x.porTipo)).toContainEqual({ tipo: 'Bug interno', itens: 1 })
    const o3 = calcularO3(ctx, F)
    expect(JSON.stringify(o3)).toContain('Bug interno')
    const marcas = marcacoesNoPeriodo(
      'O4',
      { inicio: '2026-11-01', fim: '2026-11-30' },
      [],
      '2026-01-01',
    )
    expect(marcas.map((m) => m.id)).toContain('criterio-2026-11-26-o4-bug-interno')
  })
})

describe('O11 e T6 contam Bug interno na vazão (K-755, decisão do dono P-K728-1 = 1a)', () => {
  const aguardando = (id: string): EspecCard => ({
    id,
    criado: '2026-09-01T08:00:00-03:00',
    trilha: [
      ['Aguardando priorização', '2026-09-01T08:00:00-03:00'],
      ['Pronto para desenvolver', '2026-09-02T08:00:00-03:00'],
    ],
  })
  const periodo = { inicio: '2026-11-01', fim: '2026-11-30' }

  it('T6: um Bug interno entregue entra na vazão da classe, como no O4', () => {
    const ctx = ctxDe([entregue('d1'), entregue('b1', { tipo: 'Bug interno' })])
    const media = calcularT6(ctx, F).classes.find((c) => c.classe === 'Média')
    expect(media?.n).toBe(2)
    expect(calcularT6(ctx, F).base.n).toBe(2)
  })

  it('O11: a vazão do denominador conta o Bug interno (8 semanas com entrega, metade Bug interno)', () => {
    const fins = ['07-21', '07-28', '08-04', '08-11', '08-18', '08-25', '09-01', '09-08']
    const semanais = fins.map((d, i) =>
      entregue(`s${i}`, {
        ...(i % 2 === 1 ? { tipo: 'Bug interno' as const } : {}),
        criado: '2026-07-01T08:00:00-03:00',
        trilha: trilhaSimples(
          '2026-07-01T08:00:00-03:00',
          '2026-07-02T08:00:00-03:00',
          '2026-07-03T09:00:00-03:00',
          `2026-${d}T10:00:00-03:00`,
        ),
      }),
    )
    const r = calcularO11(ctxDe([...semanais, aguardando('p1')]), F)
    // Sem o Bug interno, só 4 das 12 semanas teriam entrega e a mediana seria 0 (campo ausente).
    expect(r.semanasDeBacklogProntoAmostraPequena).toEqual({ n: 8, valor: 1 })
  })

  it('a versão de critério marca O11 e T6, e só eles', () => {
    for (const m of ['O11', 'T6'] as const) {
      const ids = marcacoesNoPeriodo(m, periodo, [], '2026-01-01').map((x) => x.id)
      expect(ids).toContain('criterio-2026-11-27-vazao-com-bug-interno')
    }
    const o3 = marcacoesNoPeriodo('O3', periodo, [], '2026-01-01').map((x) => x.id)
    expect(o3).not.toContain('criterio-2026-11-27-vazao-com-bug-interno')
  })
})
