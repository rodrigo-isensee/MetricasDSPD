import { describe, expect, it } from 'vitest'
import {
  METRICA_IDS,
  fonteDaMetrica,
  type FiltrosFluxo,
  type MetricaId,
} from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO, instanteDeIso } from '../core/calendario'
import {
  METRICAS_QUE_NAO_LEEM_A_ENTREGA,
  VERSAO_CRITERIO_ENTREGA_PRIMEIRA_ENTRADA,
  VERSOES_DA_BIBLIOTECA,
} from '../core/criterios'
import { concluidosDeProjeto } from './e1'
import { calcularEIBM } from './ei'
import {
  EXTENSAO_TAMBEM_BM_VAZIA,
  entradasSazonaisDeCards,
  type ExtensaoBM,
  type ExtensaoTambemBM,
} from './extensao'
import { criarContextoBM, type ContextoBM } from './indice'
import type { FatoBloqueio } from './modelo'
import {
  calcularBloqueados,
  calcularE8,
  calcularO1,
  calcularO10,
  calcularO15,
  calcularO19,
  calcularO20,
  calcularO6,
  calcularO8,
  calcularO24,
  calcularT10,
  calcularT11,
  calcularT12,
  calcularT15,
  calcularT5,
} from './index'
import { HOJE_TESTE, umaBase, type EspecCard } from './testing'

// K-679 (pedido 120, W6-12; decisão do dono P-K679-1 = 1a): a data de entrega é a primeira entrada na entrega e só muda se o card voltou a
// trabalho e foi entregue de novo. Movimento posterior (outra coluna de entrega, coluna sem papel) não re-data.
const t = (iso: string) => instanteDeIso(iso, CALENDARIO_PADRAO)
const base = ['Aguardando priorização', 'Pronto para desenvolver', 'Em desenvolvimento'] as const
const entregaDe = (b: ReturnType<typeof umaBase>, id: string) =>
  criarContextoBM(b, HOJE_TESTE, CALENDARIO_PADRAO).idx.marcos.find((m) => m.card.card_id === id)
    ?.entrega

