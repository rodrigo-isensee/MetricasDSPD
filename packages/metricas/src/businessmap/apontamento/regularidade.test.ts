import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { criarCalendario, diaDeIso, ehDiaUtil, isoDeDia } from '../../core/calendario'
import {
  PARAMETROS_CAPACIDADE_APONTAMENTO,
  PARAMETROS_REGULARIDADE_APONTAMENTO,
  VERSAO_CRITERIO_APONTAMENTO_CAPACIDADE,
  VERSAO_CRITERIO_APONTAMENTO_COMPLETO_SO_TEXTO,
  VERSAO_CRITERIO_APONTAMENTO_REGULARIDADE,
  VERSOES_DA_BIBLIOTECA,
  VERSOES_DO_APONTAMENTO,
} from '../../core/criterios'
import {
  CLASSES_REGULARIDADE,
  capacidadeDosDiasUteis,
  capacidadeMensal,
  capacidadePessoa,
  classeDoDia,
  jornadaDaCapacidadeNoDia,
  periodoAtivoDe,
  regularidadeMensal,
  type DiaRegularidade,
  type EntradaRegularidade,
  type LinhaApontamento,
} from './index'

// Dado sintético: nenhuma pessoa, nenhum nome, nenhuma chave de pessoa.
const H = 3600
const JORNADA = 31680
const CAL = criarCalendario({ feriados: new Set(['2026-09-07']) }) // 07/09/2026 é segunda
const dia = (data: string, segundos: number, ausencia = false): DiaRegularidade => ({
  data,
  segundos,
  ausencia,
})

/** Setembro/2026 fechado: 22 dias úteis menos o feriado de 07/09 = 21. */
const SETEMBRO = (dias: readonly DiaRegularidade[], o: Partial<EntradaRegularidade> = {}) =>
  regularidadeMensal({
    dias,
    calendario: CAL,
    janela: { de: '2026-09', ate: '2026-09' },
    inicioCarga: '2025-11-01',
    ultimaColetaOk: '2026-10-05',
    periodoAtivo: null,
    ...o,
  })[0]!

describe('classeDoDia: bordas da jornada de 8 h 48 min (46c)', () => {
  const p = { jornadaSegundos: JORNADA, toleranciaSegundos: 60 }
  it.each([
    [0, 'sem'],
    [1, 'abaixo'],
    [31619, 'abaixo'],
    [31620, 'completo'],
    [31680, 'completo'],
    [31740, 'completo'],
    [31741, 'acima'],
    [86400, 'acima'],
  ])('%i s é %s', (s, classe) => {
    expect(classeDoDia(s, p)).toBe(classe)
  })

  it('os parâmetros da versão de critério dão as mesmas bordas', () => {
    expect(PARAMETROS_REGULARIDADE_APONTAMENTO.jornadaSegundos).toBe(8 * H + 48 * 60)
    expect(PARAMETROS_REGULARIDADE_APONTAMENTO.toleranciaSegundos).toBe(60)
    expect(PARAMETROS_REGULARIDADE_APONTAMENTO.jornadaSegundos).toBe(
      PARAMETROS_CAPACIDADE_APONTAMENTO.jornadaSegundos,
    )
  })

  it('a jornada e a tolerância vêm do parâmetro, não de constante (jornada de 8 h, tolerância 0)', () => {
    const o = { jornadaSegundos: 8 * H, toleranciaSegundos: 0 }
    expect(classeDoDia(8 * H - 1, o)).toBe('abaixo')
    expect(classeDoDia(8 * H, o)).toBe('completo')
    expect(classeDoDia(8 * H + 1, o)).toBe('acima')
  })
})

