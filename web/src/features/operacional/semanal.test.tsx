import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { COMUM, FonteFixa, J, JANELA, insuf, ok } from '@/features/painel/testes/fonteFixa'
import { limiteEspera } from '@/test/espera'

const cartao = async (c: string) => {
  const el = await screen.findByTestId(`metrica-${c}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(4000),
  })
  return el
}
const URL = '/operacional?cadencia=semanal'
const taxaOk = (k: number, n: number) => ({ status: 'ok' as const, k, n, pct: (k / n) * 100 })
const taxaIns = (k: number, n: number) => ({
  status: 'insuficiente' as const,
  k,
  n,
  minimo: 20 as const,
})

describe('Operacional semanal: estrutura', () => {
  it('seções com h2 e ids, ordem O3, O9, O4, O12, O10, O7, O15, O18, EI-FL1; O12 só em Compromissos; "Ir para"', async () => {
    renderizarApp(URL)
    await cartao('O3')
    const ordem = screen
      .getAllByTestId(/^metrica-/)
      .map((e) => e.getAttribute('data-testid')?.replace('metrica-', ''))
    expect(ordem).toEqual(['O3', 'O9', 'O4', 'O12', 'O10', 'O7', 'O15', 'O18', 'EI-FL1'])
    const secoes: [string, string][] = [
      ['tempo', 'Tempo'],
      ['fluxo', 'Fluxo'],
      ['compromissos', 'Compromissos'],
      ['backlog', 'Backlog'],
      ['qualidade', 'Qualidade'],
      ['espera-invisivel', 'Quanto tempo uma demanda espera até o time assumi-la?'],
    ]
    for (const [id, nome] of secoes) {
      const sec = document.getElementById(id) as HTMLElement
      expect(within(sec).getByRole('heading', { level: 2, name: nome })).toBeInTheDocument()
    }
    expect(
      within(document.getElementById('fluxo') as HTMLElement).queryByTestId('metrica-O12'),
    ).toBeNull()
    const nav = screen.getByRole('navigation', { name: 'Ir para' })
    // F8: o resumo vem dos itens que o "Pede atenção na semana" já publica (O3, O12 e O10 neste cenário).
    await waitFor(() =>
      expect(
        within(nav)
          .getAllByRole('link')
          .map((l) => l.textContent),
      ).toEqual([
        'Tempo (1 métrica pede atenção)',
        'Fluxo',
        'Compromissos (1 métrica pede atenção)',
        'Backlog (1 métrica pede atenção)',
        'Qualidade',
        'Espera invisível',
        'Mais métricas',
      ]),
    )
  })
})

describe('O7 entrada x saída (A1 a A5, R9)', () => {
  const mes = (m: string, e: number, s: number, andamento = false) => ({
    mes: m,
    emAndamento: andamento,
    entrada: e,
    saida: s,
    saldoAcumulado: 0,
  })
  const tipo = (t: string, entrou: number, saiu: number, acima: boolean, acum = 0) => ({
    tipo: t,
    entrou,
    saiu,
    saldoPeriodo: entrou - saiu,
    saldoAcumulado: acum,
    situacao: acima ? 'cresce' : 'estavel',
    entradaAcimaDaSaidaNosMeses: acima,
    entradaAcimaDaSaidaNoTrimestre: acima,
    meses: [mes('2026-08', 3, 2), mes('2026-09', 2, 1), mes('2026-10', 1, 0, true)],
  })
  const dto = {
    ...COMUM,
    base: { n: 8, unidade: 'cards', janela: J },
    mesesExibidos: 6,
    totais: { entrou: 8, saiu: 3 },
    porTipo: [tipo('Melhoria', 5, 3, true, 7), tipo('Incidente', 3, 3, false, 1)],
  }
  it('saldo +2 com selo em texto, um múltiplo por tipo com escala própria, aviso de 6 meses, saldo acumulado (F4) na ordem da biblioteca', async () => {
    renderizarApp(`${URL}&periodo=4s`, new FonteFixa({ O7: dto }))
    const el = await cartao('O7')
    const resumo = within(el).getByTestId('tabela-O7-resumo')
    expect(resumo).toHaveTextContent('+2')
    expect(resumo).toHaveTextContent('Entrada acima da saída')
    expect(within(el).getByTestId('o7-aviso-6-meses')).toHaveTextContent(
      'Este gráfico mostra no mínimo 6 meses.',
    )
    expect(within(el).queryByText('(escala própria)')).toBeNull()
    // Um gráfico só: uma legenda com os tipos, e entrada e saída lado a lado por mês, cada uma empilhada por tipo.
    expect(within(el).getAllByRole('list', { name: 'Legenda' })).toHaveLength(1)
    expect(within(el).getByRole('list', { name: 'Legenda' })).toHaveTextContent(/Melhoria/)
    expect(within(el).getByRole('list', { name: 'Legenda' })).toHaveTextContent(/Incidente/)
    await userEvent.click(within(el).getByRole('button', { name: /Ver como tabela/i }))
    const tabelaGrafico = within(el).getByRole('table', {
      name: 'Entrada e saída por mês, empilhadas por tipo',
    })
    expect(tabelaGrafico).toHaveTextContent(/ago\S*\/2026 - entrada/i)
    expect(tabelaGrafico).toHaveTextContent(/ago\S*\/2026 - saída/i)
    // Valores, não só rótulos: em ago/2026 a entrada é 3 e a saída é 2 (por tipo); a saída não pode trazer a entrada.
    const celulas = (re: RegExp) => {
      const linha = within(tabelaGrafico)
        .getAllByRole('row')
        .find((l) => re.test(l.textContent))
      if (!linha) throw new Error(`linha ${String(re)} ausente da tabela`)
      return [...linha.querySelectorAll('td')].map((c) => c.textContent.trim())
    }
    expect(celulas(/ago\S*\/2026 - entrada/i)).toEqual(['3', '3', '6'])
    expect(celulas(/ago\S*\/2026 - saída/i)).toEqual(['2', '2', '4'])
    expect(celulas(/out\S*\/2026 - saída/i)).toEqual(['0', '0', '0'])
    // Eixo curto: E e S em cada barra e o mês uma vez (UX O7-1).
    expect(
      within(el).getByText(
        'Em cada mês, a primeira barra é o que entrou e a segunda, o que saiu. Cada cor é um tipo.',
      ),
    ).toBeInTheDocument()
    expect(within(el).getByRole('columnheader', { name: /Saldo acumulado/i })).toBeInTheDocument()
    const linhas = within(resumo).getAllByRole('row').slice(1)
    expect(linhas[0]).toHaveTextContent('Melhoria')
    expect(linhas[0]).toHaveTextContent('+7')
    expect(linhas[1]).toHaveTextContent('Incidente')
  })
})

describe('O9 três relógios (B2)', () => {
  const p = (a: number, b: number, c: number) => ({ p50: a, p85: b, p95: c })
  const p2 = (a: number, b: number) => ({ p50: a, p85: b })
  const faixas = [
    { rotulo: '0-5', min: 0, max: 5, contagem: 4 },
    { rotulo: '6-10', min: 6, max: 10, contagem: 6 },
  ]
  const dto = {
    ...COMUM,
    janelaPercentis: JANELA,
    classes: [
      {
        tipo: 'Melhoria',
        n: 20,
        relogios: ok(20, {
          cliente: p(45, 60, 80),
          equipe: p(18, 25, 30),
          ciclo: p(9, 12, 15),
          distanciaClienteCicloP50: 36,
        }),
        histogramas: ok(20, { cliente: faixas, equipe: faixas, ciclo: faixas }),
        serieMensal: [
          { mes: '2026-08', n: 20, cliente: null, equipe: null, ciclo: null },
          { mes: '2026-09', n: 20, cliente: p2(40, 55), equipe: p2(15, 22), ciclo: p2(8, 11) },
        ],
      },
      {
        tipo: 'Incidente',
        n: 12,
        relogios: insuf(12),
        histogramas: insuf(12),
        serieMensal: [],
      },
    ],
  }
  it('publica P50/P85/P95 com n=20 e, no tipo com n<20, só "Amostra insuficiente"; um tipo por vez', async () => {
    renderizarApp(URL, new FonteFixa({ O9: dto }))
    const el = await cartao('O9')
    expect(within(el).getByTestId('leitura-O9')).toHaveTextContent(
      'No tempo típico (P50) de Melhoria, o pedido leva 45 dias úteis do pedido à entrega; 18 desde que o item saiu da fila (backlog); 9 desde que a equipe se comprometeu. Ou seja, 36 dos 45 dias passam antes do compromisso.',
    )
    expect(within(el).getByTestId('tabela-O9-relogios')).toHaveTextContent('80')
    expect(within(el).getByTestId('selos-O9')).toHaveTextContent(
      'Antes do compromisso, no tempo típico (P50): 36 dias úteis',
    )
    expect(within(el).getByTestId('tabela-O9-mensal')).toHaveTextContent('55')
    expect(within(el).queryByRole('img', { name: /mês a mês/i })).toBeNull()
    expect(within(el).getAllByRole('heading', { level: 4 })).toHaveLength(1)
    expect(
      within(el).getByText('85 de cada 100 itens terminaram em até 12 dias úteis.'),
    ).toBeInTheDocument()
    await userEvent.selectOptions(within(el).getByLabelText('Ver o histograma de:'), 'cliente')
    expect(within(el).getByRole('heading', { level: 4 })).toHaveTextContent('(Cliente)')
    expect(
      within(el).getByText('85 de cada 100 itens terminaram em até 60 dias úteis.'),
    ).toBeInTheDocument()
    await userEvent.click(within(el).getByRole('tab', { name: /Incidente/ }))
    expect(await within(el).findByTestId('amostra-insuficiente-O9')).toHaveTextContent(
      'Amostra pequena: 12 itens',
    )
    expect(within(el).queryByTestId('tabela-O9-relogios')).toBeNull()
    expect(within(el).queryAllByRole('heading', { level: 4 })).toHaveLength(0)
  })
})

describe('O10 backlog (C1, C2)', () => {
  const faixas = [
    {
      rotulo: '0-30',
      min: 0,
      max: 30,
      contagem: 5,
      empilhado: [{ classe: 'Melhoria', contagem: 5 }],
    },
  ]
  const ev = [{ tipo: 'Melhoria', serie: [{ mes: '2026-09', n: 25, p50: 40, p85: 120 }] }]
  const base = {
    ...COMUM,
    referencia: '2026-10-09',
    evolucao: ev,
    statusMeta: 'fora',
  }
  it('n<20: contador >180 dias permanece, histogramas e evolução somem (Amostra insuficiente)', async () => {
    renderizarApp(
      URL,
      new FonteFixa({
        O10: {
          ...base,
          acimaDe180: { time: 3, cliente: 2 },
          time: { n: 12, histograma: insuf(12) },
          cliente: { n: 10, histograma: insuf(10) },
        },
      }),
    )
    const el = await cartao('O10')
    expect(within(el).getByTestId('o10-time-180')).toHaveTextContent('3')
    expect(within(el).getByText('Fora da meta')).toBeInTheDocument()
    expect(within(el).getByTestId('amostra-insuficiente-O10-time')).toBeInTheDocument()
    expect(within(el).queryByTestId('amostra-insuficiente-O10-cliente')).toBeNull()
    expect(within(el).getByTestId('amostra-insuficiente-O10-evolucao')).toBeInTheDocument()
    expect(within(el).queryByRole('tab')).toBeNull()
  })
  it('n>=20: só a visão do time e evolução com mediana e P85, nunca média', async () => {
    renderizarApp(
      URL,
      new FonteFixa({
        O10: {
          ...base,
          acimaDe180: { time: 0, cliente: 0 },
          time: { n: 30, histograma: ok(30, { faixas }) },
          cliente: { n: 25, histograma: ok(25, { faixas }) },
        },
      }),
    )
    const el = await cartao('O10')
    expect(within(el).getByText('Tudo o que está registrado')).toBeInTheDocument()
    expect(within(el).queryByText('O que alguém de fora ainda espera')).toBeNull()
    expect(within(el).queryByTestId('o10-cliente-180')).toBeNull()
    expect(el).not.toHaveTextContent(/vis[aã]o do cliente/i)
    expect(within(el).getByRole('tab', { name: /Melhoria/ })).toBeInTheDocument()
    expect(within(el).queryByText(/^m[eé]dia/i)).toBeNull()
  })
})

describe('O12 acordos e vencidos (D1 a D4)', () => {
  const resp = (i: number, s: number, t: number, n: number) => ({
    Interno: i,
    Solicitante: s,
    Terceiro: t,
    naoClassificado: n,
  })
  const mesesDto = (n: number) => ({
    mes: '2026-09',
    emAndamento: false,
    acordos: n,
    vencidos: 4,
    porResponsabilidade: resp(0, 2, 1, 1),
    pctVencidos: n >= 20 ? taxaOk(4, n) : taxaIns(4, n),
  })
  const dto = (interno: number, n: number) => ({
    ...COMUM,
    meses: [mesesDto(n)],
    totais: {
      acordos: n,
      vencidos: 4,
      porResponsabilidade: resp(interno, 2, 1, 1),
      pctVencidos: n >= 20 ? taxaOk(4, n) : taxaIns(4, n),
    },
    vencidosCausaInterna: interno,
    statusMeta: interno === 0 ? 'dentro' : 'fora',
  })
  it('099 (CA-O12-1, CA-O12-2, CA-O12-6): sem o campo de responsabilidade, "Sem dado real" no lugar do número, uma série só de vencidos e acordos e vencidos com dado', async () => {
    const base = dto(0, 12)
    const semParte = {
      ...base,
      meses: [{ ...base.meses[0], porResponsabilidade: null }],
      totais: { ...base.totais, porResponsabilidade: null },
      vencidosCausaInterna: null,
      motivoResponsabilidade:
        'aguardando o campo de responsabilidade do atraso no quadro do BusinessMap (...)',
      statusMeta: 'sem-referencia',
    }
    renderizarApp(URL, new FonteFixa({ O12: semParte }))
    const el = await cartao('O12')
    expect(within(el).queryByTestId('o12-causa-interna')).toBeNull()
    expect(within(el).getByTestId('estado-sem-dado-real-O12-causa-interna')).toBeInTheDocument()
    expect(within(el).getByTestId('o12-faixa-sem-responsabilidade')).toBeInTheDocument()
    expect(within(el).queryByText('Dentro da meta')).toBeNull()
    expect(within(el).queryByText('Fora da meta')).toBeNull()
    expect(el).not.toHaveTextContent('Vencido: Interno')
    expect(el).toHaveTextContent('Vencidos por causa interna: sem dado real')
    expect(el).toHaveTextContent('4 de 12 acordos venceram')
  })
  it('K-963 (A1): sem o campo de responsabilidade, "Acordos sem vencer" é neutra e "Vencidos" é alerta na legenda', async () => {
    const base = dto(0, 12)
    const semParte = {
      ...base,
      meses: [{ ...base.meses[0], porResponsabilidade: null }],
      totais: { ...base.totais, porResponsabilidade: null },
      vencidosCausaInterna: null,
      statusMeta: 'sem-referencia',
    }
    renderizarApp(URL, new FonteFixa({ O12: semParte }))
    const el = await cartao('O12')
    const itens = [...el.querySelectorAll('ul[aria-label="Legenda"] li')]
    const cor = (rotulo: string) =>
      itens
        .find((li) => li.textContent === rotulo)
        ?.querySelector('rect[rx]')
        ?.getAttribute('fill')
    expect(cor('Acordos sem vencer')).toBe('var(--serie-neutra)')
    expect(cor('Vencidos')).toBe('var(--serie-alerta)')
  })
  it('D2/D3: zero internos = Dentro da meta; k de n quando o mês tem menos de 20 acordos', async () => {
    renderizarApp(URL, new FonteFixa({ O12: dto(0, 12) }))
    const el = await cartao('O12')
    expect(within(el).getByText('Dentro da meta')).toBeInTheDocument()
    expect(within(el).getByTestId('o12-causa-interna')).toHaveTextContent('0')
    expect(within(el).getByTestId('o12-mes-2026-09')).toHaveTextContent('4 de 12')
    expect(within(el).getByTestId('o12-mes-2026-09')).not.toHaveTextContent('%')
    expect(el).toHaveTextContent('Não classificado')
  })
  it('D3: mais de zero internos = Fora da meta; com 20 acordos o percentual aparece', async () => {
    renderizarApp(URL, new FonteFixa({ O12: dto(2, 20) }))
    const el = await cartao('O12')
    expect(within(el).getByText('Fora da meta')).toBeInTheDocument()
    expect(within(el).getByTestId('o12-mes-2026-09')).toHaveTextContent('20%')
  })
})

describe('O15 bugs por fase (E1 a E3)', () => {
  const fases = [
    ['Desenvolvimento', 'contido', 5],
    ['Revisão de código', 'contido', 4],
    ['Teste interno', 'contido', 3],
    ['Homologação do negócio', 'negocio', 2],
    ['Produção', 'producao', 1],
  ].map(([fase, grupo, contagem]) => ({ fase, grupo, contagem }))
  const dto = (n: number) => ({
    ...COMUM,
    base: { n, unidade: 'bugs', janela: J },
    fases,
    bugsSemFase: 0,
    contencao: n >= 20 ? taxaOk(12, n) : taxaIns(12, n),
    escape: n >= 20 ? taxaOk(1, n) : taxaIns(1, n),
    serieMensal: [],
  })
  it('E1: 20 bugs publicam percentuais; 19 só contagens ("k de n"); texto fixo; sem status de meta', async () => {
    renderizarApp(URL, new FonteFixa({ O15: dto(20) }))
    const el = await cartao('O15')
    expect(within(el).getByTestId('o15-contencao')).toHaveTextContent('60%')
    expect(within(el).getByTestId('o15-texto-fixo')).toHaveTextContent(
      'O que se cobra é a taxa de escape, não o volume de bugs internos.',
    )
    expect(within(el).queryByText(/Dentro da meta|Fora da meta/)).toBeNull()
  })
  it('O15: os três grupos (contido, negócio, produção) têm preenchimento sólido distinto: serie-1, 2 e 3', async () => {
    renderizarApp(URL, new FonteFixa({ O15: dto(20) }))
    const el = await cartao('O15')
    const cor = (rotulo: string) =>
      within(el)
        .getAllByText(rotulo)
        .map((t) => t.querySelector('rect[rx]'))
        .find((r) => r !== null)
        ?.getAttribute('fill')
    expect([
      cor('Contido pela equipe'),
      cor('Chegou ao negócio'),
      cor('Escapou para produção'),
    ]).toEqual(['var(--serie-1)', 'var(--serie-5)', 'var(--serie-alerta)'])
  })
  it('O15: a linha mensal nomeia as séries "Contidos pela equipe (%)" e "Escaparam para produção (%)"', async () => {
    renderizarApp(
      URL,
      new FonteFixa({
        O15: {
          ...dto(20),
          serieMensal: [
            { mes: '2026-08', contencao: taxaOk(12, 20), escape: taxaOk(1, 20) },
            { mes: '2026-09', contencao: taxaOk(13, 20), escape: taxaOk(2, 20) },
          ],
        },
      }),
    )
    const el = await cartao('O15')
    expect(within(el).getAllByText('Contidos pela equipe (%)').length).toBeGreaterThan(0)
    expect(within(el).getAllByText('Escaparam para produção (%)').length).toBeGreaterThan(0)
  })
  it('E1: com 19 bugs só contagens', async () => {
    renderizarApp(URL, new FonteFixa({ O15: dto(19) }))
    const el = await cartao('O15')
    expect(within(el).getByTestId('o15-contencao')).toHaveTextContent('12 de 19')
    expect(within(el).getByTestId('o15-contencao')).not.toHaveTextContent('%')
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    const linhas = within(el)
      .getAllByRole('row')
      .slice(1)
      .map((r) => r.textContent)
    expect(linhas[0]).toContain('Desenvolvimento')
    expect(linhas[4]).toContain('Produção')
  })
})

describe('O15 fase de detecção com dado real (CA-1 a CA-11)', () => {
  const nomes = [
    'Desenvolvimento',
    'Revisão de código',
    'Teste interno',
    'Homologação do negócio',
    'Produção',
  ]
  const grupos = ['contido', 'contido', 'contido', 'negocio', 'producao']
  const mk = (contagens: (number | null)[], n: number, bugsSemFase: number) => ({
    ...COMUM,
    base: { n, unidade: 'bugs', janela: J },
    fases: nomes.map((fase, i) => ({ fase, grupo: grupos[i], contagem: contagens[i] })),
    bugsSemFase,
    contencao: n >= 20 ? taxaOk(12, n) : taxaIns(12, n),
    escape: n >= 20 ? taxaOk(1, n) : taxaIns(1, n),
    serieMensal: [],
  })
  const abrir = async (dto: unknown) => {
    renderizarApp(URL, new FonteFixa({ O15: dto }))
    return cartao('O15')
  }
  it('CA-1 e CA-2: nota com N e M, plural e singular', async () => {
    const el = await abrir(mk([20, 5, 5, 5, 5], 40, 3))
    expect(within(el).getByTestId('o15-fora')).toHaveTextContent(
      '3 de 43 bugs do período ficaram fora desta conta: não têm fase de detecção na base. Este cartão conta só bugs ligados a um card da demanda; bug sem card da demanda, ligado a Sprint ou a item em backlog não entra.',
    )
  })
  it('CA-2: singular', async () => {
    const el = await abrir(mk([20, 5, 5, 5, 5], 40, 1))
    expect(within(el).getByTestId('o15-fora')).toHaveTextContent(
      '1 de 41 bugs do período ficou fora desta conta: não tem fase de detecção na base.',
    )
  })
  it('CA-3: sem bugsSemFase não há nota', async () => {
    const el = await abrir(mk([20, 5, 5, 5, 5], 40, 0))
    expect(within(el).queryByTestId('o15-fora')).toBeNull()
  })
  it('CA-4, CA-5 e CA-7: todas nulas com base', async () => {
    const el = await abrir(mk([null, null, null, null, null], 12, 0))
    expect(el).toHaveTextContent(
      'Percentuais indisponíveis: amostra pequena, 12 bugs. Nenhuma fase tem contagem publicada, por isso não há gráfico de bugs por fase.',
    )
    expect(el).not.toHaveTextContent('As contagens por fase estão no gráfico')
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    expect(within(el).queryByRole('table')).toBeNull()
  })
  it('K-365 e CA-5: base.n = 0 com bugs fora não cai no vazio e mostra a nota e a leitura', async () => {
    const el = await abrir(mk([null, null, null, null, null], 0, 1))
    expect(within(el).queryByTestId('estado-vazio-O15')).toBeNull()
    expect(within(el).getByTestId('o15-fora')).toHaveTextContent(
      '1 de 1 bug do período ficou fora desta conta: não tem fase de detecção na base. Este cartão conta só bugs ligados a um card da demanda;',
    )
    expect(el).toHaveTextContent(
      'Percentuais indisponíveis: amostra pequena, 0 bugs. Nenhum bug com fase de detecção no período.',
    )
  })
  it('K-365: base.n = 0 e sem bug fora segue no estado vazio, sem a nota', async () => {
    renderizarApp(URL, new FonteFixa({ O15: mk([null, null, null, null, null], 0, 0) }))
    const el = await screen.findByTestId('metrica-O15')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'vazio'))
    expect(within(el).getByTestId('estado-vazio-O15')).toBeInTheDocument()
    expect(within(el).queryByTestId('o15-fora')).toBeNull()
  })
  it('CA-7: taxas ok com todas as fases nulas', async () => {
    const el = await abrir(mk([null, null, null, null, null], 30, 0))
    expect(el).toHaveTextContent(
      'dos bugs foram contidos antes da homologação; 3,3% chegaram à produção. Nenhuma fase tem contagem publicada, por isso não há gráfico de bugs por fase.',
    )
    expect(within(el).queryByRole('img', { name: /Bugs por fase de detecção/ })).toBeNull()
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    expect(within(el).queryByText('Desenvolvimento')).toBeNull()
  })
  it('CA-6, CA-8 e CA-9: parte nula mantém gráfico com traço e lista a fase', async () => {
    const el = await abrir(mk([25, null, 22, null, 21], 90, 0))
    expect(el).toHaveTextContent('Fases sem contagem publicada aparecem sem número (—).')
    expect(within(el).getByTestId('o15-fases-sem-contagem')).toHaveTextContent(
      'Fases sem contagem publicada: Revisão de código e Homologação do negócio.',
    )
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    const linhas = within(el).getAllByRole('row').slice(1)
    expect(linhas[1]?.textContent).toContain('—')
    expect(linhas[1]?.textContent).not.toMatch(/\b0\b/)
  })
  it('CA-8: singular com uma fase nula', async () => {
    const el = await abrir(mk([25, null, 22, 20, 21], 90, 0))
    expect(within(el).getByTestId('o15-fases-sem-contagem')).toHaveTextContent(
      'Fase sem contagem publicada: Revisão de código.',
    )
  })
  it('CA-10 e CA-11: sem fase nula, sem linha nem frase; números mantidos', async () => {
    const el = await abrir(mk([25, 20, 22, 20, 21], 108, 0))
    expect(within(el).queryByTestId('o15-fases-sem-contagem')).toBeNull()
    expect(el).not.toHaveTextContent('aparecem sem contagem')
    expect(within(el).getByTestId('o15-contencao')).toHaveTextContent('11,1%')
    expect(within(el).getByTestId('o15-escape')).toBeInTheDocument()
  })
})

describe('O18 entregas com e sem bug (F1 a F4)', () => {
  const mes = (m: string, extra: Record<string, unknown> = {}) => ({
    mes: m,
    emAndamento: false,
    emApuracaoAte: null,
    entregues: 25,
    comBug: 5,
    semBug: 20,
    bugs: 7,
    taxaLimpa: taxaOk(20, 25),
    densidadeGeral: ok(25, 0.28),
    densidadeAfetados: ok(25, 1.4),
    ...extra,
  })
  const dto = {
    ...COMUM,
    meses: [
      mes('2026-08'),
      mes('2026-09', {
        emApuracaoAte: '2026-10-20',
        entregues: 8,
        comBug: 1,
        semBug: 7,
        taxaLimpa: taxaIns(7, 8),
        densidadeGeral: insuf(8),
        densidadeAfetados: insuf(8),
      }),
    ],
    totais: {
      entregues: 33,
      comBug: 6,
      bugs: 8,
      taxaLimpa: taxaOk(27, 33),
      densidadeGeral: ok(33, 0.24),
      densidadeAfetados: ok(33, 1.3),
    },
  }
  it('F2/F3/F4: "em apuração até", sem percentual no mês com menos de 20, KPIs e link para a vazão', async () => {
    renderizarApp(URL, new FonteFixa({ O18: dto }))
    const el = await cartao('O18')
    expect(within(el).getByTestId('leitura-O18')).toHaveTextContent(
      'Em ago/2026 (último mês fechado), 80% das entregas saíram sem bug.',
    )
    expect(within(el).getByTestId('o18-dens-afetados')).toHaveTextContent('1,3')
    expect(within(el).getByRole('link', { name: 'Ver vazão (O4)' })).toHaveAttribute('href', '#o4')
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    expect(within(el).getByText(/em apuração até 20\/10/)).toBeInTheDocument()
  })
  it('K-963 (A2): na legenda do O18, "Entregas sem bug" é neutra e "Entregas com bug" é alerta', async () => {
    renderizarApp(URL, new FonteFixa({ O18: dto }))
    const el = await cartao('O18')
    const cor = (rotulo: string) =>
      [...el.querySelectorAll('ul[aria-label="Legenda"] li')]
        .find((li) => li.textContent === rotulo)
        ?.querySelector('rect[rx]')
        ?.getAttribute('fill')
    expect(cor('Entregas sem bug')).toBe('var(--serie-neutra)')
    expect(cor('Entregas com bug')).toBe('var(--serie-alerta)')
  })
  const insuficiente = { entregues: 8, comBug: 1, semBug: 7, taxaLimpa: taxaIns(7, 8) }
  it('K-682: o último mês fechado tem menos de 20; o cartão recua e mostra o mês sem o rótulo', async () => {
    const recuo = {
      ...dto,
      meses: [mes('2026-08'), mes('2026-09', insuficiente), mes('2026-10', { emAndamento: true })],
    }
    renderizarApp(URL, new FonteFixa({ O18: recuo }))
    const leitura = within(await cartao('O18')).getByTestId('leitura-O18')
    expect(leitura).toHaveTextContent('Em ago/2026, 80% das entregas saíram sem bug.')
    expect(leitura).not.toHaveTextContent('último mês fechado')
  })
  it('K-682: sem mês fechado publicável, a frase fala do período e não cita mês fechado', async () => {
    const nenhum = { ...dto, meses: [mes('2026-08', insuficiente), mes('2026-09', insuficiente)] }
    renderizarApp(URL, new FonteFixa({ O18: nenhum }))
    const leitura = within(await cartao('O18')).getByTestId('leitura-O18')
    expect(leitura).toHaveTextContent(
      /^No período, 6 de 33 cards entregues tiveram bug vinculado\./,
    )
    expect(leitura).not.toHaveTextContent('último mês fechado')
  })
})

describe('T-PROIB / T-T5 no Operacional semanal', () => {
  it('nenhum campo de pessoa, ranking ou "% de conclusão"', async () => {
    renderizarApp(URL)
    await cartao('O18')
    await cartao('O7')
    // A nota da espera invisível proíbe o ranking por escrito ("Nunca compare/use para comparar ... como ranking").
    const texto = document.body.textContent.replace(
      /Nunca (compare|use para comparar)[^.]*ranking\./i,
      '',
    )
    expect(texto).not.toMatch(/respons[aá]vel por|assignee|ranking|% de conclus[aã]o/i)
  })
})

describe('Faixa "Pede atenção na semana": P85 subiu', () => {
  const variacao = (status: 'ok' | 'indisponivel', pct: number | null) => ({
    status,
    atual: pct === null ? null : 10,
    anterior: pct === null ? null : 9,
    variacaoPct: pct,
    janelaAnterior: J,
  })
  const classe = (tipo: string, v: ReturnType<typeof variacao>) => ({
    tipo,
    n: 30,
    estatistica: insuf(30),
    pontos: [],
    serieP85: [],
    variacaoP85: v,
  })
  it('aponta o tipo cujo P85 subiu (variação publicada) com link ao O3; sem variação publicada, nada', async () => {
    const dto = {
      ...COMUM,
      janelaPercentis: JANELA,
      classes: [
        classe('Melhoria', variacao('ok', 8)),
        classe('Incidente', variacao('indisponivel', null)),
        classe('Requisição', variacao('ok', -5)),
      ],
    }
    renderizarApp(URL, new FonteFixa({ O3: dto }))
    const faixa = await screen.findByTestId('faixa-atencao')
    const link = await within(faixa).findByRole('link', {
      name: /O prazo seguro de entrega aumentou/,
    })
    expect(link).toHaveTextContent('Melhoria (+8% em relação às 12 semanas anteriores)')
    expect(link).not.toHaveTextContent('Incidente')
    expect(link).not.toHaveTextContent('Requisição')
    expect(link.getAttribute('href')).toBe('#o3')
  })
})

describe('K-533 F12a: pares do Semanal no tablet (F12-CA-1)', () => {
  it('F12-CA-1: Qualidade em pares de 768 a 1023 px; Tempo (O3), Fluxo (O4) um por linha', async () => {
    renderizarApp(URL)
    await cartao('O3')
    expect(screen.getByTestId('grade-qualidade').className).toMatch(/\bmd:grid-cols-2\b/)
    for (const id of ['tempo', 'fluxo']) {
      expect(screen.getByTestId(`grade-${id}`).className).not.toMatch(/\bmd:grid-cols-/)
    }
    expect(screen.getByTestId('metrica-O3').className).toMatch(/\blg:col-span-12\b/)
  })
})
