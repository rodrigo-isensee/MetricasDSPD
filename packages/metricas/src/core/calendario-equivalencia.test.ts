import { describe, expect, it } from 'vitest'
import {
  CALENDARIO_PADRAO,
  FERIADOS_NACIONAIS,
  MS_DIA,
  MS_HORA,
  MS_MINUTO,
  calendarioCorrido,
  combinarParcelas,
  criarCalendario,
  diaDaSemana,
  diaLocal,
  diasDesdeCivil,
  diasUteisNoIntervalo,
  ehDiaUtil,
  horasUteisEntre,
  instanteDe,
  isoDeDia,
  somarHorasUteis,
  type Calendario,
} from './calendario.ts'

/* Referência: cópia literal do código anterior ao K-174 (feriados consultados por string, um `isoDeDia` por dia). */
function ehDiaUtilAntigo(dia: number, cal: Calendario): boolean {
  if (cal.modo === 'corrido') return true
  return diaDaSemana(dia) < 5 && !cal.feriados.has(isoDeDia(dia))
}

function horasUteisEntreAntigo(inicio: number, fim: number, cal: Calendario): number {
  if (fim < inicio) throw new RangeError('horasUteisEntre: fim anterior ao início')
  if (fim === inicio) return 0
  if (cal.modo === 'corrido') return (fim - inicio) / MS_HORA
  const d0 = diaLocal(inicio, cal)
  const d1 = diaLocal(fim, cal)
  let ms = 0
  for (let d = d0; d <= d1; d++) {
    if (!ehDiaUtilAntigo(d, cal)) continue
    for (const t of cal.turnos) {
      const a = Math.max(inicio, instanteDe(d, t.inicioMin, cal))
      const b = Math.min(fim, instanteDe(d, t.fimMin, cal))
      if (b > a) ms += b - a
    }
  }
  return ms / MS_HORA
}

function somarHorasUteisAntigo(inicio: number, horas: number, cal: Calendario): number {
  if (horas < 0) throw new RangeError('somarHorasUteis: horas negativas')
  if (horas === 0) return inicio
  if (cal.modo === 'corrido') return inicio + horas * MS_HORA
  let restante = horas * MS_HORA
  let d = diaLocal(inicio, cal)
  for (let guarda = 0; guarda < 100_000; guarda++, d++) {
    if (!ehDiaUtilAntigo(d, cal)) continue
    for (const t of cal.turnos) {
      const ini = Math.max(inicio, instanteDe(d, t.inicioMin, cal))
      const fim = instanteDe(d, t.fimMin, cal)
      if (fim <= ini) continue
      const disp = fim - ini
      if (restante <= disp) return ini + restante
      restante -= disp
    }
  }
  throw new RangeError('somarHorasUteis: horizonte excedido')
}

