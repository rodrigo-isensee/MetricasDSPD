/** QA P-115-2 (decisão do dono 4a): o mínimo de 20 do T4 conta os concluídos (saídas) por prioridade; chegadas não entram em n. */
import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO, diaDeIso, isoDeDia } from '../core/calendario'
import { marcacoesNoPeriodo } from '../core/criterios'
import { calcularT4 } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'
import type { DimCard } from './modelo'

const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const D0 = diaDeIso('2026-08-03')
const em = (k: number, hora: string) => `${isoDeDia(D0 + k + 2 * Math.floor(k / 5))}T${hora}-03:00`
const ctxDe = (especs: EspecCard[]) =>
  criarContextoBM(umaBase(especs), HOJE_TESTE, CALENDARIO_PADRAO)
let seq = 0
type Nivel = DimCard['prioridade']
const entregues = (n: number, prioridade: Nivel): EspecCard[] =>
  Array.from({ length: n }, (_, i) => {
    const k = i % 8
    return {
      id: `Q${seq++}`,
      prioridade,
      criado: em(k, '08:00'),
      trilha: trilhaSimples(em(k, '08:00'), em(k, '09:00'), em(k, '10:00'), em(k + 2, '16:00')),
    }
  })
const soChegadas = (n: number, prioridade: Nivel): EspecCard[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `W${seq++}`,
    prioridade,
    criado: em(i % 8, '08:00'),
    trilha: [['Aguardando priorização', em(i % 8, '08:00')]] as [string, string][],
  }))
const baixa = (especs: EspecCard[]) =>
  calcularT4(ctxDe(especs), F).classes.find((c) => c.classe === 'Baixa')!

describe('QA P-115-2: fronteira 19/20 concluídos com muitas chegadas', () => {
  it('19 concluídos + 60 chegadas (n por eventos seria 98): n = 19 e insuficiente', () => {
    const c = baixa([...entregues(19, 'Baixa'), ...soChegadas(60, 'Baixa')])
    expect(c.n).toBe(19)
    expect(c.estatistica.status).toBe('insuficiente')
  })
  it('20 concluídos + 60 chegadas: n = 20 e publica', () => {
    const c = baixa([...entregues(20, 'Baixa'), ...soChegadas(60, 'Baixa')])
    expect(c.n).toBe(20)
    expect(c.estatistica.status).toBe('ok')
  })
  it('caso do plano: 8 concluídos e 14 chegadas em 12 semanas: n = 8 e insuficiente', () => {
    const c = baixa([...entregues(8, 'Baixa'), ...soChegadas(6, 'Baixa')])
    expect(c.n).toBe(8)
    expect(c.estatistica.status).toBe('insuficiente')
  })
  it('versão de critério marcada no período que cruza 28/11 e ausente em período anterior', () => {
    const id = 'criterio-2026-11-28-t4-minimo-de-itens'
    expect(
      marcacoesNoPeriodo('T4', { inicio: '2026-11-01', fim: '2026-12-06' }, []).map((m) => m.id),
    ).toContain(id)
    expect(
      marcacoesNoPeriodo('T4', { inicio: '2026-09-01', fim: '2026-10-31' }, []).map((m) => m.id),
    ).not.toContain(id)
  })
})
