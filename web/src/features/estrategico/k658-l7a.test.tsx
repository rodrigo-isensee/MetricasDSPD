import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { COMUM, FonteFixa, J } from '@/features/painel/testes/fonteFixa'
import { renderizarApp } from '@/test/helpers'

/**
 * K-658 L7a (regra 4a): o E2 mostra o percentual da categoria e o semáforo de 1 a 19 itens, com o selo e o n do
 * servidor; sem o irmão, só o aviso. O número é o do DTO; o front não calcula.
 */
type Obj = Record<string, unknown>

const segmentos = (n: number, irmao: boolean, nIrmao = n) => [
  {
    categoria: 'Objetivo A',
    tipo: 'objetivo' as const,
    n: n - Math.min(3, n),
    pct: null,
    ...(irmao ? { pctAmostraPequena: { n: nIrmao, valor: 80 } } : {}),
  },
  {
    categoria: 'Fora de objetivo',
    tipo: 'fora-de-objetivo' as const,
    n: Math.min(3, n),
    pct: null,
    ...(irmao ? { pctAmostraPequena: { n: nIrmao, valor: 20 } } : {}),
  },
]

const e2 = (n: number, irmao: boolean, extra: Obj = {}, nIrmao = n) => ({
  ...COMUM,
  base: { n, unidade: 'itens entregues', janela: J },
  trimestres: [
    {
      trimestre: '2026-T1',
      emAndamento: false,
      n,
      segmentos: segmentos(n, irmao, nIrmao),
      evolucaoVinculada: {
        status: 'insuficiente' as const,
        k: n - Math.min(3, n),
        n,
        minimo: 20 as const,
      },
    },
  ],
  evolucaoVinculada: {
    status: 'insuficiente' as const,
    k: n - Math.min(3, n),
    n,
    minimo: 20 as const,
  },
  statusMeta: 'sem-referencia' as const,
  ...extra,
})

const abrir = async (dto: unknown) => {
  renderizarApp('/estrategico', new FonteFixa({ E2: dto }))
  return screen.findByTestId('metrica-E2')
}

