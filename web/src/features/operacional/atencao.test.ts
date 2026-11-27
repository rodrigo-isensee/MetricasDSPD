import { describe, expect, it } from 'vitest'
import {
  contarAvaliadasS1,
  contarAvaliadasS2,
  contarForaS1,
  contarForaS2,
  itensDiaria,
  itensSemanal,
  lacunasSemanal,
  prioridadesPequenasS2,
  itensSustentacao,
} from './atencao'

const cel = (ok: boolean, meta: 'dentro' | 'fora' | 'sem-referencia') => ({
  taxa: ok
    ? { status: 'ok' as const, k: 20, n: 25, pct: 80 }
    : { status: 'insuficiente' as const, k: 1, n: 5, minimo: 20 as const },
  statusMeta: meta,
})
const s2 = (...ps: [boolean, 'dentro' | 'fora' | 'sem-referencia'][]) =>
  ({
    prioridades: ps.map(([ok, meta], i) => ({
      prioridade: `P${i + 1}`,
      primeiroAtendimento: cel(ok, ok ? 'dentro' : 'sem-referencia'),
      restauracao: cel(ok, meta),
    })),
  }) as never
const s1 = (...ps: ['dentro' | 'fora' | 'sem-referencia', boolean][]) =>
  ({
    prioridades: ps.map(([meta, ok], i) => ({
      prioridade: `P${i + 1}`,
      restauracao: {
        statusMeta: meta,
        estatistica: ok ? { status: 'ok' } : { status: 'insuficiente' },
      },
    })),
  }) as never

describe('atencao.ts: Diária', () => {
  it('sem dados, nada', () => expect(itensDiaria(undefined, undefined, undefined)).toEqual([]))
  it('O2 acima do P95, bloqueados e WIP acima do limite, com o plural certo', () => {
    const itens = itensDiaria(
      { acimaP95: 1 } as never,
      { itens: [1, 2] } as never,
      { hoje: { acimaDoLimite: 3 } } as never,
    )
    expect(itens.map((i) => [i.id, i.para, i.texto])).toEqual([
      [
        'o2',
        '#o2',
        '1 item em andamento há mais tempo que 95 de cada 100 itens parecidos já entregues',
      ],
      ['bloqueados', '#bloqueados', '2 itens bloqueados (parados por um impedimento)'],
      ['o1', '#o1', '3 itens em andamento além do limite combinado'],
    ])
    expect(itensDiaria({ acimaP95: 4 } as never, undefined, undefined)[0]?.texto).toBe(
      '4 itens em andamento há mais tempo que 95 de cada 100 itens parecidos já entregues',
    )
    expect(
      itensDiaria(
        { acimaP95: 0 } as never,
        { itens: [] } as never,
        { hoje: { acimaDoLimite: 0 } } as never,
      ),
    ).toEqual([])
  })
})

describe('atencao.ts: Semanal', () => {
  it('sem dados, nada', () => expect(itensSemanal(undefined, undefined, undefined)).toEqual([]))
  it('P85 que subiu por tipo, backlog parado e vencidos por causa interna', () => {
    const o3 = {
      classes: [
        { tipo: 'Melhoria', variacaoP85: { status: 'ok', variacaoPct: 12.4 } },
        { tipo: 'Bug', variacaoP85: { status: 'ok', variacaoPct: -3 } },
        { tipo: 'X', variacaoP85: { status: 'indisponivel', variacaoPct: null } },
        { tipo: 'Y', variacaoP85: { status: 'ok', variacaoPct: null } },
      ],
    } as never
    const itens = itensSemanal(
      o3,
      { acimaDe180: { time: 1 } } as never,
      { vencidosCausaInterna: 2 } as never,
    )
    expect(itens.map((i) => i.texto)).toEqual([
      'O prazo seguro de entrega aumentou: Melhoria (+12% em relação às 12 semanas anteriores)',
      '1 item esperando no backlog há mais de 180 dias',
      '2 itens atrasados por causa interna',
    ])
    expect(
      itensSemanal(
        undefined,
        { acimaDe180: { time: 5 } } as never,
        { vencidosCausaInterna: 1 } as never,
      ).map((i) => i.texto),
    ).toEqual([
      '5 itens esperando no backlog há mais de 180 dias',
      '1 item atrasado por causa interna',
    ])
  })

  it('o item dos vencidos por causa interna é do O12 e leva a #o12', () => {
    const itens = itensSemanal(undefined, undefined, { vencidosCausaInterna: 2 } as never)
    expect(itens).toHaveLength(1)
    expect(itens[0]).toMatchObject({ id: 'o12', codigo: 'O12', para: '#o12' })
    expect(itensSemanal(undefined, undefined, { vencidosCausaInterna: 0 } as never)).toEqual([])
  })
})