describe('K-679: data de entrega é a primeira entrada na entrega', () => {
  const cabeca: [string, string][] = [
    [base[0], '2026-06-01T09:00-03:00'],
    [base[1], '2026-06-01T10:00-03:00'],
    [base[2], '2026-06-02T09:00-03:00'],
  ]

  it('entrar de novo na coluna de entrega (movimento em lote) não muda o dia da entrega', () => {
    const b = umaBase([
      {
        id: 'A',
        criado: '2026-06-01T09:00-03:00',
        trilha: [
          ...cabeca,
          ['Entregue', '2026-06-10T09:00-03:00'],
          ['Entregue', '2026-09-30T09:00-03:00'],
        ],
      },
    ])
    expect(entregaDe(b, 'A')).toBe(t('2026-06-10T09:00-03:00'))
  })

  it('H6: movimento depois da entrega para coluna sem papel não vira a data da entrega', () => {
    const b = umaBase([
      {
        id: 'B',
        criado: '2026-06-01T09:00-03:00',
        trilha: [...cabeca, ['Entregue', '2026-06-10T09:00-03:00']],
      },
    ])
    const ultima = b.transicoes[b.transicoes.length - 1]!
    b.transicoes.push({
      ...ultima,
      coluna_origem: 'Entregue',
      coluna_destino: 'Arquivo sem papel',
      timestamp: t('2026-09-30T09:00-03:00'),
    })
    expect(entregaDe(b, 'B')).toBe(t('2026-06-10T09:00-03:00'))
  })

  it('voltou a trabalho e foi entregue de novo: a data é a da nova entrega', () => {
    const b = umaBase([
      {
        id: 'C',
        criado: '2026-06-01T09:00-03:00',
        trilha: [
          ...cabeca,
          ['Entregue', '2026-06-10T09:00-03:00'],
          ['Em desenvolvimento', '2026-06-15T09:00-03:00'],
          ['Entregue', '2026-06-20T09:00-03:00'],
        ],
      },
    ])
    expect(entregaDe(b, 'C')).toBe(t('2026-06-20T09:00-03:00'))
  })

  it('K-844: entregue, fila de compromisso e entregue de novo: vale a nova entrega', () => {
    const b = umaBase([
      {
        id: 'F1',
        criado: '2026-06-01T09:00-03:00',
        trilha: [
          ...cabeca,
          ['Entregue', '2026-06-10T09:00-03:00'],
          ['Pronto para desenvolver', '2026-06-15T09:00-03:00'],
          ['Entregue', '2026-06-20T09:00-03:00'],
        ],
      },
      {
        id: 'F2',
        criado: '2026-06-01T09:00-03:00',
        trilha: [
          ...cabeca,
          ['Entregue', '2026-06-10T09:00-03:00'],
          ['Aguardando revisão', '2026-06-15T09:00-03:00'],
          ['Entregue', '2026-06-20T09:00-03:00'],
        ],
      },
      {
        id: 'F3',
        criado: '2026-06-01T09:00-03:00',
        trilha: [
          ...cabeca,
          ['Entregue', '2026-06-10T09:00-03:00'],
          ['Aguardando revisão', '2026-06-15T09:00-03:00'],
        ],
      },
    ])
    expect(entregaDe(b, 'F1')).toBe(t('2026-06-20T09:00-03:00'))
    expect(entregaDe(b, 'F2')).toBe(t('2026-06-20T09:00-03:00'))
    expect(entregaDe(b, 'F3')).toBeNull()
  })

  it('card que voltou a trabalho e não foi entregue segue sem entrega', () => {
    const b = umaBase([
      {
        id: 'D',
        criado: '2026-06-01T09:00-03:00',
        trilha: [
          ...cabeca,
          ['Entregue', '2026-06-10T09:00-03:00'],
          ['Em desenvolvimento', '2026-06-15T09:00-03:00'],
        ],
      },
    ])
    expect(entregaDe(b, 'D')).toBeNull()
  })

  it('a versão de critério é datada e registrada na biblioteca', () => {
    expect(VERSOES_DA_BIBLIOTECA).toContain(VERSAO_CRITERIO_ENTREGA_PRIMEIRA_ENTRADA)
    expect(VERSAO_CRITERIO_ENTREGA_PRIMEIRA_ENTRADA.data).toBe('2026-11-28')
  })

  it('o afeta marca toda métrica do BusinessMap que lê a data de entrega (T2.6): nada fica sem a marca', () => {
    const afeta = VERSAO_CRITERIO_ENTREGA_PRIMEIRA_ENTRADA.afeta
    // Ids conferidos no código (leitura direta de `.entrega` ou por apoio, relogios e blocos).
    const leem: MetricaId[] = [
      ...(['O2', 'O3', 'O4', 'O5', 'O6', 'O7', 'O8', 'O9', 'O11', 'O12'] as const),
      ...(['O13', 'O14'] as const),
      // Leem pela marca de excluído (`idadesNaoIniciados`, `selecionar`); provado pelos controles O10 e BLOQUEADOS (E1.123).
      ...(['O10', 'BLOQUEADOS'] as const),
      // Leem a entrega só pelo caminho excluído e ativo (`entregueAntesDeExcluir`); provado pelo controle no bloco da prova pela fonte (E1.100).
      ...(['O1', 'O15', 'O19', 'O20', 'O24', 'T5', 'T10', 'T11', 'T12', 'T15'] as const),
      ...(['O16', 'O18', 'O21', 'O25', 'O26', 'O27', 'T1', 'T2', 'T6', 'T13'] as const),
      ...(['E1', 'E2', 'E4', 'E5', 'E6', 'E7', 'E9', 'EI_FL1', 'EI_FL2', 'EI_FL3'] as const),
    ]
    for (const id of leem) expect(afeta, id).toContain(id)
    // Partição pela fonte: toda métrica do BusinessMap está marcada ou na lista dos que provadamente não leem a entrega.
    const doBM = METRICA_IDS.filter((id) => fonteDaMetrica(id) === 'businessmap')
    for (const id of doBM) {
      const marcada = afeta.includes(id)
      const isenta = METRICAS_QUE_NAO_LEEM_A_ENTREGA.includes(id)
      expect(marcada !== isenta, `${id}: marcada ou isenta, nunca as duas nem nenhuma`).toBe(true)
    }
    // Nunca marca métrica de outra fonte (BusinessMap e Acelerato não se misturam).
    for (const id of afeta) expect(fonteDaMetrica(id), id).toBe('businessmap')
    // Quem só mede estoque, WIP ou criação segue sem a marca.
    for (const id of ['E8'] as const) expect(afeta, id).not.toContain(id)
  })
})

