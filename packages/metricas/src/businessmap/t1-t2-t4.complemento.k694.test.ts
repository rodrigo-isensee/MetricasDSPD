/** Pedido 121 (K-694): `base.complemento` no T4, T1 e T2 informa o que ficou fora; cálculo e critério não mudam. */
import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao'
import { marcacoesNoPeriodo } from '../core/criterios'
import { CALENDARIO_PADRAO, diaDeIso, isoDeDia } from '../core/calendario'
import { calcularT1, calcularT2, calcularT4 } from './index'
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
/** `n` stories entregues; `comCompromisso = false` pula a coluna de compromisso (sem data de compromisso). */
const entregues = (n: number, prioridade: Nivel, comCompromisso = true): EspecCard[] =>
  Array.from({ length: n }, (_, i) => {
    const k = i % 8
    return {
      id: `K${seq++}`,
      prioridade,
      criado: em(k, '08:00'),
      trilha: comCompromisso
        ? trilhaSimples(em(k, '08:00'), em(k, '09:00'), em(k, '10:00'), em(k + 2, '16:00'))
        : [
            ['Aguardando priorização', em(k, '08:00')],
            ['Em desenvolvimento', em(k, '10:00')],
            ['Entregue', em(k + 2, '16:00')],
          ],
    }
  })
const soChegadas = (n: number, prioridade: Nivel): EspecCard[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `H${seq++}`,
    prioridade,
    criado: em(i % 8, '08:00'),
    trilha: [['Aguardando priorização', em(i % 8, '08:00')]] as [string, string][],
  }))

describe('K-694: base.complemento do T1, T2 e T4', () => {
  it('T1: conta as entregas sem compromisso (fora) e fecha com o total de entregues; critério igual', () => {
    const base = [...entregues(22, 'Alta'), ...entregues(3, null)]
    const sem = [...entregues(5, 'Alta', false), ...entregues(2, null, false)]
    const r = calcularT1(ctxDe([...base, ...sem]), F)
    expect(r.base.complemento).toEqual({ n: 7, unidade: 'entregues sem compromisso, fora' })
    // base + sem prioridade (com compromisso) + complemento = todas as entregas de demanda na janela
    expect(r.base.n + r.semPrioridade.n + (r.base.complemento?.n ?? 0)).toBe(
      base.length + sem.length,
    )
    // Os cards sem compromisso não mudam o que o T1 calcula.
    const so = calcularT1(ctxDe(base), F)
    expect(r.base.n).toBe(so.base.n)
    expect(r.classes).toEqual(so.classes)
    expect(SCHEMAS_RESULTADO.T1.safeParse(r).success).toBe(true)
  })

  it('T1: sem entrega fora do critério o complemento é 0', () => {
    expect(calcularT1(ctxDe(entregues(22, 'Alta')), F).base.complemento?.n).toBe(0)
  })

  it('T2: complemento conta as entregas sem ciclo medido (0 quando todas têm ciclo) e fecha com o total', () => {
    const especs = [...entregues(22, 'Alta'), ...entregues(3, null), ...entregues(4, 'Alta', false)]
    const r = calcularT2(ctxDe(especs), F)
    expect(r.base.complemento).toEqual({ n: 0, unidade: 'entregues sem ciclo medido, fora' })
    expect(r.base.n + r.semPrioridade.n + (r.base.complemento?.n ?? 0)).toBe(especs.length)
    expect(SCHEMAS_RESULTADO.T2.safeParse(r).success).toBe(true)
  })

  it('T4: base conta os concluídos (P-115-2); complemento conta cartões com prioridade e fecha com o total de cartões', () => {
    // 10 chegam e saem na janela (10 concluídos), 4 só chegam (0 concluídos), 3 sem prioridade.
    const especs = [...entregues(10, 'Crítica'), ...soChegadas(4, 'Alta'), ...entregues(3, null)]
    const r = calcularT4(ctxDe(especs), F)
    expect(r.base.unidade).toBe('itens concluídos')
    expect(r.base.n).toBe(10)
    expect(r.base.complemento).toEqual({ n: 14, unidade: 'cartões com prioridade' })
    expect((r.base.complemento?.n ?? 0) + r.semPrioridade.n).toBe(r.semPrioridade.total)
    expect(SCHEMAS_RESULTADO.T4.safeParse(r).success).toBe(true)
  })

  it('T4 P-115-2: Baixa com 8 concluídos e 14 chegadas é insuficiente; base soma o n; critério marcado', () => {
    const r = calcularT4(ctxDe([...entregues(8, 'Baixa'), ...soChegadas(6, 'Baixa')]), F)
    const baixa = r.classes.find((c) => c.classe === 'Baixa')!
    expect(baixa.n).toBe(8)
    expect(baixa.estatistica.status).toBe('insuficiente')
    expect(r.base.n).toBe(r.classes.reduce((s, c) => s + c.n, 0))
    const marcas = marcacoesNoPeriodo('T4', { inicio: '2026-11-01', fim: '2026-12-06' }, [])
    expect(marcas.map((m) => m.id)).toContain('criterio-2026-11-28-t4-minimo-de-itens')
  })
})
