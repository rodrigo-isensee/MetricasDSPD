import { describe, expect, it } from 'vitest'
import { CALENDARIO_PADRAO } from '../core/calendario'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { instanteDeIso } from '../core/calendario'
import {
  calcularE5,
  calcularEIBM,
  calcularO1,
  calcularO3,
  calcularO6,
  calcularO15,
  calcularO18,
  calcularT7,
  calcularT9,
  calcularBloqueados,
} from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'

const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const ctxDe = (e: EspecCard[], bl = []) =>
  criarContextoBM(umaBase(e, bl), HOJE_TESTE, CALENDARIO_PADRAO)
const dia = (n: number) => `2026-09-${String(n).padStart(2, '0')}`

describe('marcos e tempo de ciclo (4.1, 4.2)', () => {
  it('calcula o ciclo em horas úteis, de início a entrega', () => {
    const ctx = ctxDe([
      {
        id: 'A',
        criado: `${dia(1)}T09:00-03:00`,
        trilha: trilhaSimples(
          `${dia(1)}T09:00-03:00`,
          `${dia(1)}T10:00-03:00`,
          `${dia(2)}T08:00-03:00`,
          `${dia(3)}T17:00-03:00`,
        ),
      },
    ])
    const m = ctx.idx.marcosPorId.get('A')
    expect(m?.cicloHU).toBe(16) // 2 dias úteis cheios
    expect(m?.entrega).not.toBeNull()
  })

  it('descartado sai do cálculo de tempo de ciclo e permanece na base', () => {
    const base = umaBase([
      {
        id: 'D',
        criado: `${dia(1)}T09:00-03:00`,
        trilha: [
          ['Aguardando priorização', `${dia(1)}T09:00-03:00`],
          ['Pronto para desenvolver', `${dia(2)}T09:00-03:00`],
        ],
        descarte: `${dia(3)}T09:00-03:00`,
      },
    ])
    const ctx = criarContextoBM(base, HOJE_TESTE, CALENDARIO_PADRAO)
    expect(ctx.idx.marcosPorId.get('D')?.ativo).toBe(false)
    expect(base.cards).toHaveLength(1)
    expect(calcularO3(ctx, F).classes.every((c) => c.n === 0)).toBe(true)
  })

  it('reaberto: o intervalo entregue não conta e o tempo volta a contar (P10)', () => {
    const ctx = ctxDe([
      {
        id: 'R',
        criado: `${dia(1)}T09:00-03:00`,
        trilha: trilhaSimples(
          `${dia(1)}T09:00-03:00`,
          `${dia(1)}T10:00-03:00`,
          `${dia(2)}T08:00-03:00`,
          `${dia(2)}T16:00-03:00`,
        ),
        retornoEm: [
          ['Em desenvolvimento', `${dia(8)}T08:00-03:00`],
          ['Entregue', `${dia(8)}T12:00-03:00`],
        ],
      },
    ])
    const m = ctx.idx.marcosPorId.get('R')
    expect(m?.segmentos).toHaveLength(2)
    expect(m?.cicloHU).toBe(7 + 4) // 08h-16h com almoço = 7 h; depois 4 h
    expect(m?.entrega).toBe(instanteDeIso(`${dia(8)}T12:00-03:00`, CALENDARIO_PADRAO))
  })

  it('subtarefa não conta como item', () => {
    const ctx = ctxDe([
      {
        id: 'S',
        subtarefa: true,
        criado: `${dia(1)}T09:00-03:00`,
        trilha: trilhaSimples(
          `${dia(1)}T09:00-03:00`,
          `${dia(1)}T10:00-03:00`,
          `${dia(2)}T08:00-03:00`,
          `${dia(3)}T09:00-03:00`,
        ),
      },
    ])
    expect(ctx.idx.marcosPorId.get('S')?.ativo).toBe(false)
  })
})

