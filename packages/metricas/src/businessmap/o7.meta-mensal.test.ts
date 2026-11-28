import { describe, expect, it } from 'vitest'
import type { FiltrosFluxo, ResultadoO7 } from '@metricas-dspd/contratos'
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao'
import { CALENDARIO_PADRAO } from '../core/calendario'
import { calcularO7, metaMensalDe } from './o7'
import { criarContextoBM } from './indice'
import { HOJE_TESTE, trilhaSimples, umaBase, type EspecCard } from './testing'

/**
 * K-872 L1: a regra do mês cumprido do O7 (K-797) na biblioteca. Os casos 1 a 7 reproduzem os de
 * web/src/features/operacional/o7-meta-mensal.test.tsx do front (mesmos números, mesmo resultado esperado).
 */
const mes = (m: string, entrada: number, saida: number, emAndamento = false) => ({
  mes: m,
  emAndamento,
  entrada,
  saida,
  saldoAcumulado: 0,
})
const tipo = (nome: string, meses: ReturnType<typeof mes>[]): ResultadoO7['porTipo'][number] => ({
  tipo: nome,
  entrou: 0,
  saiu: 0,
  saldoPeriodo: 0,
  saldoAcumulado: 0,
  situacao: 'estavel',
  entradaAcimaDaSaidaNosMeses: false,
  entradaAcimaDaSaidaNoTrimestre: false,
  meses,
})

const casoDoFront = (todosEmAndamento = false) => [
  tipo('Melhoria', [
    mes('2026-07', 3, 5, todosEmAndamento),
    // a soma do período fecha em zero, mas agosto está acima: o mês decide, não a soma
    mes('2026-08', 7, 2, todosEmAndamento),
    mes('2026-09', 2, 5, todosEmAndamento),
    mes('2026-10', 1, 0, true),
  ]),
  tipo('Defeito', [
    mes('2026-07', 2, 2),
    mes('2026-08', 3, 3),
    mes('2026-09', 4, 4),
    mes('2026-10', 0, 0, true),
  ]),
]

describe('metaMensalDe: casos do front (K-797, K-871)', () => {
  it('1. marca cada mês: cumprida, não cumprida com o tipo em falta e em andamento', () => {
    const r = metaMensalDe(casoDoFront())
    expect(r.meses.map((m) => m.mes)).toEqual(['2026-07', '2026-08', '2026-09', '2026-10'])
    expect(r.meses.map((m) => m.cumprida)).toEqual([true, false, true, null])
    expect(r.meses.map((m) => m.tiposEmFalta)).toEqual([[], ['Melhoria'], [], ['Melhoria']])
    expect(r.meses.map((m) => m.emAndamento)).toEqual([false, false, false, true])
  })

  it('2. conta cumpridos sobre fechados: 2 de 3', () => {
    const r = metaMensalDe(casoDoFront())
    expect(r.mesesFechados).toBe(3)
    expect(r.mesesCumpridos).toBe(2)
  })

  it('3. K-871 A1: o tipo em falta de mês fechado aparece, mesmo com o sinal do tipo falso', () => {
    expect(metaMensalDe(casoDoFront()).tiposEmFaltaNosFechados).toEqual(['Melhoria'])
  })

  it('4. K-871 A2: mês em andamento não é avaliado (cumprida nulo), mesmo com tipo acima', () => {
    const m = metaMensalDe(casoDoFront()).meses[3]!
    expect(m.cumprida).toBeNull()
    expect(m.emAndamento).toBe(true)
  })

  it('5. todos os meses cumpridos: 1 de 1 e nenhum tipo em falta', () => {
    const r = metaMensalDe([tipo('Melhoria', [mes('2026-09', 2, 3)])])
    expect(r).toMatchObject({ mesesFechados: 1, mesesCumpridos: 1, tiposEmFaltaNosFechados: [] })
  })

  it('6. K-871 M1: tipo que falha só no mês em andamento não entra nos tipos em falta dos fechados', () => {
    const r = metaMensalDe([
      tipo('Melhoria', [mes('2026-09', 2, 3), mes('2026-10', 1, 0, true)]),
      tipo('Defeito', [mes('2026-09', 4, 4), mes('2026-10', 0, 0, true)]),
    ])
    expect(r.mesesFechados).toBe(1)
    expect(r.mesesCumpridos).toBe(1)
    expect(r.tiposEmFaltaNosFechados).toEqual([])
  })

  it('7. sem mês fechado: 0 de 0, nada inventado', () => {
    const r = metaMensalDe(casoDoFront(true))
    expect(r.mesesFechados).toBe(0)
    expect(r.mesesCumpridos).toBe(0)
    expect(r.tiposEmFaltaNosFechados).toEqual([])
    expect(r.meses.every((m) => m.cumprida === null)).toBe(true)
  })
})

