import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { CartaoEI, ComposicaoSust } from './components/CartaoEI'
import { fonteDeTeste, renderizarApp, renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { NOTAS_EI } from './notas'
import { BlocoNota } from '@/components/ui'
import { entradaDoCatalogo } from '@/content/catalogo-metricas'

const URL_DO: Record<string, string> = {
  'EI-FL1': '/operacional?cadencia=semanal',
  'EI-FL2': '/tatico',
  'EI-FL3': '/estrategico',
  'EI-SUST': '/sustentacao',
}

/** K-658 L13: o mock já traz o valor do envelope de 1 a 19; estes testes cobrem o ramo sem o valor (só o aviso). */
const semValorDoEnvelope = (r: {
  segmentos: {
    estatistica: { valor?: unknown }
    serie: { medianasAmostraPequena?: unknown }[]
  }[]
}) =>
  r.segmentos.forEach((s) => {
    delete s.estatistica.valor
    s.serie.forEach((p) => delete p.medianasAmostraPequena)
  })
const FONTE_SEM_VALOR = new FonteAjustada({
  EI_FL1: semValorDoEnvelope,
  EI_FL3: semValorDoEnvelope,
})

async function pronto(
  codigo: string,
  url = URL_DO[codigo] as string,
  fonte: Parameters<typeof renderizarApp>[1] = fonteDeTeste,
) {
  const r = renderizarApp(url, fonte)
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return { ...r, el }
}

describe('EI-FL1: textos novos (spec 113, parte 1)', () => {
  it('a pergunta do catálogo e o subtítulo do cartão são os novos', async () => {
    const { el } = await pronto('EI-FL1')
    expect(el).toHaveTextContent(
      'Parte do tempo entre a criação e a entrega em que a demanda ainda não estava com o time.',
    )
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Quanto tempo uma demanda espera até o time assumi-la?',
      }),
    ).toBeInTheDocument()
  })

  it('FL2, FL3 e SUST mantêm a pergunta e a leitura de hoje', async () => {
    const { el } = await pronto('EI-FL2')
    expect(el).toHaveTextContent('fora do período em que estávamos efetivamente trabalhando')
    expect(within(el).getByTestId('leitura-EI-FL2')).toHaveTextContent(/^O cliente espera /)
  })

  it('o Como ler do FL1 é próprio, com o exemplo de 20, 15 e 5 dias úteis; o do FL2 não muda', () => {
    expect(NOTAS_EI.FL1.comoLer).toContain('20 dias úteis')
    expect(NOTAS_EI.FL1.comoLer).toContain('de cada 100 dias úteis da demanda, 25 foram de espera')
    expect(NOTAS_EI.FL1.comoSeCalcula).toContain('coluna de compromisso')
    expect(NOTAS_EI.FL1.meta).toBe('Reduzir; acima de 50% a discussão é de fila.')
    expect(NOTAS_EI.FL2.comoLer).not.toContain('20 dias úteis')
    expect(NOTAS_EI.FL2.oQueE).toContain('o tempo que o cliente sente')
  })
})

