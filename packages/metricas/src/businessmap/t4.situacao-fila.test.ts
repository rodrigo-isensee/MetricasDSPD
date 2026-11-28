/** Pedido 115 (B3, K-657 D1): situação da fila do T4 em 3 estados pela soma exata, com versão de critério. */
import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao'
import { CALENDARIO_PADRAO, diaDeIso, isoDeDia } from '../core/calendario'
import { marcacoesNoPeriodo } from '../core/criterios'
import { calcularT4 } from './index'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'

const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
const D0 = diaDeIso('2026-08-03')
const em = (k: number, hora: string) =>
  isoDeDia(D0 + k + 2 * Math.floor(k / 5)) + 'T' + hora + '-03:00'
let seq = 0
/** Chegou e saiu dentro da janela: uma chegada e uma saída. */
const noPeriodo = (n: number): EspecCard[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `E${seq++}`,
    prioridade: 'Crítica',
    criado: em(i % 8, '08:00'),
    trilha: trilhaSimples(
      em(i % 8, '08:00'),
      em(i % 8, '09:00'),
      em(i % 8, '10:00'),
      em((i % 8) + 2, '16:00'),
    ),
  }))
/** Chegou antes da janela e saiu dentro dela: só saída. */
const soSaida = (n: number): EspecCard[] =>
  noPeriodo(n).map((e) => ({ ...e, criado: '2026-01-05T08:00:00-03:00' }))
/** Chegou na janela e não saiu: só chegada. */
const soChegada = (n: number): EspecCard[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `C${seq++}`,
    prioridade: 'Crítica',
    criado: em(i % 8, '08:00'),
    trilha: [['Aguardando priorização', em(i % 8, '08:00')]] as [string, string][],
  }))
const resultado = (especs: EspecCard[]) =>
  calcularT4(criarContextoBM(umaBase(especs), HOJE_TESTE, CALENDARIO_PADRAO), F)
const critica = (especs: EspecCard[]) =>
  resultado(especs).classes.find((c) => c.classe === 'Crítica')!

describe('T4: situação da fila pela soma exata (K-657 D1)', () => {
  it('somaC = somaV: estável, não cresce e sem semanas para zerar', () => {
    const v = critica(noPeriodo(10)).estatistica.valor!
    expect(v).toMatchObject({
      razao: 1,
      situacaoFila: 'estavel',
      filaCresce: false,
      semanasParaZerar: null,
      saldo: 0,
    })
  })
  it('somaC < somaV: diminui, com semanas = backlog ÷ (médiaV − médiaC)', () => {
    const v = critica([...soSaida(12), ...noPeriodo(8), ...soChegada(2)]).estatistica.valor!
    expect(v.situacaoFila).toBe('diminui')
    expect(v.filaCresce).toBe(false)
    // Fixture: somaV 20 (12 + 8), somaC 10 (8 + 2), 11 semanas completas, backlog 2: 2 ÷ (20/11 − 10/11) = 2,2.
    expect(v.backlog).toBe(2)
    expect(v.semanasParaZerar).toBe(Math.round((2 / (20 / 11 - 10 / 11)) * 100) / 100)
    expect(v.semanasParaZerar).toBe(2.2)
  })
  it('somaC > somaV: cresce, sem semanas para zerar', () => {
    const v = critica([...noPeriodo(10), ...soChegada(15)]).estatistica.valor!
    expect(v).toMatchObject({ situacaoFila: 'cresce', filaCresce: true, semanasParaZerar: null })
  })
  it('A10: somaC 251 e somaV 250 dá cresce com razão 1 (1,00) e saldo -1', () => {
    const v = critica([...noPeriodo(250), ...soChegada(1)]).estatistica.valor!
    expect(v).toMatchObject({ razao: 1, situacaoFila: 'cresce', filaCresce: true, saldo: -1 })
  })
  it('somaC = somaV = 0: nada publicado', () => {
    const c = critica([])
    expect(c.n).toBe(0)
    expect(c.estatistica.status).not.toBe('ok')
  })
  it('o resultado segue o contrato', () => {
    expect(SCHEMAS_RESULTADO.T4.safeParse(resultado(noPeriodo(10))).success).toBe(true)
  })
  it('versão do critério do T4 marca com período depois da data e não marca antes', () => {
    const id = 'criterio-2026-11-26-t4-situacao-da-fila'
    const depois = marcacoesNoPeriodo('T4', { inicio: '2026-11-01', fim: '2026-11-30' }, [])
    const antes = marcacoesNoPeriodo('T4', { inicio: '2026-10-01', fim: '2026-11-20' }, [])
    expect(depois.map((m) => m.id)).toContain(id)
    expect(antes.map((m) => m.id)).not.toContain(id)
  })
})