describe('regularidadeMensal', () => {
  it('as quatro classes nas bordas, um dia útil cada, e as contagens somam os dias da conta', () => {
    const m = SETEMBRO([
      dia('2026-09-01', 0),
      dia('2026-09-02', 31619),
      dia('2026-09-03', 31620),
      dia('2026-09-04', 31740),
      dia('2026-09-08', 31741),
    ])
    // 21 dias úteis: 01, 02, 03, 04, 08 com apontamento; os outros 16 são `sem`
    expect(m.estado).toBe('fechado')
    expect(m.diasUteisNaConta).toBe(21)
    expect(m.sem.dias).toBe(1 + 16)
    expect(m.abaixo.dias).toBe(1)
    expect(m.completo.dias).toBe(2)
    expect(m.acima.dias).toBe(1)
    expect(m.sem.dias + m.abaixo.dias + m.completo.dias + m.acima.dias).toBe(m.diasUteisNaConta)
    expect(m.completo.pct).toBeCloseTo((2 / 21) * 100, 10)
  })

  it('mês fechado sem nenhum apontamento é tudo `sem` (cobertura existe, nunca `sem-dado`)', () => {
    const m = SETEMBRO([])
    expect(m.estado).toBe('fechado')
    expect(m.sem).toEqual({ dias: 21, pct: 100 })
  })

  it('fim de semana e feriado fora das porcentagens; só a contagem à parte (dias com segundos > 0)', () => {
    const m = SETEMBRO([
      dia('2026-09-05', 4 * H), // sábado
      dia('2026-09-06', 1), // domingo
      dia('2026-09-07', JORNADA), // feriado
      dia('2026-09-12', 0), // sábado sem segundos não conta
    ])
    expect(m.diasForaDosUteisComApontamento).toBe(3)
    expect(m.diasUteisNaConta).toBe(21)
    expect(m.sem.dias).toBe(21)
  })

  it('dia com qualquer hora de ausência sai inteiro da conta, mesmo com a jornada completa em outro trabalho (49a)', () => {
    const m = SETEMBRO([dia('2026-09-01', 600, true), dia('2026-09-02', JORNADA, true)])
    expect(m.diasForaDaConta).toBe(2)
    expect(m.diasUteisNaConta).toBe(19)
    expect(m.completo.dias).toBe(0)
  })

  it('duas entradas na mesma data somam os segundos e a ausência vale se qualquer uma tiver', () => {
    const m = SETEMBRO([
      dia('2026-09-01', 15000),
      dia('2026-09-01', 16680),
      dia('2026-09-02', 100),
      dia('2026-09-02', 100, true),
    ])
    expect(m.completo.dias).toBe(1)
    expect(m.diasForaDaConta).toBe(1)
  })

  it('dias fora do período ativo e antes da carga vão para o mesmo campo único de dias fora da conta (A2)', () => {
    const ativo = SETEMBRO([dia('2026-09-10', JORNADA)], {
      periodoAtivo: { de: '2026-09-10', ate: '2026-09-18' },
    })
    // úteis de 10 a 18/09: 10, 11, 14, 15, 16, 17, 18 = 7; os outros 14 ficam fora
    expect(ativo.diasUteisNaConta).toBe(7)
    expect(ativo.diasForaDaConta).toBe(14)
    const carga = SETEMBRO([], { inicioCarga: '2026-09-15' })
    // úteis de 15 a 30/09: 15, 16, 17, 18, 21, 22, 23, 24, 25, 28, 29, 30 = 12; antes: 9 dias
    expect(carga.diasUteisNaConta).toBe(12)
    expect(carga.diasForaDaConta).toBe(9)
    const junto = SETEMBRO([dia('2026-09-16', 60, true)], { inicioCarga: '2026-09-15' })
    expect(junto.diasForaDaConta).toBe(9 + 1)
  })

  it('o resultado não tem campo de ausência, de horas, de segundos nem de pessoa', () => {
    const chaves = Object.keys(SETEMBRO([dia('2026-09-01', 5)]))
    expect(chaves.sort()).toEqual(
      [
        'abaixo',
        'acima',
        'amostraPequena',
        'completo',
        'diasForaDaConta',
        'diasForaDosUteisComApontamento',
        'diasUteisNaConta',
        'estado',
        'mes',
        'sem',
      ].sort(),
    )
    expect(chaves.some((c) => /ausen|hora|segundo|pessoa|meta|media|rank/i.test(c))).toBe(false)
    expect(Object.keys(SETEMBRO([]).sem).sort()).toEqual(['dias', 'pct'])
  })

  describe('estado do mês e cobertura', () => {
    const janela = { de: '2025-10', ate: '2026-01' }
    const base = {
      dias: [] as DiaRegularidade[],
      calendario: CAL,
      janela,
      inicioCarga: '2025-11-10',
      ultimaColetaOk: '2026-01-14',
      periodoAtivo: null,
    }

    it('mês antes do início da carga é `sem-dado`, nunca `sem`; o mês do início conta só dali em diante', () => {
      const r = regularidadeMensal(base)
      expect(r.map((m) => [m.mes, m.estado])).toEqual([
        ['2025-10', 'sem-dado'],
        ['2025-11', 'fechado'],
        ['2025-12', 'fechado'],
        ['2026-01', 'em-andamento'],
      ])
      expect(r[0]).toMatchObject({
        diasUteisNaConta: 0,
        diasForaDaConta: 0,
        sem: { dias: 0, pct: null },
      })
      // novembro/2025: úteis de 10 a 28/11 = 15; antes dele, 6 úteis (3 a 7 e 10 é o início: 03..07 = 5)
      expect(r[1]?.diasUteisNaConta).toBe(15)
      expect(r[1]?.diasForaDaConta).toBe(5)
    })

    it('mês em andamento conta só os dias úteis até a última coleta, inclusive', () => {
      const r = regularidadeMensal(base)[3]!
      // 01/01 é feriado nacional só se estiver no calendário; aqui o calendário só tem 07/09: 01 a 14/01/2026 = 10 úteis
      expect(r.diasUteisNaConta).toBe(10)
      expect(r.amostraPequena).toBe(true)
    })

    it('mês cujo último dia é o início da carga conta esse 1 dia e não sai `sem-dado`', () => {
      // 31/10/2025 é sexta (dia útil)
      const r = regularidadeMensal({ ...base, inicioCarga: '2025-10-31' })[0]!
      expect(r.estado).toBe('fechado')
      expect(r.diasUteisNaConta).toBe(1)
    })

    it('mês cujo primeiro dia é a última coleta fica `em-andamento` com 1 dia', () => {
      // 01/01/2026 é quinta (dia útil neste calendário)
      const r = regularidadeMensal({ ...base, ultimaColetaOk: '2026-01-01' })[3]!
      expect(r.estado).toBe('em-andamento')
      expect(r.diasUteisNaConta).toBe(1)
    })

    it('sem coleta ou sem início de carga, tudo é `sem-dado`', () => {
      expect(
        regularidadeMensal({ ...base, ultimaColetaOk: null }).every((m) => m.estado === 'sem-dado'),
      ).toBe(true)
      expect(
        regularidadeMensal({ ...base, inicioCarga: null }).every((m) => m.estado === 'sem-dado'),
      ).toBe(true)
    })

    it('mês depois da última coleta é `sem-dado`; coleta no último dia do mês deixa o mês `fechado`', () => {
      const r = regularidadeMensal({ ...base, ultimaColetaOk: '2025-12-31' })
      expect(r.map((m) => m.estado)).toEqual(['sem-dado', 'fechado', 'fechado', 'sem-dado'])
    })

    it('janela de 13 meses sai com 13 itens em ordem cronológica', () => {
      const r = regularidadeMensal({
        ...base,
        janela: { de: '2025-11', ate: '2026-11' },
        ultimaColetaOk: '2026-11-25',
      })
      expect(r).toHaveLength(13)
      expect(r.map((m) => m.mes)).toEqual([...r.map((m) => m.mes)].sort())
      expect(r.at(-1)?.estado).toBe('em-andamento')
    })
  })

  describe('amostra pequena (11a, ADR 0039)', () => {
    it('de 1 a 19 dias na conta marca o aviso e ainda publica a porcentagem; 20 ou mais não marca', () => {
      const poucos = SETEMBRO([], { periodoAtivo: { de: '2026-09-01', ate: '2026-09-25' } })
      // 01 a 25/09: 18 úteis (menos o feriado)
      expect(poucos.diasUteisNaConta).toBe(18)
      expect(poucos.amostraPequena).toBe(true)
      expect(poucos.sem.pct).toBe(100)
      expect(SETEMBRO([]).amostraPequena).toBe(false) // 21 dias
    })

    it('zero dias na conta não é amostra pequena e não tem porcentagem', () => {
      const m = SETEMBRO([dia('2026-09-10', 5)], {
        periodoAtivo: { de: '2026-10-01', ate: '2026-10-31' },
      })
      expect(m.diasUteisNaConta).toBe(0)
      expect(m.amostraPequena).toBe(false)
      expect(m.sem.pct).toBeNull()
    })
  })

  describe('periodoAtivoDe', () => {
    it('vai do primeiro ao último dia com apontamento e ignora dia com 0 s', () => {
      expect(
        periodoAtivoDe([dia('2026-09-10', 5), dia('2026-09-01', 0), dia('2026-09-20', 1)]),
      ).toEqual({
        de: '2026-09-10',
        ate: '2026-09-20',
      })
      expect(periodoAtivoDe([])).toBeNull()
    })
  })

  describe('propriedades', () => {
    const diaAleatorio = fc.record({
      data: fc.integer({ min: 0, max: 29 }).map((n) => isoDeDia(diaDeIso('2026-09-01') + n)),
      segundos: fc.oneof(
        fc.constant(0),
        fc.integer({ min: 0, max: 100000 }),
        fc.integer({ min: 31600, max: 31760 }),
      ),
      ausencia: fc.boolean(),
    })

    it('as quatro contagens somam os dias da conta; conta + fora = dias úteis do mês; pct soma 100', () => {
      fc.assert(
        fc.property(fc.array(diaAleatorio, { maxLength: 60 }), (dias) => {
          const m = SETEMBRO(dias, { periodoAtivo: periodoAtivoDe(dias) })
          const soma = CLASSES_REGULARIDADE.reduce((s, c) => s + m[c].dias, 0)
          expect(soma).toBe(m.diasUteisNaConta)
          const uteis = Array.from({ length: 30 }, (_, i) => diaDeIso('2026-09-01') + i).filter(
            (d) => ehDiaUtil(d, CAL),
          ).length
          expect(m.diasUteisNaConta + m.diasForaDaConta).toBe(uteis)
          if (m.diasUteisNaConta > 0) {
            expect(CLASSES_REGULARIDADE.reduce((s, c) => s + (m[c].pct ?? 0), 0)).toBeCloseTo(
              100,
              8,
            )
          }
        }),
      )
    })

    it('a ordem das entradas não muda o resultado', () => {
      fc.assert(
        fc.property(fc.array(diaAleatorio, { maxLength: 40 }), (dias) => {
          expect(SETEMBRO([...dias].reverse())).toEqual(SETEMBRO(dias))
        }),
      )
    })

    it('com a mesma jornada, mais segundos num dia só sobe de classe, nunca desce', () => {
      const ordem = new Map(CLASSES_REGULARIDADE.map((c, i) => [c, i]))
      const p = { jornadaSegundos: JORNADA, toleranciaSegundos: 60 }
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 200000 }),
          fc.integer({ min: 0, max: 200000 }),
          (a, b) => {
            const [x, y] = a <= b ? [a, b] : [b, a]
            expect(ordem.get(classeDoDia(x, p))!).toBeLessThanOrEqual(ordem.get(classeDoDia(y, p))!)
          },
        ),
      )
    })

    it('ausência em qualquer hora tira o dia, sejam quantos forem os segundos', () => {
      fc.assert(
        fc.property(fc.integer({ min: 0, max: 100000 }), (s) => {
          const m = SETEMBRO([dia('2026-09-02', s, true)])
          expect(m.diasForaDaConta).toBe(1)
          expect(m.diasUteisNaConta).toBe(20)
        }),
      )
    })
  })
})

