import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao'
import { CALENDARIO_PADRAO, instanteDeIso } from '../core/calendario'
import {
  calcularE6,
  EXTENSAO_TAMBEM_BM_VAZIA,
  type DatasProjeto,
  type ExtensaoTambemBM,
  type VersaoPrazo,
} from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'

/** Pedido 110, L6 (Q-10 refeita de 2026-11-20 10:22 e Q-16 = A): a data comprometida é o prazo da versão vigente na entrada na coluna Comprometido. */
const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12m' } }
const t = (iso: string) => instanteDeIso(iso, CALENDARIO_PADRAO)
const ctxDe = (cards: EspecCard[]) => criarContextoBM(umaBase(cards), HOJE_TESTE, CALENDARIO_PADRAO)
const extDe = (datasProjeto: Record<string, DatasProjeto>): ExtensaoTambemBM => ({
  ...EXTENSAO_TAMBEM_BM_VAZIA,
  datasProjeto,
})
const v = (desde: string, prazo: string | null): VersaoPrazo => ({
  vigente_desde: t(desde),
  data_acordada: prazo,
})

const ENTRADA = '2026-06-02T08:00:00-03:00'
/** Projeto concluído na quarta 30/09 às 10:00, com entrada na coluna Comprometido em 02/06 às 08:00. */
const concluido = (id: string): EspecCard => ({
  id,
  gran: 'projeto',
  criado: '2026-06-01T08:00:00-03:00',
  trilha: trilhaSimples(
    '2026-06-01T08:00:00-03:00',
    ENTRADA,
    '2026-07-01T09:00:00-03:00',
    '2026-09-30T10:00:00-03:00',
  ),
})
/** Projeto que foi direto do backlog ao trabalho: nunca passou pela coluna Comprometido. */
const semCompromisso = (id: string): EspecCard => ({
  id,
  gran: 'projeto',
  criado: '2026-06-01T08:00:00-03:00',
  trilha: [
    ['Aguardando priorização', '2026-06-01T08:00:00-03:00'],
    ['Em desenvolvimento', '2026-07-01T09:00:00-03:00'],
    ['Entregue', '2026-09-30T10:00:00-03:00'],
  ],
})
const um = (id: string, d: DatasProjeto | undefined, card: EspecCard = concluido(id)) =>
  calcularE6(ctxDe([card]), F, extDe(d === undefined ? {} : { [id]: d }))