// Prova pela fonte (E1.91 e E1.100, A1 do review e do QA do W6-12): a lista de isentas não vale pela leitura do código; vale por este teste, que muda a
// data de entrega e exige que o número de cada isenta não mude. A prova só vale com amostra: cada isenta precisa de n > 0 na fixture, senão o teste
// compararia vazio com vazio (por isso a fixture tem bloqueio aberto e encerrado, bug, backlog, sprint, entradas, sistemas e um card excluído).
describe('K-679: as métricas isentas da marca não mudam quando a data de entrega muda', () => {
  const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
  const dia = 24 * 3600 * 1000
  const stories: EspecCard[] = ['S1', 'S2', 'S3'].map((id, i) => ({
    id,
    criado: '2026-08-03T09:00-03:00',
    trilha: [
      ['Aguardando priorização', '2026-08-03T09:00-03:00'],
      ['Pronto para desenvolver', '2026-08-04T09:00-03:00'],
      ['Em desenvolvimento', '2026-08-05T09:00-03:00'],
      ['Entregue', `2026-09-0${i + 1}T09:00-03:00`],
    ],
  }))
  const emTrabalho: EspecCard = {
    id: 'W1',
    criado: '2026-08-03T09:00-03:00',
    trilha: [
      ['Aguardando priorização', '2026-08-03T09:00-03:00'],
      ['Pronto para desenvolver', '2026-08-04T09:00-03:00'],
      ['Em desenvolvimento', '2026-08-05T09:00-03:00'],
    ],
  }
  const backlog: EspecCard = {
    id: 'N1',
    criado: '2026-08-10T09:00-03:00',
    trilha: [['Aguardando priorização', '2026-08-10T09:00-03:00']],
  }
  const bug = (id: string, entrega: string): EspecCard => ({
    id,
    tipo: 'Bug interno',
    fase: 'Desenvolvimento',
    criado: '2026-08-03T09:00-03:00',
    trilha: [
      ['Aguardando priorização', '2026-08-03T09:00-03:00'],
      ['Pronto para desenvolver', '2026-08-04T09:00-03:00'],
      ['Em desenvolvimento', '2026-08-05T09:00-03:00'],
      ['Entregue', entrega],
    ],
  })
  /** Story comum (não é bug: o T11 não conta Bug interno como demanda) com a entrega na data dada. */
  const outraEntrega = (id: string, entrega: string): EspecCard => ({
    id,
    criado: '2026-08-03T09:00-03:00',
    trilha: [
      ['Aguardando priorização', '2026-08-03T09:00-03:00'],
      ['Pronto para desenvolver', '2026-08-04T09:00-03:00'],
      ['Em desenvolvimento', '2026-08-05T09:00-03:00'],
      ['Entregue', entrega],
    ],
  })
  const encerrado = (card_id: string, motivo: FatoBloqueio['motivo']): FatoBloqueio => ({
    card_id,
    motivo,
    coluna_em_que_bloqueou: 'Em desenvolvimento',
    fornecedor: null,
    inicio: t('2026-08-10T09:00-03:00'),
    fim: t('2026-08-12T09:00-03:00'),
    duracao_horas_uteis: 16,
  })
  const bloqueios: FatoBloqueio[] = [
    ...['S1', 'S2', 'S3', 'B1'].map((id) => encerrado(id, 'Aguardando fornecedor')),
    encerrado('S1', 'Dependência Externa'),
    { ...encerrado('W1', 'Aguardando fornecedor'), fim: null, duracao_horas_uteis: null },
  ]
  /**
   * `excluidoEntregueCedo`: os cards X (bug, com bloqueio e sprint própria) e Y (story) foram excluídos em 10/09. Entregue antes da exclusão (08/20) o card segue ativo
   * (`entregueAntesDeExcluir`); entregue depois (09/30, como o movimento em lote do K-679 faz) é excluído de verdade. A data de entrega entra no índice
   * antes de `criarContextoBM`, então a mudança passa pelo caminho `ativo`/`excluido` que o deslocamento de `marcos` não toca.
   */
  const contexto = (excluidoEntregueCedo = true) => {
    const b = umaBase(
      [
        ...stories,
        emTrabalho,
        backlog,
        bug('B1', '2026-09-05T09:00-03:00'),
        bug('B2', '2026-09-06T09:00-03:00'),
        bug('X', excluidoEntregueCedo ? '2026-08-20T09:00-03:00' : '2026-09-30T09:00-03:00'),
        {
          ...outraEntrega(
            'Y',
            excluidoEntregueCedo ? '2026-08-20T09:00-03:00' : '2026-09-30T09:00-03:00',
          ),
        },
      ],
      [...bloqueios, encerrado('X', 'Aguardando fornecedor')],
    )
    for (const id of ['X', 'Y'])
      b.cards.find((c) => c.card_id === id)!.excluido_em = t('2026-09-10T09:00-03:00')
    return criarContextoBM(b, HOJE_TESTE, CALENDARIO_PADRAO)
  }
  /** Mesmo índice, com a entrega de cada card entregue 90 dias antes (fora da janela de 12 semanas); ciclo e transições intactos. */
  const comEntregaMudada = (ctx: ContextoBM): ContextoBM => {
    const marcos = ctx.idx.marcos.map((m) =>
      m.entrega === null ? m : { ...m, entrega: m.entrega - 90 * dia },
    )
    return {
      ...ctx,
      idx: { ...ctx.idx, marcos, marcosPorId: new Map(marcos.map((m) => [m.card.card_id, m])) },
    }
  }
  // Extensão derivada do contexto: T11 pelas entradas dos cards (como na base real), sprints (uma só do X), conhecimento por sistema.
  const extTambem = (c: ContextoBM): ExtensaoTambemBM => ({
    ...EXTENSAO_TAMBEM_BM_VAZIA,
    entradasSazonais: entradasSazonaisDeCards(c),
    conhecimentoSistema: ['A', 'B', 'C', 'D', 'E'].map((sistema, i) => ({
      sistema,
      faixa: ((i % 3) + 1) as 1 | 2 | 3,
      entregas: i + 1,
    })),
  })
  const extSprints: ExtensaoBM = {
    sprints: [
      { sprint_id: 'SP1', nome: 'Sprint 1', inicio: '2026-08-03', fim: '2026-09-04' },
      { sprint_id: 'SP2', nome: 'Sprint 2', inicio: '2026-08-17', fim: '2026-08-25' },
    ],
    sprintCards: [
      { card_id: 'S1', sprint_id: 'SP1', ligado_em: '2026-08-03' },
      { card_id: 'S2', sprint_id: 'SP1', ligado_em: '2026-08-03' },
      { card_id: 'X', sprint_id: 'SP2', ligado_em: '2026-08-17' },
    ],
  }
  /** Cada cálculo devolve o resultado e o n da amostra dele (a prova só vale com n > 0). */
  const calculos: Partial<Record<MetricaId, (c: ContextoBM) => { resultado: unknown; n: number }>> =
    {
      O1: (c) => comN(calcularO1(c, F)),
      BLOQUEADOS: (c) => comN(calcularBloqueados(c, F)),
      O10: (c) => comN(calcularO10(c, F)),
      O15: (c) => comN(calcularO15(c, F)),
      O19: (c) => comN(calcularO19(c, F)),
      O20: (c) => comN(calcularO20(c, F)),
      O24: (c) => comN(calcularO24(c, F)),
      T5: (c) => comN(calcularT5(c, F)),
      T10: (c) => comN(calcularT10(c, F)),
      T11: (c) => comN(calcularT11(c, F, extTambem(c))),
      T12: (c) => comN(calcularT12(c, F)),
      T15: (c) => comN(calcularT15(c, F, extSprints)),
      E8: (c) => comN(calcularE8(c, F, extTambem(c))),
    }
  const comN = (resultado: { base: { n: number } }) => ({ resultado, n: resultado.base.n })

  it('a fixture tem entregue de fato e a mudança altera um marco', () => {
    const a = contexto()
    expect(a.idx.marcos.filter((m) => m.entrega !== null)).toHaveLength(7)
    expect(comEntregaMudada(a).idx.marcos[0]!.entrega).not.toBe(a.idx.marcos[0]!.entrega)
  })

  it('há um cálculo para cada isenta (nenhuma fica sem prova)', () => {
    for (const id of METRICAS_QUE_NAO_LEEM_A_ENTREGA) expect(calculos[id], id).toBeDefined()
  })

  for (const id of METRICAS_QUE_NAO_LEEM_A_ENTREGA) {
    it(`${id}: com amostra (n > 0), mudar a data de entrega não muda o resultado`, () => {
      const calcular = calculos[id]!
      const a = contexto()
      const antes = calcular(a)
      expect(antes.n, `${id}: sem amostra a prova compara vazio com vazio`).toBeGreaterThan(0)
      expect(JSON.stringify(calcular(comEntregaMudada(a)).resultado)).toBe(
        JSON.stringify(antes.resultado),
      )
    })
    it(`${id}: entregar o card excluído antes ou depois da exclusão não muda o resultado (entregueAntesDeExcluir)`, () => {
      const calcular = calculos[id]!
      const cedo = calcular(contexto(true))
      const tarde = calcular(contexto(false))
      expect(cedo.n, `${id}: sem amostra`).toBeGreaterThan(0)
      expect(tarde.n, `${id}: sem amostra`).toBeGreaterThan(0)
      expect(JSON.stringify(tarde.resultado)).toBe(JSON.stringify(cedo.resultado))
    })
  }

  // Controle da saída das dez da lista de isentas (E1.100): com dado, a data de entrega que cruza a exclusão muda o número de cada uma.
  const saiuDasIsentas = [
    'O1',
    'O15',
    'O19',
    'O20',
    'O24',
    'T5',
    'T10',
    'T11',
    'T12',
    'T15',
  ] as const
  for (const id of saiuDasIsentas) {
    it(`controle: ${id} lê a entrega pelo caminho excluído (a mesma mudança altera o resultado)`, () => {
      const cedo = calculos[id]!(contexto(true))
      const tarde = calculos[id]!(contexto(false))
      expect(cedo.n, id).toBeGreaterThan(0)
      expect(JSON.stringify(tarde.resultado)).not.toBe(JSON.stringify(cedo.resultado))
    })
  }

  // E1.123 (A1 e A2 da terceira revalidação): O10 e BLOQUEADOS também leem a entrega pela marca de excluído. O card Z foi criado antes da janela (01/07, no
  // backlog no fim de julho), iniciado em 05/08, bloqueado de 10/08 a 25/08 e excluído em 10/09; entregue em 28/08 (antes da exclusão: ativo) ou em 30/09 (depois: excluído).
  const contextoZ = (entregaZ: string) => {
    const b = umaBase(
      [
        ...stories,
        {
          id: 'Z',
          criado: '2026-07-01T09:00-03:00',
          trilha: [
            ['Aguardando priorização', '2026-07-01T09:00-03:00'],
            ['Pronto para desenvolver', '2026-07-02T09:00-03:00'],
            ['Em desenvolvimento', '2026-08-05T09:00-03:00'],
            ['Entregue', entregaZ],
          ],
        },
      ],
      [
        {
          ...encerrado('Z', 'Aguardando fornecedor'),
          inicio: t('2026-08-10T09:00-03:00'),
          fim: t('2026-08-25T09:00-03:00'),
        },
      ],
    )
    b.cards.find((c) => c.card_id === 'Z')!.excluido_em = t('2026-09-10T09:00-03:00')
    return criarContextoBM(b, HOJE_TESTE, CALENDARIO_PADRAO)
  }
  it('controle: O10 (evolução, 12s) muda quando a entrega do excluído cruza a exclusão', () => {
    const cedo = calcularO10(contextoZ('2026-08-28T09:00-03:00'), F)
    const tarde = calcularO10(contextoZ('2026-09-30T09:00-03:00'), F)
    expect(JSON.stringify(tarde)).not.toBe(JSON.stringify(cedo))
  })
  it('controle: BLOQUEADOS (período custom no passado) muda quando a entrega do excluído cruza a exclusão', () => {
    const custom: FiltrosFluxo = {
      ...F,
      periodo: { tipo: 'custom', de: '2026-07-20', ate: '2026-08-12' },
    }
    const cedo = calcularBloqueados(contextoZ('2026-08-28T09:00-03:00'), custom)
    const tarde = calcularBloqueados(contextoZ('2026-09-30T09:00-03:00'), custom)
    expect(cedo.itens.map((i) => i.cardId)).toEqual(['Z'])
    expect(tarde.itens).toHaveLength(0)
  })

  it('controle: O6 e O8 leem a entrega (a mesma mudança altera o resultado)', () => {
    const a = contexto()
    const b = comEntregaMudada(a)
    expect(JSON.stringify(calcularO6(b, F))).not.toBe(JSON.stringify(calcularO6(a, F)))
    expect(JSON.stringify(calcularO8(b, F))).not.toBe(JSON.stringify(calcularO8(a, F)))
  })
})

