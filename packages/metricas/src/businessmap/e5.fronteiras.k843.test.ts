import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { calcularE5 } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'

// K-843 (A1 e A2 do QA do E5): fronteiras 19 e 20 frentes concluídas (ADR 0039, decisão 11a) e linhas vazias da
// previsão do portfólio. Cada teste cai se a guarda `amostraPequena`/`publicavel` ou `restantes > 0` mudar.
const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const proj = (id: string): EspecCard => ({
  id,
  gran: 'projeto',
  criado: '2026-06-01T09:00-03:00',
  trilha: [
    ['Aguardando priorização', '2026-06-01T09:00-03:00'],
    ['Pronto para desenvolver', '2026-06-02T09:00-03:00'],
    ['Em desenvolvimento', '2026-07-01T09:00-03:00'],
  ],
})
const aberta = (id: string, pai: string): EspecCard => ({
  id,
  gran: 'frente',
  pai,
  criado: '2026-06-10T09:00-03:00',
  trilha: [['Aguardando priorização', '2026-06-10T09:00-03:00']],
})
const concluidas = (n: number): EspecCard[] =>
  Array.from({ length: n }, (_, i) => {
    const dd = String(1 + i).padStart(2, '0')
    return {
      id: `C${i}`,
      gran: 'frente' as const,
      pai: 'PX',
      criado: '2026-06-03T09:00-03:00',
      trilha: trilhaSimples(
        '2026-06-03T09:00-03:00',
        '2026-06-04T09:00-03:00',
        '2026-06-05T09:00-03:00',
        `2026-08-${dd}T15:00-03:00`,
      ),
    }
  })
const e5De = (e: EspecCard[]) =>
  calcularE5(criarContextoBM(umaBase(e), HOJE_TESTE, CALENDARIO_PADRAO), F)

describe('E5 fronteiras 19 e 20 (K-843)', () => {
  it('19 frentes: mediana null, irmão com n=19 e previsão não ok (insuficiente)', () => {
    const e5 = e5De([proj('P1'), aberta('F1', 'P1'), ...concluidas(19)])
    expect(e5.vazaoSemanal.n).toBe(19)
    expect(e5.vazaoSemanal.mediana).toBeNull()
    expect(e5.vazaoSemanal.medianaAmostraPequena?.n).toBe(19)
    expect(e5.portfolio?.previsao?.status).toBe('insuficiente')
  })

  it('20 frentes: mediana publicada, sem irmão de amostra pequena e previsão ok', () => {
    const e5 = e5De([proj('P1'), aberta('F1', 'P1'), ...concluidas(20)])
    expect(e5.vazaoSemanal.n).toBe(20)
    expect(e5.vazaoSemanal.mediana).not.toBeNull()
    expect(e5.vazaoSemanal.medianaAmostraPequena).toBeUndefined()
    expect(e5.portfolio?.previsao?.status).toBe('ok')
  })
})

describe('E5 linhas vazias da previsão do portfólio (K-843)', () => {
  it('base sem nenhum card: tudo zero, previsão nula, sem projetos por linha', () => {
    const e5 = e5De([])
    expect(e5.vazaoSemanal.n).toBe(0)
    expect(e5.vazaoSemanal.mediana).toBeNull()
    expect(e5.vazaoSemanal.medianaAmostraPequena).toBeUndefined()
    expect(e5.portfolio).toEqual({
      projetosEmAndamento: 0,
      frentesRestantes: 0,
      frentesAdicionadasAposInicio: 0,
      previsao: null,
    })
    expect(e5.projetos).toEqual([])
  })

  it('projeto em andamento sem nenhuma frente: conta o projeto, zero restantes, previsão nula', () => {
    const e5 = e5De([proj('P1')])
    expect(e5.portfolio).toMatchObject({
      projetosEmAndamento: 1,
      frentesRestantes: 0,
      previsao: null,
    })
  })

  it('frentes restantes sem vazão (0 concluídas): previsão não é ok e não inventa data', () => {
    const e5 = e5De([proj('P1'), aberta('F1', 'P1')])
    expect(e5.portfolio?.frentesRestantes).toBe(1)
    expect(e5.portfolio?.previsao).not.toBeNull()
    expect(e5.portfolio?.previsao?.status).not.toBe('ok')
  })
})