describe('regra de 20 itens nas métricas', () => {
  it('O3 com 19 itens esconde percentis e mantém os pontos', () => {
    const e: EspecCard[] = Array.from({ length: 19 }, (_, i) => ({
      id: `C${i}`,
      criado: `2026-09-01T09:00-03:00`,
      trilha: trilhaSimples(
        '2026-09-01T09:00-03:00',
        '2026-09-01T10:00-03:00',
        '2026-09-02T08:00-03:00',
        `2026-09-${String(3 + (i % 5)).padStart(2, '0')}T17:00-03:00`,
      ),
    }))
    const c = calcularO3(ctxDe(e), F).classes.find((x) => x.tipo === 'Melhoria')
    expect(c?.estatistica.status).toBe('insuficiente')
    expect(c?.estatistica).toHaveProperty('valor')
    expect(c?.pontos).toHaveLength(19)
    // decisão 11a: de 1 a 19, `faixasDias` segue ausente e o irmão traz as faixas com `n`
    expect(c).not.toHaveProperty('faixasDias')
    expect(c?.faixasDiasAmostraPequena?.n).toBe(19)
    expect(c?.faixasDiasAmostraPequena?.valor.reduce((t, x) => t + x.contagem, 0)).toBe(19)
    expect(c).not.toHaveProperty('faixasDasLinhas')
    expect(c?.faixasDasLinhasAmostraPequena?.n).toBe(19)
    e.push({
      id: 'C19',
      criado: '2026-09-01T09:00-03:00',
      trilha: trilhaSimples(
        '2026-09-01T09:00-03:00',
        '2026-09-01T10:00-03:00',
        '2026-09-02T08:00-03:00',
        '2026-09-07T17:00-03:00',
      ),
    })
    expect(
      calcularO3(ctxDe(e), F).classes.find((x) => x.tipo === 'Melhoria')?.estatistica.status,
    ).toBe('ok')
    // K-594: faixas só com 20 ou mais, e a soma das faixas é o n da classe
    const com20 = calcularO3(ctxDe(e), F).classes.find((x) => x.tipo === 'Melhoria')
    expect(com20?.faixasDias?.reduce((t, x) => t + x.contagem, 0)).toBe(com20?.n)
    expect(com20).not.toHaveProperty('faixasDiasAmostraPequena')
  })

  it('espera invisível: se as visões não chegam a 20 itens, nenhuma é publicada', () => {
    const e: EspecCard[] = Array.from({ length: 5 }, (_, i) => ({
      id: `E${i}`,
      criado: '2026-08-01T09:00-03:00',
      trilha: trilhaSimples(
        '2026-08-01T09:00-03:00',
        '2026-08-20T10:00-03:00',
        '2026-08-21T08:00-03:00',
        '2026-09-02T17:00-03:00',
      ),
    }))
    const r = calcularEIBM(ctxDe(e), F, 'FL1')
    const seg = r.segmentos[0]
    expect(r.segmentoPor).toBe('tipo')
    expect(seg?.estatistica.status).toBe('insuficiente')
    expect(seg?.estatistica).toHaveProperty('valor')
  })

  it('espera invisível: (cliente - time) / cliente sobre as medianas', () => {
    const e: EspecCard[] = Array.from({ length: 20 }, (_, i) => ({
      id: `E${i}`,
      criado: '2026-08-03T08:00-03:00',
      trilha: trilhaSimples(
        '2026-08-03T08:00-03:00',
        '2026-08-10T08:00-03:00',
        '2026-08-10T09:00-03:00',
        '2026-08-14T17:00-03:00',
      ),
    }))
    const r = calcularEIBM(ctxDe(e), F, 'FL1')
    const est = r.segmentos[0]?.estatistica
    expect(est?.status).toBe('ok')
    if (est?.status === 'ok') {
      expect(est.valor.cliente).toBeCloseTo(10, 5) // 03/08 a 14/08 = 10 dias úteis
      expect(est.valor.time).toBeCloseTo(5, 5)
      expect(est.valor.indicePct).toBeCloseTo(50, 5)
    }
  })

  it('espera invisível FL1: um segmento por tipo; tipos com distribuições diferentes nunca entram na mesma mediana', () => {
    const lote = (tipo: 'Melhoria' | 'Incidente', pref: string, entrega: string): EspecCard[] =>
      Array.from({ length: 20 }, (_, i) => ({
        id: `${pref}${i}`,
        tipo,
        criado: '2026-08-03T08:00-03:00',
        trilha: trilhaSimples(
          '2026-08-03T08:00-03:00',
          '2026-08-10T08:00-03:00',
          '2026-08-10T09:00-03:00',
          entrega,
        ),
      }))
    // Melhoria: cliente 10 d.u. (até 14/08). Incidente: cliente 20 d.u. (até 28/08).
    const r = calcularEIBM(
      ctxDe([
        ...lote('Melhoria', 'M', '2026-08-14T17:00-03:00'),
        ...lote('Incidente', 'I', '2026-08-28T17:00-03:00'),
      ]),
      F,
      'FL1',
    )
    expect(r.segmentos.map((x) => x.rotulo)).toEqual(['Incidente', 'Melhoria'])
    const por = Object.fromEntries(r.segmentos.map((x) => [x.chave, x.estatistica]))
    const mel = por['melhoria']
    const inc = por['incidente']
    expect(mel?.status === 'ok' && mel.valor.cliente).toBeCloseTo(10, 5)
    expect(inc?.status === 'ok' && inc.valor.cliente).toBeCloseTo(20, 5)
    // Nenhum segmento reúne os 40 itens: cada um tem só os seus 20.
    expect(r.segmentos.every((x) => x.n === 20)).toBe(true)
    expect(r.base.n).toBe(40)
  })

  it('espera invisível FL1: a regra de 20 vale por tipo (um tipo publica, o outro não)', () => {
    const mk = (tipo: 'Melhoria' | 'Incidente', n: number): EspecCard[] =>
      Array.from({ length: n }, (_, i) => ({
        id: `${tipo}${i}`,
        tipo,
        criado: '2026-08-03T08:00-03:00',
        trilha: trilhaSimples(
          '2026-08-03T08:00-03:00',
          '2026-08-10T08:00-03:00',
          '2026-08-10T09:00-03:00',
          '2026-08-14T17:00-03:00',
        ),
      }))
    const r = calcularEIBM(ctxDe([...mk('Melhoria', 20), ...mk('Incidente', 12)]), F, 'FL1')
    const st = Object.fromEntries(r.segmentos.map((x) => [x.chave, x.estatistica.status]))
    expect(st).toEqual({ incidente: 'insuficiente', melhoria: 'ok' })
  })

  it('espera invisível FL2: um único segmento, sem tipo (frente não tem tipo)', () => {
    const r = calcularEIBM(ctxDe([]), F, 'FL2')
    expect(r.segmentoPor).toBeNull()
    expect(r.segmentos).toHaveLength(1)
    expect(r.segmentos[0]?.chave).toBeNull()
  })
})

