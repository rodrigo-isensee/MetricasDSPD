/**
 * K-656 (pedido 115, lote B1a): as séries mensais cobrem exatamente o período e a soma dos meses fecha com o total.
 * Base fictícia (corte 2026-10-09). Os valores de S3, S5, S7, O15, O18 e O12 (acordos) vêm do cálculo independente do QA.
 */
import { describe, expect, it } from 'vitest'
import {
  METRICA_IDS,
  fonteDaMetrica,
  type FiltrosFluxo,
  type FiltrosSustentacao,
  type MetricaId,
  type Periodo,
} from '@metricas-dspd/contratos'
import { gerarBaseMock, gerarPesquisaMock } from '@metricas-dspd/mock'
import { calcularMetrica } from './calcular'
import { acelerato, businessmap, pesquisa } from '.'
import {
  CALENDARIO_PADRAO,
  diaDeIso,
  diaLocal,
  isoDeDia,
  mesDeDia,
  somarMeses,
  ultimoDiaDoMes,
} from './core/calendario'
import { resolverPeriodo } from './core/series'
import { criarContextoBM } from './businessmap/indice'
import { umaBase, type EspecCard } from './businessmap/testing'
import { janelasCalibracao } from './core/calibracao'
import {
  VERSAO_CRITERIO_MESES_PARCIAIS,
  VERSOES_DA_BIBLIOTECA,
  criteriosDe,
} from './core/criterios'
import { acordosDoO12, vencido } from './businessmap/o12'

const base = gerarBaseMock()
const ctxEm = (hoje: string) => ({
  bm: businessmap.criarContextoBM(base.bm, hoje, CALENDARIO_PADRAO),
  ac: acelerato.criarContextoAC(base.ac, hoje, CALENDARIO_PADRAO),
  pesq: pesquisa.criarContextoPesquisa(gerarPesquisaMock(base.config), hoje),
})
const ctx = ctxEm(base.config.hoje)

const AFETADAS: MetricaId[] = [
  'S3',
  'S5',
  'S6',
  'S7',
  'S8',
  'S12',
  'EI_SUST',
  'O7',
  'O9',
  'O10',
  'O11',
  'O12',
  'O13',
  'O15',
  'O16',
  'O18',
  'O24',
  'O25',
  'EI_FL1',
  'EI_FL2',
  'EI_FL3',
]
const SUST: MetricaId[] = ['S3', 'S5', 'S6', 'S7', 'S8', 'S12', 'EI_SUST']
const PERIODOS: Periodo[] = [
  { tipo: '4s' },
  { tipo: '12s' },
  { tipo: '6m' },
  { tipo: '12m' },
  { tipo: 'custom', de: '2026-03-02', ate: '2026-08-15' },
]

const filtros = (id: MetricaId, periodo: Periodo): FiltrosFluxo | FiltrosSustentacao =>
  SUST.includes(id)
    ? { equipe: [], prioridade: [], periodo }
    : { equipe: [], tipo: [], sistema: [], periodo }
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const rodar = (id: MetricaId, periodo: Periodo, c = ctx): any =>
  calcularMetrica(id, filtros(id, periodo) as never, c as never)

/** Todos os vetores de linhas mensais (`mes` AAAA-MM) do resultado, com o caminho. */
function seriesMensais(no: unknown, caminho = ''): { caminho: string; meses: string[] }[] {
  if (Array.isArray(no)) {
    const primeiro = no[0] as { mes?: unknown } | undefined
    const proprio =
      typeof primeiro?.mes === 'string' && /^\d{4}-\d{2}$/.test(primeiro.mes)
        ? [{ caminho, meses: no.map((x) => (x as { mes: string }).mes) }]
        : []
    return [...proprio, ...no.flatMap((x) => seriesMensais(x, `${caminho}[]`))]
  }
  if (no !== null && typeof no === 'object')
    return Object.entries(no).flatMap(([k, v]) => seriesMensais(v, `${caminho}.${k}`))
  return []
}
const soma = (xs: { n: number }[]) => xs.reduce((s, x) => s + x.n, 0)

describe('toda série mensal cobre o período do primeiro ao último mês, sem buraco', () => {
  for (const periodo of PERIODOS) {
    for (const id of AFETADAS) {
      it(`${id} em ${periodo.tipo}`, () => {
        const p = resolverPeriodo(periodo, base.config.hoje.slice(0, 10))
        // o O7 mostra no mínimo 6 meses; as demais séries seguem o período escolhido
        const inicio =
          id === 'O7'
            ? Math.min(diaDeIso(p.inicio), somarMeses(diaDeIso(p.fim), -6) + 1)
            : diaDeIso(p.inicio)
        const series = seriesMensais(rodar(id, periodo))
        expect(series.length).toBeGreaterThan(0)
        for (const { meses } of series) {
          let m = mesDeDia(inicio)
          expect(meses[0]).toBe(m)
          for (let i = 1; i < meses.length; i++) {
            m = mesDeDia(ultimoDiaDoMes(m) + 1)
            expect(meses[i]).toBe(m)
          }
          expect(meses.at(-1)).toBe(p.fim.slice(0, 7))
        }
      })
    }
  }
})

