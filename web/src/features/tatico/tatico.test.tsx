import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { COMUM, FonteFixa, J, JANELA } from '@/features/painel/testes/fonteFixa'

const ok = <T,>(n: number, valor: T) => ({ status: 'ok' as const, n, valor, janela: J })
const insuf = (n: number) => ({
  status: 'insuficiente' as const,
  n,
  minimo: 20 as const,
  janela: J,
})
const cartao = async (c: string) => screen.findByTestId(`metrica-${c}`)

const blocos = { fila: 22, espera: 4, execucao: 9, homologacao: 3 }
const t1 = {
  ...COMUM,
  janelaPercentis: JANELA,
  semPrioridade: { n: 445, total: 900 },
  classes: [
    { classe: 'Crítica', n: 12, estatistica: insuf(12) },
    {
      classe: 'Média',
      n: 64,
      estatistica: ok(64, { blocos, total: { p50: 38, p85: 60, p95: 80 }, fracaoFilaPct: 58 }),
    },
    {
      classe: 'Alta',
      n: 20,
      estatistica: ok(20, { blocos, total: { p50: 30, p85: 50, p95: 70 }, fracaoFilaPct: 40 }),
    },
    { classe: 'Baixa', n: 5, estatistica: insuf(5) },
  ],
}

describe('T1 lead time por prioridade', () => {
  it('B1: sem nenhuma prioridade publicável e a faixa sendo a maioria, a leitura diz que a maior parte está sem prioridade', async () => {
    const dto = {
      ...t1,
      semPrioridade: { n: 60, total: 100 },
      classes: [{ classe: 'Alta', n: 5, estatistica: insuf(5) }],
    }
    renderizarApp('/tatico', new FonteFixa({ T1: dto }))
    const el = await cartao('T1')
    expect(await within(el).findByTestId('leitura-T1')).toHaveTextContent(
      'A maior parte dos cartões deste recorte está sem prioridade; nenhuma prioridade tem valor calculado',
    )
  })

  it('prioridade com 1 item só: a amostra pequena fala "1 item" no singular, sem barra', async () => {
    const dto = { ...t1, classes: [{ classe: 'Crítica', n: 1, estatistica: insuf(1) }] }
    renderizarApp('/tatico', new FonteFixa({ T1: dto }))
    const el = await cartao('T1')
    expect(await within(el).findByTestId('amostra-insuficiente-T1-critica')).toHaveTextContent(
      'Amostra pequena: 1 item, sem valor calculado.',
    )
  })

  it('A1/A2/A3: blocos e P85 por prioridade, n<20 sem barra, n=20 publica, só papéis como donos', async () => {
    renderizarApp('/tatico', new FonteFixa({ T1: t1 }))
    const el = await cartao('T1')
    expect(await within(el).findByTestId('amostra-insuficiente-T1-critica')).toHaveTextContent(
      'Amostra pequena: 12 itens, sem valor calculado.',
    )
    expect(within(el).getByTestId('amostra-insuficiente-T1-baixa')).toBeInTheDocument()
    expect(within(el).getByTestId('leitura-T1')).toHaveTextContent(
      'o pedido leva 38 dias úteis do pedido à entrega (tempo típico, o lead time)',
    )
    expect(within(el).getByTestId('leitura-T1')).toHaveTextContent(
      'A fila leva 22 dias úteis (tempo típico da etapa) e 58% do tempo passa antes de a equipe assumir o pedido',
    )
    expect(within(el).getByRole('tab', { name: /Alta/ })).toBeInTheDocument()
    expect(within(el).getByText('Validação do negócio')).toBeInTheDocument()
    // a soma das medianas (38) só aparece como mediana do total quando for o P50 real; nunca como "soma"
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    const tab = within(el).getByTestId('tabela-T1')
    expect(within(tab).getByText('Média')).toBeInTheDocument()
    expect(within(tab).queryByText(/P85 do total/)).not.toBeInTheDocument()
    const regua = within(el).getByTestId('regua-niveis')
    expect(regua).toHaveTextContent('Prazo seguro (P85)')
    expect(regua).toHaveTextContent(/Tempo típico \(P50\).*38 dias úteis/)
    expect(regua).toHaveTextContent(/Prazo seguro \(P85\).*60 dias úteis/)
    expect(within(el).getByRole('columnheader', { name: 'Tempo típico (P50)' })).toBeInTheDocument()
    expect(el).toHaveTextContent('não é igual ao tempo típico total')
    expect(within(tab).queryByText(/Crítica/)).not.toBeInTheDocument()
    // K-604: o T1 empilha medianas por bloco; somar seria número de tempo novo, então não há coluna Total
    expect(within(tab).queryByRole('columnheader', { name: /^Total/ })).toBeNull()
    expect(el.querySelectorAll('[role="img"][aria-label*="Total"]')).toHaveLength(0)
    expect(el).toHaveTextContent('Leia junto com Demanda × capacidade (T4)')
    // K-444: único conteúdo do <p>: alvo de 44 px no toque, inline-flex para o min-height valer
    expect(within(el).getByRole('link', { name: /Leia junto com Demanda/ })).toHaveClass(
      'alvo',
      'inline-flex',
      'items-center',
    )
    const faixa = within(el).getByTestId('sem-prioridade-T1')
    expect(faixa).toHaveTextContent('Sem prioridade (BusinessMap): 445 de 900 entregues (49%).')
    expect(faixa).toHaveTextContent('só não têm prioridade preenchida no BusinessMap')
    expect(faixa).toHaveAttribute('data-destaque', 'sim') // 49% >= 20%: destaque com ícone e texto
    expect(el).not.toHaveTextContent(/etiqueta|classe de serviço/i)
  })
})

