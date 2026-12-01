import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ComposicaoSust } from './components/CartaoEI'
import { fonteDeTeste, renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { NOTAS_EI } from './notas'

afterEach(() => vi.unstubAllEnvs())

async function pronto(
  codigo: string,
  url: string,
  fonte: Parameters<typeof renderizarApp>[1] = fonteDeTeste,
) {
  renderizarApp(url, fonte)
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}

describe('K-705 L3: cartão da EI-SUST em três partes', () => {
  it('mostra as três medianas lado a lado, sem índice, sem barra de par e com o aviso de que não somam', async () => {
    const el = await pronto('EI-SUST', '/sustentacao?ei_sust=p3')
    for (const id of ['ei-fila-inicial-sust-p3', 'ei-time-sust-p3', 'ei-espera-sust-p3'])
      expect(within(el).getByTestId(id)).toHaveTextContent(/\d/)
    expect(within(el).getByTestId('ei-aviso-partes-sust-p3')).toHaveTextContent(
      'Cada número é a mediana da parte; os três não somam o tempo do cliente.',
    )
    expect(within(el).queryByTestId('ei-indice-sust-p3')).toBeNull()
    expect(el.textContent).not.toMatch(/Espera invisível:|fora da nossa gestão|%/)
    expect(within(el).queryByRole('img', { name: /Espera invisível, Sustentação/ })).toBeNull()
    expect(within(el).getByTestId('leitura-EI-SUST')).toHaveTextContent(
      /fila inicial tem mediana de .* espera fora do time, de .*os três não somam/,
    )
  })

  it('o FL1 continua com o índice e a barra de par', async () => {
    const el = await pronto('EI-FL1', '/operacional?cadencia=semanal')
    expect(within(el).getAllByTestId(/^ei-indice-/).length).toBeGreaterThan(0)
    expect(within(el).queryByTestId(/^ei-fila-inicial-/)).toBeNull()
  })

  it('servidor sem os campos novos: só cliente e tempo do time, sem número inventado', async () => {
    const semPartes = new FonteAjustada({
      EI_SUST: (r: {
        segmentos: { estatistica: { valor?: { filaInicial?: number; espera?: number } } }[]
      }) =>
        r.segmentos.forEach((s) => {
          delete s.estatistica.valor?.filaInicial
          delete s.estatistica.valor?.espera
        }),
    })
    const el = await pronto('EI-SUST', '/sustentacao?ei_sust=p3', semPartes)
    expect(within(el).getByTestId('ei-time-sust-p3')).toBeInTheDocument()
    expect(within(el).queryByTestId('ei-fila-inicial-sust-p3')).toBeNull()
    expect(within(el).queryByTestId('ei-espera-sust-p3')).toBeNull()
    expect(within(el).getByTestId('leitura-EI-SUST')).not.toHaveTextContent(/fila inicial tem/)
  })

  it('abaixo de 20 chamados não há número das partes, só o aviso de amostra', async () => {
    const pequena = new FonteAjustada({
      EI_SUST: (r: { segmentos: { estatistica: unknown }[] }) =>
        r.segmentos.forEach((s) => {
          s.estatistica = {
            status: 'insuficiente',
            n: 12,
            minimo: 20,
            janela: { inicio: '2026-07-18', fim: '2026-10-09' },
          }
        }),
    })
    const el = await pronto('EI-SUST', '/sustentacao?ei_sust=p3', pequena)
    expect(within(el).queryByTestId('ei-fila-inicial-sust-p3')).toBeNull()
    expect(within(el).queryByTestId('ei-espera-sust-p3')).toBeNull()
    expect(within(el).queryByTestId('ei-time-sust-p3')).toBeNull()
  })

  it('o gráfico traz as quatro linhas e a marca da versão do critério', async () => {
    vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada')
    const comMarca = new FonteAjustada({
      EI_SUST: (r: {
        criterios: { serie: unknown[] }
        segmentos: { serie: { mes: string }[] }[]
      }) => {
        const mes = r.segmentos[0]?.serie.at(-2)?.mes ?? '2026-09'
        r.criterios.serie = [
          {
            id: '118:EI_SUST-tres-partes',
            data: `${mes}-15`,
            descricao: 'EI_SUST em três partes: fila inicial, tempo do time e espera fora do time',
          },
        ]
      },
    })
    const el = await pronto('EI-SUST', '/sustentacao?ei_sust=p3', comMarca)
    await userEvent.click(
      within(el).getByRole('button', { name: 'Ver evolução mensal, Sustentação' }),
    )
    const grafico = within(el).getByTestId('ei-evolucao-sust-p3')
    for (const rotulo of [
      'Visão do cliente',
      'Fila inicial (do time)',
      'Tempo do time',
      'Espera fora do time',
    ])
      expect(grafico.textContent).toContain(rotulo)
    expect(grafico.textContent).toMatch(/três partes/)
  })
})

describe('K-705 L3: composição e Como ler', () => {
  const composicao = {
    chamados: 120,
    semEtapas: 3,
    filaInicial: { chamados: 100, horasUteis: 40.5 },
    time: { chamados: 118, horasUteis: 300 },
    espera: { chamados: 90, horasUteis: 210.25 },
    semTempoDoTime: 7,
    finais: { chamados: 110, horasUteis: 12 },
    naoDecididas: { chamados: 0, horasUteis: 0, etapas: [] },
  }

  it('traz as linhas do plano, com os chamados sem tempo do time só em contagem', () => {
    render(<ComposicaoSust c={composicao} />)
    const linha = (nome: string) => screen.getByRole('rowheader', { name: nome }).closest('tr')!
    expect(
      within(linha('Fila inicial (do time, antes do atendimento)')).getAllByRole('cell')[1],
    ).toHaveTextContent('40,5')
    expect(within(linha('Tempo do time')).getAllByRole('cell')[0]).toHaveTextContent('118')
    expect(within(linha('Espera fora do time')).getAllByRole('cell')[1]).toHaveTextContent('210,25')
    const sem = within(linha('Chamados sem tempo do time')).getAllByRole('cell')
    expect(sem[0]).toHaveTextContent('7')
    expect(sem[1]).toHaveTextContent('—')
  })

  it('sem os campos novos do servidor, as linhas novas não aparecem', () => {
    const { time: _t, espera: _e, semTempoDoTime: _s, ...antiga } = composicao
    render(<ComposicaoSust c={antiga} />)
    expect(screen.queryByRole('rowheader', { name: 'Tempo do time' })).toBeNull()
    expect(screen.queryByRole('rowheader', { name: 'Chamados sem tempo do time' })).toBeNull()
    expect(screen.getByRole('rowheader', { name: /Fila inicial/ })).toBeInTheDocument()
  })

  it('o Como ler avisa que as três medianas não somam e não fala de índice nem de 50%', () => {
    expect(NOTAS_EI.SUST.comoLer).toMatch(/mediana da sua parte/)
    expect(NOTAS_EI.SUST.comoLer).toMatch(/não somam o tempo do cliente/)
    for (const campo of ['comoLer', 'comoSeCalcula', 'cuidados', 'oQueE', 'meta'] as const)
      expect(NOTAS_EI.SUST[campo]).not.toMatch(/50%|fora da nossa gestão|Índice =/)
  })
})
