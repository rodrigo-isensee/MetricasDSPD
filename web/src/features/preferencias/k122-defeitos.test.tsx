import { act, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { fonteDeTeste, ocultarNaSessao, renderizarApp } from '@/test/helpers'

// Pedido 122, E1.4: os dois defeitos da aba Preferências (docs/qa/122-preferencias-reproducao.md, B-122-1 e B-122-2).
// F1b (P5 = 5a): a escolha antiga do navegador não vale mais; o oculto de hoje é o da sessão, feito pelo botão Ocultar.

/** Fonte que conta cada chamada de `obter` por métrica. */
function fonteContada() {
  const chamadas: string[] = []
  const fonte = Object.create(fonteDeTeste, {
    obter: {
      value: (id: string, ...r: unknown[]) => {
        chamadas.push(id)
        return (fonteDeTeste.obter as (...a: unknown[]) => Promise<unknown>).call(
          fonteDeTeste,
          id,
          ...r,
        )
      },
    },
  }) as typeof fonteDeTeste
  return { fonte, chamadas }
}

// Cartões do núcleo que a faixa "Pede atenção" do painel não consulta por conta própria.
// A terceira coluna é a mesma tela com outro filtro: troca que faz os cartões que seguem visíveis pedirem de novo.
const CASOS = [
  [
    'operacional',
    '/operacional?cadencia=semanal',
    '/operacional?cadencia=semanal&periodo=4s',
    'O7',
  ],
  ['tatico', '/tatico', '/tatico?periodo=4s', 'T1'],
  [
    'sustentacao',
    '/operacional?cadencia=sustentacao',
    '/operacional?cadencia=sustentacao&sust_prioridade=p1',
    'S5',
  ],
] as const

describe('B-122-1: métrica do núcleo oculta na sessão não pede dados ao servidor para o seu cartão', () => {
  for (const [painel, rota, rotaOutroPeriodo, codigo] of CASOS) {
    it(`${codigo}: visível pede; oculta na sessão não pede de novo, e a faixa do topo continua na tela`, async () => {
      const visivel = fonteContada()
      const a = renderizarApp(rota, visivel.fonte)
      await screen.findByTestId(`metrica-${codigo}`)
      await waitFor(() => expect(visivel.chamadas).toContain(codigo))
      a.unmount()

      const oculta = fonteContada()
      const { roteador } = renderizarApp(rota, oculta.fonte)
      await screen.findByTestId(`metrica-${codigo}`)
      await ocultarNaSessao({ [painel]: [codigo.toLowerCase()] })
      expect(await screen.findByTestId('faixa-ocultas')).toBeVisible()
      expect(screen.queryByTestId(`marcador-oculta-${codigo}`)).not.toBeInTheDocument()
      // Depois de ocultar, uma troca de filtro faz os outros cartões pedirem de novo: se o oculto fosse pedir, pediria agora.
      const antes = oculta.chamadas.length
      await act(() => roteador.navigate(rotaOutroPeriodo))
      await waitFor(() => expect(oculta.chamadas.length).toBeGreaterThan(antes))
      expect(oculta.chamadas.slice(antes)).not.toContain(codigo)
      expect(screen.getByTestId('faixa-ocultas')).toBeVisible()
    })
  }
})

describe('B-122-2: a faixa do topo conta e diz o mesmo para núcleo e complementar ocultos', () => {
  it('só complementar oculta: não diz "12 de 12 métricas visíveis" junto de "1 métrica oculta"', async () => {
    renderizarApp('/operacional?cadencia=semanal')
    await ocultarNaSessao({ operacional: ['o5'] })
    const faixa = await screen.findByTestId('faixa-ocultas')
    expect(faixa).toHaveTextContent('1 métrica oculta')
    expect(within(faixa).getByTestId('faixa-visiveis')).toHaveTextContent(
      '12 de 12 no painel e 14 de 15 em Mais métricas visíveis',
    )
    expect(faixa).not.toHaveTextContent('12 de 12 métricas visíveis')
  })

  it('núcleo e complementar ocultos: os dois grupos descontam a oculta de cada um', async () => {
    renderizarApp('/operacional?cadencia=semanal')
    await ocultarNaSessao({ operacional: ['o3', 'o5'] })
    const faixa = await screen.findByTestId('faixa-ocultas')
    expect(faixa).toHaveTextContent('2 métricas ocultas')
    expect(within(faixa).getByTestId('faixa-visiveis')).toHaveTextContent(
      '11 de 12 no painel e 14 de 15 em Mais métricas visíveis',
    )
  })

  it('só núcleo oculto: o texto curto de sempre', async () => {
    renderizarApp('/operacional?cadencia=semanal')
    await ocultarNaSessao({ operacional: ['o3'] })
    const faixa = await screen.findByTestId('faixa-ocultas')
    expect(within(faixa).getByTestId('faixa-visiveis')).toHaveTextContent(
      '11 de 12 no painel visíveis',
    )
  })
})