const classeT2 = (classe: string, k: number, n: number, status: 'dentro' | 'fora') => ({
  classe,
  sle: { diasUteis: 9, publicadoEm: '2026-03-02' },
  n,
  dentroDoSle: { status: 'ok' as const, k, n, pct: (k / n) * 100 },
  statusMeta: status,
  estouros: { total: n - k, porEtapa: [{ etapa: 'Homologação' as const, contagem: n - k }] },
})
const t2 = {
  ...COMUM,
  janelaPercentis: JANELA,
  semPrioridade: { n: 1, total: 120 },
  classes: [
    classeT2('Média', 54, 64, 'fora'),
    classeT2('Alta', 55, 64, 'dentro'),
    {
      classe: 'Crítica',
      sle: null,
      n: 10,
      dentroDoSle: {
        status: 'insuficiente' as const,
        k: 8,
        n: 10,
        minimo: 20 as const,
        pct: 80,
      },
      statusMeta: 'sem-referencia',
      estouros: { total: 0, porEtapa: [] },
    },
    {
      classe: 'Baixa',
      sle: null,
      n: 30,
      dentroDoSle: null,
      statusMeta: 'sem-referencia',
      estouros: { total: 0, porEtapa: [] },
    },
  ],
}

describe('T2 aderência ao SLE', () => {
  const comAmostra = (n: number, k: number) => ({
    ...t2,
    classes: [
      {
        classe: 'Crítica',
        sle: null,
        n,
        dentroDoSle: {
          status: 'insuficiente' as const,
          k,
          n,
          minimo: 20 as const,
          pct: n ? (k / n) * 100 : 0,
        },
        statusMeta: 'sem-referencia',
        estouros: { total: 0, porEtapa: [] },
      },
    ],
  })

  it('T2.6 (K-697): com a marca ligada, o cartao do T2 mostra o aviso de troca de criterio com a data', async () => {
    vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada')
    const criterios = {
      serie: [
        { id: 'prio-cartao', data: '2026-04-01', descricao: 'Separacao pela prioridade do cartao' },
      ],
      janela: [],
    }
    renderizarApp('/tatico', new FonteFixa({ T2: { ...t2, criterios } }))
    const aviso = await within(await cartao('T2')).findByTestId('aviso-criterio')
    expect(aviso).toHaveTextContent('mudança de critério')
    expect(aviso).toHaveTextContent('Separacao pela prioridade do cartao')
    vi.unstubAllEnvs()
  })

  it('K-756: com 5 itens o SLE aparece, com o aviso de amostra pequena e quantos entraram', async () => {
    renderizarApp('/tatico', new FonteFixa({ T2: comAmostra(5, 4) }))
    const linha = await within(await cartao('T2')).findByTestId('t2-Crítica')
    expect(linha).toHaveTextContent('4 de 5 entregues dentro do prazo combinado (SLE): 80%')
    expect(within(linha).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 5 itens',
    )
    expect(within(linha).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 5 itens. A porcentagem pode mudar muito com poucas entregas.',
    )
    // K-808 A2: o aviso fica só no selo; a leitura não o repete
    const leitura = within(await cartao('T2')).getByTestId('leitura-T2')
    expect(leitura).toHaveTextContent(
      'Crítica: 80% das entregas ficaram dentro do prazo combinado (SLE).',
    )
    expect(leitura).not.toHaveTextContent('amostra pequena')
  })

  it('K-771: com 5 itens o prazo em dias e o semáforo do back aparecem com o selo de amostra pequena', async () => {
    const dto = comAmostra(5, 4)
    Object.assign(dto.classes[0]!, {
      sleAmostraPequena: { n: 5, valor: { diasUteis: 7, publicadoEm: '2026-03-02' } },
      statusMetaAmostraPequena: { n: 5, valor: 'dentro' },
    })
    renderizarApp('/tatico', new FonteFixa({ T2: dto }))
    const linha = await within(await cartao('T2')).findByTestId('t2-Crítica')
    expect(linha).toHaveTextContent(
      '4 de 5 entregues dentro do prazo combinado (SLE) de 7 dias úteis',
    )
    expect(linha).toHaveTextContent('publicado em 02/03/2026, provisório')
    expect(linha.querySelector('[data-status="dentro"]')).not.toBeNull()
    expect(linha.querySelector('[data-status="sem-referencia"]')).toBeNull()
    expect(within(linha).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 5 itens',
    )
  })

  it('K-756: com 1 item o valor aparece com o selo no singular', async () => {
    renderizarApp('/tatico', new FonteFixa({ T2: comAmostra(1, 1) }))
    const linha = await within(await cartao('T2')).findByTestId('t2-Crítica')
    expect(linha).toHaveTextContent('1 de 1 entregues dentro do prazo combinado (SLE): 100%')
    expect(within(linha).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 1 item',
    )
  })

  it('K-756: com 19 itens e valor da API o valor aparece com o selo', async () => {
    renderizarApp('/tatico', new FonteFixa({ T2: comAmostra(19, 15) }))
    const linha = await within(await cartao('T2')).findByTestId('t2-Crítica')
    expect(linha).toHaveTextContent('15 de 19 entregues dentro do prazo combinado (SLE)')
    expect(within(linha).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 19 itens',
    )
  })

  it('K-756: n maior que 0 sem pct (campo ausente) não inventa valor e diz que o SLE não está definido', async () => {
    const dto = comAmostra(7, 5)
    delete (dto.classes[0]!.dentroDoSle as { pct?: number }).pct
    renderizarApp('/tatico', new FonteFixa({ T2: dto }))
    const linha = await within(await cartao('T2')).findByTestId('t2-Crítica')
    expect(linha).not.toHaveTextContent('%')
    expect(linha).toHaveTextContent(
      'Prazo combinado (SLE) não definido para esta prioridade (7 itens).',
    )
    expect(within(linha).queryByTestId('selo-amostra-pequena')).toBeNull()
  })

  it('K-756: com 0 itens não há valor nem selo', async () => {
    renderizarApp('/tatico', new FonteFixa({ T2: comAmostra(0, 0) }))
    const linha = await within(await cartao('T2')).findByTestId('t2-Crítica')
    expect(linha).not.toHaveTextContent('%')
    expect(linha).toHaveTextContent('Sem entregas nesta prioridade no período.')
    expect(within(linha).queryByTestId('selo-amostra-pequena')).toBeNull()
  })

  it('K-756/K-808 A2: em Ver como tabela, o rótulo da barra é limpo (o aviso fica no selo da linha)', async () => {
    renderizarApp('/tatico', new FonteFixa({ T2: t2 }))
    const el = await cartao('T2')
    await userEvent.click(await within(el).findByRole('button', { name: 'Ver como tabela' }))
    const tab = within(el).getByTestId('tabela-T2')
    // n = 10 (< 20): o rótulo da barra não repete o aviso do selo
    expect(within(tab).getByRole('rowheader', { name: 'Crítica' })).toBeInTheDocument()
    expect(
      within(tab).getByRole('columnheader', { name: 'Dentro do prazo combinado (SLE) (%)' }),
    ).toBeInTheDocument()
    expect(within(tab).queryByText(/Crítica.*amostra pequena/)).toBeNull()
    // n = 64 (>= 20): rótulo limpo, sem aviso
    expect(within(tab).getByRole('rowheader', { name: 'Média' })).toBeInTheDocument()
    expect(within(tab).getByRole('rowheader', { name: 'Alta' })).toBeInTheDocument()
    expect(within(tab).queryByText(/Média.*amostra pequena/)).toBeNull()
    expect(within(tab).queryByText(/Alta.*amostra pequena/)).toBeNull()
  })

  it('B1: sem nenhuma prioridade publicável e a faixa sendo a maioria, a leitura diz que a maior parte está sem prioridade', async () => {
    const dto = { ...t2, semPrioridade: { n: 60, total: 100 }, classes: [] }
    renderizarApp('/tatico', new FonteFixa({ T2: dto }))
    const el = await cartao('T2')
    expect(await within(el).findByTestId('leitura-T2')).toHaveTextContent(
      'A maior parte dos cartões deste recorte está sem prioridade; nenhuma prioridade tem amostra suficiente',
    )
  })

  it('B1/B2/B3', async () => {
    renderizarApp('/tatico', new FonteFixa({ T2: t2 }))
    const el = await cartao('T2')
    const padrao = await within(el).findByTestId('t2-Média')
    expect(padrao).toHaveTextContent('84,4%')
    expect(padrao).toHaveTextContent('Fora da meta')
    expect(within(el).getByTestId('t2-Alta')).toHaveTextContent('Dentro da meta')
    expect(within(el).getByTestId('t2-Baixa')).toHaveTextContent(
      'Prazo combinado (SLE) não definido para esta prioridade (30 itens).',
    )
    const critica = within(el).getByTestId('t2-Crítica')
    expect(critica).toHaveTextContent('8 de 10 entregues dentro do prazo combinado (SLE): 80%')
    expect(within(critica).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 10 itens',
    )
    expect(within(el).getByTestId('leitura-T2')).toHaveTextContent(
      'Crítica: 80% das entregas ficaram dentro do prazo combinado (SLE).',
    )
    expect(within(el).getByTestId('leitura-T2')).not.toHaveTextContent('amostra pequena')
    expect(padrao).toHaveTextContent('publicado em 02/03/2026')
    const mapa = within(el).getByRole('region', { name: /qual etapa durou mais/ })
    expect(mapa).toHaveAccessibleName(/^Mapa de calor: Nos itens que passaram do prazo/)
    expect(within(mapa).getByRole('row', { name: /Média/ })).toHaveTextContent('10')
    const faixa = within(el).getByTestId('sem-prioridade-T2')
    expect(faixa).toHaveTextContent('Sem prioridade (BusinessMap): 1 de 120 entregues (1%).')
    expect(faixa).toHaveAttribute('data-destaque', 'nao')
  })
})

