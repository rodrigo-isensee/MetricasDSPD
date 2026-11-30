import { describe, expect, it } from 'vitest'
import { criarCalendario } from '../../core/calendario'
import {
  calcularCapacidadeTatico,
  juntarContasDaPessoa,
  type PessoaCapacidadeEntrada,
  type VigenciaRh,
} from './index'

const H = 3600
const J = 31680
const CAL = criarCalendario({ feriados: new Set<string>() })
const ref = (s: string): PessoaCapacidadeEntrada['pessoaRef'] => s
const aberta: VigenciaRh[] = [{ de: '2026-11-01', ate: null }]
// semana de 2026-11-02 (segunda) a 2026-11-06 (sexta): 5 dias úteis
const periodo = { de: '2026-11-02', ate: '2026-11-06' }
const calcular = (pessoas: PessoaCapacidadeEntrada[]) =>
  calcularCapacidadeTatico({ pessoas, calendario: CAL, periodo })

describe('juntarContasDaPessoa (O-B3a, pedido 123 RH-CONTAS)', () => {
  const antiga: PessoaCapacidadeEntrada = {
    pessoaRef: ref('a-antiga'),
    dias: [],
    vigencias: aberta,
  }
  const ativa: PessoaCapacidadeEntrada = {
    pessoaRef: ref('b-ativa'),
    dias: [{ data: '2026-11-02', segundos: 8 * H }],
    vigencias: aberta,
  }
  const mapa = new Map([
    ['a-antiga', 'b-ativa'],
    ['b-ativa', 'b-ativa'],
  ])

  it('conta antiga sem hora mais conta ativa: uma pessoa, nominal e ausência uma vez, apontadas somadas', () => {
    const juntas = juntarContasDaPessoa([antiga, ativa], mapa)
    expect(juntas.map((p) => p.pessoaRef)).toEqual(['b-ativa'])
    const separado = calcular([antiga, ativa]).time
    const junto = calcular(juntas)
    expect(junto.porPessoa).toHaveLength(1)
    expect(junto.time.nominal).toBe(5 * J)
    expect(junto.time.nominal).toBe(separado.nominal - 5 * J)
    expect(junto.time.ausencia).toBe(separado.ausencia - 5 * J)
    expect(junto.time.apontadas).toBe(8 * H)
    expect(junto.time.diasNominais).toBe(5)
  })

  it('extra pela soma do dia (P-RHC1, provisória), não pela soma das extras de cada conta', () => {
    const c1: PessoaCapacidadeEntrada = {
      pessoaRef: ref('c1'),
      dias: [{ data: '2026-11-03', segundos: 6 * H }],
      vigencias: aberta,
    }
    const c2: PessoaCapacidadeEntrada = {
      pessoaRef: ref('c2'),
      dias: [{ data: '2026-11-03', segundos: 4 * H }],
      vigencias: aberta,
    }
    const r = calcular(juntarContasDaPessoa([c1, c2], new Map([['c2', 'c1']])))
    expect(r.time.extras).toBe(10 * H - J)
    expect(r.time.apontadas).toBe(10 * H)
  })

  it('vigências distintas: a pessoa vale a união (antiga encerrada mais ativa aberta), não só a da última conta', () => {
    const encerrada: PessoaCapacidadeEntrada = {
      pessoaRef: ref('a-antiga'),
      dias: [],
      vigencias: [{ de: '2026-11-01', ate: '2026-11-03' }],
    }
    const nova: PessoaCapacidadeEntrada = {
      pessoaRef: ref('b-ativa'),
      dias: [],
      vigencias: [{ de: '2026-11-04', ate: null }],
    }
    const juntas = juntarContasDaPessoa([encerrada, nova], mapa)
    expect(juntas).toHaveLength(1)
    expect(juntas[0]?.vigencias).toEqual([...encerrada.vigencias, ...nova.vigencias])
    const r = calcular(juntas)
    expect(r.time.diasNominais).toBe(5)
    expect(r.time.nominal).toBe(5 * J)
  })

  it('conta sem grupo fica igual e a saída vem em ordem de chave', () => {
    const z: PessoaCapacidadeEntrada = { pessoaRef: ref('z'), dias: ativa.dias, vigencias: aberta }
    const juntas = juntarContasDaPessoa([z, antiga, ativa], mapa)
    expect(juntas.map((p) => p.pessoaRef)).toEqual(['b-ativa', 'z'])
    expect(juntas[1]).toEqual(z)
    expect(juntarContasDaPessoa([z], new Map())).toEqual([z])
  })
})
