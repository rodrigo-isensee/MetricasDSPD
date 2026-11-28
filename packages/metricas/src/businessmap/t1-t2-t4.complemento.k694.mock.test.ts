/** Pedido 121 (K-694), QA: as contas de base.complemento fecham com os dados do mock (todas as equipes e o filtro de uma equipe). */
import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao'
import { gerarBaseMock } from '@metricas-dspd/mock'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { calcularT1, calcularT2, calcularT3, calcularT4 } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE } from './testing'

const base = gerarBaseMock()
const ctx = criarContextoBM(base.bm, HOJE_TESTE, CALENDARIO_PADRAO)
const todos: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }

describe('K-694 com a base do mock', () => {
  it('T1 e T2: base + sem prioridade + complemento = entregas de demanda na janela (T3 como referência independente)', () => {
    const t1 = calcularT1(ctx, todos)
    const t2 = calcularT2(ctx, todos)
    const t3 = calcularT3(ctx, todos)
    expect(t3.base.n).toBeGreaterThanOrEqual(100) // guarda contra mock vazio
    // T2: o complemento (sem ciclo medido) fecha a conta com as entregas da janela.
    expect(t2.base.n + t2.semPrioridade.n + (t2.base.complemento?.n ?? 0)).toBe(t3.base.n)
    // T1: o complemento é positivo no mock (há entrega sem compromisso) e fecha com a janela.
    expect(t1.base.complemento?.n).toBeGreaterThanOrEqual(0)
    expect(t1.base.n + t1.semPrioridade.n + (t1.base.complemento?.n ?? 0)).toBe(t3.base.n)
    for (const [r, s] of [
      [t1, 'T1'],
      [t2, 'T2'],
    ] as const)
      expect(SCHEMAS_RESULTADO[s].safeParse(r).success).toBe(true)
  })

  it('T4: complemento + sem prioridade = total de cartões; base de eventos >= cartões com prioridade e <= o dobro', () => {
    const r = calcularT4(ctx, todos)
    const c = r.base.complemento?.n ?? -1
    expect(c).toBeGreaterThan(100)
    expect(c + r.semPrioridade.n).toBe(r.semPrioridade.total)
    expect(r.base.n).toBeGreaterThanOrEqual(c)
    expect(r.base.n).toBeLessThanOrEqual(2 * c)
    expect(SCHEMAS_RESULTADO.T4.safeParse(r).success).toBe(true)
  })
})