const nat = (natureza: string, pct: number | null, quantidade = 30) => ({
  natureza,
  abaixoDe20: pct === null,
  itens: { quantidade, pct },
  tempo: { quantidade: 80, pct },
})
const t3 = (st: 'ok' | 'insuficiente') => ({
  ...COMUM,
  status: st,
  naturezas: [
    nat('Produto', 51),
    nat('Habilitador', 30),
    nat('Correção em produção', 19),
    nat('Saúde técnica e de processo', null, 4),
  ],
})

describe('T3 alocação', () => {
  it('E7.496: quatro fatias, só a divisão realizada, sem acordado, desvio nem selo', async () => {
    renderizarApp('/tatico', new FonteFixa({ T3: t3('ok') }))
    const el = await cartao('T3')
    expect((await within(el).findAllByText(/^realizado 51/)).length).toBeGreaterThan(0)
    for (const f of [
      'Produto',
      'Habilitador',
      'Correção em produção',
      'Saúde técnica e de processo',
    ])
      expect(within(el).getAllByText(new RegExp(`^${f}`)).length).toBeGreaterThan(0)
    expect(within(el).queryByText(/acordado/i)).not.toBeInTheDocument()
    expect(within(el).queryByText(/desvio [+\d-]/i)).not.toBeInTheDocument()
    expect(within(el).queryByText(/Desvio acima/)).not.toBeInTheDocument()
    expect(within(el).getByRole('radio', { name: 'Itens' })).toBeChecked()
  })
  it('fatia sem percentual da fonte mostra a contagem e "amostra pequena"', async () => {
    renderizarApp('/tatico', new FonteFixa({ T3: t3('ok') }))
    const el = await cartao('T3')
    expect(await within(el).findByText(/^4 itens · amostra pequena$/)).toBeInTheDocument()
    expect(within(el).getByTestId('leitura-T3')).toHaveTextContent('abaixo de 100%')
  })
  it('alternador Tempo de ciclo troca a unidade; sem 20 itens no total, a fatia não cita "menos de 20 entregas" quando não está abaixo', async () => {
    renderizarApp('/tatico', new FonteFixa({ T3: t3('ok') }))
    const el = await cartao('T3')
    await userEvent.click(await within(el).findByRole('radio', { name: 'Tempo de ciclo' }))
    expect((await within(el).findAllByText(/dias úteis de ciclo/)).length).toBeGreaterThan(0)
  })
  it('todas as fatias com 20 ou mais entregas: a leitura não cita fatia abaixo de 20', async () => {
    const base = t3('ok')
    const naturezas = base.naturezas.map((n) => nat(n.natureza, 25, 30))
    renderizarApp('/tatico', new FonteFixa({ T3: { ...base, naturezas } }))
    const el = await cartao('T3')
    await within(el).findAllByText(/^realizado 25/)
    expect(within(el).getByTestId('leitura-T3')).not.toHaveTextContent('amostra pequena')
  })
  it('total >= 20 com todas as fatias abaixo de 20: uma frase no lugar do gráfico vazio', async () => {
    const base = t3('ok')
    const naturezas = base.naturezas.map((n) => nat(n.natureza, null, 5))
    renderizarApp('/tatico', new FonteFixa({ T3: { ...base, naturezas } }))
    const el = await cartao('T3')
    expect(await within(el).findByTestId('t3-sem-fatia')).toHaveTextContent(
      'Nenhuma fatia tem percentual publicado',
    )
    expect(within(el).queryByRole('img')).not.toBeInTheDocument()
  })
  it('total insuficiente com fatia não marcada abaixo de 20: só a contagem', async () => {
    const base = t3('insuficiente')
    const naturezas = base.naturezas.map((n) => ({
      ...nat(n.natureza, null, 3),
      abaixoDe20: false,
    }))
    renderizarApp('/tatico', new FonteFixa({ T3: { ...base, naturezas } }))
    const el = await cartao('T3')
    expect((await within(el).findAllByText(/^3 itens$/)).length).toBe(4)
  })
  it('K-779: o aviso de amostra pequena diz a unidade da base do cartão (cards), não itens', async () => {
    const base = t3('insuficiente')
    const naturezas = base.naturezas.map((n) => nat(n.natureza, null, 3))
    const fonte = new FonteFixa({
      T3: { ...base, naturezas, base: { n: 4, unidade: 'cards', janela: COMUM.base.janela } },
    })
    renderizarApp('/tatico', fonte)
    const el = await cartao('T3')
    const aviso = await within(el).findByTestId('amostra-insuficiente-T3')
    expect(aviso).toHaveTextContent('Amostra pequena: 4 cards')
    expect(aviso).toHaveTextContent('Aqui há 4 cards')
    expect(aviso.textContent).not.toMatch(/itens/)
  })
  it('E1.181: a leitura diz "amostra pequena, N <unidade da base>", sem citar o 20, inclusive com N = 1', async () => {
    const base = t3('insuficiente')
    const naturezas = base.naturezas.map((n) => nat(n.natureza, null, 1))
    for (const [n, texto] of [
      [1, 'Percentuais indisponíveis: amostra pequena, 1 card.'],
      [4, 'Percentuais indisponíveis: amostra pequena, 4 cards.'],
    ] as const) {
      const fonte = new FonteFixa({
        T3: { ...base, naturezas, base: { n, unidade: 'cards', janela: COMUM.base.janela } },
      })
      const { unmount } = renderizarApp('/tatico', fonte)
      const el = await cartao('T3')
      const leitura = within(el).getByTestId('leitura-T3')
      expect(leitura).toHaveTextContent(texto)
      expect(leitura.textContent).not.toMatch(/20/)
      unmount()
    }
  })
  it('percentuais somem com menos de 20 itens no total (T-N20)', async () => {
    const base = t3('insuficiente')
    const naturezas = base.naturezas.map((n) => nat(n.natureza, null, 3))
    renderizarApp('/tatico', new FonteFixa({ T3: { ...base, naturezas } }))
    const el = await cartao('T3')
    expect(await within(el).findByTestId('amostra-insuficiente-T3')).toBeInTheDocument()
    expect(el).not.toHaveTextContent('realizado')
    expect(within(el).getAllByText(/^3 itens · amostra pequena$/).length).toBe(4)
  })
})