describe('K-658 L7a: E2 com 1 a 19 itens', () => {
  it('mostra o percentual da categoria com o selo e o n do servidor', async () => {
    const el = await abrir(e2(12, true))
    const lista = await within(el).findByTestId('e2-sem-percentual')
    expect(lista).toHaveTextContent('1º tri/2026: Objetivo A 80%; Fora de objetivo 20%.')
    expect(within(lista).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 12 itens entregues.',
    )
    expect(lista).not.toHaveTextContent('percentuais indisponíveis')
    // A leitura do cartão não contradiz a lista logo abaixo.
    const leitura = within(el).getByTestId('leitura-E2')
    expect(leitura).toHaveTextContent(
      'Percentuais de amostra pequena, 12 itens entregues: leia como indício.',
    )
    expect(leitura).not.toHaveTextContent('Percentuais indisponíveis')
  })

  it('mostra o semáforo do irmão com o selo', async () => {
    const el = await abrir(
      e2(12, true, { statusMetaAmostraPequena: { n: 12, valor: 'fora' as const } }),
    )
    expect(await within(el).findAllByTestId('selo-amostra-pequena')).toHaveLength(2)
    expect(el).toHaveTextContent('Fora da meta')
    expect(within(el).getByTestId('leitura-E2')).toHaveTextContent(
      'O semáforo é de amostra pequena, sobre a meta de 60%.',
    )
  })

  it.each([
    [1, '1 item entregue'],
    [19, '19 itens entregues'],
  ])('com n = %i: selo e leitura com a contagem certa', async (n, contagem) => {
    const el = await abrir(e2(n, true))
    expect(await within(el).findByTestId('selo-amostra-pequena')).toHaveTextContent(
      `Amostra pequena: ${contagem}.`,
    )
    expect(within(el).getByTestId('leitura-E2')).toHaveTextContent(
      `Percentuais de amostra pequena, ${contagem}: leia como indício.`,
    )
  })

  it('o selo da categoria e o do semáforo mostram o n do irmão, não o da base', async () => {
    const el = await abrir(
      e2(12, true, { statusMetaAmostraPequena: { n: 9, valor: 'fora' as const } }, 9),
    )
    const selos = await within(el).findAllByTestId('selo-amostra-pequena')
    expect(selos).toHaveLength(2)
    expect(selos[0]).toHaveTextContent('Semáforo da meta: amostra pequena, 9 itens entregues.')
    expect(selos[1]).toHaveTextContent('Amostra pequena: 9 itens entregues.')
  })

  it('com n do semáforo diferente do n do número, o selo do semáforo diz a que se refere', async () => {
    const el = await abrir(
      e2(12, true, { statusMetaAmostraPequena: { n: 9, valor: 'fora' as const } }, 12),
    )
    const selos = await within(el).findAllByTestId('selo-amostra-pequena')
    expect(selos).toHaveLength(2)
    expect(
      within(el).getByText(/Semáforo da meta: amostra pequena, 9 itens entregues\./),
    ).toBeInTheDocument()
    expect(within(el).getByText(/^Amostra pequena: 12 itens entregues\./)).toBeInTheDocument()
  })

  it('com o irmão do número grande em 12 e o semáforo em 9, o selo do número diz 12 e o do semáforo diz 9', async () => {
    const el = await abrir(
      e2(
        12,
        true,
        {
          evolucaoVinculadaAmostraPequena: { n: 12, valor: 80 },
          statusMetaAmostraPequena: { n: 9, valor: 'fora' as const },
        },
        12,
      ),
    )
    const kpi = await within(el).findByTestId('e2-kpi')
    expect(kpi).toHaveTextContent('80%')
    const semaforo = within(el).getAllByText(
      /^Semáforo da meta: amostra pequena, 9 itens entregues\./,
    )
    expect(semaforo).toHaveLength(1)
    // O selo do número grande e o da lista de categorias, ambos com o n do irmão (12).
    expect(
      within(el).getAllByText(/^Amostra pequena: 12 itens entregues\./).length,
    ).toBeGreaterThan(0)
    expect(within(el).queryByText(/Semáforo da meta: amostra pequena, 12 /)).not.toBeInTheDocument()
  })

  it('com o n do semáforo igual ao n do irmão do número, um selo só: sem o selo do semáforo', async () => {
    const el = await abrir(
      e2(
        9,
        true,
        {
          evolucaoVinculadaAmostraPequena: { n: 9, valor: 80 },
          statusMetaAmostraPequena: { n: 9, valor: 'fora' as const },
        },
        9,
      ),
    )
    await within(el).findByTestId('e2-kpi')
    expect(within(el).queryByText(/Semáforo da meta: amostra pequena/)).not.toBeInTheDocument()
    expect(within(el).getAllByText(/^Amostra pequena: 9 itens entregues\./).length).toBeGreaterThan(
      0,
    )
    // O semáforo continua explicado na leitura do cartão.
    expect(within(el).getByTestId('leitura-E2')).toHaveTextContent(
      'O semáforo é de amostra pequena, sobre a meta de 60%.',
    )
  })

  it('a leitura usa o n do irmão, o mesmo do selo (CA-K986-3)', async () => {
    const el = await abrir(e2(12, true, {}, 9))
    expect(await within(el).findByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 9 itens entregues.',
    )
    const leitura = within(el).getByTestId('leitura-E2')
    expect(leitura).toHaveTextContent('Percentuais de amostra pequena, 9 itens entregues')
    expect(leitura).not.toHaveTextContent('12 itens')
  })

  it('sem o irmão, só o aviso: sem percentual, sem selo e sem semáforo', async () => {
    const el = await abrir(e2(12, false))
    expect(await within(el).findByTestId('e2-sem-percentual')).toHaveTextContent(
      '1º tri/2026: percentuais indisponíveis: amostra pequena, 12 itens entregues.',
    )
    expect(within(el).queryByTestId('selo-amostra-pequena')).not.toBeInTheDocument()
    expect(el).not.toHaveTextContent(/Dentro da meta|Fora da meta/)
    const leitura = within(el).getByTestId('leitura-E2')
    expect(leitura).toHaveTextContent(
      'Percentuais indisponíveis: amostra pequena, 12 itens entregues.',
    )
    // Sem o semáforo de amostra pequena, a leitura não cita a meta de 60% do semáforo.
    expect(leitura).not.toHaveTextContent('O semáforo é de amostra pequena, sobre a meta de 60%.')
  })

  it('com o status ok, a leitura não traz a frase do semáforo de amostra pequena', async () => {
    const ok = { status: 'ok' as const, k: 30, n: 40, pct: 75, minimo: 20 as const }
    const el = await abrir(e2(40, false, { evolucaoVinculada: ok, statusMeta: 'dentro' as const }))
    const leitura = await within(el).findByTestId('leitura-E2')
    expect(leitura).toHaveTextContent('75% da capacidade de evolução está ligada a um objetivo')
    expect(leitura).not.toHaveTextContent('O semáforo é de amostra pequena, sobre a meta de 60%.')
    expect(within(el).queryByTestId('selo-amostra-pequena')).not.toBeInTheDocument()
  })
})

