import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { marcacoesNoPeriodo, VERSAO_CRITERIO_O7_MESES_MOSTRADOS } from '../core/criterios'
import { calcularO7 } from './o7'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'

/** K-768 (decisão K-750 = 1a): o sinal do O7 soma os meses mostrados, não os 3 últimos. Hoje de teste: 2026-10-09. */
const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const calcular = (especs: EspecCard[]) =>
  calcularO7(criarContextoBM(umaBase(especs), HOJE_TESTE, CALENDARIO_PADRAO), F)
const linhaMelhoria = (r: ReturnType<typeof calcular>) =>
  r.porTipo.find((t) => t.tipo === 'Melhoria')!

/** Card que entra em `criado` e fica na fila (sem entrega). */
const soEntra = (id: string, criado: string): EspecCard => ({
  id,
  criado,
  trilha: [['Aguardando priorização', criado]],
})
/** Card que entra em `criado` e sai em `fim`. */
const entraESai = (id: string, criado: string, fim: string): EspecCard => ({
  id,
  criado,
  trilha: trilhaSimples(criado, criado, criado, fim),
})

describe('O7: sinal de entrada acima da saída nos meses mostrados (K-768)', () => {
  it('saldo positivo nos 6 meses e negativo nos 3 últimos: verdadeiro (antes era falso)', () => {
    const r = calcular([
      ...[1, 2, 3, 4].map((i) => soEntra(`a${i}`, '2026-05-10T10:00:00-03:00')),
      ...[1, 2].map((i) =>
        entraESai(`b${i}`, '2026-05-11T10:00:00-03:00', '2026-09-15T10:00:00-03:00'),
      ),
    ])
    const l = linhaMelhoria(r)
    expect(r.mesesExibidos).toBeGreaterThanOrEqual(6)
    expect(l.saldoPeriodo).toBe(4)
    expect(l.entradaAcimaDaSaidaNosMeses).toBe(true)
    // campo obsoleto mantém o valor de antes (3 últimos meses: saldo -2)
    expect(l.entradaAcimaDaSaidaNoTrimestre).toBe(false)
  })

  it('saldo negativo nos 6 meses e positivo nos 3 últimos: falso (antes era verdadeiro)', () => {
    const r = calcular([
      ...[1, 2, 3, 4].map((i) =>
        entraESai(`c${i}`, '2026-03-10T10:00:00-03:00', '2026-05-12T10:00:00-03:00'),
      ),
      soEntra('d1', '2026-09-10T10:00:00-03:00'),
    ])
    const l = linhaMelhoria(r)
    expect(l.saldoPeriodo).toBe(-3)
    expect(l.entradaAcimaDaSaidaNosMeses).toBe(false)
    expect(l.entradaAcimaDaSaidaNoTrimestre).toBe(true)
  })

  it('saldo exatamente zero no período: falso (maior que, não maior ou igual)', () => {
    const r = calcular([entraESai('z1', '2026-08-10T10:00:00-03:00', '2026-09-15T10:00:00-03:00')])
    const l = linhaMelhoria(r)
    expect(l.saldoPeriodo).toBe(0)
    expect(l.entradaAcimaDaSaidaNosMeses).toBe(false)
  })

  it('entrada só no mês parcial corrente (out/2026): verdadeiro', () => {
    const r = calcular([
      soEntra('p1', '2026-10-05T10:00:00-03:00'),
      soEntra('p2', '2026-10-06T10:00:00-03:00'),
    ])
    const l = linhaMelhoria(r)
    expect(l.saldoPeriodo).toBe(2)
    expect(l.entradaAcimaDaSaidaNosMeses).toBe(true)
  })

  it('o resultado segue o contrato e a versão de critério marca depois da data', () => {
    const r = calcular([soEntra('e1', '2026-09-10T10:00:00-03:00')])
    expect(SCHEMAS_RESULTADO.O7.safeParse(r).success).toBe(true)
    const id = 'criterio-2026-11-27-o7-meses-mostrados'
    expect(VERSAO_CRITERIO_O7_MESES_MOSTRADOS.id).toBe(id)
    expect([...VERSAO_CRITERIO_O7_MESES_MOSTRADOS.afeta]).toEqual(['O7'])
    const depois = marcacoesNoPeriodo('O7', { inicio: '2026-11-01', fim: '2026-11-30' }, [])
    const antes = marcacoesNoPeriodo('O7', { inicio: '2026-10-01', fim: '2026-11-20' }, [])
    expect(depois.map((m) => m.id)).toContain(id)
    expect(antes.map((m) => m.id)).not.toContain(id)
  })
})
