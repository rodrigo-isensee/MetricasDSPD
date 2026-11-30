import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import {
  cartoesDoPainel,
  type FiltrosDe,
  type MarcacaoExibicao,
  type MetricaId,
  type ResultadoDe,
} from '@metricas-dspd/contratos'
import { Provedores } from '@/app/App'
import { criarRoteadorMemoria } from '@/app/router'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { ProvedorExibicao } from '@/features/exibicao'
import { MockFonteExibicao } from '@/features/exibicao/MockFonteExibicao'
import { ocultarNaSessao } from '@/test/helpers'

/** F7a do 122: Métricas complementares e o bloco "no painel" pelo lugar (P4 = 4a) e "Mostrar nesta visita" (P6 = 6a). */
class FonteContadora extends MockFonteMetricas {
  readonly chamadas: MetricaId[] = []
  constructor() {
    super({ latenciaMs: 0 })
  }
  override async obter<K extends MetricaId>(id: K, filtros: FiltrosDe<K>): Promise<ResultadoDe<K>> {
    this.chamadas.push(id)
    return super.obter(id, filtros)
  }
}

const marcacao = (tatico: {
  lugar?: Record<string, 'painel' | 'complementares'>
  desabilitar?: string[]
}): MarcacaoExibicao => ({
  versao: 2,
  revisao: 1,
  atualizadoEm: '2026-11-28T10:00:00.000Z',
  paineis: { tatico: { lugar: tatico.lugar ?? {}, desabilitar: tatico.desabilitar ?? [] } },
})

function montar(
  fonte: MockFonteMetricas,
  exibicao: MarcacaoExibicao,
  guarda: { getItem: (k: string) => string | null; setItem: (k: string, v: string) => void } = {
    getItem: () => null,
    setItem: () => undefined,
  },
) {
  const roteador = criarRoteadorMemoria(['/tatico'])
  return render(
    <Provedores fonte={fonte}>
      <ProvedorExibicao fonte={new MockFonteExibicao(exibicao)} armazenamento={guarda}>
        <RouterProvider router={roteador} />
      </ProvedorExibicao>
    </Provedores>,
  )
}

const abrirMaisMetricas = () =>
  userEvent.click(within(screen.getByTestId('mais-metricas')).getByText(/Mais métricas/))
const noPainel = (id: string) => {
  const bloco = document.getElementById('complementares-no-painel')
  return bloco ? within(bloco).queryByTestId(`metrica-${id}`) : null
}

describe('Tático: complementares pelo lugar (F7a do 122)', () => {
  it('complementar posta no painel aparece no painel (consulta na carga) e some dos complementares', async () => {
    const fonte = new FonteContadora()
    montar(fonte, marcacao({ lugar: { t11: 'painel' } }))
    await waitFor(() => expect(noPainel('T11')).toBeInTheDocument())
    expect(fonte.chamadas).toContain('T11')
    await abrirMaisMetricas()
    const mais = screen.getByTestId('mais-metricas')
    expect(within(mais).queryByTestId('metrica-T11')).not.toBeInTheDocument()
    expect(within(mais).getByTestId('metrica-T10')).toBeInTheDocument()
  })

  it('métrica do painel posta nos complementares aparece lá e não no painel', async () => {
    const fonte = new FonteContadora()
    montar(fonte, marcacao({ lugar: { t7: 'complementares' } }))
    await screen.findByTestId('metrica-T2')
    expect(screen.queryByTestId('metrica-T7')).not.toBeInTheDocument()
    await abrirMaisMetricas()
    expect(
      await within(screen.getByTestId('mais-metricas')).findByTestId('metrica-T7'),
    ).toBeInTheDocument()
  })

  it('sem marcação o bloco no painel não existe e as complementares ficam recolhidas', async () => {
    const fonte = new FonteContadora()
    montar(fonte, marcacao({}))
    await screen.findByTestId('metrica-T2')
    expect(document.getElementById('complementares-no-painel')).toBeNull()
    expect(fonte.chamadas).not.toContain('T11')
  })

  it('desabilitada não monta em lugar nenhum, nem consulta, nos dois lugares', async () => {
    const fonte = new FonteContadora()
    montar(fonte, marcacao({ desabilitar: ['t11', 't10'], lugar: { t11: 'painel' } }))
    await screen.findByTestId('metrica-T2')
    await abrirMaisMetricas()
    await within(screen.getByTestId('mais-metricas')).findByTestId('metrica-T12')
    expect(screen.queryByTestId('metrica-T11')).not.toBeInTheDocument()
    expect(screen.queryByTestId('metrica-T10')).not.toBeInTheDocument()
    expect(fonte.chamadas).not.toContain('T11')
    expect(fonte.chamadas).not.toContain('T10')
  })

  it('P6 = 6a: "Mostrar nesta visita" monta a desabilitada só naquela visita, no painel e nos complementares', async () => {
    const fonte = new FonteContadora()
    montar(fonte, marcacao({ desabilitar: ['t11', 't10'], lugar: { t11: 'painel' } }))
    await screen.findByTestId('metrica-T2')
    // No painel: o marcador oferece o botão e só o clique monta e consulta.
    const botaoPainel = await screen.findByRole('button', {
      name: /^Mostrar nesta visita: .*T11/,
    })
    expect(fonte.chamadas).not.toContain('T11')
    await userEvent.click(botaoPainel)
    await waitFor(() => expect(noPainel('T11')).toBeInTheDocument())
    expect(fonte.chamadas).toContain('T11')
    // Nos complementares: idem.
    await abrirMaisMetricas()
    await userEvent.click(
      await screen.findByRole('button', { name: /^Mostrar nesta visita: .*T10/ }),
    )
    expect(
      await within(screen.getByTestId('mais-metricas')).findByTestId('metrica-T10'),
    ).toBeInTheDocument()
  })
  it('P6 = 6a: "Mostrar nesta visita" não grava nada e some ao recarregar', async () => {
    const mapa = new Map<string, string>()
    const guarda = {
      getItem: (k: string) => mapa.get(k) ?? null,
      setItem: (k: string, v: string) => void mapa.set(k, v),
    }
    const exibicao = marcacao({ desabilitar: ['t11'], lugar: { t11: 'painel' } })
    const primeira = montar(new FonteContadora(), exibicao, guarda)
    const botao = () => screen.findByRole('button', { name: /^Mostrar nesta visita: .*T11/ })
    await botao()
    const antes = JSON.stringify([...mapa])
    await userEvent.click(await botao())
    await waitFor(() => expect(noPainel('T11')).toBeInTheDocument())
    primeira.unmount()
    montar(new FonteContadora(), exibicao, guarda)
    expect(await botao()).toBeInTheDocument()
    expect(noPainel('T11')).toBeNull()
    expect(JSON.stringify([...mapa])).toBe(antes)
  })

  it('E1.93 A1 da UX: o nome do botão contém "Mostrar nesta visita" contíguo e o título do bloco é "Métricas extras no painel"', async () => {
    montar(new FonteContadora(), marcacao({ desabilitar: ['t11'], lugar: { t11: 'painel' } }))
    const botao = await screen.findByRole('button', { name: /Mostrar nesta visita/ })
    expect(botao).toHaveAccessibleName(/^Mostrar nesta visita: .*T11/)
    expect(botao).toHaveTextContent('Mostrar nesta visita')
    expect(screen.getByRole('heading', { name: /T11.*· desabilitada para todos/ })).toBeVisible()
    const bloco = document.getElementById('complementares-no-painel')
    expect(bloco).not.toBeNull()
    expect(
      within(bloco as HTMLElement).getByRole('heading', { name: 'Métricas extras no painel' }),
    ).toBeVisible()
  })

  it('E1.93 A2 da UX: depois do clique o foco vai ao título do cartão que apareceu', async () => {
    montar(new FonteContadora(), marcacao({ desabilitar: ['t11'], lugar: { t11: 'painel' } }))
    await userEvent.click(await screen.findByRole('button', { name: /Mostrar nesta visita/ }))
    const cartao = await screen.findByTestId('metrica-T11')
    await waitFor(() => expect(within(cartao).getByRole('heading', { level: 3 })).toHaveFocus())
  })
})