describe('metaMensalDe: bordas', () => {
  it('empate entrada = saída conta como cumprido', () => {
    const r = metaMensalDe([tipo('Melhoria', [mes('2026-08', 4, 4)])])
    expect(r.meses[0]!.cumprida).toBe(true)
  })

  it('mês só de um tipo: o outro tipo, sem o mês, não reprova nem aprova', () => {
    const r = metaMensalDe([
      tipo('Melhoria', [mes('2026-08', 1, 1), mes('2026-09', 2, 1)]),
      tipo('Defeito', [mes('2026-08', 0, 0)]),
    ])
    expect(r.meses.map((m) => m.cumprida)).toEqual([true, false])
    expect(r.meses[1]!.tiposEmFalta).toEqual(['Melhoria'])
  })

  it('sem tipos: sem meses, 0 de 0', () => {
    expect(metaMensalDe([])).toEqual({
      mesesFechados: 0,
      mesesCumpridos: 0,
      tiposEmFaltaNosFechados: [],
      meses: [],
    })
  })
})

describe('calcularO7: campo metaMensal no resultado', () => {
  const F: FiltrosFluxo = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } }
  const especs: EspecCard[] = [
    // agosto: entra 1 e sai 0 (acima); setembro: entra 1 e sai 1 (cumprido)
    {
      id: 'a1',
      criado: '2026-08-10T10:00:00-03:00',
      trilha: [['Aguardando priorização', '2026-08-10T10:00:00-03:00']],
    },
    {
      id: 'b1',
      criado: '2026-09-10T10:00:00-03:00',
      trilha: trilhaSimples(
        '2026-09-10T10:00:00-03:00',
        '2026-09-10T10:00:00-03:00',
        '2026-09-10T10:00:00-03:00',
        '2026-09-15T10:00:00-03:00',
      ),
    },
  ]
  const r = calcularO7(criarContextoBM(umaBase(especs), HOJE_TESTE, CALENDARIO_PADRAO), F)

  it('traz os meses do gráfico, igual à regra, e o mês de hoje fica em andamento', () => {
    const meta = r.metaMensal!
    expect(meta.meses.map((m) => m.mes)).toEqual(
      [...new Set(r.porTipo.flatMap((t) => t.meses.map((m) => m.mes)))].sort(),
    )
    expect(meta.meses.find((m) => m.mes === '2026-08')).toMatchObject({
      cumprida: false,
      tiposEmFalta: ['Melhoria'],
    })
    expect(meta.meses.find((m) => m.mes === '2026-10')).toMatchObject({
      emAndamento: true,
      cumprida: null,
    })
    expect(meta.mesesCumpridos).toBeLessThanOrEqual(meta.mesesFechados)
  })

  it('cumpre o schema do contrato', () => {
    expect(() => SCHEMAS_RESULTADO.O7.parse(r)).not.toThrow()
  })
})

describe('metaMensalDe: exportada pelo índice do businessmap (K-892 A1)', () => {
  it('o front importa a mesma função que o O7 usa', async () => {
    const indice = await import('./index')
    expect(indice.metaMensalDe).toBe(metaMensalDe)
  })
})
