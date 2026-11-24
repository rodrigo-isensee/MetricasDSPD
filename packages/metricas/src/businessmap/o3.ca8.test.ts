import { describe, expect, it, vi } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'

// "Antes" do K-594 = o mesmo cálculo com a função das faixas desligada (devolve null, como abaixo de 20 itens).
const desligado = vi.hoisted(() => ({ valor: false }))
vi.mock('../core/histograma', async (orig) => {
  const m = await orig<typeof import('../core/histograma')>()
  return { ...m, faixasDiasCiclo: (a: never) => (desligado.valor ? null : m.faixasDiasCiclo(a)) }
})

import { calcularO3 } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'

const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }

describe('CA-8 (113-o3-grafico): o campo novo é o único a mais', () => {
  it('P50, P85, P95, n, pontos e série do P85 idênticos com e sem faixasDias', () => {
    const e: EspecCard[] = Array.from({ length: 30 }, (_, i) => ({
      id: `C${i}`,
      criado: '2026-09-01T09:00-03:00',
      trilha: trilhaSimples(
        '2026-09-01T09:00-03:00',
        '2026-09-01T10:00-03:00',
        '2026-09-02T08:00-03:00',
        `2026-09-${String(3 + (i % 20)).padStart(2, '0')}T17:00-03:00`,
      ),
    }))
    const ctx = criarContextoBM(umaBase(e, []), HOJE_TESTE, CALENDARIO_PADRAO)
    desligado.valor = false
    const depois = calcularO3(ctx, F)
    desligado.valor = true
    const antes = calcularO3(ctx, F)

    const cDepois = depois.classes.find((c) => c.tipo === 'Melhoria')
    const cAntes = antes.classes.find((c) => c.tipo === 'Melhoria')
    expect(cDepois?.estatistica.status).toBe('ok')
    expect(cDepois?.faixasDias).toBeDefined()
    expect(cAntes).not.toHaveProperty('faixasDias')
    expect(cDepois?.faixasDasLinhas).toBeDefined()
    expect(cAntes).not.toHaveProperty('faixasDasLinhas')

    expect(cDepois?.estatistica).toEqual(cAntes?.estatistica)
    expect(cDepois?.n).toBe(cAntes?.n)
    expect(cDepois?.serieP85).toEqual(cAntes?.serieP85)

    // tudo o mais, sem o campo novo, é igual byte a byte
    const semFaixas = (r: typeof depois) =>
      JSON.stringify({
        ...r,
        classes: r.classes.map(({ faixasDias: _f, faixasDasLinhas: _l, ...resto }) => resto),
      })
    expect(semFaixas(depois)).toBe(semFaixas(antes))
  })
})