const faixa = (m: number) => ({ min: 1, max: 20, mediana: m, media: m })
const semanas = [{ semana: '2026-09-28', emAndamento: false, chegada: 5, vazao: 4 }]
const t4 = {
  ...COMUM,
  semPrioridade: { n: 0, total: 80 },
  classes: [
    {
      classe: 'Média',
      n: 100,
      estatistica: ok(100, {
        chegada: faixa(11),
        vazao: faixa(8),
        razao: 1.01,
        backlog: 36,
        semanasParaZerar: null,
        filaCresce: true,
        situacaoFila: 'cresce' as const,
        saldo: -3,
      }),
      statusMeta: 'fora' as const,
      totais: { chegadas: 132, saidas: 96, backlog: 36 },
      semanas,
    },
    {
      classe: 'Crítica',
      n: 16,
      estatistica: insuf(16),
      statusMeta: 'sem-referencia' as const,
      totais: { chegadas: 9, saidas: 7, backlog: 4 },
      semanas: [{ semana: '2026-09-28', emAndamento: false, chegada: 9, vazao: 7 }],
    },
    {
      classe: 'Alta',
      n: 40,
      estatistica: ok(40, {
        chegada: faixa(0),
        vazao: faixa(3),
        razao: null,
        backlog: 0,
        semanasParaZerar: null,
        filaCresce: false,
        situacaoFila: 'estavel' as const,
        saldo: 3,
      }),
      statusMeta: 'sem-referencia' as const,
      totais: { chegadas: 0, saidas: 36, backlog: 0 },
      semanas,
    },
  ],
}