describe('WIP (O1)', () => {
  it('fila e bloqueados contam como WIP; bloqueio não move o card', () => {
    const base = umaBase(
      [
        {
          id: 'W1',
          criado: '2026-10-01T09:00-03:00',
          trilha: [
            ['Aguardando priorização', '2026-10-01T09:00-03:00'],
            ['Pronto para desenvolver', '2026-10-01T10:00-03:00'],
            ['Em desenvolvimento', '2026-10-02T08:00-03:00'],
            ['Aguardando revisão', '2026-10-05T08:00-03:00'],
          ],
        },
        {
          id: 'W2',
          criado: '2026-10-01T09:00-03:00',
          trilha: [
            ['Aguardando priorização', '2026-10-01T09:00-03:00'],
            ['Pronto para desenvolver', '2026-10-01T10:00-03:00'],
            ['Em desenvolvimento', '2026-10-02T08:00-03:00'],
          ],
        },
        {
          id: 'W3',
          criado: '2026-10-01T09:00-03:00',
          trilha: [['Aguardando priorização', '2026-10-01T09:00-03:00']],
        },
      ],
      [
        {
          card_id: 'W2',
          motivo: 'Aguardando publicação GMUD',
          coluna_em_que_bloqueou: 'Em desenvolvimento',
          fornecedor: null,
          inicio: instanteDeIso('2026-10-06T09:00-03:00', CALENDARIO_PADRAO),
          fim: null,
          duracao_horas_uteis: null,
        },
      ],
    )
    const ctx = criarContextoBM(base, HOJE_TESTE, CALENDARIO_PADRAO)
    const r = calcularO1(ctx, F)
    expect(r.hoje.total).toBe(2) // W3 ainda não começou; W1 está em fila e conta
    expect(r.hoje.bloqueados).toBe(1)
    expect(r.porTipoColuna.find((x) => x.tipoColuna === 'fila')?.itens).toBe(1)
    expect(ctx.idx.marcosPorId.get('W2')?.colunaAtual).toBe('Em desenvolvimento')
    expect(calcularBloqueados(ctx, F).itens[0]).toMatchObject({
      cardId: 'W2',
      motivo: 'Aguardando publicação GMUD',
    })
  })
})

