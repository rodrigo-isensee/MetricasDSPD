import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TEXTO_NOTA_S1 } from '@metricas-dspd/contratos'
import { describe, expect, it } from 'vitest'
import { fonteDeTeste, renderizarApp } from '@/test/helpers'
import { fmtPrazo, fmtPrazoLegivel, fmtHU } from './formatar'
import { NotaForaDoFluxo } from './components/comuns'
import { limiteEspera } from '@/test/espera'

/** A Sustentação está em calibração no cenário padrão (sem Dentro/Fora); estes casos exigem as metas avaliadas. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Obj = Record<string, any>
const SEM_CALIBRACAO = '/sustentacao?mock=sem-calibracao'

async function cartao(codigo: string, url = '/sustentacao') {
  const r = renderizarApp(url)
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return { ...r, el: el }
}

describe('formatação do prazo do S1 (K-314, Q-099-11)', () => {
  it('cada prazo na unidade e no relógio do PROC (os 10 prazos, dia útil de 8,8 h)', () => {
    expect(fmtPrazo(0.25, 'min', 'corrido', 8.8)).toBe('15 min corridos')
    expect(fmtPrazo(0.5, 'min', 'corrido', 8.8)).toBe('30 min corridos')
    expect(fmtPrazo(4, 'h', 'corrido', 8.8)).toBe('4 h corridas')
    expect(fmtPrazo(8, 'h', 'util', 8.8)).toBe('8 h úteis')
    expect(fmtPrazo(2, 'h', 'util', 8.8)).toBe('2 h úteis')
    expect(fmtPrazo(17.6, 'dia', 'util', 8.8)).toBe('2 dias úteis')
    expect(fmtPrazo(4, 'h', 'util', 8.8)).toBe('4 h úteis')
    expect(fmtPrazo(44, 'dia', 'util', 8.8)).toBe('5 dias úteis')
    expect(fmtPrazo(8.8, 'dia', 'util', 8.8)).toBe('1 dia útil')
    expect(fmtPrazo(88, 'dia', 'util', 8.8)).toBe('10 dias úteis')
  })

  it('duas casas sem zeros sobrando; singular até 1,0', () => {
    expect(fmtPrazo(4, 'dia', 'util', 8.8)).toBe('0,45 dia útil')
    expect(fmtPrazo(13.2, 'dia', 'util', 8.8)).toBe('1,5 dias úteis')
    expect(fmtPrazo(1, 'h', 'corrido', 8.8)).toBe('1 h corrida')
    expect(fmtPrazo(0.5, 'h', 'util', 8.8)).toBe('0,5 h útil')
    expect(fmtPrazo(1 / 60, 'min', 'corrido', 8.8)).toBe('1 min corrido')
  })

  it('converte dias pelo horasPorDiaUtil do resultado, sem constante', () => {
    expect(fmtPrazo(17.6, 'dia', 'util', 8)).toBe('2,2 dias úteis')
    expect(fmtPrazo(8.8, 'dia', 'util', 8)).toBe('1,1 dias úteis')
  })

  it('sem unidade de exibição (vigência anterior ao K-314): horas com o rótulo do relógio, sem deduzir pelo valor', () => {
    expect(fmtPrazo(17.6, null, 'util', 8.8)).toBe('17,6 h úteis')
    expect(fmtPrazo(0.25, null, 'corrido', 8.8)).toBe('0,25 h corrida')
    expect(fmtPrazo(8.8, null, 'util', 8.8)).toBe('8,8 h úteis')
  })

  it('fmtHU escreve horas úteis (S4, S9, S10), com singular em 1', () => {
    expect(fmtHU(1)).toBe('1 hora útil')
    expect(fmtHU(0.25)).toBe('0,25 horas úteis')
    expect(fmtHU(26.4)).toBe('26,4 horas úteis')
  })
})

describe('S3 e S2 sem zero falso (pedido 069, L9-a)', () => {
  it('S3 com ajustesManuais nulo mostra "sem dado" na tabela e a nota; nunca 0', async () => {
    const fonte = Object.create(fonteDeTeste, {
      obter: {
        value: async (id: string, ...resto: unknown[]) => {
          const r = await (
            fonteDeTeste.obter as (...a: unknown[]) => Promise<Record<string, unknown>>
          )(id, ...resto)
          const c = structuredClone(r) as Record<string, unknown> & { meses: object[] }
          if (id === 'S3') {
            c.meses = c.meses.map((m) => ({ ...m, ajustesManuais: null }))
            c.notas = ['ajuste-prioridade-sem-dado-real']
          }
          if (id === 'S2') c.notas = ['excecao-sla-sem-fonte']
          return c
        },
      },
    }) as typeof fonteDeTeste
    renderizarApp('/sustentacao?mock=sem-calibracao', fonte)
    const s3 = await screen.findByTestId('metrica-S3', undefined, { timeout: limiteEspera(8000) })
    await waitFor(() => expect(s3).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(8000),
    })
    const tabela = within(s3).getByTestId('tabela-S3-resumo')
    expect(tabela).toHaveTextContent('sem dado')
    expect(within(s3).getByTestId('notas-cartao-S3')).toHaveTextContent(
      'Ajustes manuais de prioridade: sem dado real',
    )
    const s2 = await screen.findByTestId('metrica-S2', undefined, { timeout: limiteEspera(8000) })
    await waitFor(() =>
      expect(within(s2).getByTestId('notas-cartao-S2')).toHaveTextContent(
        'Chamados abertos no sistema depois do atendimento ficam de fora do cálculo.',
      ),
    )
  })
})

describe('S1 com a nota da Q-099-5b (pedido 099)', () => {
  it('mostra no cartão o texto da nota que o resultado indica', async () => {
    const fonte = Object.create(fonteDeTeste, {
      obter: {
        value: async (id: string, ...resto: unknown[]) => {
          const r = await (
            fonteDeTeste.obter as (...a: unknown[]) => Promise<Record<string, unknown>>
          )(id, ...resto)
          const c = structuredClone(r)
          if (id === 'S1') c.notas = ['primeiro-atendimento-inclui-automatica']
          return c
        },
      },
    }) as typeof fonteDeTeste
    renderizarApp('/sustentacao?mock=sem-calibracao', fonte)
    const s1 = await screen.findByTestId('metrica-S1', undefined, { timeout: limiteEspera(8000) })
    await waitFor(
      () =>
        expect(within(s1).getByTestId('notas-cartao-S1')).toHaveTextContent(
          TEXTO_NOTA_S1['primeiro-atendimento-inclui-automatica'],
        ),
      { timeout: limiteEspera(8000) },
    )
  })
})

describe('S1 com a contagem de fora da matriz (pedido 105, E7.238)', () => {
  it('mostra cada número no seu lugar: outras escalas e sem prazo', async () => {
    const fonte = Object.create(fonteDeTeste, {
      obter: {
        value: async (id: string, ...resto: unknown[]) => {
          const r = await (
            fonteDeTeste.obter as (...a: unknown[]) => Promise<Record<string, unknown>>
          )(id, ...resto)
          const c = structuredClone(r)
          if (id === 'S1') c.foraDaMatriz = { outrasEscalas: 7, semPrazo: 3 }
          return c
        },
      },
    }) as typeof fonteDeTeste
    renderizarApp('/sustentacao?mock=sem-calibracao', fonte)
    const s1 = await screen.findByTestId('metrica-S1', undefined, { timeout: limiteEspera(8000) })
    await waitFor(
      () =>
        expect(within(s1).getByTestId('s1-fora-da-matriz')).toHaveTextContent(
          'Fora da conta: 7 de outras escalas (DSPD-*, SSSC-*, com prazos próprios) e 3 sem prazo.',
        ),
      { timeout: limiteEspera(8000) },
    )
  })
})

describe('S1 sem a contagem de fora da matriz (pedido 105, E7.238)', () => {
  it('resultado sem foraDaMatriz mostra só o aviso da escala P1 a P5, sem número', async () => {
    const fonte = Object.create(fonteDeTeste, {
      obter: {
        value: async (id: string, ...resto: unknown[]) => {
          const r = await (
            fonteDeTeste.obter as (...a: unknown[]) => Promise<Record<string, unknown>>
          )(id, ...resto)
          const c = structuredClone(r)
          if (id === 'S1') delete c.foraDaMatriz
          return c
        },
      },
    }) as typeof fonteDeTeste
    renderizarApp('/sustentacao?mock=sem-calibracao', fonte)
    const s1 = await screen.findByTestId('metrica-S1', undefined, { timeout: limiteEspera(8000) })
    await waitFor(
      () =>
        expect(within(s1).getByTestId('s1-fora-da-matriz')).toHaveTextContent(
          /^Mede só os chamados da escala P1 a P5 da matriz\.$/,
        ),
      { timeout: limiteEspera(8000) },
    )
  })
})

describe('painel Sustentação', () => {
  it('mostra "Pede atenção no período" com link para S2 (SUS-01)', async () => {
    renderizarApp('/sustentacao?mock=sem-calibracao')
    const faixa = await screen.findByTestId('faixa-atencao', undefined, {
      timeout: limiteEspera(8000),
    })
    expect(faixa).toHaveTextContent('Pede atenção no período')
    const hrefs = () =>
      within(faixa)
        .queryAllByRole('link')
        .map((l) => l.getAttribute('href'))
    await waitFor(() => expect(hrefs()).toEqual(expect.arrayContaining(['#s2'])), {
      timeout: limiteEspera(8000),
    })
  })

  it('mostra os sete cartões com fonte Acelerato e granularidade chamado, e nada do BusinessMap', async () => {
    renderizarApp('/sustentacao')
    for (const c of ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7']) {
      const el = await screen.findByTestId(`metrica-${c}`)
      await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
        timeout: limiteEspera(8000),
      })
      expect(el).toHaveAttribute('id', c.toLowerCase())
      expect(within(el).getByText('Fonte: Acelerato')).toBeInTheDocument()
      expect(within(el).getByText('Granularidade: chamado')).toBeInTheDocument()
      expect(within(el).queryByText(/BusinessMap/)).toBeNull()
    }
    // CA-8: minutos só no S1 (P1 e P2, primeiro atendimento, corridos); fora dele, nem minutos nem horas corridas.
    for (const c of ['S2', 'S3', 'S4', 'S5', 'S6', 'S7']) {
      const el = screen.getByTestId(`metrica-${c}`)
      expect(within(el).queryByText(/minutos|(?<!8 h 48 )\bmin\b|horas corridas/)).toBeNull()
    }
    const mtta = within(screen.getByTestId('metrica-S1')).getByTestId('s1-mtta')
    expect(within(mtta).queryByText(/minutos|\bmin\b(?! corridos)/)).toBeNull()
  })

  it('S1: sempre por prioridade; P1 com amostra insuficiente sem barra; exceções à parte; alvo com status em ícone e texto', async () => {
    // regra 4a: o valor de 1 a 19 vem do servidor; a fixture o apaga para o caso "sem valor" (o com valor está em k658-l8.test.tsx)
    const fonte = Object.create(fonteDeTeste, {
      obter: {
        value: async (id: string, ...resto: unknown[]) => {
          const r = await (
            fonteDeTeste.obter as (...a: unknown[]) => Promise<Record<string, unknown>>
          )(id, ...resto)
          const c = structuredClone(r) as { prioridades?: Obj[] }
          if (id === 'S1')
            for (const l of c.prioridades ?? [])
              for (const m of [l.primeiroAtendimento, l.restauracao]) {
                if (m.estatistica.status === 'insuficiente') delete m.estatistica.valor
                delete m.statusMetaAmostraPequena
              }
          return c
        },
      },
    }) as typeof fonteDeTeste
    renderizarApp(SEM_CALIBRACAO, fonte)
    const el = await screen.findByTestId('metrica-S1', undefined, { timeout: limiteEspera(8000) })
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(8000),
    })
    const mttr = within(el).getByTestId('s1-mttr')
    expect(within(mttr).getByTestId('s1-insuficiente-mttr-p1')).toHaveTextContent(
      'Amostra pequena: 4 chamados',
    )
    expect(within(el).getByTestId('s1-excecoes')).toHaveTextContent(
      /\d+ chamados registrados depois do atendimento ficaram de fora do cálculo/,
    )
    expect(within(el).getByTestId('s1-fora-da-matriz')).toHaveTextContent(
      /Mede só os chamados da escala P1 a P5 da matriz\. Fora da conta: \d+ de outras escalas \(DSPD-\*, SSSC-\*, com prazos próprios\) e \d+ sem prazo\./,
    )
    const tabela = within(mttr).getByTestId('tabela-S1-MTTR-detalhe')
    expect(within(tabela).getByRole('row', { name: /^P2/ })).toHaveTextContent(
      'Tempo típico dentro do prazo combinado',
    )
    expect(within(tabela).getByRole('row', { name: /^P4/ })).toHaveTextContent(/dias? úteis/)
    expect(within(tabela).getByRole('row', { name: /^P1/ })).toHaveTextContent('Amostra pequena')
    // a média só aparece ao lado da mediana, nunca sozinha
    expect(
      within(tabela).getByRole('columnheader', { name: 'Média (referência)' }),
    ).toBeInTheDocument()
    expect(
      within(tabela).getByRole('columnheader', { name: 'Tempo típico (P50)' }),
    ).toBeInTheDocument()
    // L10d (CA-L10-12/13): nomes da régua, "prazo combinado" no lugar de "alvo", dia útil em horas
    for (const nome of ['Prazo combinado', 'Prazo seguro (P85)', 'Limite do normal (P95)'])
      expect(within(tabela).getByRole('columnheader', { name: nome })).toBeInTheDocument()
    expect(within(mttr).getAllByText('Tempo típico (P50)').length).toBeGreaterThan(0)
    expect(within(mttr).getAllByText('Prazo seguro (P85)').length).toBeGreaterThan(0)
    expect(within(el).getByTestId('s1-dia-util')).toHaveTextContent(/\d(,\d+)? horas\./)
    expect(within(mttr).queryByText(/\balvo\b/i)).toBeNull()
    // A1 do review: o Como ler do S1 também não fala em alvo
    await userEvent.click(within(el).getByRole('button', { name: 'Como ler e como é calculado' }))
    expect(el.textContent).toContain('prazo combinado da sua prioridade')
    expect(el.textContent).not.toMatch(/\balvo\b/i)
  })

  it('S2: primeiro atendimento e restauração separados, com "k de n" e status por célula', async () => {
    const { el } = await cartao('S2', SEM_CALIBRACAO)
    const t = within(el).getByTestId('tabela-S2-detalhe')
    const p2 = within(t).getByRole('row', { name: /^P2/ })
    expect(p2).toHaveTextContent('86,7% · 85 de 98')
    expect(p2).toHaveTextContent('78,6% · 77 de 98')
    expect(p2).toHaveTextContent('Abaixo de 90%')
    expect(within(t).getByRole('row', { name: /^P5/ })).toHaveTextContent('Acima de 90%')
  })

  it('S2: célula com menos de 20 chamados perde o percentual e mantém "k de n"', async () => {
    // regra 4a: com o valor do servidor o percentual aparece (k658-l8.test.tsx); a fixture o apaga aqui
    const fonte = Object.create(fonteDeTeste, {
      obter: {
        value: async (id: string, ...resto: unknown[]) => {
          const r = await (
            fonteDeTeste.obter as (...a: unknown[]) => Promise<Record<string, unknown>>
          )(id, ...resto)
          const c = structuredClone(r) as { prioridades?: Obj[] }
          if (id === 'S2')
            for (const l of c.prioridades ?? [])
              for (const m of [l.primeiroAtendimento, l.restauracao]) {
                if (m.taxa.status === 'insuficiente') delete m.taxa.pct
                delete m.statusMetaAmostraPequena
              }
          return c
        },
      },
    }) as typeof fonteDeTeste
    renderizarApp('/sustentacao?periodo=4s', fonte)
    const el = await screen.findByTestId('metrica-S2', undefined, { timeout: limiteEspera(8000) })
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(8000),
    })
    const t = within(el).getByTestId('tabela-S2-detalhe')
    const insuf = within(t).getAllByText(/Amostra pequena: \d+ chamados/)
    expect(insuf.length).toBeGreaterThan(0)
    const linha = insuf[0]?.closest('tr') as HTMLElement
    expect(linha.textContent).toMatch(/\d+ de \d+/)
    expect(linha.textContent).not.toMatch(/%/)
  })

  it('S3: absoluto por padrão e proporção pela URL, com ajustes manuais na tabela', async () => {
    const { el, roteador } = await cartao('S3')
    expect(within(el).getByRole('button', { name: 'Absoluto' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(within(el).getByTestId('tabela-S3-resumo')).toHaveTextContent(
      'Ajustes manuais de prioridade no mês (S7)',
    )
    await userEvent.click(within(el).getByRole('button', { name: 'Proporção' }))
    expect(roteador.state.location.search).toContain('s3=proporcao')
    expect(within(el).getByRole('button', { name: 'Proporção' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('S4: uma prioridade por vez, sem aba "Todos"; célula prioridade x nível com menos de 20 não mostra tempo', async () => {
    const { el } = await cartao('S4')
    const abas = within(el).getAllByRole('tab')
    expect(abas.map((a) => a.textContent.replace(/\s*\(.*$/, ''))).toEqual([
      'P1',
      'P2',
      'P3',
      'P4',
      'P5',
    ])
    expect(within(el).queryByRole('tab', { name: /todos/i })).toBeNull()
    await userEvent.click(within(el).getByRole('tab', { name: /^P2/ }))
    // P2 (mock 0.6.0): N1 e N2 têm muitos chamados, mas só 13 com dado da etapa; abaixo de 20 não publica tempo.
    const t2 = within(el).getByTestId('tabela-S4-detalhe')
    const n1p2 = within(t2).getByRole('row', { name: /^N1/ })
    expect(n1p2).toHaveTextContent('Amostra pequena: 13 chamados')
    expect(n1p2).not.toHaveTextContent(/horas úteis/)
    await userEvent.click(within(el).getByRole('tab', { name: /^P3/ }))
    const t = within(el).getByTestId('tabela-S4-detalhe')
    expect(within(t).getByRole('row', { name: /^N1/ })).toHaveTextContent(/horas úteis/)
    expect(within(t).getByRole('row', { name: /^N3/ })).toHaveTextContent('Amostra pequena')
    expect(within(t).getByRole('row', { name: /^Fornecedor/ })).toHaveTextContent('não se aplica')
    expect(
      within(el).getByText('Leia ao lado de S1 (tempo) e da reabertura; sem meta isolada.'),
    ).toBeInTheDocument()
    expect(within(el).queryByText(/ranking/i)).toBeNull()
  })

  it('S5: cinco motivos do domínio fechado, a faixa Outro e alternador de evolução', async () => {
    const { el, roteador } = await cartao('S5')
    const t = within(el).getByTestId('tabela-S5-detalhe')
    // L4c: sem Expandir (o seletor de linhas o substitui); 7 linhas cabem no padrão de 10.
    expect(within(el).queryByTestId('expandir-S5-detalhe')).toBeNull()
    expect(within(t).getAllByRole('row')).toHaveLength(8) // cabeçalho + 5 motivos + "Outro" + "Não informado"
    expect(
      within(t).getByText(/Sem conhecimento técnico no N1 \(Foco da meta\)/),
    ).toBeInTheDocument()
    await userEvent.click(within(el).getByRole('button', { name: 'Evolução mensal' }))
    expect(roteador.state.location.search).toContain('s5=evolucao')
  })

  it('S6: cinco motivos (a vírgula faz parte do rótulo), "Outro" e "Não informado" à parte e taxa de contorno', async () => {
    const { el } = await cartao('S6')
    const t = within(el).getByTestId('tabela-S6-detalhe')
    const linhas = within(t).getAllByRole('row').slice(1)
    expect(linhas).toHaveLength(7) // 5 motivos + "Outro" + "Não informado"
    expect(
      within(t).getByRole('row', { name: /Reclassificado, não é incidente/ }),
    ).toBeInTheDocument()
    expect(within(t).getByRole('row', { name: /Não informado/ })).toBeInTheDocument()
    expect(within(t).getByRole('row', { name: /^Outro/ })).toBeInTheDocument()
    expect(within(el).getByTestId('s6-taxa-contorno')).toHaveTextContent('Taxa de contorno')
  })

  it('S7: dois blocos separados (prioridade e tipo), com "k de n" de justificativa e status só nele', async () => {
    const { el } = await cartao('S7')
    expect(within(el).getByTestId('s7-prioridade')).toBeInTheDocument()
    expect(within(el).getByTestId('s7-tipo')).toBeInTheDocument()
    expect(within(el).getByTestId('s7-justificados')).toHaveTextContent(/Justificados: \d+ de \d+/)
    expect(within(within(el).getByTestId('s7-tipo')).queryByText(/justificad/i)).toBeNull()
  })

  it('erro em um cartão não derruba os outros e "Tentar de novo" o recupera', async () => {
    renderizarApp('/sustentacao?mock=erro-uma-vez:s2')
    const s2 = await screen.findByTestId('metrica-S2')
    await waitFor(() => expect(s2).toHaveAttribute('data-estado', 'erro'), {
      timeout: limiteEspera(8000),
    })
    const s3 = await screen.findByTestId('metrica-S3')
    await waitFor(() => expect(s3).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(8000),
    })
    await userEvent.click(within(s2).getByRole('button', { name: /Tentar de novo/ }))
    await waitFor(() => expect(s2).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(8000),
    })
  })

  it('mock=vazio: cada cartão mostra o estado vazio com orientação', async () => {
    renderizarApp('/sustentacao?mock=vazio')
    expect(
      await screen.findByTestId('estado-vazio-S1', undefined, { timeout: limiteEspera(8000) }),
    ).toBeInTheDocument()
    expect(
      await screen.findByTestId('estado-vazio-S4', undefined, { timeout: limiteEspera(8000) }),
    ).toBeInTheDocument()
  })
})

describe('faixa "Pede atenção" nos três estados (K-047)', () => {
  it('carregando: avisa que está verificando e nunca diz "Nada pede atenção"', async () => {
    renderizarApp('/sustentacao?mock=carregando')
    const faixa = await screen.findByTestId('faixa-atencao')
    expect(within(faixa).getByTestId('faixa-atencao-carregando')).toBeInTheDocument()
    expect(faixa).not.toHaveTextContent('Nada pede atenção')
  })

  it('erro em uma métrica da faixa: mensagem com "Tentar de novo", sem "Nada pede atenção"', async () => {
    renderizarApp('/sustentacao?mock=erro:s2')
    const erro = await screen.findByTestId('faixa-atencao-erro', undefined, {
      timeout: limiteEspera(8000),
    })
    expect(within(erro).getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument()
    expect(screen.getByTestId('faixa-atencao')).not.toHaveTextContent('Nada pede atenção')
  })

  it('sucesso: mostra os itens e nenhum estado de carregando ou erro', async () => {
    renderizarApp(SEM_CALIBRACAO)
    const faixa = await screen.findByTestId('faixa-atencao')
    await waitFor(() => expect(within(faixa).queryAllByRole('link').length).toBeGreaterThan(0), {
      timeout: limiteEspera(8000),
    })
    expect(screen.queryByTestId('faixa-atencao-carregando')).not.toBeInTheDocument()
    expect(screen.queryByTestId('faixa-atencao-erro')).not.toBeInTheDocument()
  })
})

describe('nota de fora do fluxo (pedido 105, D2)', () => {
  it('mostra quantos chamados ficaram fora da métrica, no singular e no plural, e some com zero', () => {
    const { rerender } = render(<NotaForaDoFluxo n={1} testid="nota" />)
    expect(screen.getByTestId('nota')).toHaveTextContent(
      '1 chamado ficou fora desta métrica: é de outro fluxo, não tem fluxo ou tem mais de um. A métrica vale só para os cinco fluxos do PROC (o procedimento de gestão de incidentes de sistemas).',
    )
    rerender(<NotaForaDoFluxo n={1234} testid="nota" />)
    expect(screen.getByTestId('nota')).toHaveTextContent(
      '1.234 chamados ficaram fora desta métrica: são de outro fluxo, não têm fluxo ou têm mais de um. A métrica vale só para os cinco fluxos do PROC (o procedimento de gestão de incidentes de sistemas).',
    )
    rerender(<NotaForaDoFluxo n={0} testid="nota" />)
    expect(screen.queryByTestId('nota')).toBeNull()
  })

  it('no S7, diz que conta todos os tipos de chamado e que o total pode passar do número de incidentes (K-764)', () => {
    const frase =
      'A métrica conta todos os tipos de chamado (incidente, requisição e outros), abertos ou encerrados no período, por isso o total deste cartão pode passar do número de incidentes.'
    const { rerender } = render(<NotaForaDoFluxo n={5} testid="nota" variante="s7" />)
    expect(screen.getByTestId('nota')).toHaveTextContent(
      `5 chamados ficaram fora desta métrica: são de outro fluxo, não têm fluxo ou têm mais de um. A métrica vale só para os cinco fluxos do PROC (o procedimento de gestão de incidentes de sistemas). ${frase}`,
    )
    rerender(<NotaForaDoFluxo n={1} testid="nota" variante="s7" />)
    expect(screen.getByTestId('nota')).toHaveTextContent(
      `1 chamado ficou fora desta métrica: é de outro fluxo, não tem fluxo ou tem mais de um. A métrica vale só para os cinco fluxos do PROC (o procedimento de gestão de incidentes de sistemas). ${frase}`,
    )
  })

  it('a variante proc (S5 e S6) não traz o trecho do S7', () => {
    render(<NotaForaDoFluxo n={5} testid="nota" />)
    expect(screen.getByTestId('nota')).not.toHaveTextContent('todos os tipos de chamado')
    expect(screen.getByTestId('nota')).not.toHaveTextContent('número de incidentes')
  })
})

describe('S3 empilhado com o total do mês primeiro (K-604)', () => {
  it('em Absoluto, cada barra traz o total do mês em chamados; em Proporção, sem total', async () => {
    const { el } = await cartao('S3', SEM_CALIBRACAO)
    const nomes = () =>
      within(el)
        .queryAllByRole('img')
        .map((i) => i.getAttribute('aria-label') ?? '')
    await waitFor(() => expect(nomes().some((n) => /: \d[\d.]* chamados\. P\d/.test(n))).toBe(true))
    await userEvent.click(within(el).getByRole('button', { name: 'Proporção' }))
    await waitFor(() => expect(nomes().some((n) => / chamados\. P\d/.test(n))).toBe(false))
  })
  it('o total do mês em Absoluto é a soma das prioridades da coluna (e não uma a menos)', async () => {
    const { el } = await cartao('S3', SEM_CALIBRACAO)
    const re = /^(.+): (\d[\d.]*) chamados\. P\d.*: (\d[\d.]*) chamados$/
    await waitFor(() =>
      expect(
        within(el)
          .queryAllByRole('img')
          .some((i) => re.test(i.getAttribute('aria-label') ?? '')),
      ).toBe(true),
    )
    const num = (t: string) => Number(t.replace(/\./g, ''))
    const porMes = new Map<string, { total: number; soma: number }>()
    for (const i of within(el).queryAllByRole('img')) {
      const m = re.exec(i.getAttribute('aria-label') ?? '')
      if (!m) continue
      const atual = porMes.get(m[1] as string) ?? { total: num(m[2] as string), soma: 0 }
      atual.soma += num(m[3] as string)
      porMes.set(m[1] as string, atual)
    }
    expect(porMes.size).toBeGreaterThan(0)
    for (const { total, soma } of porMes.values()) expect(soma).toBe(total)
  })
})

describe('K-709: S1 com valor medido em unidade legível e eixo sem milhares de %', () => {
  it('fmtPrazoLegivel sobe de minutos para horas e de horas para dias; o alvo não muda', () => {
    expect(fmtPrazoLegivel(0.25, 'min', 'corrido', 8.8)).toBe('15 min corridos')
    expect(fmtPrazoLegivel(23.29, 'min', 'corrido', 8.8)).toBe('23,29 h corridas')
    expect(fmtPrazoLegivel(108.1, 'min', 'corrido', 8.8)).toBe('4,5 dias corridos')
    expect(fmtPrazoLegivel(9.41, 'h', 'util', 8.8)).toBe('9,41 h úteis')
    expect(fmtPrazoLegivel(0.5, 'min', 'corrido', 8.8)).toBe('30 min corridos')
  })

  it('fmtPrazoLegivel concorda o singular de hora com o relógio: 1 h fica no singular, 1,5 h no plural', () => {
    expect(fmtPrazoLegivel(1, 'min', 'util', 8.8)).toBe('1 h útil')
    expect(fmtPrazoLegivel(1.5, 'min', 'util', 8.8)).toBe('1,5 h úteis')
    expect(fmtPrazoLegivel(1, 'min', 'corrido', 8.8)).toBe('1 h corrida')
    expect(fmtPrazoLegivel(1.5, 'min', 'corrido', 8.8)).toBe('1,5 h corridas')
  })

  it('P2 com 1.397 min no primeiro atendimento sai em min, a unidade do alvo no PROC, em todas as células da linha, e o eixo vira "vezes o alvo"', async () => {
    const fonte = Object.create(fonteDeTeste, {
      obter: {
        value: async (id: string, ...resto: unknown[]) => {
          const r = await (
            fonteDeTeste.obter as (...a: unknown[]) => Promise<Record<string, unknown>>
          )(id, ...resto)
          const c = structuredClone(r) as { prioridades: Record<string, unknown>[] }
          if (id === 'S1') {
            const l = c.prioridades.find((x) => x['prioridade'] === 'P2') as
              Record<string, Record<string, unknown>> | undefined
            if (!l) throw new Error('S1 de teste sem a linha P2')
            const m = l['primeiroAtendimento']
            if (!m) throw new Error('S1 de teste sem primeiroAtendimento')
            m.exibirEm = 'min'
            m.unidade = 'corrido'
            m.alvoHoras = 0.5
            m.estatistica = {
              status: 'ok',
              valor: { p50: 23.29, p85: 108.1, p95: 240, media: 30 },
            }
            m.razaoMediana = 46.58
            m.razaoP85 = 216.2
          }
          return c
        },
      },
    }) as typeof fonteDeTeste
    renderizarApp('/sustentacao?mock=sem-calibracao', fonte)
    const s1 = await screen.findByTestId('metrica-S1', undefined, { timeout: limiteEspera(8000) })
    await waitFor(() => expect(s1).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(8000),
    })
    const mtta = within(s1).getByTestId('s1-mtta')
    expect(mtta).not.toHaveTextContent(/22\.000/)
    // Unidade do alvo (PROC, Q-099-11): a linha P2 vai toda em min corridos, inclusive típico, P85, P95 e média.
    const linhaP2 = within(mtta).getByRole('row', { name: /^P2/ })
    expect(linhaP2).toHaveTextContent('30 min corridos')
    expect(linhaP2).toHaveTextContent('1.397,4 min corridos')
    expect(linhaP2).toHaveTextContent('6.486 min corridos')
    expect(linhaP2).toHaveTextContent('14.400 min corridos')
    expect(linhaP2).not.toHaveTextContent(/\d (h|dias?) /)
    expect(within(mtta).getByTestId('s1-unidade-mtta')).toHaveTextContent(
      'Cada prioridade usa a unidade do seu prazo combinado.',
    )
    expect(mtta).not.toHaveTextContent(/\d\.\d{3}%/)
  })
})

describe('K-709: fronteira de 1.000% e eixo em vezes o alvo', () => {
  const comRazao = (razao: number) =>
    Object.create(fonteDeTeste, {
      obter: {
        value: async (id: string, ...resto: unknown[]) => {
          const r = await (
            fonteDeTeste.obter as (...a: unknown[]) => Promise<Record<string, unknown>>
          )(id, ...resto)
          const c = structuredClone(r) as { prioridades: Record<string, unknown>[] }
          if (id === 'S1') {
            for (const l of c.prioridades) {
              const m = l['primeiroAtendimento'] as Record<string, unknown> | undefined
              if (m) {
                m['razaoMediana'] = razao
                m['razaoP85'] = razao
              }
            }
          }
          return c
        },
      },
    }) as typeof fonteDeTeste

  const eixo = async (razao: number) => {
    renderizarApp('/sustentacao?mock=sem-calibracao', comRazao(razao))
    const s1 = await screen.findByTestId('metrica-S1', undefined, { timeout: limiteEspera(8000) })
    await waitFor(() => expect(s1).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(8000),
    })
    return within(s1).getByTestId('s1-mtta')
  }

  it('999% do alvo (9,99 vezes) ainda fica no eixo em percentual', async () => {
    const mtta = await eixo(9.99)
    expect(mtta).toHaveTextContent('Prazo combinado (100%)')
    expect(mtta).not.toHaveTextContent('Prazo combinado (1×)')
  })

  it('1.000% do alvo (10 vezes) passa ao eixo em vezes o alvo, com a referência em 1×', async () => {
    const mtta = await eixo(10)
    expect(mtta).toHaveTextContent('Prazo combinado (1×)')
    expect(mtta).not.toHaveTextContent('Prazo combinado (100%)')
  })
})

describe('K-715: a ancora do Resumo abre o S1 recolhido', () => {
  it('chegar por /operacional?cadencia=sustentacao#s1 mostra o prazo por prioridade, sem Recolhido.', async () => {
    renderizarApp('/operacional?cadencia=sustentacao#s1', undefined, undefined, {
      grandesRecolhidos: true,
    })
    const s1 = await screen.findByTestId('metrica-S1', undefined, { timeout: limiteEspera(8000) })
    await waitFor(() => expect(within(s1).getByTestId('s1-mtta')).toBeInTheDocument(), {
      timeout: limiteEspera(8000),
    })
    expect(within(s1).queryByTestId('resumo-recolhido-S1')).toBeNull()
    expect(within(s1).getByTestId('recolher-S1')).toHaveAttribute('aria-expanded', 'true')
  })

  it('sem ancora, o S1 continua abrindo recolhido', async () => {
    renderizarApp('/operacional?cadencia=sustentacao', undefined, undefined, {
      grandesRecolhidos: true,
    })
    const s1 = await screen.findByTestId('metrica-S1', undefined, { timeout: limiteEspera(8000) })
    await waitFor(() => expect(within(s1).getByTestId('recolher-S1')).toBeInTheDocument(), {
      timeout: limiteEspera(8000),
    })
    expect(within(s1).getByTestId('recolher-S1')).toHaveAttribute('aria-expanded', 'false')
  })
})
