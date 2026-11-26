/** QA do K-623 L-O18a: fronteiras do que ficou fora da conta do O18 (A-5). Só exibição: os totais antigos não mudam. */
import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { calcularO18 } from './index'
import { criarContextoBM } from './indice'
import { trilhaSimples, umaBase, type EspecCard } from './testing'

const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '6m' } }
const HOJE = '2026-12-10T18:00-03:00'
const ENTREGA = '2026-07-10T17:00-03:00'
const entregue = (id: string, extra: Partial<EspecCard> = {}): EspecCard => ({
  id,
  criado: '2026-07-01T09:00-03:00',
  trilha: trilhaSimples(
    '2026-07-01T09:00-03:00',
    '2026-07-01T10:00-03:00',
    '2026-07-02T08:00-03:00',
    ENTREGA,
  ),
  ...extra,
})
const bug = (
  id: string,
  criado: string,
  origemBug?: string,
  extra: Partial<EspecCard> = {},
): EspecCard => ({
  id,
  tipo: 'Bug interno',
  ...(origemBug ? { origemBug } : {}),
  criado,
  trilha: [['Aguardando priorização', criado]],
  ...extra,
})
const calcula = (cards: EspecCard[], f: FiltrosFluxo = F) =>
  calcularO18(criarContextoBM(umaBase(cards), HOJE, CALENDARIO_PADRAO), f)
const fora = (r: ReturnType<typeof calcula>) => ({
  sem: r.totais.bugsSemEntrega,
  janela: r.totais.bugsForaDaJanela,
  naoConc: r.totais.bugsEntregaNaoConcluida,
})