function mulberry32(semente: number): () => number {
  let a = semente
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const DIA_10000 = diasDesdeCivil(10000, 1, 1)

const calendarios: Record<string, Calendario> = {
  padrao: CALENDARIO_PADRAO,
  corrido: calendarioCorrido(CALENDARIO_PADRAO),
  semFeriados: criarCalendario({ feriados: new Set() }),
  // textos que nunca casam com um dia (data inexistente, sufixo) e um que só casa fora de 0..9999
  estranhos: criarCalendario({
    feriados: new Set([
      ...FERIADOS_NACIONAIS,
      '2026-02-30',
      '2026-01-01T00:00',
      '10000-01-01',
      '2026-1-1',
      'lixo',
    ]),
  }),
  invertido: criarCalendario({
    turnos: [
      { inicioMin: 17 * 60, fimMin: 8 * 60 },
      { inicioMin: 9 * 60, fimMin: 12 * 60 },
    ],
  }),
  foraDeDia: criarCalendario({
    turnos: [
      { inicioMin: -60, fimMin: 120 },
      { inicioMin: 1300, fimMin: 1500 },
    ],
  }),
  sobrepostos: criarCalendario({
    turnos: [
      { inicioMin: 8 * 60, fimMin: 14 * 60 },
      { inicioMin: 12 * 60, fimMin: 18 * 60 },
    ],
  }),
  fusoMais: criarCalendario({ offsetMinutos: 330 }),
  fusoFracionario: criarCalendario({ offsetMinutos: -180.5 }),
  // fração de minuto que não dá milissegundo inteiro: instantes e parcelas deixam de ser inteiros
  fusoFracionarioFino: criarCalendario({ offsetMinutos: -180.0000001 }),
  fusoFracionarioTerco: criarCalendario({ offsetMinutos: 1 / 3 }),
  // textos que não são canônicos mas casam com `isoDeDia` de dias do ano 10000
  extrasNoAno10000: criarCalendario({
    feriados: new Set(['10000-01-03', '10000-01-06', '10000-01-10', '10000-01-14', '9999-12-31']),
  }),
  turnoFracionario: criarCalendario({ turnos: [{ inicioMin: 480.5, fimMin: 1020 }] }),
  turnoDiaInteiro: criarCalendario({ turnos: [{ inicioMin: 0, fimMin: 1440 }] }),
  turnoAlemDoDia: criarCalendario({ turnos: [{ inicioMin: 0, fimMin: 1441 }] }),
  turnoNegativoNoFim: criarCalendario({ turnos: [{ inicioMin: 0, fimMin: -1 }] }),
  semTurnos: criarCalendario({ turnos: [] }),
  fusoLimite: criarCalendario({ offsetMinutos: 1440 }),
  fusoAlemDoLimite: criarCalendario({ offsetMinutos: 1441 }),
  fusoEnorme: criarCalendario({ offsetMinutos: 1e15 }),
  feriadosDensos: criarCalendario({
    feriados: new Set(
      Array.from({ length: 400 }, (_, i) => isoDeDia(diasDesdeCivil(2025, 1, 1) + i * 2)),
    ),
  }),
}

describe('K-174: ehDiaUtil com feriados em número de dia dá o mesmo resultado do código anterior', () => {
  const faixas: [number, number][] = [
    [diasDesdeCivil(2024, 12, 1), diasDesdeCivil(2027, 2, 1)],
    [diasDesdeCivil(1999, 12, 20), diasDesdeCivil(2000, 1, 10)],
    [diasDesdeCivil(9999, 12, 20), diasDesdeCivil(10000, 1, 10)],
  ]
  for (const [nome, cal] of Object.entries(calendarios)) {
    it(`calendário ${nome}: todos os dias das faixas, bit a bit`, () => {
      for (const [de, ate] of faixas) {
        for (let d = de; d <= ate; d++) {
          expect(ehDiaUtil(d, cal)).toBe(ehDiaUtilAntigo(d, cal))
        }
      }
    })
  }

  it('dia fracionário, NaN e infinito seguem o caminho anterior', () => {
    for (const [, cal] of Object.entries(calendarios)) {
      for (const d of [20_000.5, 20_454.25, -0.5, Number.NaN, Number.POSITIVE_INFINITY]) {
        expect(ehDiaUtil(d, cal)).toBe(ehDiaUtilAntigo(d, cal))
      }
    }
  })

  it('o feriado fora de 0..9999 continua valendo e a data inexistente continua sem efeito', () => {
    expect(ehDiaUtil(DIA_10000, calendarios.estranhos as Calendario)).toBe(
      ehDiaUtilAntigo(DIA_10000, calendarios.estranhos as Calendario),
    )
    expect(ehDiaUtil(DIA_10000, calendarios.estranhos as Calendario)).toBe(false)
    // 2026-03-02 (segunda): '2026-02-30' não pode virar feriado em 2 de março
    const segunda = diasDesdeCivil(2026, 3, 2)
    expect(ehDiaUtil(segunda, calendarios.estranhos as Calendario)).toBe(true)
    // 2026-01-01 é feriado nacional (quinta)
    expect(ehDiaUtil(diasDesdeCivil(2026, 1, 1), calendarios.estranhos as Calendario)).toBe(false)
  })
})

const igual = (a: number, b: number) => Object.is(a, b)

describe('K-174 lote 2: horasUteisEntre sem percorrer os dias do meio (Object.is contra o laço antigo)', () => {
  const sorteio = mulberry32(174002)
  const base = diasDesdeCivil(2020, 1, 1) * MS_DIA

  for (const [nome, cal] of Object.entries(calendarios)) {
    it(`calendário ${nome}: meses e anos, d1-d0 em 0, 1 e 2, instantes inteiros e fracionários`, () => {
      for (let i = 0; i < 400; i++) {
        const raw = base + sorteio() * 2500 * MS_DIA
        const fracionario = sorteio() < 0.3
        const inicio = fracionario ? raw : Math.floor(raw)
        const grande = sorteio() < 0.5
        const dur = grande ? sorteio() * 900 * MS_DIA : Math.floor(sorteio() * 4 * MS_DIA)
        const fim = fracionario ? inicio + dur : Math.floor(inicio + dur)
        expect(
          igual(horasUteisEntre(inicio, fim, cal), horasUteisEntreAntigo(inicio, fim, cal)),
        ).toBe(true)
      }
    })
  }

  it('calendário com extras que casam com dias dentro do intervalo (ano 10000)', () => {
    const cal = calendarios.extrasNoAno10000 as Calendario
    const ini0 = diasDesdeCivil(9999, 12, 20)
    for (let a = 0; a < 15; a++) {
      for (let b = a; b < a + 25; b++) {
        const inicio = (ini0 + a) * MS_DIA + 5 * MS_HORA
        const fim = (ini0 + b) * MS_DIA + 14 * MS_HORA
        expect(
          igual(horasUteisEntre(inicio, fim, cal), horasUteisEntreAntigo(inicio, fim, cal)),
        ).toBe(true)
      }
    }
  })

  it('offset fracionário com intervalo que cruza uma mudança de espaçamento dos doubles (2^41, 2^45, 2^52)', () => {
    const r = mulberry32(41)
    const offsets = [-180.0000001, 180.000005, 0.3 / 60000, 0.5 / 60000 + 120, -1439.9999999]
    for (const fronteira of [2 ** 41, 2 ** 45, 2 ** 52]) {
      for (const off of offsets) {
        const cal = criarCalendario({
          offsetMinutos: off,
          turnos: [{ inicioMin: 0, fimMin: 1440 }],
          feriados: new Set(),
        })
        for (let i = 0; i < 40; i++) {
          const inicio = Math.floor(fronteira - r() * 20 * MS_DIA)
          const fim = Math.floor(fronteira + r() * 20 * MS_DIA)
          expect(
            igual(horasUteisEntre(inicio, fim, cal), horasUteisEntreAntigo(inicio, fim, cal)),
          ).toBe(true)
        }
      }
    }
  })

  it('K-502: início fracionário perto de zero e fim longe soma as parcelas em ordem diferente; a condição 2 manda ao laço', () => {
    // Casos construídos (achados por busca, fixos aqui): sem `isSafeInteger` de início e fim o caminho rápido
    // devolvia um valor 1 ulp acima do laço, porque `p0 + dias * msDoDia + p1` arredonda em ordem diferente.
    const cal = criarCalendario({
      offsetMinutos: 0,
      turnos: [{ inicioMin: 0, fimMin: 1440 }],
      feriados: new Set(),
    })
    const casos: Array<[number, number]> = [
      [415778194.30455565, 1700734081172.3044],
      [129244057.0704639, 1700091339108.0706],
    ]
    for (const [inicio, fim] of casos) {
      expect(Number.isSafeInteger(inicio)).toBe(false)
      expect(
        igual(horasUteisEntre(inicio, fim, cal), horasUteisEntreAntigo(inicio, fim, cal)),
      ).toBe(true)
    }
  })

  it('cruza feriado, fim de semana e virada de ano, por dias de início e fim', () => {
    const cal = CALENDARIO_PADRAO
    const ini0 = diasDesdeCivil(2025, 12, 15)
    for (let a = 0; a < 40; a++) {
      for (let b = a; b < a + 40; b++) {
        for (const [ha, hb] of [
          [0, 0],
          [9.5, 16.25],
          [23, 1],
          [8, 17],
        ] as const) {
          const inicio = (ini0 + a) * MS_DIA + ha * MS_HORA + 3 * MS_HORA
          const fim = (ini0 + b) * MS_DIA + hb * MS_HORA + 3 * MS_HORA
          if (fim < inicio) continue
          expect(
            igual(horasUteisEntre(inicio, fim, cal), horasUteisEntreAntigo(inicio, fim, cal)),
          ).toBe(true)
        }
      }
    }
  })

  const turnoCheio = criarCalendario({ turnos: [{ inicioMin: 0, fimMin: 1440 }] })
  const dezDias = 10 * MS_DIA
  const extremos: [string, number, Calendario][] = [
    ['8,64e15', 8.64e15, turnoCheio],
    ['-8,64e15', -8.64e15, turnoCheio],
    ['2^53-1', 2 ** 53 - 1, turnoCheio],
    ['-(2^53-1)', -(2 ** 53 - 1), turnoCheio],
    ['S1 2^60', 2 ** 60, turnoCheio],
    ['S2 1e20', 1e20, turnoCheio],
    ['-1e20', -1e20, turnoCheio],
    ['entre 8,64e15 e 2^53-1', 8.9e15, turnoCheio],
    ['logo acima de 8,64e15', 8.64e15 + 1, turnoCheio],
    [
      'offset 1440',
      8.64e15 - 5 * MS_DIA,
      criarCalendario({ offsetMinutos: 1440, turnos: turnoCheio.turnos }),
    ],
    [
      'offset -1440',
      -8.64e15,
      criarCalendario({ offsetMinutos: -1440, turnos: turnoCheio.turnos }),
    ],
    ['offset 1441', 1e12, criarCalendario({ offsetMinutos: 1441, turnos: turnoCheio.turnos })],
    ['offset -1441', 1e12, criarCalendario({ offsetMinutos: -1441, turnos: turnoCheio.turnos })],
    ['S3 offset 1e15', 1.7e12, criarCalendario({ offsetMinutos: 1e15 })],
    ['offset -1e15', 1.7e12, criarCalendario({ offsetMinutos: -1e15, turnos: turnoCheio.turnos })],
  ]
  for (const [nome, inicio, cal] of extremos) {
    for (const dur of [dezDias, 400 * MS_DIA, 3 * MS_DIA + 1234]) {
      it(`extremo ${nome}, duração ${dur}`, () => {
        for (const ini of [inicio, inicio - dur, inicio - dur / 2]) {
          const fim = ini + dur
          if (fim < ini) continue
          expect(igual(horasUteisEntre(ini, fim, cal), horasUteisEntreAntigo(ini, fim, cal))).toBe(
            true,
          )
        }
      })
    }
  }

  it('S5: fim 9007199222399999 (acima de 8,64e15), offset 1440, turno 0..1440 dá o valor do laço antigo', () => {
    const fim = 9007199222399999
    const inicio = fim - 10 * MS_DIA
    const cal = criarCalendario({
      offsetMinutos: 1440,
      turnos: [{ inicioMin: 0, fimMin: 1440 }],
      feriados: new Set(),
    })
    const esperado = horasUteisEntreAntigo(inicio, fim, cal)
    expect(esperado).toBeLessThan(192)
    expect(igual(horasUteisEntre(inicio, fim, cal), esperado)).toBe(true)
  })

  it('valores extremos sorteados, com intervalo curto', () => {
    const alvos = [8.64e15, -8.64e15, 2 ** 53 - 1, -(2 ** 53 - 1), 2 ** 60, 1e20, -1e20, 8.8e15]
    const offsets = [0, -180, 1440, -1440, 1441, -1441, 1e15, 330]
    const turnos = [
      criarCalendario().turnos,
      [{ inicioMin: 0, fimMin: 1440 }],
      [
        { inicioMin: 0, fimMin: 1440 },
        { inicioMin: 0, fimMin: 1440 },
      ],
    ]
    for (let i = 0; i < 300; i++) {
      const alvo = alvos[Math.floor(sorteio() * alvos.length)] as number
      const cal = criarCalendario({
        offsetMinutos: offsets[Math.floor(sorteio() * offsets.length)] as number,
        turnos: turnos[Math.floor(sorteio() * turnos.length)] as Calendario['turnos'],
        feriados: new Set(),
      })
      const ini = Math.floor(alvo - sorteio() * 600 * MS_DIA)
      const fim = Math.floor(ini + sorteio() * 600 * MS_DIA)
      if (fim < ini) continue
      expect(igual(horasUteisEntre(ini, fim, cal), horasUteisEntreAntigo(ini, fim, cal))).toBe(true)
    }
  })

  it('NaN e infinito seguem o laço', () => {
    expect(Number.isNaN(horasUteisEntre(Number.NaN, 5, CALENDARIO_PADRAO))).toBe(
      Number.isNaN(horasUteisEntreAntigo(Number.NaN, 5, CALENDARIO_PADRAO)),
    )
  })
})

describe('K-174 lote 2: combinarParcelas contra BigInt', () => {
  const MAX = BigInt(Number.MAX_SAFE_INTEGER)
  const confere = (p0: number, dias: number, ms: number, p1: number) => {
    const exato = BigInt(p0) + BigInt(dias) * BigInt(ms) + BigInt(p1)
    const r = combinarParcelas(p0, dias, ms, p1)
    if (exato > MAX) expect(r).toBeUndefined()
    else expect(Object.is(r, Number(exato))).toBe(true)
  }

  it('exato no limite, e undefined acima dele', () => {
    confere(0, 1, 2 ** 53 - 1, 0)
    confere(0, 1, 2 ** 53 - 2, 1)
    confere(1, 1, 2 ** 53 - 2, 0)
    confere(1, 1, 2 ** 53 - 2, 1)
    confere(0, 2, 2 ** 52, 0)
    confere(86_400_000, 104_249_991, 86_400_000, 86_400_000)
    confere(0, 0, 86_400_000, 0)
  })

  it('sorteios em torno de 2^53', () => {
    const r = mulberry32(2053)
    for (let i = 0; i < 3000; i++) {
      const ms = 1 + Math.floor(r() * 8.64e7 * 3)
      const alvo = 2 ** 53 + (r() - 0.5) * 4 * 8.64e7
      const dias = Math.max(0, Math.floor(alvo / ms) + Math.floor((r() - 0.5) * 4))
      confere(Math.floor(r() * 8.64e7), dias, ms, Math.floor(r() * 8.64e7))
    }
  })
})

// turnos que nunca completam horas: a soma estoura o horizonte nos dois códigos
const SEM_SOMA = new Set(['foraDeDia', 'invertido', 'turnoNegativoNoFim', 'semTurnos'])

describe('K-174: horas úteis e soma de horas iguais ao código anterior (Object.is, semente fixa)', () => {
  const sorteio = mulberry32(20261111)
  const base = diasDesdeCivil(2025, 1, 1) * MS_DIA
  const casos = Array.from({ length: 1500 }, () => {
    const fracionario = sorteio() < 0.5
    const raw = base + sorteio() * 800 * MS_DIA
    const inicio = fracionario ? raw : Math.floor(raw / MS_MINUTO) * MS_MINUTO
    const duracao = sorteio() < 0.2 ? sorteio() * MS_DIA : sorteio() * 120 * MS_DIA
    return { inicio, fim: inicio + duracao, horas: sorteio() * 500 }
  })

  for (const [nome, cal] of Object.entries(calendarios)) {
    it(`calendário ${nome}`, () => {
      for (const c of casos) {
        expect(
          Object.is(
            horasUteisEntre(c.inicio, c.fim, cal),
            horasUteisEntreAntigo(c.inicio, c.fim, cal),
          ),
        ).toBe(true)
        expect(Object.is(horasUteisEntre(c.inicio, c.inicio, cal), 0)).toBe(true)
        if (!SEM_SOMA.has(nome)) {
          expect(
            Object.is(
              somarHorasUteis(c.inicio, c.horas, cal),
              somarHorasUteisAntigo(c.inicio, c.horas, cal),
            ),
          ).toBe(true)
        }
      }
    })
  }

  it('diasUteisNoIntervalo coincide com o filtro do código anterior', () => {
    const de = diasDesdeCivil(2025, 12, 20)
    const ate = diasDesdeCivil(2026, 1, 12)
    for (const cal of Object.values(calendarios)) {
      const esperado: number[] = []
      for (let d = de; d <= ate; d++) if (ehDiaUtilAntigo(d, cal)) esperado.push(d)
      expect(diasUteisNoIntervalo(de, ate, cal)).toEqual(esperado)
    }
  })
})

describe('K-174: criarCalendario é dono do seu conjunto de feriados', () => {
  it('mutar o Set de origem depois não muda o calendário nem o resultado de ehDiaUtil', () => {
    const origem = new Set(['2026-03-02'])
    const cal = criarCalendario({ feriados: origem })
    const segunda = diasDesdeCivil(2026, 3, 2)
    expect(ehDiaUtil(segunda, cal)).toBe(false)
    origem.delete('2026-03-02')
    origem.add('2026-03-03')
    expect(cal.feriados).not.toBe(origem)
    expect(cal.feriados.has('2026-03-02')).toBe(true)
    expect(ehDiaUtil(segunda, cal)).toBe(false)
    expect(ehDiaUtil(diasDesdeCivil(2026, 3, 3), cal)).toBe(true)
  })

  it('o calendário corrido reaproveita o mesmo conjunto', () => {
    const cal = criarCalendario({ feriados: new Set(['2026-03-02']) })
    expect(calendarioCorrido(cal).feriados).toBe(cal.feriados)
  })
})