describe('T4 demanda x capacidade', () => {
  it.each([
    [1, 1, 'Média: chega 1 item por semana e sai 1 (média das semanas completas).'],
    [0.96, 0.96, 'Média: chega 1 item por semana e sai 1 (média das semanas completas).'],
    [3, 2, 'Média: chegam 3 itens por semana e saem 2 (média das semanas completas).'],
  ])('K-677: leitura pelo valor exibido (chegada %s, vazão %s)', async (c, v, esperado) => {
    const um = {
      ...t4,
      classes: [
        {
          ...t4.classes[0]!,
          estatistica: ok(100, {
            chegada: faixa(c),
            vazao: faixa(v),
            razao: 1,
            backlog: 0,
            semanasParaZerar: 2,
            filaCresce: false,
            situacaoFila: 'diminui' as const,
            saldo: 0,
          }),
        },
        ...t4.classes.slice(1),
      ],
    }
    renderizarApp('/tatico', new FonteFixa({ T4: um }))
    const el = await cartao('T4')
    expect(await within(el).findByTestId('leitura-T4')).toHaveTextContent(esperado)
  })

  it('D1/D2: sempre por prioridade, razão indefinida sem chegada, contagens abaixo de 20', async () => {
    renderizarApp('/tatico', new FonteFixa({ T4: t4 }))
    const el = await cartao('T4')
    const tab = await within(el).findByTestId('tabela-T4-classes')
    expect(
      within(within(tab).getByRole('row', { name: /Média/ })).getByText('1,01'),
    ).toBeInTheDocument()
    expect(within(tab).getByRole('row', { name: /Alta/ })).toHaveTextContent('Indefinida')
    expect(within(tab).getByRole('row', { name: /Crítica/ })).toHaveTextContent('Chegadas: 9')
    expect(within(tab).getByRole('row', { name: /Crítica/ })).toHaveTextContent(
      'amostra pequena, 16 itens',
    )
    expect(within(tab).queryByRole('row', { name: /Total|Todas/ })).not.toBeInTheDocument()
    expect(within(el).getByTestId('leitura-T4')).toHaveTextContent(
      'A fila cresce: chegam mais itens do que saem',
    )
    expect(el).not.toHaveTextContent(/semanas para zerar fila/i)
    // K-444: único conteúdo do <p>: alvo de 44 px no toque, inline-flex para o min-height valer
    expect(within(el).getByRole('link', { name: 'Veja o lead time (T1)' })).toHaveClass(
      'alvo',
      'inline-flex',
      'items-center',
    )
    const faixa = within(el).getByTestId('sem-prioridade-T4')
    expect(faixa).toHaveTextContent(
      'Sem prioridade (BusinessMap): nenhum cartão sem prioridade neste recorte.',
    )
    expect(faixa).not.toHaveTextContent('A chegada total é maior que a soma das prioridades acima.')
    // a faixa vem logo depois da tabela de razão (M2), não depois do seletor
    expect(
      within(el).getByTestId('tabela-T4-classes').compareDocumentPosition(faixa) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })
})

const grupo = (id: string, nome: string, n: number, st: 'ok' | 'insuf', pct = 40) => ({
  id,
  nome,
  n,
  estatistica:
    st === 'ok'
      ? ok(n, {
          pctFalha: pct,
          origens: [
            { origem: 'Demanda de valor' as const, n: n * (1 - pct / 100), pct: 100 - pct },
            { origem: 'Falta de treinamento do usuário' as const, n: (n * pct) / 100, pct },
          ],
          origemMaior: 'Falta de treinamento do usuário' as const,
        })
      : insuf(n),
})
const t5 = {
  ...COMUM,
  base: { n: 64, unidade: 'chamados', janela: J },
  porSistema: [
    grupo('a', 'Alfa', 30, 'ok', 80),
    grupo('b', 'Beta', 90, 'ok', 10),
    grupo('c', 'Fluig', 11, 'insuf'),
  ],
  porArea: [grupo('x', 'Fiscal', 25, 'ok'), grupo('y', 'Contábil', 25, 'ok', 90)],
  variacaoSemestre: [
    { sistema: 'Alfa', atualPct: 80, anteriorPct: 90, variacaoPct: -15 },
    { sistema: 'Beta', atualPct: 10, anteriorPct: null, variacaoPct: null },
  ],
}

describe('T5 demanda de falha', () => {
  it('E1/E2: ordem por volume, selo só em sistemas, sem pessoas/equipes', async () => {
    renderizarApp('/tatico', new FonteFixa({ T5: t5 }))
    const el = await cartao('T5')
    const linhas = await within(el).findAllByRole('row')
    const nomes = linhas.map((l) => l.textContent)
    expect(nomes.findIndex((t) => t.startsWith('Beta'))).toBeLessThan(
      nomes.findIndex((t) => t.startsWith('Alfa')),
    )
    // Alfa e Beta são os dois sistemas da variação semestral (meta)
    expect(within(el).getAllByText('Foco da meta')).toHaveLength(2)
    expect(within(el).getByText(/−15%|-15%/, { selector: 'li' })).toBeInTheDocument()
    expect(within(el).getByText(/Comparação indisponível/)).toBeInTheDocument()
    expect(within(el).getByTestId('t5-sem-amostra')).toHaveTextContent(
      'Fluig: amostra pequena, 11 chamados',
    )
    expect(el).toHaveTextContent('Ordem por volume de demanda. Não é um ranking.')
    await userEvent.click(within(el).getByRole('tab', { name: 'Por área' }))
    expect(within(el).queryByText('Foco da meta')).not.toBeInTheDocument()
    expect(el).toHaveTextContent('não das áreas')
    // desempate/ordem das áreas: volume igual -> alfabética
    const l2 = within(el)
      .getAllByRole('row')
      .map((l) => l.textContent)
    expect(l2.findIndex((t) => t.startsWith('Contábil'))).toBeLessThan(
      l2.findIndex((t) => t.startsWith('Fiscal')),
    )
  })
  it('T-T5 e T-PROIB: nenhum nome de equipe no cartão', async () => {
    renderizarApp('/tatico')
    const el = await cartao('T5')
    await waitFor(() => expect(within(el).getByTestId('base-T5')).toBeInTheDocument())
    expect(el.textContent).not.toMatch(/SSSC|Equipe\b/i)
  })
})

const t7 = (n: number) => ({
  ...COMUM,
  janelaPercentis: JANELA,
  kpis: { frentesEmAndamento: 11, projetosComFrentes: 4, limiteFrentes: 8, acimaDoLimite: true },
  porProjeto: [
    { projetoId: 'p1', projeto: 'Alfa', abertas: 6 },
    { projetoId: 'p2', projeto: 'Beta', abertas: 5 },
  ],
  idades: [
    {
      cardId: 'c1',
      titulo: 'Frente nova',
      projeto: 'Alfa',
      idadeDiasUteis: 3,
      situacao: 'dentro' as const,
    },
    {
      cardId: 'c2',
      titulo: 'Frente velha',
      projeto: 'Beta',
      idadeDiasUteis: 90,
      situacao: 'acima-p95' as const,
    },
  ],
  referencia: n >= 20 ? ok(n, { p50: 10, p85: 30, p95: 50 }) : insuf(n),
  histograma:
    n >= 20 ? ok(n, { faixas: [{ rotulo: '0-10', min: 0, max: 10, contagem: n }] }) : insuf(n),
})

describe('T7 fluxo de frentes', () => {
  it('E7.498: sem limite de frentes, sem comparação nem selo de limite', async () => {
    const base = t7(27)
    renderizarApp(
      '/tatico',
      new FonteFixa({
        T7: { ...base, kpis: { ...base.kpis, limiteFrentes: null, acimaDoLimite: null } },
      }),
    )
    const el = await cartao('T7')
    expect(await within(el).findByText('Sem limite de frentes')).toBeInTheDocument()
    expect(within(el).queryByText('sem limite')).not.toBeInTheDocument()
    expect(within(el).getByText('projetos com frentes em andamento')).toBeInTheDocument()
    expect(within(el).queryByText(/não definido/)).not.toBeInTheDocument()
    expect(within(el).queryByText('Sem meta numérica')).not.toBeInTheDocument()
    expect(within(el).queryByText('Acima do limite')).not.toBeInTheDocument()
    expect(within(el).queryByText('Dentro do limite')).not.toBeInTheDocument()
  })
  it('F1: com n<20 somem percentis e histograma; KPIs e lista permanecem; ordem temporal', async () => {
    renderizarApp('/tatico', new FonteFixa({ T7: t7(7) }))
    const el = await cartao('T7')
    const am = await within(el).findByTestId('amostra-insuficiente-T7')
    expect(am).toHaveAttribute('data-variante', 'lenta')
    expect(am).toHaveTextContent('Foram concluídas 7 frentes')
    expect(within(el).queryByRole('alert')).not.toBeInTheDocument()
    expect(el).toHaveTextContent('frentes em andamento')
    const rows = within(
      within(el).getByRole('region', { name: /Frentes abertas; Ordem inicial: da mais antiga/ }),
    ).getAllByRole('row')
    expect(rows[1]).toHaveTextContent('Frente velha')
  })
  it('com n>=20 publica referência e histograma só de frentes', async () => {
    renderizarApp('/tatico', new FonteFixa({ T7: t7(27) }))
    const el = await cartao('T7')
    await waitFor(() =>
      expect(within(el).queryByTestId('amostra-insuficiente-T7')).not.toBeInTheDocument(),
    )
    expect(el).toHaveTextContent(/frentes/i)
  })
})

describe('T7 frentes pelo projetoId (K-674)', () => {
  const doisAlfa = (idades: unknown[]) => ({
    ...t7(27),
    porProjeto: [
      { projetoId: 'p1', projeto: 'Alfa', abertas: 3 },
      { projetoId: 'p2', projeto: 'Alfa', abertas: 2 },
    ],
    idades,
  })
  const frente = (cardId: string, projetoId?: string) => ({
    cardId,
    titulo: `Frente ${cardId}`,
    projeto: 'Alfa',
    ...(projetoId ? { projetoId } : {}),
    idadeDiasUteis: 5,
    situacao: 'dentro' as const,
  })
  const colunaDe = async (titulo: string) => {
    const el = await cartao('T7')
    const ver = within(el).queryByRole('button', { name: 'Ver como tabela' })
    if (ver) await userEvent.click(ver)
    const tabela = await within(el).findByRole('table', {
      name: /Idade das frentes abertas por projeto/,
    })
    const linha = (await within(tabela).findAllByRole('row')).find((l) =>
      l.textContent.includes(titulo),
    )
    return within(linha as HTMLElement).getAllByRole('cell')[0]?.textContent
  }
  it('dois projetos de mesmo título: a frente vai à coluna do seu projetoId', async () => {
    renderizarApp(
      '/tatico',
      new FonteFixa({ T7: doisAlfa([frente('c1', 'p1'), frente('c2', 'p2')]) }),
    )
    await waitFor(async () => expect(await colunaDe('Frente c2')).toBe('Alfa (p2)'))
    expect(await colunaDe('Frente c1')).toBe('Alfa (p1)')
  })
  it('frente sem projetoId mantém o comportamento antigo (pelo título)', async () => {
    renderizarApp('/tatico', new FonteFixa({ T7: doisAlfa([frente('c3')]) }))
    await waitFor(async () => expect(await colunaDe('Frente c3')).toBe('Alfa (p1)'))
  })
  it('frente com projetoId desconhecido e título que não é o do primeiro projeto: não cai na coluna 0', async () => {
    const f = { ...frente('c4', 'p9'), projeto: 'Beta' }
    renderizarApp('/tatico', new FonteFixa({ T7: doisAlfa([f]) }))
    await waitFor(async () => expect(await colunaDe('Frente c4')).toBe('Projeto não identificado'))
  })
  it('frente sem id e sem título conhecido vai a "Projeto não identificado"', async () => {
    const f = { ...frente('c5'), projeto: 'Beta' }
    renderizarApp('/tatico', new FonteFixa({ T7: doisAlfa([f, frente('c6', 'p2')]) }))
    await waitFor(async () => expect(await colunaDe('Frente c5')).toBe('Projeto não identificado'))
    expect(await colunaDe('Frente c6')).toBe('Alfa (p2)')
  })
  it('a tabela de frentes usa o mesmo rótulo do gráfico', async () => {
    renderizarApp(
      '/tatico',
      new FonteFixa({
        T7: doisAlfa([frente('c7', 'p2'), { ...frente('c8', 'p9'), projeto: 'Beta' }]),
      }),
    )
    const el = await cartao('T7')
    const tabela = await within(el).findByRole('table', { name: /Frentes abertas/ })
    const cel = async (t: string) =>
      within(
        (await within(tabela).findAllByRole('row')).find((l) =>
          l.textContent.includes(t),
        ) as HTMLElement,
      ).getAllByRole('cell')[0]?.textContent
    expect(await cel('Frente c7')).toBe('Alfa (p2)')
    expect(await cel('Frente c8')).toBe('Projeto não identificado')
  })
})

const t9 = {
  ...COMUM,
  projetosComEscopoCrescido: 1,
  projetos: [
    {
      projetoId: 'p',
      projeto: 'Alfa',
      totalFrentes: 21,
      originais: 16,
      adicionadas: 5,
      concluidas: 8,
      emAndamento: 5,
      aFazer: 8,
      avancoPct: 38.1,
      crescimentoEscopoPct: 31.25,
    },
  ],
}
describe('T9 avanço e escopo', () => {
  it('G1/G2: avanço e escopo na mesma linha, sem campo de avanço manual', async () => {
    renderizarApp('/tatico', new FonteFixa({ T9: t9 }))
    const el = await cartao('T9')
    const linha = await within(el).findByRole('row', { name: /Alfa/ })
    expect(linha).toHaveTextContent('8 de 21 frentes (38%)')
    expect(linha).toHaveTextContent('Frentes adicionadas depois do início: +')
    expect(linha).toHaveTextContent('o escopo cresceu 31%')
    expect(within(el).queryByRole('textbox')).not.toBeInTheDocument()
    expect(within(el).queryByRole('spinbutton')).not.toBeInTheDocument()
    expect(within(el).queryByRole('slider')).not.toBeInTheDocument()
  })
  it('a leitura abre com o número de projetos com frentes no escopo (K-736)', async () => {
    renderizarApp('/tatico', new FonteFixa({ T9: t9 }))
    const el = await cartao('T9')
    expect(await within(el).findByTestId('leitura-T9')).toHaveTextContent(
      /^1 projeto com frentes no escopo\./,
    )
  })
  it('a faixa Atenção diz projetos com frentes adicionadas depois do início (K-729)', async () => {
    renderizarApp('/tatico', new FonteFixa({ T9: t9 }))
    const faixa = await screen.findByTestId('faixa-atencao')
    const item = await within(faixa).findByText(
      '1 projeto com frentes adicionadas depois do início',
    )
    expect(item).toBeInTheDocument()
    expect(faixa).not.toHaveTextContent(/escopo crescido/)
  })
})

describe('painel Tático', () => {
  it('mostra seções A, B e C e todos os cartões (sem placeholder), em dados mock', async () => {
    renderizarApp('/tatico')
    for (const c of ['T1', 'T2', 'T3', 'T4', 'T5', 'T7', 'T9']) await cartao(c)
    expect(screen.queryByTestId('placeholder-painel')).not.toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 2 }).length).toBeGreaterThanOrEqual(3)
  })
  it('?mock=erro:t2: só T2 falha', async () => {
    renderizarApp('/tatico?mock=erro:t2')
    expect(await screen.findByTestId('estado-erro-T2')).toBeInTheDocument()
    expect(await screen.findByTestId('metrica-T1')).toBeInTheDocument()
  })
})