describe('EI-SUST sem a frase de fora da gestão (118 K-717)', () => {
  it('a leitura da SUST não traz a frase nem a meta de 50%; FL2 mantém a frase', async () => {
    const sust = await pronto('EI-SUST', '/sustentacao?ei_sust=p3')
    const leitura = within(sust.el).getByTestId('leitura-EI-SUST')
    expect(leitura).toHaveTextContent(/o time tem o pedido por/)
    expect(leitura).not.toHaveTextContent(/fora da nossa gestão/)
    expect(leitura).not.toHaveTextContent(/discussão é de fila/)
    expect(NOTAS_EI.SUST.meta).not.toMatch(/50%/)
    expect(NOTAS_EI.SUST.comoLer).not.toMatch(/50%/)
    expect(entradaDoCatalogo('EI_SUST').meta).not.toMatch(/50%/)
    sust.unmount()
    const fl2 = await pronto('EI-FL2')
    expect(within(fl2.el).getByTestId('leitura-EI-FL2')).toHaveTextContent(
      /do tempo do solicitante acontece fora da nossa gestão/,
    )
    expect(NOTAS_EI.FL2.meta).toMatch(/50%/)
  })

  it('a seção da SUST tem o título neutro e o oQueE sem "fora"; FL2 e FL3 mantêm o título', async () => {
    const sust = await pronto('EI-SUST', '/sustentacao?ei_sust=p3')
    expect(
      screen.getByRole('heading', { name: 'Quanto do tempo do chamado fica parado em espera?' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /fora da nossa gestão/ })).toBeNull()
    expect(NOTAS_EI.SUST.oQueE).not.toMatch(/fora do trabalho/)
    sust.unmount()
    await pronto('EI-FL2')
    expect(
      screen.getByRole('heading', {
        name: 'Quanto do tempo do solicitante fica fora da nossa gestão?',
      }),
    ).toBeInTheDocument()
  })
})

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
      'Espera invisível, parte do tempo total que foi espera antes do compromisso: 19%',
    )
    expect(within(el).getByTestId('ei-cliente-fl1-incidente')).toHaveTextContent(
      'Visão do cliente: criação até a entrega (dias úteis)',
    )
    expect(within(el).getByTestId('ei-time-fl1-incidente')).toHaveTextContent(
      'Visão do time: compromisso até a entrega (dias úteis)',
    )
    expect(within(el).getByTestId('ei-indice-fl1-incidente')).toHaveTextContent(
      'Espera invisível: parte do tempo total da demanda',
    )
    expect(within(el).queryByText('Acima de 50%')).toBeNull()
    expect(within(el).getByTestId('leitura-EI-FL1')).toHaveTextContent(
      /^Incidente: Uma demanda típica \(P50\) leva [\d.,]+ dias úteis da criação até a entrega\. Depois de o time assumi-la \(entrar na coluna de compromisso, aquela em que o time se compromete a fazer a demanda\), leva [\d.,]+ dias? úteis?\. A diferença, cerca de [\d.,]+ dias? úteis?, é espera antes de o time assumir: de cada 100 dias úteis da demanda, cerca de (\d+ foram|1 foi|menos de 1 foi) de espera\./,
    )
    expect(within(el).getByTestId('leitura-EI-FL1')).not.toHaveTextContent(/fora da nossa gestão/)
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
    const { el } = await pronto('EI-FL1', undefined, FONTE_SEM_VALOR)
    const aba = within(el).getByRole('tab', { name: /Dívida técnica/ })
    expect(aba).toHaveTextContent('amostra pequena')
    await userEvent.click(aba)
    const ins = within(el).getByTestId('amostra-insuficiente-EI-FL1')
    expect(ins).toHaveTextContent(/Amostra pequena: 7 demandas/)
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
    const { el: fl3 } = await pronto('EI-FL3', undefined, FONTE_SEM_VALOR)
    expect(within(fl3).queryByRole('tablist')).toBeNull()
    expect(within(fl3).queryByRole('tab')).toBeNull()
    expect(within(fl3).getByTestId('amostra-insuficiente-EI-FL3')).toBeInTheDocument()
    expect(within(fl3).getByTestId('leitura-EI-FL3')).not.toHaveTextContent(/Todos os projetos:/)
    expect(within(fl3).getByTestId('leitura-EI-FL3')).toHaveTextContent(
      /\d+ projetos: o servidor ainda não trouxe o valor desta amostra; nada a mostrar ainda/,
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

  it('K-717: o EI-SUST não diz "fora da nossa gestão" nem "a discussão é de fila"', async () => {
    const { el } = await pronto('EI-SUST', '/sustentacao?ei_sust=p3')
    expect(within(el).getByTestId('leitura-EI-SUST')).not.toHaveTextContent(
      /fora da nossa gestão|discussão é de fila/,
    )
    expect(NOTAS_EI.SUST.meta).not.toMatch(/fila/)
    expect(NOTAS_EI.SUST.comoLer).not.toMatch(/discussão é de fila|fora da nossa gestão/)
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

describe('EI-SUST: frase da visão do cliente (118 K-717, E6.405)', () => {
  it('o Como ler da SUST traz a frase da visão do cliente, sem fora da gestão nem 50%', () => {
    render(<BlocoNota id="nota-ei-sust" aberta nota={NOTAS_EI.SUST} />)
    const frase = screen.getByText(
      /A visão do cliente é a que se comunica para fora; a do time orienta a melhoria interna\./,
    )
    expect(frase.tagName).toBe('P')
    expect(frase.closest('section')).toHaveTextContent(/^Como ler/)
    expect(frase).not.toHaveTextContent(/fora da nossa gestão|50%/)
  })
})