describe('qualidade (O15, O18)', () => {
  it('bug vinculado até 30 dias após a entrega conta para o mês da entrega; depois não', () => {
    const base: EspecCard[] = [
      {
        id: 'E1',
        criado: '2026-07-01T09:00-03:00',
        trilha: trilhaSimples(
          '2026-07-01T09:00-03:00',
          '2026-07-01T10:00-03:00',
          '2026-07-02T08:00-03:00',
          '2026-07-10T17:00-03:00',
        ),
      },
      {
        id: 'B1',
        tipo: 'Defeito em produção',
        fase: 'Produção',
        origemBug: 'E1',
        criado: '2026-07-25T09:00-03:00',
        trilha: [['Aguardando priorização', '2026-07-25T09:00-03:00']],
      },
      {
        id: 'B2',
        tipo: 'Defeito em produção',
        fase: 'Produção',
        origemBug: 'E1',
        criado: '2026-08-20T09:00-03:00',
        trilha: [['Aguardando priorização', '2026-08-20T09:00-03:00']],
      },
    ]
    const r = calcularO18(ctxDe(base), { ...F, periodo: { tipo: '6m' } })
    const jul = r.meses.find((m) => m.mes === '2026-07')
    expect(jul?.entregues).toBe(1)
    expect(jul?.bugs).toBe(1) // B2 (41 dias depois) fica fora
    expect(r.meses.find((m) => m.mes === '2026-10')?.emApuracaoAte).not.toBeNull()
  })

  it('O18 (pedido 105): o bug sem fase de detecção conta pelo vínculo com a entrega; bug sem vínculo não conta', () => {
    const base: EspecCard[] = [
      {
        id: 'E1',
        criado: '2026-07-01T09:00-03:00',
        trilha: trilhaSimples(
          '2026-07-01T09:00-03:00',
          '2026-07-01T10:00-03:00',
          '2026-07-02T08:00-03:00',
          '2026-07-10T17:00-03:00',
        ),
      },
      {
        id: 'B1',
        tipo: 'Bug interno',
        origemBug: 'E1',
        criado: '2026-07-12T09:00-03:00',
        trilha: [['Aguardando priorização', '2026-07-12T09:00-03:00']],
      },
      {
        id: 'B2',
        tipo: 'Bug interno',
        criado: '2026-07-13T09:00-03:00',
        trilha: [['Aguardando priorização', '2026-07-13T09:00-03:00']],
      },
    ]
    const r = calcularO18(ctxDe(base), { ...F, periodo: { tipo: '6m' } })
    expect(r.totais).toMatchObject({ entregues: 1, comBug: 1, bugs: 1 })
  })

  it('O18 (35b): bug descartado não conta; ativo conta; janela de 30 dias como antes', () => {
    const entrega: EspecCard = {
      id: 'E1',
      criado: '2026-07-01T09:00-03:00',
      trilha: trilhaSimples(
        '2026-07-01T09:00-03:00',
        '2026-07-01T10:00-03:00',
        '2026-07-02T08:00-03:00',
        '2026-07-10T17:00-03:00',
      ),
    }
    const bug = (id: string, criado: string, extra: Partial<EspecCard> = {}): EspecCard => ({
      id,
      tipo: 'Bug interno',
      origemBug: 'E1',
      criado,
      trilha: [['Aguardando priorização', criado]],
      ...extra,
    })
    const r = calcularO18(
      ctxDe([
        entrega,
        bug('B1', '2026-07-12T09:00-03:00'),
        bug('B2', '2026-07-13T09:00-03:00', { descarte: '2026-07-14T09:00-03:00' }),
        bug('B3', '2026-08-09T09:00-03:00'), // 30 dias depois: conta
        bug('B4', '2026-08-12T09:00-03:00'), // 33 dias depois: fora
      ]),
      { ...F, periodo: { tipo: '6m' } },
    )
    expect(r.totais).toMatchObject({ entregues: 1, comBug: 1, bugs: 2 })
  })

  it('O15 calcula contenção e escape pela fase; abaixo de 20 bugs só sobram contagens', () => {
    const bugs: EspecCard[] = (['Desenvolvimento', 'Revisão de código', 'Produção'] as const).map(
      (fase, i) => ({
        id: `G${i}`,
        tipo: fase === 'Produção' ? 'Defeito em produção' : 'Bug interno',
        fase,
        criado: '2026-09-10T09:00-03:00',
        trilha: [['Aguardando priorização', '2026-09-10T09:00-03:00']],
      }),
    )
    const r = calcularO15(ctxDe(bugs), F)
    // pedido 105 (E7.5): abaixo de 20 por fase a contagem não sai (só o total, em `base.n`)
    expect(r.fases.map((f) => f.contagem)).toEqual([null, null, null, null, null])
    expect(r.base.n).toBe(3)
    expect(r.bugsSemFase).toBe(0)
    expect(r.contencao).toMatchObject({ status: 'insuficiente', k: 2, n: 3 })
  })

  const bugsDaFase = (
    fase: 'Desenvolvimento' | 'Produção' | null,
    n: number,
    prefixo: string,
  ): EspecCard[] =>
    Array.from({ length: n }, (_, i) => ({
      id: `${prefixo}${i}`,
      tipo: fase === 'Produção' ? ('Defeito em produção' as const) : ('Bug interno' as const),
      ...(fase === null ? {} : { fase }),
      criado: '2026-09-10T09:00-03:00',
      trilha: [['Aguardando priorização', '2026-09-10T09:00-03:00']] as [string, string][],
    }))

  it('O15 (105, E7.5): o mínimo de 20 vale por fase (20 publica, 19 não) e o total conta as duas', () => {
    const r = calcularO15(
      ctxDe([...bugsDaFase('Desenvolvimento', 20, 'D'), ...bugsDaFase('Produção', 19, 'P')]),
      F,
    )
    expect(r.fases.map((f) => f.contagem)).toEqual([20, null, null, null, null])
    expect(r.base.n).toBe(39)
    expect(r.escape).toMatchObject({ status: 'ok', k: 19, n: 39 })
    expect(r.contencao).toMatchObject({ status: 'ok', k: 20, n: 39 })
  })

  it('O15 (105, E7.5): bug sem fase (sem pai na base ou coluna sem fase) fica fora da conta e é contado à parte', () => {
    const r = calcularO15(
      ctxDe([...bugsDaFase('Desenvolvimento', 20, 'D'), ...bugsDaFase(null, 7, 'S')]),
      F,
    )
    expect(r.bugsSemFase).toBe(7)
    expect(r.base.n).toBe(20)
    expect(r.fases.map((f) => f.contagem)).toEqual([20, null, null, null, null])
    expect(r.contencao).toMatchObject({ status: 'ok', k: 20, n: 20 })
    expect(r.serieMensal.reduce((a, m) => a + m.n, 0)).toBe(20)
  })

  it('O15 (105, E7.5): o que não é bug (story) não entra nem como sem fase', () => {
    const story: EspecCard = {
      id: 'ST',
      tipo: 'História',
      criado: '2026-09-10T09:00-03:00',
      trilha: [['Aguardando priorização', '2026-09-10T09:00-03:00']],
    }
    expect(calcularO15(ctxDe([story]), F).bugsSemFase).toBe(0)
  })
})