describe('a soma dos meses é o total do período', () => {
  it('S3: base.n = janela.total = soma dos meses; 4s 202 e 12s 575', () => {
    for (const [tipo, n] of [
      ['4s', 202],
      ['12s', 575],
    ] as const) {
      const r = rodar('S3', { tipo })
      expect(r.base.n).toBe(n)
      expect(r.janela.total).toBe(n)
      expect(soma(r.meses.map((m: { total: number }) => ({ n: m.total })))).toBe(n)
    }
  })

  it('S5: 4s base 73 com a evolução somando 73', () => {
    const r = rodar('S5', { tipo: '4s' })
    expect(r.base.n).toBe(73)
    expect(soma(r.evolucao)).toBe(73)
  })

  it('S6: a evolução soma a base em todos os períodos', () => {
    for (const p of PERIODOS) {
      const r = rodar('S6', p)
      expect(soma(r.evolucao)).toBe(r.base.n)
    }
  })

  it('S7: 4s 202 abertos e 334 encerrados; 12s 575 e 956; ajustes e reclassificação fecham', () => {
    for (const [tipo, ab, enc] of [
      ['4s', 202, 334],
      ['12s', 575, 956],
    ] as const) {
      const r = rodar('S7', { tipo })
      expect(r.base.n).toBe(ab)
      expect(r.base.complemento.n).toBe(enc)
      expect(r.ajusteDePrioridade.totais.total).toBe(ab)
      expect(r.reclassificacaoDeTipo.totais.total).toBe(enc)
      expect(soma(r.ajusteDePrioridade.meses.map((m: { total: number }) => ({ n: m.total })))).toBe(
        ab,
      )
      expect(
        soma(r.reclassificacaoDeTipo.meses.map((m: { total: number }) => ({ n: m.total }))),
      ).toBe(enc)
    }
  })

  it('O12: 12s com 202 acordos; meses e totais fecham; 4s idem', () => {
    for (const [tipo, acordos] of [
      ['4s', 109],
      ['12s', 202],
    ] as const) {
      const r = rodar('O12', { tipo })
      expect(r.totais.acordos).toBe(acordos)
      expect(soma(r.meses.map((m: { acordos: number }) => ({ n: m.acordos })))).toBe(acordos)
      expect(soma(r.meses.map((m: { vencidos: number }) => ({ n: m.vencidos })))).toBe(
        r.totais.vencidos,
      )
    }
  })

  it('O12: os vencidos do 12s batem com a recontagem independente dos acordos com prazo dentro do período (36)', () => {
    const f = filtros('O12', { tipo: '12s' }) as FiltrosFluxo
    const { periodo, cards } = acordosDoO12(ctx.bm, f)
    const ini = diaDeIso(periodo.inicio)
    const fim = diaDeIso(periodo.fim)
    const dentro = cards.filter((m) => {
      const d = diaLocal(m.card.data_acordada as number, ctx.bm.cal)
      return d >= ini && d <= fim
    })
    expect(dentro).toHaveLength(202)
    expect(dentro.filter((m) => vencido(ctx.bm, m))).toHaveLength(36)
    expect(rodar('O12', { tipo: '12s' }).totais.vencidos).toBe(36)
  })

  it('O15: 4s 84 e 12s 164, séries mensais somando a base', () => {
    for (const [tipo, n] of [
      ['4s', 84],
      ['12s', 164],
    ] as const) {
      const r = rodar('O15', { tipo })
      expect(r.base.n).toBe(n)
      expect(soma(r.serieMensal)).toBe(n)
    }
  })

  it('O18: 4s 265 e 12s 549 entregues, meses somando o total', () => {
    for (const [tipo, n] of [
      ['4s', 265],
      ['12s', 549],
    ] as const) {
      const r = rodar('O18', { tipo })
      expect(r.base.n).toBe(n)
      expect(r.totais.entregues).toBe(n)
      expect(soma(r.meses.map((m: { entregues: number }) => ({ n: m.entregues })))).toBe(n)
    }
  })

  it('O7 de 12 semanas: 7 meses a partir de 10/04; entradas = 1.617 (os 1.632 criados do QA incluem 15 excluídos)', () => {
    const r = rodar('O7', { tipo: '12s' })
    expect(r.mesesExibidos).toBe(7)
    expect(r.base.janela).toEqual({ inicio: '2026-04-10', fim: '2026-10-09' })
    expect(r.totais.entrou).toBe(1617)
    const meses = r.porTipo[0].meses.map((m: { mes: string }) => m.mes)
    expect(meses).toEqual([
      '2026-04',
      '2026-05',
      '2026-06',
      '2026-07',
      '2026-08',
      '2026-09',
      '2026-10',
    ])
    const entradas = r.porTipo
      .flatMap((t: { meses: { entrada: number }[] }) => t.meses)
      .reduce((s: number, m: { entrada: number }) => s + m.entrada, 0)
    expect(entradas).toBe(r.totais.entrou)
  })

  it('O12 (descartado): com prazo depois do fim do período, não entra em nenhum mês', () => {
    const comprometido: [string, string][] = [
      ['Aguardando priorização', '2026-09-01T08:00-03:00'],
      ['Pronto para desenvolver', '2026-09-01T09:00-03:00'],
    ]
    const card = (id: string, prazo: string, descarte: string): EspecCard => ({
      id,
      criado: '2026-09-01T08:00-03:00',
      trilha: comprometido,
      dataAcordada: prazo,
      descarte,
    })
    const umaBaseO12 = umaBase([
      card('DENTRO', '2026-10-05T12:00-03:00', '2026-10-06T12:00-03:00'),
      card('DEPOIS', '2026-10-20T12:00-03:00', '2026-10-25T12:00-03:00'),
    ])
    // período até 09/10 com hoje em dezembro: o prazo de 20/10 cai depois do fim do período
    const c = criarContextoBM(umaBaseO12, '2026-12-10T18:00-03:00', CALENDARIO_PADRAO)
    const r = calcularMetrica(
      'O12',
      filtros('O12', { tipo: 'custom', de: '2026-09-01', ate: '2026-10-09' }) as never,
      { bm: c } as never,
    )
    expect(r.totais).toMatchObject({ acordos: 1, vencidos: 1 })
    expect(r.meses.find((m) => m.mes === '2026-10')).toMatchObject({ acordos: 1, vencidos: 1 })
  })
})