describe('Tático: com "Mostrar marcadores" desligado (E1.93, A1 e A3 do review)', () => {
  const CHAVE_MARCADORES = 'metricas-dspd:marcadores-ocultas:v1'
  afterEach(() => window.localStorage.clear())
  const complementares = () =>
    cartoesDoPainel('tatico')
      .filter((c) => c.grupo === 'complementar')
      .map((c) => c.id)

  it('A1: a desabilitada não deixa marcador nem botão, no painel e nos complementares', async () => {
    window.localStorage.setItem(CHAVE_MARCADORES, 'esconder')
    montar(
      new FonteContadora(),
      marcacao({ desabilitar: ['t11', 't10'], lugar: { t11: 'painel' } }),
    )
    await screen.findByTestId('metrica-T2')
    await abrirMaisMetricas()
    await within(screen.getByTestId('mais-metricas')).findByTestId('metrica-T12')
    expect(screen.queryByRole('button', { name: /Mostrar nesta visita/ })).toBeNull()
    expect(screen.queryByText(/desabilitada para todos/)).toBeNull()
    expect(screen.queryByTestId('metrica-T10')).toBeNull()
    expect(screen.queryByTestId('metrica-T11')).toBeNull()
  })

  it('A3: tudo desabilitado para todos não vira escolha da pessoa no texto da seção', async () => {
    window.localStorage.setItem(CHAVE_MARCADORES, 'esconder')
    const todas = complementares()
    montar(new FonteContadora(), marcacao({ desabilitar: todas }))
    const aviso = await screen.findByTestId('mais-metricas-ocultas')
    expect(aviso).toHaveTextContent(`${todas.length} desabilitadas para todos.`)
    expect(aviso).not.toHaveTextContent('preferências')
  })

  it('A3: com uma oculta pela pessoa, o texto separa as duas contagens', async () => {
    window.localStorage.setItem(CHAVE_MARCADORES, 'esconder')
    const [primeira, ...resto] = complementares()
    montar(new FonteContadora(), marcacao({ desabilitar: resto }))
    // F1b do 122: a v1 guardada no navegador não decide mais o que fica oculto; a pessoa oculta pela própria tela.
    await ocultarNaSessao({ tatico: [primeira as string] })
    const aviso = await screen.findByTestId('mais-metricas-ocultas')
    expect(aviso).toHaveTextContent(
      `1 complementar oculta pelas suas preferências. ${resto.length} desabilitadas para todos.`,
    )
  })
})