describe('granularidades (T7, T9)', () => {
  it('frentes não entram no histograma de story e T9 calcula avanço e escopo pelos filhos', () => {
    const t = trilhaSimples
    const base = umaBase([
      {
        id: 'P1',
        gran: 'projeto',
        criado: '2026-06-01T09:00-03:00',
        trilha: [
          ['Pronto para desenvolver', '2026-06-01T09:00-03:00'],
          ['Em desenvolvimento', '2026-06-20T09:00-03:00'],
        ],
      },
      {
        id: 'F1',
        gran: 'frente',
        pai: 'P1',
        criado: '2026-06-02T09:00-03:00',
        trilha: t(
          '2026-06-02T09:00-03:00',
          '2026-06-03T09:00-03:00',
          '2026-06-22T09:00-03:00',
          '2026-07-20T09:00-03:00',
        ),
      },
      {
        id: 'F2',
        gran: 'frente',
        pai: 'P1',
        criado: '2026-06-02T09:00-03:00',
        trilha: [
          ['Aguardando priorização', '2026-06-02T09:00-03:00'],
          ['Pronto para desenvolver', '2026-06-03T09:00-03:00'],
          ['Em desenvolvimento', '2026-09-01T09:00-03:00'],
        ],
      },
      {
        id: 'F3',
        gran: 'frente',
        pai: 'P1',
        criado: '2026-08-02T09:00-03:00',
        trilha: [['Aguardando priorização', '2026-08-02T09:00-03:00']],
      },
    ])
    const ctx = criarContextoBM(base, HOJE_TESTE, CALENDARIO_PADRAO)
    const t9 = calcularT9(ctx, F)
    expect(t9.projetos[0]).toMatchObject({
      totalFrentes: 3,
      originais: 2,
      adicionadas: 1,
      concluidas: 1,
      emAndamento: 1,
      aFazer: 1,
    })
    expect(t9.projetos[0]?.crescimentoEscopoPct).toBe(50)
    expect(t9.projetos[0]?.avancoPct).toBeCloseTo(33.33, 1)
    const t7 = calcularT7(ctx, F)
    expect(t7.kpis.frentesEmAndamento).toBe(1)
    expect(t7.histograma.status).toBe('insuficiente')
    // E5 usa a mesma regra do T9 (105, K-376): F3 criada depois do início do projeto é a única adicionada
    // (o campo adicionado_apos_inicio_pai da base real nunca é gravado e não é lido).
    const e5 = calcularE5(ctx, F)
    // K-741 (P-118-D, 4a): sem data por projeto; a contagem vai ao portfólio.
    expect(e5.projetos).toEqual([])
    expect(e5.portfolio).toMatchObject({
      projetosEmAndamento: 1,
      frentesRestantes: 2,
      frentesAdicionadasAposInicio: 1,
    })
  })

  it('E5 (105, K-376): projeto sem início não tem frente adicionada; a criada antes e ligada depois é original', () => {
    const base = umaBase([
      {
        id: 'P1',
        gran: 'projeto',
        criado: '2026-06-01T09:00-03:00',
        trilha: [['Pronto para desenvolver', '2026-06-01T09:00-03:00']],
      },
      {
        id: 'F1',
        gran: 'frente',
        pai: 'P1',
        criado: '2026-08-02T09:00-03:00',
        trilha: [['Aguardando priorização', '2026-08-02T09:00-03:00']],
      },
    ])
    const f1 = base.cards.find((c) => c.card_id === 'F1')
    if (f1) f1.adicionado_apos_inicio_pai = true
    const e5 = calcularE5(criarContextoBM(base, HOJE_TESTE, CALENDARIO_PADRAO), F)
    expect(e5.projetos).toEqual([])
    expect(e5.portfolio).toMatchObject({ frentesRestantes: 1, frentesAdicionadasAposInicio: 0 })
  })
})