// K-740 / A3 do QA: isola o ramo FL3 do EI. Os projetos do EI_FL3 são os concluídos do E1 (entregue e com início), não a seleção do nível:
// o entregue sem início fica fora e o filtro de equipe não recorta projeto (o Estratégico não filtra por equipe).
describe('EI_FL3 usa a lista de projetos concluídos do E1', () => {
  const projeto = (id: string, dia: number, comInicio: boolean): EspecCard => ({
    id,
    gran: 'projeto',
    criado: '2026-08-01T08:00:00-03:00',
    trilha: [
      ['Aguardando priorização', '2026-08-01T08:00:00-03:00'],
      ...(comInicio
        ? ([['Em desenvolvimento', '2026-08-10T08:00:00-03:00']] as [string, string][])
        : []),
      ['Entregue', `2026-09-${String(dia).padStart(2, '0')}T10:00:00-03:00`],
    ],
  })
  const comInicio = Array.from({ length: 20 }, (_, i) => projeto(`P${i + 1}`, i + 1, true))
  const semInicio = [projeto('S1', 21, false), projeto('S2', 22, false)]
  const ctx = criarContextoBM(umaBase([...comInicio, ...semInicio]), HOJE_TESTE, CALENDARIO_PADRAO)
  const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }

  it('conta só os 20 projetos entregues com início; os 2 entregues sem início ficam fora', () => {
    const r = calcularEIBM(ctx, F, 'FL3')
    expect(r.segmentos).toHaveLength(1)
    expect(r.segmentos[0]!.n).toBe(20)
    expect(r.base.n).toBe(20)
    expect(r.segmentos[0]!.n).toBe(concluidosDeProjeto(ctx, F).length)
  })

  it('o filtro de equipe não recorta os projetos do EI_FL3', () => {
    const r = calcularEIBM(ctx, { ...F, equipe: ['Equipe inexistente'] }, 'FL3')
    expect(r.segmentos[0]!.n).toBe(20)
  })
})