describe('atencao.ts: S2 pela 11a (amostra pequena)', () => {
  const pequena = (n: number, valor: 'dentro' | 'fora') => ({
    taxa: { status: 'insuficiente' as const, k: 1, n, minimo: 20 as const, pct: 50 },
    statusMeta: 'sem-referencia' as const,
    statusMetaAmostraPequena: { n, valor },
  })
  const dados = {
    prioridades: [
      {
        prioridade: 'P2',
        primeiroAtendimento: pequena(4, 'fora'),
        restauracao: pequena(4, 'dentro'),
      },
      {
        prioridade: 'P1',
        primeiroAtendimento: pequena(9, 'dentro'),
        restauracao: pequena(9, 'dentro'),
      },
    ],
  } as never as { prioridades: never }
  it('conta a prioridade de amostra pequena em m e em k, e lista as pequenas em ordem P1 a P5', () => {
    expect(contarAvaliadasS2(dados.prioridades)).toBe(2)
    expect(contarForaS2(dados.prioridades)).toBe(1)
    expect(prioridadesPequenasS2(dados.prioridades)).toEqual([
      { prioridade: 'P1', n: 9 },
      { prioridade: 'P2', n: 4 },
    ])
  })
  it('caso misto: célula grande dentro e pequena fora na mesma prioridade conta em k e em p', () => {
    const grande = {
      taxa: { status: 'ok' as const, k: 24, n: 25, pct: 96 },
      statusMeta: 'dentro' as const,
    }
    const misto = [
      { prioridade: 'P2', primeiroAtendimento: grande, restauracao: pequena(6, 'fora') },
    ] as never
    expect(contarAvaliadasS2(misto)).toBe(1)
    expect(contarForaS2(misto)).toBe(1)
    expect(prioridadesPequenasS2(misto)).toEqual([{ prioridade: 'P2', n: 6 }])
  })
  it('Pede atenção da Sustentação entra com o aviso de amostra pequena no item', () => {
    expect(itensSustentacao(dados as never, undefined).map((i) => i.texto)).toEqual([
      'Em 1 prioridade, menos de 90% dos chamados cumprem o prazo (amostra pequena em 1)',
    ])
  })
})

describe('atencao.ts: Sustentação e contagens', () => {
  it('sem dados as contagens são zero', () => {
    expect(contarForaS2(undefined)).toBe(0)
    expect(contarAvaliadasS2(undefined)).toBe(0)
    expect(contarForaS1(undefined)).toBe(0)
    expect(contarAvaliadasS1(undefined)).toBe(0)
    expect(itensSustentacao(undefined, undefined)).toEqual([])
  })
  it('conta prioridades fora (S2: qualquer das duas células) e avaliadas (taxa publicada)', () => {
    const d = s2([true, 'fora'], [true, 'dentro'], [false, 'sem-referencia'], [true, 'fora'])
    expect(contarForaS2((d as { prioridades: never }).prioridades)).toBe(2)
    expect(contarAvaliadasS2((d as { prioridades: never }).prioridades)).toBe(3)
    const primeiro = {
      prioridades: [
        {
          prioridade: 'P1',
          primeiroAtendimento: cel(true, 'fora'),
          restauracao: cel(false, 'sem-referencia'),
        },
      ],
    }
    expect(contarForaS2(primeiro.prioridades as never)).toBe(1)
    expect(contarAvaliadasS2(primeiro.prioridades as never)).toBe(1)
  })
  it('S1: fora do alvo e com mediana publicada', () => {
    const d = s1(['fora', true], ['dentro', true], ['sem-referencia', false])
    expect(contarForaS1((d as { prioridades: never }).prioridades)).toBe(1)
    expect(contarAvaliadasS1((d as { prioridades: never }).prioridades)).toBe(2)
  })
  it('itens "Pede atenção" da Sustentação, com o singular e o plural', () => {
    const a = itensSustentacao(s2([true, 'fora']), s1(['fora', true], ['fora', true]))
    expect(a.map((i) => [i.id, i.para, i.texto])).toEqual([
      ['s2', '#s2', 'Em 1 prioridade, menos de 90% dos chamados cumprem o prazo'],
      [
        's1',
        '#s1',
        'Em 2 prioridades, metade ou mais dos chamados leva mais que o prazo combinado para a restauração',
      ],
    ])
    expect(itensSustentacao(s2([true, 'dentro']), s1(['dentro', true]))).toEqual([])
  })
})

describe('099 (CA-O12-4): vencidos por causa interna sem dado real', () => {
  it('nulo não gera o item e a lacuna do O12 é dita no lugar dele', () => {
    const o12 = { vencidosCausaInterna: null } as never
    expect(itensSemanal(undefined, undefined, o12)).toEqual([])
    expect(lacunasSemanal(o12)).toEqual([
      'O12: vencidos por causa interna sem dado real (aguardando o campo de responsabilidade do atraso).',
    ])
  })
  it('com o campo (futuro) não há lacuna e o item volta', () => {
    const o12 = { vencidosCausaInterna: 2 } as never
    expect(lacunasSemanal(o12)).toEqual([])
    expect(itensSemanal(undefined, undefined, o12)).toHaveLength(1)
    expect(lacunasSemanal(undefined)).toEqual([])
  })
})