// A cifra visível do número grande (o texto completo, só para leitores de tela, vem em outro parágrafo).
const cifra = (kpi: HTMLElement) => kpi.querySelector('p[aria-hidden="true"]')

describe('K-986: número grande do E2 abaixo de 20 itens (CA-K986-1, CA-K986-2)', () => {
  const comIrmaoKpi = (n: number, nIrmao = n) =>
    e2(n, true, { evolucaoVinculadaAmostraPequena: { n: nIrmao, valor: 70 } }, nIrmao)

  it.each([
    [1, '1 item entregue', '1 item'],
    [12, '12 itens entregues', '12 itens'],
    [19, '19 itens entregues', '19 itens'],
  ])(
    'CA-K986-1: com n = %i e o irmão, mostra o percentual do servidor e o selo',
    async (n, contagem, curta) => {
      const el = await abrir(comIrmaoKpi(n))
      const kpi = await within(el).findByTestId('e2-kpi')
      expect(cifra(kpi)).toHaveTextContent(/^70%$/)
      expect(kpi).toHaveTextContent(
        `Evolução vinculada a objetivo: 70% (amostra pequena: ${curta})`,
      )
      expect(kpi).not.toHaveTextContent('indisponível')
      // O primeiro selo é o do número grande (o da lista por trimestre vem depois).
      expect((await within(el).findAllByTestId('selo-amostra-pequena'))[0]).toHaveTextContent(
        `Amostra pequena: ${contagem}.`,
      )
      // CA-K986-3: o mesmo n na leitura.
      expect(within(el).getByTestId('leitura-E2')).toHaveTextContent(
        `Amostra pequena, ${contagem}: 70% da capacidade de evolução está ligada a um objetivo. Leia como indício.`,
      )
    },
  )

  it('CA-K986-1: usa o n do irmão, não o da base', async () => {
    const el = await abrir(comIrmaoKpi(12, 9))
    expect(await within(el).findByTestId('e2-kpi')).toHaveTextContent('(amostra pequena: 9 itens)')
    expect((await within(el).findAllByTestId('selo-amostra-pequena'))[0]).toHaveTextContent(
      '9 itens entregues',
    )
  })

  it('CA-K986-2: sem o irmão, traço e texto de indisponível com k de n, sem percentual', async () => {
    const el = await abrir(e2(12, true))
    const kpi = await within(el).findByTestId('e2-kpi')
    expect(kpi).toHaveTextContent('Evolução vinculada indisponível: 9 de 12 itens')
    expect(cifra(kpi)).toHaveTextContent(/^—$/)
    expect(kpi).not.toHaveTextContent('70%')
    expect(kpi).not.toHaveTextContent('amostra pequena:')
  })

  it('com 20 itens ou mais: percentual como está, sem selo de amostra pequena', async () => {
    const ok = { status: 'ok' as const, k: 12, n: 20, pct: 60, minimo: 20 as const }
    const el = await abrir(
      e2(20, false, {
        evolucaoVinculada: ok,
        statusMeta: 'dentro' as const,
        evolucaoVinculadaAmostraPequena: { n: 20, valor: 99 },
      }),
    )
    const kpi = await within(el).findByTestId('e2-kpi')
    expect(cifra(kpi)).toHaveTextContent(/^60%$/)
    expect(kpi).not.toHaveTextContent('99%')
    expect(within(el).queryByTestId('selo-amostra-pequena')).not.toBeInTheDocument()
  })
})