describe('capacidade da aba com 31.680 s por dia útil (46c)', () => {
  const linha = (data: string, pessoaRef: 'p1' | 'p2' = 'p1'): LinhaApontamento => ({
    pessoaRef,
    data,
    segundos: H,
    tipo: { id: '7', rotulo: 'Tarefa' },
    equipe: { id: 'time-a', rotulo: 'Time A' },
    setor: { id: 'setor-a', rotulo: 'Setor A' },
    projeto: { id: '100', rotulo: 'Projeto A', foraDoEscopo: false },
    subgrupo: { id: 'testes', rotulo: 'Testes' },
    subtarefa: { id: 'direto-no-card', rotulo: 'Direto no card' },
    semIniciativa: false,
    flags: [],
  })
  const CAL2 = criarCalendario({ feriados: new Set<string>() })

  it('a versão de critério existe, com data, marca T2.6 e oculta na homologação (42a)', () => {
    expect(PARAMETROS_CAPACIDADE_APONTAMENTO.jornadaSegundos).toBe(8 * H + 48 * 60)
    expect(VERSAO_CRITERIO_APONTAMENTO_CAPACIDADE).toMatchObject({
      id: 'criterio-2026-11-25-apontamento-capacidade-8h48',
      data: PARAMETROS_CAPACIDADE_APONTAMENTO.vigenteDesde,
      ocultaNaHomologacao: true,
    })
    expect(VERSAO_CRITERIO_APONTAMENTO_REGULARIDADE.id).not.toBe(
      VERSAO_CRITERIO_APONTAMENTO_CAPACIDADE.id,
    )
    expect(VERSOES_DO_APONTAMENTO).toHaveLength(3)
    // não é métrica do catálogo: não entra na lista das métricas, que marcaria gráfico
    for (const v of VERSOES_DO_APONTAMENTO) {
      expect(v.afeta).toEqual([])
      expect(VERSOES_DA_BIBLIOTECA.some((m) => m.id === v.id)).toBe(false)
    }
  })

  it('K-742 CA-9: a versão do completo só do texto é da família qualidade, com data, fora da biblioteca e oculta na homologação', () => {
    expect(VERSAO_CRITERIO_APONTAMENTO_COMPLETO_SO_TEXTO).toMatchObject({
      id: 'criterio-2026-11-28-apontamento-completo-so-texto',
      data: '2026-11-28',
      familia: 'qualidade',
      afeta: [],
      ocultaNaHomologacao: true,
    })
    expect(VERSOES_DO_APONTAMENTO).toContain(VERSAO_CRITERIO_APONTAMENTO_COMPLETO_SO_TEXTO)
    expect(
      VERSOES_DA_BIBLIOTECA.some((m) => m.id === VERSAO_CRITERIO_APONTAMENTO_COMPLETO_SO_TEXTO.id),
    ).toBe(false)
  })

  it('a partir da data da versão o dia útil vale 31.680 s; antes dela, a jornada do calendário', () => {
    // 23 a 27/11/2026: seg a sex; a versão vale de 25/11 (qua) em diante: 23 e 24 a 8 h, 25 a 27 a 8 h 48 min
    const c = capacidadeDosDiasUteis(diaDeIso('2026-11-23'), diaDeIso('2026-11-27'), CAL2)
    expect(c).toEqual({ dias: 5, segundos: 2 * 8 * H + 3 * JORNADA })
    expect(jornadaDaCapacidadeNoDia('2026-11-24', CAL2)).toBe(8 * H)
    expect(jornadaDaCapacidadeNoDia('2026-11-25', CAL2)).toBe(JORNADA)
  })

  it('só depois da data: capacidade por pessoa = dias úteis x 31.680 s', () => {
    // 30/11 (seg) a 04/12 (sex): 5 dias úteis
    const [p] = capacidadePessoa([linha('2026-11-30'), linha('2026-12-04')], CAL2)
    expect(p).toMatchObject({ diasUteis: 5, capacidadeSegundos: 5 * JORNADA })
  })

  it('mensal e por pessoa concordam; fim de semana e feriado não entram', () => {
    const cal = criarCalendario({ feriados: new Set(['2026-12-08']) })
    const ls = [linha('2026-12-01'), linha('2026-12-11')] // 01 a 11/12: 8 úteis (01-04, 07, 09-11; 08 feriado); a conta abaixo
    const util = Array.from({ length: 11 }, (_, i) => diaDeIso('2026-12-01') + i).filter((d) =>
      ehDiaUtil(d, cal),
    ).length
    const [p] = capacidadePessoa(ls, cal)
    expect(p?.diasUteis).toBe(util)
    expect(p?.capacidadeSegundos).toBe(util * JORNADA)
    const [m] = capacidadeMensal(ls, cal, { de: '2026-12-01', ate: '2026-12-31' }, null)
    expect(m?.capacidadeSegundos).toBe(util * JORNADA)
  })

  it('período que cruza a data mistura as duas jornadas dia a dia, e a utilização cai', () => {
    const ls = [linha('2026-11-20'), linha('2026-11-27')] // 20 (sex), 23 a 27: 6 dias úteis
    const [m] = capacidadeMensal(ls, CAL2, { de: '2026-11-01', ate: '2026-11-30' }, null)
    expect(m?.capacidadeSegundos).toBe(3 * 8 * H + 3 * JORNADA) // 20, 23, 24 a 8 h; 25, 26, 27 a 8 h 48 min
  })

  it('a jornada devolvida no bloco é a do último dia do período', async () => {
    const { calcularCapacidade } = await import('./index')
    const ls = [linha('2026-12-01')]
    expect(
      calcularCapacidade(ls, CAL2, { de: '2026-12-01', ate: '2026-12-31' }, null)
        .horasPorDiaSegundos,
    ).toBe(JORNADA)
    expect(
      calcularCapacidade(ls, CAL2, { de: '2026-09-01', ate: '2026-09-30' }, null)
        .horasPorDiaSegundos,
    ).toBe(8 * H)
  })
})