describe('Espera invisível no painel (K-042)', () => {
  it('o Tático traz a seção com o cartão compacto EI-FL2', async () => {
    renderizarApp('/tatico')
    const el = await cartao('EI-FL2')
    const secao = document.getElementById('espera-invisivel') as HTMLElement
    expect(
      within(secao).getByRole('heading', {
        level: 2,
        name: /Quanto do tempo do solicitante fica fora da nossa gestão/,
      }),
    ).toBeInTheDocument()
    expect(secao).toContainElement(el)
  })
})

describe('K-676: texto do T5 e chip de meta do T7', () => {
  it('T5: a leitura nomeia o grupo de maior volume, a parcela de falha e a maior origem', async () => {
    renderizarApp('/tatico', new FonteFixa({ T5: t5 }))
    const el = await cartao('T5')
    const leitura = await within(el).findByTestId('leitura-T5')
    expect(leitura).toHaveTextContent(
      /^Beta, de maior volume: 10(,0)?% dos pedidos existem porque algo antes falhou; a maior origem é "Falta de treinamento do usuário"\.$/,
    )
  })
  it('T5: a variação do semestre usa o sinal, a meta de −15% e o aviso de amostra insuficiente', async () => {
    renderizarApp('/tatico', new FonteFixa({ T5: t5 }))
    const el = await cartao('T5')
    const lista = await within(el).findByRole('list', {
      name: 'Variação contra o mesmo período, seis meses antes',
    })
    const itens = within(lista).getAllByRole('listitem')
    expect(itens[0]).toHaveTextContent(
      /^Alfa: [−-]15(,0)?% contra o mesmo período, seis meses antes \(meta −15%\)\.$/,
    )
    expect(itens[1]).toHaveTextContent(
      'Beta: Comparação indisponível: amostra insuficiente em uma das janelas.',
    )
  })
  it('T7: o chip de meta diz "Sem limite de frentes" com o estado sem-meta, nunca "Sem meta numérica"', async () => {
    renderizarApp('/tatico', new FonteFixa({ T7: t7(27) }))
    const el = await cartao('T7')
    const chip = await within(el).findByText('Sem limite de frentes')
    expect(chip.closest('[data-status]')).toHaveAttribute('data-status', 'sem-meta')
    expect(within(el).queryByText('Sem meta numérica')).not.toBeInTheDocument()
  })
  it('T7: a leitura conta as frentes acima do P85 só com referência publicada', async () => {
    renderizarApp('/tatico', new FonteFixa({ T7: t7(27) }))
    const el = await cartao('T7')
    const leitura = await within(el).findByTestId('leitura-T7')
    expect(leitura).toHaveTextContent('4 projetos têm frentes em andamento (11 abertas).')
    expect(leitura).toHaveTextContent(
      'acima do P85 (limite que 85 de cada 100 entregues respeitaram)',
    )
  })
  it('T7: com amostra insuficiente a leitura não cita o P85', async () => {
    renderizarApp('/tatico', new FonteFixa({ T7: t7(7) }))
    const el = await cartao('T7')
    const leitura = await within(el).findByTestId('leitura-T7')
    expect(leitura).toHaveTextContent('4 projetos têm frentes em andamento (11 abertas).')
    expect(leitura).not.toHaveTextContent('P85')
  })
})
