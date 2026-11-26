import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { CartaoEI, ComposicaoSust } from './components/CartaoEI'
import { fonteDeTeste, renderizarApp, renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'

const URL_DO: Record<string, string> = {
  'EI-FL1': '/operacional?cadencia=semanal',
  'EI-FL2': '/tatico',
  'EI-FL3': '/estrategico',
  'EI-SUST': '/sustentacao',
}

async function pronto(codigo: string, url = URL_DO[codigo] as string) {
  const r = renderizarApp(url)
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return { ...r, el }
}

describe('Espera invisível por nível, segmentada', () => {
  it.each(['FL1', 'FL2', 'FL3', 'SUST'])(
    '%s: o painel traz só a espera invisível do próprio nível, com id de âncora estável',
    async (n) => {
      const { el } = await pronto(`EI-${n}`)
      expect(el).toHaveAttribute('id', `ei-${n.toLowerCase()}`)
      for (const outro of ['FL1', 'FL2', 'FL3', 'SUST'].filter((x) => x !== n))
        expect(screen.queryByTestId(`metrica-EI-${outro}`)).toBeNull()
    },
  )

  it('FL1: abas por tipo, uma por vez, sem aba "Todos"; cada aba tem as duas visões juntas e o índice', async () => {
    const { el, roteador } = await pronto('EI-FL1')
    const abas = within(el).getAllByRole('tab')
    expect(abas.length).toBeGreaterThanOrEqual(5)
    expect(within(el).queryByRole('tab', { name: /todos/i })).toBeNull()
    expect(abas[0]).toHaveAttribute('aria-selected', 'true')
    // mesma aba: cliente e time sempre em par
    expect(within(el).getByTestId('ei-cliente-fl1-incidente')).toBeInTheDocument()
    expect(within(el).getByTestId('ei-time-fl1-incidente')).toBeInTheDocument()
    expect(within(el).getByTestId('ei-indice-fl1-incidente')).toHaveTextContent(
      'Espera invisível: 19%',
    )
    expect(within(el).queryByText('Acima de 50%')).toBeNull()
    expect(within(el).getByTestId('leitura-EI-FL1')).toHaveTextContent(
      /^Incidente: o cliente espera /,
    )
    await userEvent.click(within(el).getByRole('tab', { name: /Requisição/ }))
    expect(roteador.state.location.search).toContain('ei_fl1=requisicao')
    expect(within(el).queryByTestId('ei-indice-fl1-incidente')).toBeNull()
    expect(within(el).getByTestId('ei-indice-fl1-requisicao')).toHaveTextContent('59%')
    // selo com ícone + texto acima de 50%
    expect(within(el).getByText('Acima de 50%')).toBeInTheDocument()
    expect(within(el).getByTestId('ei-segmento-fl1-requisicao')).toHaveTextContent(
      'Visão do cliente',
    )
    expect(within(el).getByTestId('ei-segmento-fl1-requisicao')).toHaveTextContent('Visão do time')
  })

  it('aba com amostra insuficiente continua selecionável: nenhuma das duas visões é publicada', async () => {
    const { el } = await pronto('EI-FL1')
    const aba = within(el).getByRole('tab', { name: /Dívida técnica/ })
    expect(aba).toHaveTextContent('amostra insuficiente')
    await userEvent.click(aba)
    const ins = within(el).getByTestId('amostra-insuficiente-EI-FL1')
    expect(ins).toHaveTextContent(/Amostra pequena: 7 itens/)
    expect(within(el).queryByTestId('ei-cliente-fl1-divida-tecnica')).toBeNull()
    expect(within(el).queryByTestId('ei-time-fl1-divida-tecnica')).toBeNull()
    expect(within(el).queryByTestId('par-indice')).toBeNull()
  })

  it('FL2 e FL3 não segmentam (sem abas); FL3 é um segmento único, sem prefixo nem sufixo de tipo', async () => {
    const { el: fl2, unmount } = await pronto('EI-FL2')
    expect(within(fl2).queryByRole('tablist')).toBeNull()
    expect(within(fl2).getByTestId('ei-indice-fl2')).toHaveTextContent('64%')
    expect(within(fl2).getByTestId('leitura-EI-FL2')).toHaveTextContent(/^O cliente espera /)
    unmount()
    const { el: fl3 } = await pronto('EI-FL3')
    expect(within(fl3).queryByRole('tablist')).toBeNull()
    expect(within(fl3).queryByRole('tab')).toBeNull()
    expect(within(fl3).getByTestId('amostra-insuficiente-EI-FL3')).toBeInTheDocument()
    expect(within(fl3).getByTestId('leitura-EI-FL3')).not.toHaveTextContent(/Todos os projetos:/)
    expect(within(fl3).getByTestId('leitura-EI-FL3')).toHaveTextContent(
      /de 20 projetos mínimos: nenhuma das duas visões é publicada/,
    )
    expect(within(fl3).getByTestId('leitura-EI-FL3')).not.toHaveTextContent(/de 20 itens/)
    expect(within(fl3).queryByText(/·\s*Todos os projetos/)).toBeNull()
    expect(within(fl3).queryByRole('button', { name: /evolução mensal/ })).toBeNull()
  })

  it('Sustentação: abas P1 a P5 em horas úteis, legenda de fonte diferente e sem unidade de dias do fluxo', async () => {
    const { el } = await pronto('EI-SUST')
    const abas = within(el)
      .getAllByRole('tab')
      .map((a) => a.textContent.replace(/\s*\(.*$/, ''))
    expect(abas).toEqual(['P1', 'P2', 'P3', 'P4', 'P5'])
    expect(within(el).getByTestId('ei-fonte-sust')).toHaveTextContent('Fonte diferente (Acelerato)')
    expect(within(el).getByTestId('ei-fonte-sust')).toHaveTextContent('Não comparável')
    await userEvent.click(within(el).getByRole('tab', { name: /^P3/ }))
    expect(within(el).getByTestId('ei-cliente-sust-p3')).toHaveTextContent(/h úteis/)
    expect(within(el).getByTestId('ei-time-sust-p3')).toBeInTheDocument()
    expect(within(el).getByTestId('leitura-EI-SUST')).toHaveTextContent(/^P3: o cliente espera /)
    expect(within(el).getByText('Fonte: Acelerato')).toBeInTheDocument()
    expect(within(el).queryByText('Fonte: BusinessMap')).toBeNull()
  })

  it('Sustentação: a composição mostra chamados, sem etapas, fila inicial, finais e etapas não decididas, em tabela rotulada', async () => {
    const { el } = await pronto('EI-SUST')
    const comp = within(el).getByTestId('ei-composicao-sust')
    const tabela = within(comp).getByRole('table', { name: /Composição da espera invisível/ })
    for (const rotulo of [
      /Chamados na janela/,
      /Sem tempo por etapa/,
      /Fila inicial/,
      /Etapas finais/,
      /Etapas ainda não decididas/,
    ])
      expect(within(tabela).getByRole('rowheader', { name: rotulo })).toBeInTheDocument()
    expect(within(tabela).getByRole('columnheader', { name: 'Horas úteis' })).toBeInTheDocument()
  })

  it('os níveis do BusinessMap não mostram composição da Sustentação', async () => {
    const { el } = await pronto('EI-FL1')
    expect(within(el).queryByTestId('ei-composicao-sust')).toBeNull()
  })

  it('o painel Sustentação traz o cartão compacto, com a aba nomeada no título e o botão de evolução', async () => {
    const { el } = await pronto('EI-SUST', '/sustentacao?ei_sust=p3')
    expect(within(el).getByRole('heading', { level: 3 })).toHaveTextContent(/Sustentação · P3/)
    expect(
      within(el).getByRole('button', { name: 'Ver evolução mensal, Sustentação' }),
    ).toBeInTheDocument()
    expect(within(el).queryByRole('link', { name: /evolução/ })).toBeNull()
  })

  it('"Ver evolução mensal" abre gráfico e tabela no cartão, sem mudar a URL; segundo clique e Esc fecham e devolvem o foco', async () => {
    const { el, roteador } = await pronto('EI-FL1')
    const antes = roteador.state.location.pathname + roteador.state.location.search
    const botao = within(el).getByRole('button', { name: 'Ver evolução mensal, Operacional' })
    expect(botao).toHaveAttribute('aria-expanded', 'false')
    expect(within(el).queryByTestId('tabela-EI-FL1-evolucao')).toBeNull()
    await userEvent.click(botao)
    expect(botao).toHaveAttribute('aria-expanded', 'true')
    expect(botao).toHaveTextContent('Esconder evolução mensal')
    expect(botao).toHaveAttribute('aria-controls', within(el).getByTestId(/^ei-evolucao-/).id)
    await userEvent.click(within(el).getByRole('button', { name: /tabela/i }))
    expect(within(el).getByTestId('tabela-EI-FL1-evolucao')).toBeInTheDocument()
    expect(roteador.state.location.pathname + roteador.state.location.search).toBe(antes)
    await userEvent.click(botao)
    expect(botao).toHaveAttribute('aria-expanded', 'false')
    expect(within(el).queryByTestId(/^ei-evolucao-/)).toBeNull()
    await userEvent.click(botao)
    ;(within(el).getAllByRole('tab')[0] as HTMLElement).focus()
    await userEvent.keyboard('{Escape}')
    expect(botao).toHaveAttribute('aria-expanded', 'false')
    expect(botao).toHaveFocus()
  })

  it('Esc com o foco fora do cartão não fecha o gráfico', async () => {
    const { el } = await pronto('EI-FL1')
    const botao = within(el).getByRole('button', { name: 'Ver evolução mensal, Operacional' })
    await userEvent.click(botao)
    ;(document.activeElement as HTMLElement).blur()
    await userEvent.keyboard('{Escape}')
    expect(botao).toHaveAttribute('aria-expanded', 'true')
  })

  it('aria-controls só existe com o gráfico aberto (nunca aponta para id ausente)', async () => {
    const { el } = await pronto('EI-FL1')
    const botao = within(el).getByRole('button', { name: 'Ver evolução mensal, Operacional' })
    expect(botao).not.toHaveAttribute('aria-controls')
    await userEvent.click(botao)
    expect(botao).toHaveAttribute('aria-controls')
    await userEvent.click(botao)
    expect(botao).not.toHaveAttribute('aria-controls')
  })

  it('Sustentação: o gráfico abre e a tabela equivalente acompanha o cartão', async () => {
    const { el } = await pronto('EI-SUST', '/sustentacao?ei_sust=p3')
    await userEvent.click(
      within(el).getByRole('button', { name: 'Ver evolução mensal, Sustentação' }),
    )
    expect(within(el).getByTestId('ei-evolucao-sust-p3')).toBeInTheDocument()
    await userEvent.click(within(el).getByRole('button', { name: /tabela/i }))
    expect(within(el).getByTestId('tabela-EI-SUST-evolucao')).toBeInTheDocument()
  })

  it('FL2 (sem abas) também abre a evolução mensal no cartão', async () => {
    const { el } = await pronto('EI-FL2')
    await userEvent.click(within(el).getByRole('button', { name: 'Ver evolução mensal, Tático' }))
    expect(within(el).getByTestId('ei-evolucao-fl2')).toBeInTheDocument()
  })

  it('Esc com o gráfico fechado não faz nada; trocar a aba com o gráfico aberto atualiza a URL e o gráfico', async () => {
    const { el, roteador } = await pronto('EI-FL1')
    await userEvent.click(within(el).getAllByRole('tab')[0] as HTMLElement)
    await userEvent.keyboard('{Escape}')
    const botao = within(el).getByRole('button', { name: /Ver evolução mensal/ })
    expect(botao).not.toHaveFocus()
    await userEvent.click(botao)
    const grafico = () => within(el).getByTestId(/^ei-evolucao-/)
    expect(grafico().getAttribute('data-testid')).toBe('ei-evolucao-fl1-incidente')
    await userEvent.click(within(el).getByRole('tab', { name: /Requisição/ }))
    expect(roteador.state.location.search).toContain('ei_fl1=requisicao')
    expect(grafico().getAttribute('data-testid')).toBe('ei-evolucao-fl1-requisicao')
  })

  it('Estratégico, segmento único com amostra suficiente: a leitura avisa que os tipos de projeto estão juntos, sem rótulo de tipo', async () => {
    const dados = await fonteDeTeste.obter('EI_FL1', {
      equipe: [],
      tipo: [],
      sistema: [],
      periodo: { tipo: '12m' },
    })
    const ok = dados.segmentos.find((x) => x.estatistica.status === 'ok')!
    renderizarCartao(
      <CartaoEI
        nivel="FL3"
        periodo={{ tipo: '12m' }}
        q={{
          estado: 'ok',
          dados: {
            ...dados,
            nivel: 'FL3',
            segmentoPor: 'todos',
            segmentos: [{ ...ok, chave: 'todos', rotulo: 'Todos os projetos' }],
          },
          erro: null,
          atualizando: false,
          recarregar: () => undefined,
        }}
      />,
    )
    const leitura = await screen.findByTestId('leitura-EI-FL3')
    expect(leitura).toHaveTextContent(/^O cliente espera /)
    expect(leitura).toHaveTextContent('Todos os tipos de projeto estão juntos.')
    expect(leitura).not.toHaveTextContent(/Todos os projetos:/)
    expect(screen.queryByRole('tablist')).toBeNull()
  })

  it('Estratégico: com série publicável, o gráfico abre, fecha e devolve o foco (o mock do FL3 tem amostra insuficiente)', async () => {
    const dados = await fonteDeTeste.obter('EI_FL1', {
      equipe: [],
      tipo: [],
      sistema: [],
      periodo: { tipo: '12m' },
    })
    renderizarCartao(
      <CartaoEI
        nivel="FL3"
        periodo={{ tipo: '12m' }}
        q={{
          estado: 'ok',
          dados: { ...dados, nivel: 'FL3' },
          erro: null,
          atualizando: false,
          recarregar: () => undefined,
        }}
      />,
    )
    const botao = await screen.findByRole('button', { name: 'Ver evolução mensal, Estratégico' })
    await userEvent.click(botao)
    expect(screen.getByTestId(/^ei-evolucao-/)).toBeInTheDocument()
    expect(botao).toHaveAttribute('aria-expanded', 'true')
    ;(screen.getAllByRole('tab')[0] as HTMLElement).focus()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByTestId(/^ei-evolucao-/)).toBeNull()
    expect(botao).toHaveFocus()
  })
})

describe('Composição da EI_SUST', () => {
  it('lista cada etapa não decidida pelo nome, com chamados e horas úteis', () => {
    render(
      <ComposicaoSust
        c={{
          chamados: 120,
          semEtapas: 3,
          filaInicial: { chamados: 100, horasUteis: 40.5 },
          finais: { chamados: 110, horasUteis: 12 },
          naoDecididas: {
            chamados: 30,
            horasUteis: 75.25,
            etapas: [
              { etapa: 'Aprovação', chamados: 20, horasUteis: 50 },
              { etapa: 'Data Acordada', chamados: 10, horasUteis: 25.25 },
            ],
          },
        }}
      />,
    )
    const linha = (nome: RegExp) => screen.getByRole('rowheader', { name: nome }).closest('tr')!
    expect(within(linha(/Não decidida: Aprovação/)).getAllByRole('cell')[0]).toHaveTextContent('20')
    expect(within(linha(/Não decidida: Data Acordada/)).getAllByRole('cell')[1]).toHaveTextContent(
      '25,25',
    )
    expect(within(linha(/Sem tempo por etapa/)).getAllByRole('cell')[0]).toHaveTextContent('3')
    expect(within(linha(/Etapas finais/)).getAllByRole('cell')[1]).toHaveTextContent('12')
  })
})