describe('filtros e aplicabilidade (IF-003, IF-004)', () => {
  const cards = (n: number, extra: Partial<EspecCard>): EspecCard[] =>
    Array.from({ length: n }, (_, i) => ({
      criado: '2026-08-03T08:00-03:00',
      trilha: trilhaSimples(
        '2026-08-03T08:00-03:00',
        '2026-08-10T08:00-03:00',
        '2026-08-10T09:00-03:00',
        '2026-08-14T17:00-03:00',
      ),
      ...extra,
      id: `${extra.tipo ?? 'x'}${extra.gran ?? 's'}${extra.equipe ?? ''}${i}`,
    }))

  it('EI-FL3 não é recortado por equipe (projetos envolvem várias equipes)', () => {
    const e = [
      ...cards(12, { gran: 'projeto', equipe: 'Fluig' }),
      ...cards(12, { gran: 'projeto', equipe: 'Dados' }),
    ]
    const todos = calcularEIBM(ctxDe(e), F, 'FL3')
    const fluig = calcularEIBM(ctxDe(e), { ...F, equipe: ['fluig'] }, 'FL3')
    expect(todos.segmentos[0]?.n).toBe(24)
    expect(fluig).toEqual(todos)
  })

  it('EI-FL1 segue recortado por equipe (K-671: só FL2 e FL3 ignoram)', () => {
    const e = [
      ...cards(25, { tipo: 'Melhoria', equipe: 'Fluig' }),
      ...cards(30, { tipo: 'Melhoria', equipe: 'Dados' }),
    ]
    const soma = (r: ReturnType<typeof calcularEIBM>) => r.segmentos.reduce((t, s) => t + s.n, 0)
    expect(soma(calcularEIBM(ctxDe(e), F, 'FL1'))).toBe(55)
    expect(soma(calcularEIBM(ctxDe(e), { ...F, equipe: ['fluig'] }, 'FL1'))).toBe(25)
  })

  it('EI-FL3 tem um segmento só (Q-5): Iniciativa e Melhoria juntas, chave todos', () => {
    const e = [
      ...cards(12, { gran: 'projeto', tipo: 'Iniciativa' }),
      ...cards(12, { gran: 'projeto', tipo: 'Melhoria' }),
    ]
    const r = calcularEIBM(ctxDe(e), F, 'FL3')
    expect(r.segmentoPor).toBe('todos')
    expect(r.segmentos.map((s) => [s.chave, s.rotulo, s.n])).toEqual([
      ['todos', 'Todos os projetos', 24],
    ])
  })

  it('O6 segue o filtro de tipo, como o O3 de onde deriva', () => {
    const e = [
      ...cards(25, { tipo: 'Melhoria', classe: 'Padrão' }),
      ...cards(25, { tipo: 'Incidente', classe: 'Padrão' }),
    ]
    const soMelhoria = calcularO6(ctxDe(e), { ...F, tipo: ['Melhoria'] })
    const todos = calcularO6(ctxDe(e), F)
    const n = (r: ReturnType<typeof calcularO6>) => r.classes.reduce((a, c) => a + c.n, 0)
    expect(n(todos)).toBe(50)
    expect(n(soMelhoria)).toBe(25)
  })
})