describe('qa.k623-o18', () => {
  it('qa.k623-o18.janela: 30 dias exatos contam dentro; 1 minuto depois cai fora', () => {
    // entrega em 10/07 17:00; limite = 09/08 17:00
    const dentroDoLimite = calcula([entregue('E1'), bug('B1', '2026-08-09T17:00-03:00', 'E1')])
    expect(dentroDoLimite.totais).toMatchObject({ bugs: 1, bugsForaDaJanela: 0 })
    const apos = calcula([entregue('E1'), bug('B1', '2026-08-09T17:01-03:00', 'E1')])
    expect(apos.totais).toMatchObject({ bugs: 0, bugsForaDaJanela: 1 })
  })

  it('qa.k623-o18.defeito: Defeito em produção também é bug ativo e cai em sem entrega', () => {
    const r = calcula([
      entregue('E1'),
      bug('D1', '2026-07-12T09:00-03:00', undefined, { tipo: 'Defeito em produção' }),
    ])
    expect(fora(r)).toEqual({ sem: 1, janela: 0, naoConc: 0 })
  })

  it('qa.k623-o18.origem-defeito: origem Defeito em produção ou origem inexistente = entrega não concluída', () => {
    const r = calcula([
      entregue('E1'),
      entregue('D0', { tipo: 'Defeito em produção' }),
      bug('B1', '2026-07-12T09:00-03:00', 'D0'),
      bug('B2', '2026-07-12T09:00-03:00', 'NAO-EXISTE'),
    ])
    // D0 é, ele mesmo, um Defeito em produção ativo sem origem: 1 em sem entrega
    expect(fora(r)).toEqual({ sem: 1, janela: 0, naoConc: 2 })
    expect(r.totais.bugs).toBe(0)
  })

  it('qa.k623-o18.origem-descartada: origem descartada = entrega não concluída; bug descartado, nenhuma classe', () => {
    const r = calcula([
      entregue('E1'),
      entregue('E3', { descarte: '2026-08-01T09:00-03:00' }),
      bug('B1', '2026-07-12T09:00-03:00', 'E3'),
      bug('B2', '2026-07-12T09:00-03:00', 'E1', { descarte: '2026-07-20T09:00-03:00' }),
    ])
    expect(fora(r)).toEqual({ sem: 0, janela: 0, naoConc: 1 })
  })

  it('qa.k623-o18.periodo: bug criado depois do fim do período não conta (nenhuma classe)', () => {
    const r = calcula([entregue('E1'), bug('B-futuro', '2026-12-11T09:00-03:00')])
    expect(fora(r)).toEqual({ sem: 0, janela: 0, naoConc: 0 })
  })

  it('qa.k623-o18.filtros: equipe e sistema valem pelo próprio bug, não pela entrega', () => {
    const cards = [
      entregue('E1'),
      bug('B-a', '2026-07-12T09:00-03:00', undefined, { equipe: 'Equipe A', sistema: 'Protheus' }),
      bug('B-b', '2026-07-12T09:00-03:00', undefined, { equipe: 'Equipe B', sistema: 'Outro' }),
    ]
    const sem = (f: Partial<FiltrosFluxo>) => calcula(cards, { ...F, ...f }).totais.bugsSemEntrega
    expect(sem({})).toBe(2)
    expect(sem({ equipe: ['equipe-a'] })).toBe(1)
    expect(sem({ equipe: ['equipe-b'] })).toBe(1)
    expect(sem({ equipe: ['equipe-z'] })).toBe(0)
    expect(sem({ sistema: ['protheus'] })).toBe(1)
    expect(sem({ sistema: ['outro'] })).toBe(1)
    expect(sem({ setor: ['setor-inexistente'] })).toBe(0)
  })

  it('qa.k623-o18.totais-antigos: acrescentar bugs fora da conta não muda entregues, comBug, bugs, taxa e densidades', () => {
    const base = [entregue('E1'), bug('B-ok', '2026-07-12T09:00-03:00', 'E1')]
    const antes = calcula(base).totais
    const depois = calcula([
      ...base,
      bug('B-sem', '2026-07-13T09:00-03:00'),
      bug('B-fora', '2026-09-20T09:00-03:00', 'E1'),
    ]).totais
    const { bugsSemEntrega, bugsForaDaJanela, bugsEntregaNaoConcluida, ...resto } = depois
    const {
      bugsSemEntrega: a,
      bugsForaDaJanela: b,
      bugsEntregaNaoConcluida: c,
      ...restoAntes
    } = antes
    expect([a, b, c]).toEqual([0, 0, 0])
    expect([bugsSemEntrega, bugsForaDaJanela, bugsEntregaNaoConcluida]).toEqual([1, 1, 0])
    expect(resto).toEqual(restoAntes)
  })

  it('qa.k623-o18.soma: bug criado no período ligado a entrega entregue ANTES do período não entra em dentro nem em fora', () => {
    // entrega em 05/06 (antes do 6m, que começa em 11/06); bug de 20/06 está no período, dentro dos 30 dias
    const r = calcula([
      entregue('E-velha', {
        criado: '2026-05-01T09:00-03:00',
        trilha: trilhaSimples(
          '2026-05-01T09:00-03:00',
          '2026-05-01T10:00-03:00',
          '2026-05-02T08:00-03:00',
          '2026-06-05T17:00-03:00',
        ),
      }),
      bug('B-1', '2026-06-20T09:00-03:00', 'E-velha'),
    ])
    const t = r.totais
    const foraTotal =
      (t.bugsSemEntrega ?? 0) +
      (t.bugsForaDaJanela ?? 0) +
      (t.bugsEntregaNaoConcluida ?? 0) +
      (t.bugsEntregaForaDoRecorte ?? 0)
    expect(t.bugs + foraTotal).toBe(1)
    expect([t.bugs, t.bugsEntregaForaDoRecorte, foraTotal]).toEqual([0, 1, 1])
  })

  it('qa.k623-o18.soma-uma-classe: bug com entrega fora do recorte E criado mais de 30 dias depois dela cai só em entrega fora do recorte', () => {
    // entrega em 05/06 (antes do 6m); bug de 20/07 passa dos 30 dias, mas a classe nova vem antes e é a única
    const r = calcula([
      entregue('E-velha', {
        criado: '2026-05-01T09:00-03:00',
        trilha: trilhaSimples(
          '2026-05-01T09:00-03:00',
          '2026-05-01T10:00-03:00',
          '2026-05-02T08:00-03:00',
          '2026-06-05T17:00-03:00',
        ),
      }),
      bug('B-1', '2026-07-20T09:00-03:00', 'E-velha'),
    ])
    const t = r.totais
    expect([
      t.bugs,
      t.bugsEntregaForaDoRecorte,
      t.bugsForaDaJanela,
      t.bugsSemEntrega,
      t.bugsEntregaNaoConcluida,
    ]).toEqual([0, 1, 0, 0, 0])
  })

  it('qa.k623-o18.soma-equipe: com filtro de equipe, bug da equipe A ligado a entrega da equipe B não some das contagens', () => {
    const r = calcula(
      [
        entregue('E-B', { equipe: 'Equipe B' }),
        bug('B-A', '2026-07-12T09:00-03:00', 'E-B', { equipe: 'Equipe A' }),
      ],
      { ...F, equipe: ['equipe-a'] },
    )
    const t = r.totais
    const foraTotal =
      (t.bugsSemEntrega ?? 0) +
      (t.bugsForaDaJanela ?? 0) +
      (t.bugsEntregaNaoConcluida ?? 0) +
      (t.bugsEntregaForaDoRecorte ?? 0)
    expect(t.bugs + foraTotal).toBe(1)
    expect([t.bugs, t.bugsEntregaForaDoRecorte, foraTotal]).toEqual([0, 1, 1])
  })
})