describe('T2.6: versão de critério dos meses parciais', () => {
  const HOJE_DEPOIS = '2026-12-10T18:00:00-03:00'

  it('o registro tem a data do dia, 21 ids (7 da sustentação e 14 do fluxo) e está na lista da biblioteca', () => {
    expect(VERSAO_CRITERIO_MESES_PARCIAIS.id).toBe('criterio-2026-11-26-meses-parciais')
    expect(VERSAO_CRITERIO_MESES_PARCIAIS.data).toBe('2026-11-26')
    expect([...VERSAO_CRITERIO_MESES_PARCIAIS.afeta].sort()).toEqual([...AFETADAS].sort())
    expect(VERSAO_CRITERIO_MESES_PARCIAIS.afeta).not.toContain('T11')
    expect(VERSOES_DA_BIBLIOTECA).toContain(VERSAO_CRITERIO_MESES_PARCIAIS)
  })

  it('com hoje depois da data, serie e janela de S3, O12 e EI_FL1 trazem o id novo', () => {
    const c = ctxEm(HOJE_DEPOIS)
    for (const id of ['S3', 'O12', 'EI_FL1'] as const) {
      const r = rodar(id, { tipo: '12s' }, c)
      const ids = (xs: { id: string }[]) => xs.map((x) => x.id)
      expect(ids(r.criterios.serie)).toContain(VERSAO_CRITERIO_MESES_PARCIAIS.id)
      expect(ids(r.criterios.janela)).toContain(VERSAO_CRITERIO_MESES_PARCIAIS.id)
    }
  })

  it('com período que termina antes da data, não traz', () => {
    const c = ctxEm(HOJE_DEPOIS)
    for (const id of ['S3', 'O12', 'EI_FL1'] as const) {
      const r = rodar(id, { tipo: 'custom', de: '2026-09-01', ate: '2026-10-09' }, c)
      expect(r.criterios.serie.map((x: { id: string }) => x.id)).not.toContain(
        VERSAO_CRITERIO_MESES_PARCIAIS.id,
      )
    }
    const puro = criteriosDe(
      'S3',
      { inicio: '2026-09-01', fim: '2026-11-10' },
      { inicio: '2026-09-01', fim: '2026-11-10' },
      [],
    )
    expect(puro.serie).toEqual([])
  })

  it('a calibração separa as fontes: 14 ids do fluxo no BusinessMap e 7 da sustentação no Acelerato', () => {
    const bm = janelasCalibracao('businessmap', null, [VERSAO_CRITERIO_MESES_PARCIAIS])
    const ac = janelasCalibracao('acelerato', null, [VERSAO_CRITERIO_MESES_PARCIAIS])
    expect(bm).toHaveLength(1)
    expect(ac).toHaveLength(1)
    expect(bm[0]?.metricas).toHaveLength(14)
    expect(ac[0]?.metricas).toHaveLength(7)
    expect(bm[0]?.metricas.every((m) => fonteDaMetrica(m) === 'businessmap')).toBe(true)
    expect(ac[0]?.metricas.every((m) => fonteDaMetrica(m) === 'acelerato')).toBe(true)
    expect(METRICA_IDS).toEqual(expect.arrayContaining(AFETADAS))
    expect(isoDeDia(diaDeIso('2026-11-26') + 59)).toBe(bm[0]?.fim)
  })
})
