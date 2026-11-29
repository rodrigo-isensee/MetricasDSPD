import { describe, expect, it, vi } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../../core/calendario'
import * as estatistica from '../../core/estatistica'
import { criarContextoBM } from '../indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from '../testing'
import { calcularIndicadoresCategoria, doRecorte } from './indicadores-categoria'

vi.mock('../../core/estatistica', async (orig) => {
  const o = await orig<typeof import('../../core/estatistica')>()
  return { ...o, percentis: vi.fn(o.percentis) }
})

const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const dia2 = (d: number) => String(d).padStart(2, '0')
const entregues = (n: number, p: string, extra: Partial<EspecCard> = {}): EspecCard[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `${p}${i}`,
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
const calcular = (e: EspecCard[]) =>
  calcularIndicadoresCategoria(
    criarContextoBM(umaBase(e), HOJE_TESTE, CALENDARIO_PADRAO),
    F,
    (c) => (c.card_id.startsWith('R') ? 'regulatorio' : 'saude-tecnologica'),
    ['regulatorio', 'saude-tecnologica'],
  )

describe('L6 indicadores por categoria', () => {
  it('com 12 itens: amostraPequena true, n 12 e o ciclo sai pela função T2.5', () => {
    vi.mocked(estatistica.percentis).mockClear()
    const r = calcular(entregues(12, 'S'))
    const s = r.categorias.find((c) => c.categoria === 'saude-tecnologica')
    expect(s).toMatchObject({ amostraPequena: true, n: 12 })
    expect(s?.aviso).toContain('12')
    expect(s?.ciclo?.p50).toBeGreaterThan(0)
    expect(estatistica.percentis).toHaveBeenCalledTimes(2)
    const amostras = vi.mocked(estatistica.percentis).mock.calls.map((c) => c[0])
    expect(amostras.map((x) => [x.dominio, x.classe])).toEqual([
      ['businessmap', 'story'],
      ['businessmap', 'story'],
    ])
  })

  it('com 20 itens: sem aviso', () => {
    expect(calcular(entregues(20, 'S')).categorias[1]).toMatchObject({
      amostraPequena: false,
      n: 20,
      aviso: null,
    })
  })

  it('categorias e níveis não se misturam: frente e projeto ficam fora da story', () => {
    const r = calcular([
      ...entregues(12, 'S'),
      ...entregues(3, 'R'),
      ...entregues(5, 'SF', { gran: 'frente' }),
      ...entregues(5, 'SP', { gran: 'projeto' }),
    ])
    expect(r.categorias.map((c) => c.n)).toEqual([3, 12])
    expect(r.regulatorioNoPrazo).toEqual({ acordos: 0, noPrazo: 0 })
  })

  it('conta o estoque de Dívida técnica aberta só da categoria', () => {
    const aberto: EspecCard = {
      id: 'SD',
      tipo: 'Dívida técnica',
      criado: '2026-09-01T09:00-03:00',
      trilha: [['Aguardando priorização', '2026-09-01T09:00-03:00']],
    }
    const r = calcular([aberto, ...entregues(2, 'R', { tipo: 'Dívida técnica' })])
    expect(r.categorias.map((c) => c.estoqueDividaTecnica)).toEqual([0, 1])
  })

  it.each([
    ['regulatorio', 'R', 0],
    ['saude-tecnologica', 'S', 1],
  ])('fronteira 19/20 em %s: 19 sai com aviso e n, 20 sem aviso', (_cat, p, k) => {
    const c19 = calcular(entregues(19, p)).categorias[k]
    expect(c19).toMatchObject({ amostraPequena: true, n: 19 })
    expect(c19?.aviso).toContain('19')
    expect(c19?.ciclo?.p95).toBeGreaterThan(0)
    const c20 = calcular(entregues(20, p)).categorias[k]
    expect(c20).toMatchObject({ amostraPequena: false, n: 20, aviso: null })
    expect(c20?.ciclo?.p50).toBeGreaterThan(0)
  })

  it('categoria sem cards: n 0, sem aviso nem ciclo, entregas e acordos zerados', () => {
    const r = calcular(entregues(12, 'S'))
    expect(r.categorias[0]).toMatchObject({
      categoria: 'regulatorio',
      n: 0,
      amostraPequena: false,
      aviso: null,
      ciclo: null,
      estoqueDividaTecnica: 0,
    })
    expect(r.categorias[0]?.entregas.base.n).toBe(0)
    expect(r.categorias[0]?.prazos.totais.acordos).toBe(0)
    expect(r.regulatorioNoPrazo).toEqual({ acordos: 0, noPrazo: 0 })
  })

  it('card de uma categoria não entra na outra: entregas e prazos separados', () => {
    const r = calcular([
      ...entregues(3, 'R', { dataAcordada: '2026-09-30T18:00-03:00' }),
      ...entregues(5, 'S', { dataAcordada: '2026-09-30T18:00-03:00' }),
    ])
    expect(r.categorias.map((c) => c.entregas.base.n)).toEqual([3, 5])
    expect(r.categorias.map((c) => c.prazos.totais.acordos)).toEqual([3, 5])
  })

  it('regulatório no prazo: acordos menos vencidos, só da categoria regulatorio', () => {
    const r = calcular([
      ...entregues(2, 'R', { dataAcordada: '2026-09-30T18:00-03:00' }),
      ...entregues(1, 'RV', { dataAcordada: '2026-09-02T18:00-03:00' }),
      ...entregues(4, 'S', { dataAcordada: '2026-09-02T18:00-03:00' }),
    ])
    expect(r.regulatorioNoPrazo).toEqual({ acordos: 3, noPrazo: 2 })
  })

  it('sem a categoria regulatorio na lista, regulatorioNoPrazo é null', () => {
    const r = calcularIndicadoresCategoria(
      criarContextoBM(umaBase(entregues(2, 'S')), HOJE_TESTE, CALENDARIO_PADRAO),
      F,
      () => 'saude-tecnologica',
      ['saude-tecnologica'],
    )
    expect(r.regulatorioNoPrazo).toBeNull()
  })

  it('sem pessoa no resultado', () => {
    const r = calcular(entregues(3, 'R'))
    expect(JSON.stringify(r)).not.toContain('Pessoa 01')
  })

  // A fronteira BusinessMap x Acelerato não se prova lendo a fonte por regex: a regra no-restricted-imports do
  // eslint.config.js (bloco de packages/metricas/src/businessmap/**, grupo '**/acelerato') já barra o import no lint.

  it('doRecorte filtra marcos e marcosPorId juntos; porId segue inteiro para achar o pai (K-941)', () => {
    const ctx = criarContextoBM(
      umaBase([...entregues(2, 'R'), ...entregues(3, 'S')]),
      HOJE_TESTE,
      CALENDARIO_PADRAO,
    )
    const c = doRecorte(ctx, 'regulatorio', (x) =>
      x.card_id.startsWith('R') ? 'regulatorio' : 'saude-tecnologica',
    )
    expect(c.idx.marcos.map((m) => m.card.card_id)).toEqual(['R0', 'R1'])
    expect([...c.idx.marcosPorId.keys()].sort()).toEqual(['R0', 'R1'])
    expect(c.idx.marcosPorId.get('S0')).toBeUndefined()
    expect(c.idx.porId.size).toBe(ctx.idx.porId.size)
  })
})

describe('L6 estoque de Dívida técnica (1a): aberto no fim do período', () => {
  const Fc: FiltrosFluxo = {
    ...F,
    periodo: { tipo: 'custom', de: '2026-09-01', ate: '2026-10-01' },
  }
  const dt = (id: string, extra: Partial<EspecCard> = {}): EspecCard => ({
    id,
    tipo: 'Dívida técnica',
    criado: '2026-09-01T09:00-03:00',
    trilha: [['Aguardando priorização', '2026-09-01T09:00-03:00']],
    ...extra,
  })
  const estoque = (e: EspecCard[]) =>
    calcularIndicadoresCategoria(
      criarContextoBM(umaBase(e), HOJE_TESTE, CALENDARIO_PADRAO),
      Fc,
      () => 'saude-tecnologica',
      ['saude-tecnologica'],
    ).categorias[0]?.estoqueDividaTecnica
  const entregueEm = (d: string) =>
    trilhaSimples(
      '2026-09-01T09:00-03:00',
      '2026-09-01T10:00-03:00',
      '2026-09-02T08:00-03:00',
      d + 'T17:00-03:00',
    )

  it('criado antes do fim e ainda aberto conta', () => {
    expect(estoque([dt('S1')])).toBe(1)
  })
  it('criado depois do fim fica fora', () => {
    expect(
      estoque([
        dt('S2', {
          criado: '2026-10-05T09:00-03:00',
          trilha: [['Aguardando priorização', '2026-10-05T09:00-03:00']],
        }),
      ]),
    ).toBe(0)
  })
  it('entregue até o fim fica fora', () => {
    expect(estoque([dt('S3', { trilha: entregueEm('2026-09-10') })])).toBe(0)
  })
  it('entregue depois do fim ainda contava aberto no fim', () => {
    expect(estoque([dt('S3b', { trilha: entregueEm('2026-10-05') })])).toBe(1)
  })
  it('arquivado com motivo até o fim fica fora', () => {
    expect(estoque([dt('S4', { descarte: '2026-09-20T09:00-03:00' })])).toBe(0)
  })
  it('arquivado com motivo depois do fim conta, mesmo sem incluir inativos', () => {
    expect(estoque([dt('S5', { descarte: '2026-10-05T09:00-03:00' })])).toBe(1)
  })
  it('entregue até o fim e reaberto depois do fim não conta (entrega vigente no fim)', () => {
    expect(
      estoque([
        dt('S6', {
          trilha: entregueEm('2026-09-10'),
          retornoEm: [['Em desenvolvimento', '2026-10-05T09:00-03:00']],
        }),
      ]),
    ).toBe(0)
  })
  it('card excluído da base não entra no estoque (como o O1)', () => {
    const base = umaBase([dt('S8'), dt('S9')])
    for (const c of base.cards)
      if (c.card_id === 'S8') c.excluido_em = Date.parse('2026-10-05T09:00-03:00')
    const r = calcularIndicadoresCategoria(
      criarContextoBM(base, HOJE_TESTE, CALENDARIO_PADRAO),
      Fc,
      () => 'saude-tecnologica',
      ['saude-tecnologica'],
    )
    expect(r.categorias[0]?.estoqueDividaTecnica).toBe(1)
  })
  it('subtarefa não entra no estoque', () => {
    expect(estoque([dt('S7', { subtarefa: true })])).toBe(0)
  })
})

describe('L6 Regulatório (b): fatia da capacidade em Obrigação legal, separada do O12', () => {
  const comObjetivo = (n: number, obrigacao: number) => {
    const base = umaBase([
      entregues(1, 'P', { gran: 'projeto', tipo: 'Iniciativa' })[0] as EspecCard,
      ...entregues(n, 'S', { pai: 'P0' }),
    ])
    for (const c of base.cards) if (c.card_id === 'P0') c.objetivo_estrategico = 'Obrigação legal'
    // só `obrigacao` stories ficam sob o projeto de Obrigação legal; as demais saem do pai (viram Manutenção)
    base.cards.forEach((c, i) => {
      if (c.card_id.startsWith('S') && i > obrigacao) c.card_pai = null
    })
    return calcularIndicadoresCategoria(
      criarContextoBM(base, HOJE_TESTE, CALENDARIO_PADRAO),
      F,
      () => 'saude-tecnologica',
      ['regulatorio', 'saude-tecnologica'],
    )
  }

  it('20 itens no total: percentual publicado, vindo do E2, sem aviso', () => {
    const r = comObjetivo(20, 5)
    expect(r.obrigacaoLegal).toMatchObject({
      n: 5,
      total: 20,
      pct: 25,
      amostraPequena: false,
      aviso: null,
    })
    expect(r.obrigacaoLegal).not.toHaveProperty('pctAmostraPequena')
  })
  it('19 itens: sem percentual firme, com aviso, total e valor', () => {
    const r = comObjetivo(19, 4)
    expect(r.obrigacaoLegal.pct).toBeNull()
    expect(r.obrigacaoLegal).toMatchObject({ n: 4, total: 19, amostraPequena: true })
    expect(r.obrigacaoLegal.aviso).toContain('19')
    expect(r.obrigacaoLegal.pctAmostraPequena?.n).toBe(19)
  })
  it('sem entrega: zeros e sem aviso', () => {
    const r = calcular([])
    expect(r.obrigacaoLegal).toMatchObject({
      n: 0,
      total: 0,
      pct: null,
      amostraPequena: false,
      aviso: null,
    })
  })
  it('é número à parte: o O12 do Regulatório não muda e não soma a fatia', () => {
    const r = comObjetivo(20, 5)
    expect(r.regulatorioNoPrazo).toEqual({ acordos: 0, noPrazo: 0 })
    expect(r.obrigacaoLegal.n).toBe(5)
  })
})
