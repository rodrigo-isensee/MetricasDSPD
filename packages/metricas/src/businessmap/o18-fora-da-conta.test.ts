/** O18 (K-623 L-O18a, A-5): contagens do que ficou fora da conta; só exibição, a regra do O18 não muda. */
import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { calcularO18 } from './index'
import { criarContextoBM } from './indice'
import { trilhaSimples, umaBase, type EspecCard } from './testing'

const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '6m' } }
const HOJE = '2026-12-10T18:00-03:00'
const entregue = (id: string): EspecCard => ({
  id,
  criado: '2026-07-01T09:00-03:00',
  trilha: trilhaSimples(
    '2026-07-01T09:00-03:00',
    '2026-07-01T10:00-03:00',
    '2026-07-02T08:00-03:00',
    '2026-07-10T17:00-03:00',
  ),
})
const bug = (id: string, criado: string, origemBug?: string): EspecCard => ({
  id,
  tipo: 'Bug interno',
  ...(origemBug ? { origemBug } : {}),
  criado,
  trilha: [['Aguardando priorização', criado]],
})
const calcula = (cards: EspecCard[], f: FiltrosFluxo = F) =>
  calcularO18(criarContextoBM(umaBase(cards), HOJE, CALENDARIO_PADRAO), f)

describe('O18 fora da conta (K-623 L-O18a)', () => {
  const cards: EspecCard[] = [
    entregue('E1'),
    // E2 não foi entregue: só entrou na fila
    {
      id: 'E2',
      criado: '2026-07-01T09:00-03:00',
      trilha: [['Aguardando priorização', '2026-07-01T09:00-03:00']],
    },
    bug('B-ok', '2026-07-12T09:00-03:00', 'E1'),
    bug('B-sem', '2026-07-13T09:00-03:00'),
    bug('B-fora', '2026-09-20T09:00-03:00', 'E1'),
    bug('B-nao-entregue', '2026-07-14T09:00-03:00', 'E2'),
  ]

  it('um bug de cada tipo fora: cada contagem vale 1 e os totais não mudam', () => {
    const r = calcula(cards)
    expect(r.totais).toMatchObject({
      entregues: 1,
      comBug: 1,
      bugs: 1,
      bugsSemEntrega: 1,
      bugsForaDaJanela: 1,
      bugsEntregaNaoConcluida: 1,
    })
    const t = r.totais
    // os 4 bugs ativos do período: 1 conta e 3 ficam fora, cada um em uma classe só
    expect(
      t.bugs +
        (t.bugsSemEntrega ?? 0) +
        (t.bugsForaDaJanela ?? 0) +
        (t.bugsEntregaNaoConcluida ?? 0),
    ).toBe(4)
  })

  it('bug ligado a frente cai em entrega não concluída; bug descartado não entra em nenhuma contagem', () => {
    const r = calcula([
      entregue('E1'),
      { ...entregue('F1'), gran: 'frente' },
      bug('B-frente', '2026-07-12T09:00-03:00', 'F1'),
      { ...bug('B-desc', '2026-07-13T09:00-03:00'), descarte: '2026-07-14T09:00-03:00' },
    ])
    expect(r.totais).toMatchObject({
      bugs: 0,
      bugsSemEntrega: 0,
      bugsForaDaJanela: 0,
      bugsEntregaNaoConcluida: 1,
    })
  })

  it('bug criado antes do período não entra nas contagens', () => {
    const r = calcula([entregue('E1'), bug('B-velho', '2025-01-10T09:00-03:00')])
    expect(r.totais).toMatchObject({
      bugsSemEntrega: 0,
      bugsForaDaJanela: 0,
      bugsEntregaNaoConcluida: 0,
    })
  })
})

describe('O18 fora da conta: guardas da origem e limite da janela (review A2, A3)', () => {
  const nc = (cards: EspecCard[]) => calcula(cards).totais
  it('origem fora do índice = entrega não concluída', () => {
    expect(nc([entregue('E1'), bug('B1', '2026-07-12T09:00-03:00', 'NAO-EXISTE')])).toMatchObject({
      bugsEntregaNaoConcluida: 1,
      bugsEntregaForaDoRecorte: 0,
      bugsForaDaJanela: 0,
    })
  })
  it('origem inativa (descartada) = entrega não concluída', () => {
    const e = { ...entregue('E3'), descarte: '2026-08-01T09:00-03:00' }
    expect(nc([entregue('E1'), e, bug('B1', '2026-07-12T09:00-03:00', 'E3')])).toMatchObject({
      bugsEntregaNaoConcluida: 1,
      bugsEntregaForaDoRecorte: 0,
    })
  })
  it('origem Defeito em produção = entrega não concluída', () => {
    const d: EspecCard = { ...entregue('D0'), tipo: 'Defeito em produção' }
    expect(nc([entregue('E1'), d, bug('B1', '2026-07-12T09:00-03:00', 'D0')])).toMatchObject({
      bugsEntregaNaoConcluida: 1,
      bugsEntregaForaDoRecorte: 0,
    })
  })
  it('limite exato de 30 dias conta em bugs; 1 minuto depois cai fora da janela', () => {
    // entrega em 10/07 17:00; limite = 09/08 17:00
    expect(nc([entregue('E1'), bug('B1', '2026-08-09T17:00-03:00', 'E1')])).toMatchObject({
      bugs: 1,
      bugsForaDaJanela: 0,
    })
    expect(nc([entregue('E1'), bug('B1', '2026-08-09T17:01-03:00', 'E1')])).toMatchObject({
      bugs: 0,
      bugsForaDaJanela: 1,
    })
  })
})