describe('E6: data do compromisso pela coluna Comprometido (pedido 110, L6)', () => {
  it('projeto que nunca passou pela coluna fica em semEntradaNoCompromisso, sem fallback, mesmo com comprometido_em preenchido e com prazo', () => {
    const base = umaBase([semCompromisso('p')])
    // o comprometido_em do projetor cai na primeira coluna de trabalho; o E6 não o usa
    ;(base.cards[0] as { comprometido_em: number | null }).comprometido_em = t(
      '2026-07-01T09:00:00-03:00',
    )
    const ctx = criarContextoBM(base, HOJE_TESTE, CALENDARIO_PADRAO)
    const datas: DatasProjeto = { versoes: [v('2026-06-01T08:00:00-03:00', '2026-09-30')] }
    const r = calcularE6(ctx, F, extDe({ p: datas }))
    expect(r.semEntradaNoCompromisso).toBe(1)
    expect(r.semData).toBe(0)
    expect(r.projetos).toEqual([])
    expect(r.naData).toMatchObject({ status: 'insuficiente', k: 0, n: 0 })
    expect(SCHEMAS_RESULTADO.E6.safeParse(r).success).toBe(true)
  })

  it('sem a extensão, o projeto que nunca passou pela coluna segue contado à parte', () => {
    const r = calcularE6(ctxDe([semCompromisso('p'), concluido('q')]), F, undefined)
    expect(r.semEntradaNoCompromisso).toBe(1)
    expect(r.semData).toBe(1)
  })

  it('o prazo é o da versão vigente na entrada, não o atual: versão posterior não muda o deslize', () => {
    const r = um('p', {
      versoes: [v(ENTRADA, '2026-09-29'), v('2026-08-01T09:00:00-03:00', '2026-10-30')],
    })
    expect(r.projetos[0]?.deslizeDiasUteis).toBe(1)
    expect(r.naData).toMatchObject({ k: 0, n: 1 })
    expect(r.projetos[0]?.replanejamentos).toBe(1)
  })

  it('a versão vigente é a última que começou até o instante da entrada (a mesma hora conta; a ordem das versões não importa)', () => {
    const r = um('p', {
      versoes: [
        v('2026-07-01T09:00:00-03:00', '2026-10-30'),
        v(ENTRADA, '2026-09-30'),
        v('2026-05-01T09:00:00-03:00', '2026-08-31'),
      ],
    })
    expect(r.projetos[0]?.deslizeDiasUteis).toBe(0)
    expect(r.projetos[0]?.replanejamentos).toBe(1)
  })

  it('o replanejamento conta só depois da entrada e até a conclusão; prazo repetido e versão posterior à entrega não contam', () => {
    const r = um('p', {
      versoes: [
        v('2026-05-25T09:00:00-03:00', '2026-09-01'), // antes da entrada: não conta
        v('2026-06-01T09:00:00-03:00', '2026-09-15'), // vigente na entrada
        v('2026-07-01T09:00:00-03:00', '2026-09-20'), // mudou: conta
        v('2026-07-10T09:00:00-03:00', '2026-09-20'), // mesmo prazo: não conta
        v('2026-10-05T09:00:00-03:00', '2026-12-01'), // depois da entrega: não conta
      ],
    })
    expect(r.projetos[0]?.replanejamentos).toBe(1)
    expect(r.projetos[0]?.deslizeDiasUteis).toBe(11) // 16 a 18, 21 a 25 e 28 a 30/09
  })

  // K-758 (decisão do dono de 2026-11-27, resposta A): compara com a última data conhecida e ignora o período sem prazo.
  it('K-758: prazo que some depois do compromisso e não volta não conta como replanejamento', () => {
    const r = um('p', { versoes: [v(ENTRADA, '2026-09-30'), v('2026-07-01T09:00:00-03:00', null)] })
    expect(r.projetos[0]?.replanejamentos).toBe(0)
  })

  it('K-758: prazo que some e volta com outra data conta 1 replanejamento', () => {
    const r = um('p', {
      versoes: [
        v(ENTRADA, '2026-09-30'),
        v('2026-07-01T09:00:00-03:00', null),
        v('2026-07-10T09:00:00-03:00', '2026-10-15'),
      ],
    })
    expect(r.projetos[0]?.replanejamentos).toBe(1)
  })

  it('K-758: prazo que some e volta com a mesma data não conta', () => {
    const r = um('p', {
      versoes: [
        v(ENTRADA, '2026-09-30'),
        v('2026-07-01T09:00:00-03:00', null),
        v('2026-07-10T09:00:00-03:00', '2026-09-30'),
      ],
    })
    expect(r.projetos[0]?.replanejamentos).toBe(0)
  })

  it('K-758: troca direta de uma data por outra conta 1; várias trocas e some e volta somam cada mudança de data', () => {
    const direta = um('p', {
      versoes: [v(ENTRADA, '2026-09-15'), v('2026-06-20T09:00:00-03:00', '2026-09-20')],
    })
    expect(direta.projetos[0]?.replanejamentos).toBe(1)
    const r = um('p', {
      versoes: [
        v(ENTRADA, '2026-09-15'),
        v('2026-06-20T09:00:00-03:00', '2026-09-20'), // troca direta: conta
        v('2026-07-01T09:00:00-03:00', null), // some: não conta
        v('2026-07-10T09:00:00-03:00', '2026-09-20'), // volta com a mesma data: não conta
        v('2026-08-01T09:00:00-03:00', '2026-09-25'), // troca direta: conta
      ],
    })
    expect(r.projetos[0]?.replanejamentos).toBe(2)
  })

  it('K-758: some, volta com outra data, some de novo e volta com a mesma da última: conta só a troca (1)', () => {
    const r = um('p', {
      versoes: [
        v(ENTRADA, '2026-09-15'),
        v('2026-06-20T09:00:00-03:00', null), // some: não conta
        v('2026-07-01T09:00:00-03:00', '2026-09-20'), // volta com outra data: conta 1
        v('2026-07-10T09:00:00-03:00', null), // some de novo: não conta
        v('2026-08-01T09:00:00-03:00', '2026-09-20'), // volta com a mesma da última: não conta
      ],
    })
    expect(r.projetos[0]?.replanejamentos).toBe(1)
  })

  it('só a primeira entrada na coluna vale: a volta e a segunda entrada não mudam o instante', () => {
    const card: EspecCard = {
      ...concluido('p'),
      trilha: [
        ['Aguardando priorização', '2026-06-01T08:00:00-03:00'],
        ['Pronto para desenvolver', ENTRADA],
        ['Aguardando priorização', '2026-06-10T08:00:00-03:00'],
        ['Pronto para desenvolver', '2026-06-20T08:00:00-03:00'],
        ['Em desenvolvimento', '2026-07-01T09:00:00-03:00'],
        ['Entregue', '2026-09-30T10:00:00-03:00'],
      ],
    }
    const r = um(
      'p',
      { versoes: [v(ENTRADA, '2026-09-29'), v('2026-06-15T09:00:00-03:00', '2026-09-30')] },
      card,
    )
    expect(r.projetos[0]?.deslizeDiasUteis).toBe(1)
  })

  it('sem versão no instante do compromisso (todas começaram depois) ou sem histórico: semData, nunca inferido', () => {
    const tarde = um('p', { versoes: [v('2026-06-02T08:00:01-03:00', '2026-09-30')] })
    expect(tarde.semData).toBe(1)
    expect(tarde.semEntradaNoCompromisso).toBe(0)
    expect(tarde.projetos).toEqual([])
    expect(um('p', { versoes: [] }).semData).toBe(1)
    expect(um('p', undefined).semData).toBe(1)
  })

  it('sem prazo na versão vigente: semData, e a versão com prazo que vem depois não o resgata', () => {
    const r = um('p', { versoes: [v(ENTRADA, null), v('2026-07-01T09:00:00-03:00', '2026-09-30')] })
    expect(r.semData).toBe(1)
    expect(r.semEntradaNoCompromisso).toBe(0)
    expect(r.projetos).toEqual([])
    expect(SCHEMAS_RESULTADO.E6.safeParse(r).success).toBe(true)
  })

  it('os três casos sem data somam com os que entram: concluídos = com data + semData + semEntradaNoCompromisso', () => {
    const cards = [
      concluido('ok'),
      concluido('sem-versao'),
      concluido('sem-prazo'),
      semCompromisso('nunca'),
    ]
    const r = calcularE6(
      ctxDe(cards),
      F,
      extDe({
        ok: { versoes: [v(ENTRADA, '2026-09-30')] },
        'sem-prazo': { versoes: [v(ENTRADA, null)] },
        nunca: { versoes: [v(ENTRADA, '2026-09-30')] },
      }),
    )
    expect(r.projetos.map((p) => p.cardId)).toEqual(['ok'])
    expect(r.semData).toBe(2)
    expect(r.semEntradaNoCompromisso).toBe(1)
    expect(r.base.n).toBe(1)
  })
})
