import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { calcularE5, calcularEIBM, calcularT7 } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, umaBase, type EspecCard } from './testing'

// K-696: "frente concluída" tem três contagens (T7, E5, EI-FL2) porque cada métrica põe um recorte seu sobre o mesmo
// `entrega`. O teste guarda a diferença (explicada em docs/tecnica/118-k696-frentes.md); não é regra nova.
const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
// HOJE_TESTE = sexta 2026-10-09: a semana de 05/10 a 11/10 ainda está em andamento.
const frente = (id: string, fim: string, comCompromisso: boolean): EspecCard => ({
  id,
  criado: '2026-08-03T08:00:00-03:00',
  gran: 'frente',
  trilha: comCompromisso
    ? [
        ['Aguardando priorização', '2026-08-03T08:00:00-03:00'],
        ['Pronto para desenvolver', '2026-08-04T08:00:00-03:00'],
        ['Em desenvolvimento', '2026-08-05T09:00:00-03:00'],
        ['Entregue', fim],
      ]
    : [
        ['Aguardando priorização', '2026-08-03T08:00:00-03:00'],
        ['Entregue', fim],
      ],
})

describe('K-696: três contagens de frentes concluídas, cada uma com o seu recorte', () => {
  const ctx = criarContextoBM(
    umaBase([
      frente('F1', '2026-09-16T10:00:00-03:00', true), // semana completa, com compromisso: conta nos três
      frente('F2', '2026-10-08T10:00:00-03:00', true), // semana em andamento: o E5 não conta
      frente('F3', '2026-09-23T10:00:00-03:00', false), // sem compromisso: o EI-FL2 não conta
    ]),
    HOJE_TESTE,
    CALENDARIO_PADRAO,
  )

  it('T7 conta dia a dia as 3; E5 só as de semana completa (2); EI-FL2 só as com compromisso (2)', () => {
    expect(calcularT7(ctx, F).histograma.n).toBe(3)
    expect(calcularE5(ctx, F).vazaoSemanal.n).toBe(2)
    expect(calcularEIBM(ctx, F, 'FL2').base.n).toBe(2)
  })
})
