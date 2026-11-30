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
const comTabela = async (c: string) => {
  const el = await cartao(c)
  await userEvent.click(await within(el).findByRole('button', { name: 'Ver como tabela' }))
  return el
}
const SEM_PESSOA = /respons[aá]vel|assignee|atribu[ií]do|ranking/i

const item = (id: string, o: Record<string, unknown> = {}) => ({
  cardId: id,
  titulo: `Titulo ${id}`,
  tipo: 'Melhoria',
  etapa: 'Execução',
  idadeDiasUteis: 5,
  semMoverHaDiasUteis: 1,
  situacao: 'dentro',
  bloqueioMotivo: null,
  ...o,
})
const o2 = (itens: unknown[], referencia: unknown, extra: Record<string, unknown> = {}) => ({
  ...COMUM,
  janelaPercentis: JANELA,
  etapas: ['Fila', 'Execução'],
  agrupadoPorColuna: false,
  tipos: [{ tipo: 'Melhoria', abertos: itens.length, acimaP85: 0, acimaP95: 1, referencia }],
  tipoSugerido: 'Melhoria',
  itens,
  acimaP95: 1,
  statusMeta: 'fora',
  ...extra,
})

describe('Operacional diária: ordem, pergunta e link', () => {
  it('abre na visão diária: ordem O2, Bloqueados, O1, pergunta da daily e link para a semanal', async () => {
    renderizarApp('/operacional?cadencia=diaria')
    await cartao('O2')
    const ids = screen
      .getAllByTestId(/^metrica-/)
      .map((e) => e.getAttribute('data-testid')?.replace('metrica-', ''))
    expect(ids).toEqual(['O2', 'BLOQUEADOS', 'O1'])
    expect(screen.getByTestId('pergunta-cadencia')).toHaveTextContent(
      'Qual item mais velho não andou desde ontem?',
    )
    const link = screen.getByRole('link', { name: /Ver também a visão semanal/ })
    expect(link.getAttribute('href')).toContain('cadencia=semanal')
    expect(link.getAttribute('href')).not.toContain('mock')
  })

  it('alternar para Semanal grava a URL e mostra O3 e O4, sem os cartões da daily', async () => {
    const { roteador } = renderizarApp('/operacional?cadencia=diaria')
    await cartao('O2')
    await userEvent.click(screen.getByRole('radio', { name: 'Semanal' }))
    await cartao('O3')
    expect(roteador.state.location.search).toContain('cadencia=semanal')
    expect(screen.queryByTestId('metrica-O2')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Tempo' })).toBeInTheDocument()
  })
})

describe('O1 WIP e limite (A1, A2)', () => {
  const dto = (porColuna: unknown) => ({
    ...COMUM,
    hoje: { total: 4, limite: 3, bloqueados: 1, acimaDoLimite: 1 },
    porColuna,
    porTipoColuna: [
      { tipoColuna: 'fila', itens: 1, bloqueados: 0 },
      { tipoColuna: 'execucao', itens: 3, bloqueados: 1 },
    ],
    equipesConsideradas: 2,
    serie: [{ data: '2026-10-08', wip: 4, bloqueados: 1, limite: 3, acimaDoLimite: true }],
    diasDentroDoLimite: { status: 'insuficiente', k: 0, n: 1, minimo: 20 },
    statusMeta: 'fora',
  })
  it('A1/A2: bloqueado conta no WIP; excedido é dito em texto e no status, não só em cor', async () => {
    renderizarApp(
      '/operacional?cadencia=diaria&equipe=fluig',
      new FonteFixa({
        O1: dto([
          { coluna: 'Execução', tipoColuna: 'execucao', itens: 3, bloqueados: 1, limite: 3 },
          { coluna: 'Aguardando QA', tipoColuna: 'fila', itens: 1, bloqueados: 0, limite: null },
        ]),
      }),
    )
    const el = await cartao('O1')
    expect(within(el).getByTestId('leitura-O1')).toHaveTextContent(
      'Hoje há 4 itens em andamento para um limite de 3 (1 acima), 1 deles bloqueado',
    )
    expect(within(el).getByText('Fora da meta')).toBeInTheDocument()
    // a área acima do limite é em xadrez diagonal e tem legenda própria (nunca só cor)
    expect(within(el).getAllByText('Itens acima do limite').length).toBeGreaterThan(0)
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    const tab = within(el).getAllByRole('table')[1] as HTMLElement
    expect(tab).toHaveTextContent('Fila · Aguardando QA')
    expect(tab).toHaveTextContent('limite 3')
  })
  it('sem coluna única: "Fila" x "Execução" e a mensagem de selecionar uma equipe; "k de n dias" sem percentual', async () => {
    renderizarApp('/operacional?cadencia=diaria', new FonteFixa({ O1: dto(null) }))
    const el = await cartao('O1')
    expect(within(el).getByTestId('o1-selecione-equipe')).toHaveTextContent(
      'Selecione uma equipe para ver por coluna. Limite somado de 2 equipes.',
    )
    expect(within(el).getByTestId('o1-wip-hoje')).toHaveTextContent('4')
    expect(within(el).getByTestId('o1-dias-dentro')).toHaveTextContent('0 de 1')
    expect(within(el).getByTestId('o1-dias-dentro')).not.toHaveTextContent('%')
  })
})

describe('O1 número grande (K-587)', () => {
  const dtoLimite = (limite: number) => ({
    ...COMUM,
    hoje: { total: 5, limite, bloqueados: 0, acimaDoLimite: 0 },
    porColuna: null,
    porTipoColuna: [
      { tipoColuna: 'fila', itens: 2, bloqueados: 0 },
      { tipoColuna: 'execucao', itens: 3, bloqueados: 0 },
    ],
    equipesConsideradas: 1,
    serie: [{ data: '2026-10-08', wip: 5, bloqueados: 0, limite, acimaDoLimite: false }],
    diasDentroDoLimite: { status: 'insuficiente', k: 0, n: 0, minimo: 20 },
    statusMeta: 'dentro',
  })
  it('sem limite configurado: o número grande é o WIP de hoje com "sem limite definido", nunca "0 de 0"', async () => {
    renderizarApp(
      '/operacional?cadencia=diaria',
      new FonteFixa({ O1: { ...dtoLimite(0), statusMeta: 'sem-referencia' } }),
    )
    const el = await cartao('O1')
    const g = within(el).getByTestId('o1-wip-hoje')
    expect(g).toHaveTextContent('5')
    expect(within(el).getByTestId('leitura-O1')).toHaveTextContent(
      'Sem limite definido para todas as equipes do recorte',
    )
    expect(el.textContent.match(/Sem limite definido/g)).toHaveLength(1)
    expect(within(el).queryByTestId('o1-sem-limite')).not.toBeInTheDocument()
    expect(g.textContent).not.toMatch(/limite 0/)
    expect(el.textContent).not.toMatch(
      /0 de 0|Dias dentro do limite|limite 0|limite de 0|ficou dentro/i,
    )
    expect(el.textContent).not.toMatch(/Dias acima do limite/)
    // leitor de tela: o resumo fala o número de itens e a frase, sem limite numérico
    expect(within(el).getByTestId('leitura-O1')).toHaveTextContent(
      /5 itens em andamento, 0 deles bloqueados\. Sem limite definido para todas as equipes do recorte\./,
    )
    // a frase fala uma vez só ao leitor de tela: o número grande não a repete
    expect(g.textContent).not.toMatch(/Sem limite definido/)
    // sem limite, a série Limite e a faixa acima do limite saem do gráfico
    expect(within(el).queryAllByText('Limite')).toHaveLength(0)
    expect(within(el).queryAllByText('Itens acima do limite')).toHaveLength(0)
    expect(within(el).queryByTestId('o1-dias-dentro')).not.toBeInTheDocument()
  })
  it('com limite: o número grande é o WIP de hoje e dias dentro do limite fica como informação secundária', async () => {
    renderizarApp('/operacional?cadencia=diaria', new FonteFixa({ O1: dtoLimite(6) }))
    const el = await cartao('O1')
    expect(within(el).getByTestId('o1-wip-hoje')).toHaveTextContent('5')
    expect(within(el).getByTestId('o1-wip-hoje')).toHaveTextContent('limite 6')
    expect(within(el).getByTestId('o1-dias-dentro')).toHaveTextContent(
      'Dias dentro do limite: 0 de 0',
    )
    expect(within(el).queryByTestId('o1-sem-limite')).not.toBeInTheDocument()
    expect(within(el).getAllByText('Limite').length).toBeGreaterThan(0)
    expect(within(el).getAllByText('Itens acima do limite').length).toBeGreaterThan(0)
  })
  it('sem limite e sem filtro: não soma limite de equipes; com uma equipe a frase fala dela', async () => {
    renderizarApp(
      '/operacional?cadencia=diaria',
      new FonteFixa({ O1: { ...dtoLimite(0), equipesConsideradas: 48 } }),
    )
    const el = await cartao('O1')
    expect(el.textContent).not.toMatch(/Limite somado/)
    expect(within(el).getByTestId('leitura-O1')).toHaveTextContent(
      'Sem limite definido para todas as equipes do recorte',
    )
    expect(el.textContent.match(/Sem limite definido/g)).toHaveLength(1)
  })
  it('sem limite com uma equipe: "Sem limite definido para esta equipe"', async () => {
    renderizarApp(
      '/operacional?cadencia=diaria',
      new FonteFixa({
        O1: {
          ...dtoLimite(0),
          porColuna: [
            { coluna: 'Execução', tipoColuna: 'execucao', itens: 3, bloqueados: 0, limite: null },
          ],
        },
      }),
    )
    const el = await cartao('O1')
    expect(within(el).getByTestId('leitura-O1')).toHaveTextContent(
      'Sem limite definido para esta equipe',
    )
    expect(el.textContent).not.toMatch(/todas as equipes/)
    expect(el.textContent.match(/Sem limite definido/g)).toHaveLength(1)
  })
  it('o valor visível do número grande é exatamente o WIP de hoje, mesmo com dias dentro do limite diferente do total', async () => {
    const base = dtoLimite(6)
    renderizarApp(
      '/operacional?cadencia=diaria',
      new FonteFixa({
        O1: { ...base, diasDentroDoLimite: { status: 'insuficiente', k: 3, n: 8, minimo: 20 } },
      }),
    )
    const el = await cartao('O1')
    const g = within(el).getByTestId('o1-wip-hoje')
    // o elemento visível (aria-hidden) com a cifra: o contêiner também carrega o texto sr-only, que não prova o valor mostrado
    const cifra = g.querySelector('p[aria-hidden="true"]') as HTMLElement
    expect(cifra.textContent).toBe('5')
    expect(cifra.textContent).not.toBe('3')
  })
})

describe('O2 idade (B1 a B3)', () => {
  const itens = [
    item('B', { idadeDiasUteis: 21, semMoverHaDiasUteis: 2, situacao: 'acima-p95', etapa: 'Fila' }),
    item('A', { idadeDiasUteis: 5, semMoverHaDiasUteis: 9 }),
    item('C', {
      idadeDiasUteis: 12,
      situacao: 'entre-p85-p95',
      bloqueioMotivo: 'Dependência Externa',
    }),
  ]
  it('B3: ordem do mais velho ao mais novo, sinalização acima do P95, sem coluna de pessoa; ordena por "Sem mover há"', async () => {
    renderizarApp(
      '/operacional?cadencia=diaria',
      new FonteFixa({ O2: o2(itens, ok(87, { p50: 4, p85: 9, p95: 15 })) }),
    )
    const lista = await screen.findByTestId('o2-lista')
    const nomes = () =>
      within(lista)
        .getAllByRole('row')
        .slice(1)
        .map((r) => r.textContent.slice(0, 8))
    expect(nomes()).toEqual(['B Titulo', 'C Titulo', 'A Titulo'].map((x) => x.slice(0, 8)))
    expect(lista).toHaveTextContent('Acima do P95 do tipo')
    expect(lista).toHaveTextContent('Dependência Externa')
    expect(lista).not.toHaveTextContent(SEM_PESSOA)
    await userEvent.click(within(lista).getByRole('button', { name: 'Sem mover há' }))
    expect(within(lista).getAllByRole('row')[1]).toHaveTextContent('A Titulo')
    expect(screen.getByTestId('leitura-O2')).toHaveTextContent(
      '1 item está acima do P95 do seu tipo (limite que 95 de cada 100 itens já entregues respeitaram). O mais velho entre eles tem 21 dias úteis e está em "Fila"',
    )
  })
  it('CA-3 (pedido 114): com mais de 5 itens mostra 10 com "Mostrando 10 de N cards" e o seletor mostra todos, sem Expandir', async () => {
    const muitos = Array.from({ length: 14 }, (_, i) =>
      item(`M${i + 1}`, { idadeDiasUteis: 40 - i }),
    )
    renderizarApp(
      '/operacional?cadencia=diaria',
      new FonteFixa({ O2: o2(muitos, ok(87, { p50: 4, p85: 9, p95: 15 })) }),
    )
    const lista = await screen.findByTestId('o2-lista')
    expect(within(lista).queryByTestId('expandir-O2')).not.toBeInTheDocument()
    expect(within(lista).getAllByRole('row')).toHaveLength(15)
    expect(within(lista).getByText('Mostrando 10 de 14 cards')).toBeVisible()
    await userEvent.selectOptions(within(lista).getByLabelText('Linhas visíveis'), 'Todas (14)')
    expect(within(lista).getAllByRole('row')).toHaveLength(15)
    expect(within(lista).getByText('Mostrando 14 de 14 cards')).toBeVisible()
    expect(within(lista).getByText(/Titulo M14/)).toBeInTheDocument()
  })
  it('K-783 A1: a legenda do O2 segue o seletor de ordem e, ao ordenar uma coluna, diz a coluna', async () => {
    renderizarApp(
      '/operacional?cadencia=diaria',
      new FonteFixa({ O2: o2(itens, ok(87, { p50: 4, p85: 9, p95: 15 })) }),
    )
    const lista = await screen.findByTestId('o2-lista')
    expect(
      within(lista).getByRole('table', { name: /Ordem inicial: do mais velho ao mais novo/ }),
    ).toBeInTheDocument()
    await userEvent.click(within(lista).getByRole('button', { name: 'Sem mover há' }))
    expect(
      within(lista).getByRole('table', { name: /Ordem inicial: dos parados há mais tempo/ }),
    ).toBeInTheDocument()
    await userEvent.click(within(lista).getByRole('button', { name: 'Ordenar por Situação' }))
    expect(within(lista).queryByRole('table', { name: /Ordem inicial: dos parados/ })).toBeNull()
    expect(
      within(lista).getByRole('table', {
        name: 'Itens em andamento; ordenada por Situação, crescente',
      }),
    ).toBeInTheDocument()
  })
  it('CA-7 e CA-8 (pedido 114): as colunas do O2 ordenam pelo valor (9 antes de 10), e o sem bloqueio vai ao fim', async () => {
    const tres = [
      item('A', { idadeDiasUteis: 9, semMoverHaDiasUteis: 20 }),
      item('B', {
        idadeDiasUteis: 10,
        semMoverHaDiasUteis: 3,
        situacao: 'entre-p85-p95',
        bloqueioMotivo: 'Dependência Externa',
      }),
      item('C', { idadeDiasUteis: 30, semMoverHaDiasUteis: 100, situacao: 'acima-p95' }),
    ]
    renderizarApp(
      '/operacional?cadencia=diaria',
      new FonteFixa({ O2: o2(tres, ok(87, { p50: 4, p85: 9, p95: 15 })) }),
    )
    const lista = await screen.findByTestId('o2-lista')
    const cards = () =>
      within(lista)
        .getAllByRole('row')
        .slice(1)
        .map((r) => within(r).getByRole('rowheader').textContent.slice(0, 1))
    const ordenarPor = (nome: string) =>
      userEvent.click(within(lista).getByRole('button', { name: `Ordenar por ${nome}` }))
    expect(cards()).toEqual(['C', 'B', 'A'])
    await ordenarPor('Idade (dias úteis)')
    expect(cards()).toEqual(['A', 'B', 'C'])
    await ordenarPor('Sem mover há (dias úteis)')
    expect(cards()).toEqual(['B', 'A', 'C'])
    await ordenarPor('Situação')
    expect(cards()).toEqual(['C', 'A', 'B'])
    await ordenarPor('Bloqueado')
    expect(cards()[0]).toBe('B')
    await ordenarPor('Bloqueado')
    expect(cards()[0]).toBe('B')
  })
  it('B2: com menos de 20 concluídos no tipo, mostra "Amostra insuficiente", sem linhas de percentil, e a lista fica', async () => {
    renderizarApp('/operacional?cadencia=diaria', new FonteFixa({ O2: o2(itens, insuf(12)) }))
    const el = await cartao('O2')
    expect(await within(el).findByTestId('amostra-insuficiente-O2')).toHaveTextContent(
      'Amostra pequena: 12 itens',
    )
    expect(within(el).getByRole('tab', { name: /amostra pequena/ })).toBeInTheDocument()
    expect(within(el).getByTestId('o2-lista')).toHaveTextContent('Titulo A')
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    expect(within(el).queryByText('P95')).not.toBeInTheDocument()
  })
})

describe('Bloqueados agora (E1)', () => {
  it('lista com motivo e "Bloqueado há", do mais antigo, sem responsável', async () => {
    const b = (id: string, ha: number, motivo: string) => ({
      cardId: id,
      titulo: `T${id}`,
      tipo: 'Melhoria',
      etapa: 'Execução',
      motivo,
      fornecedor: null,
      bloqueadoHaDiasUteis: ha,
    })
    renderizarApp(
      '/operacional?cadencia=diaria',
      new FonteFixa({
        BLOQUEADOS: {
          ...COMUM,
          base: { n: 2, unidade: 'itens bloqueados', janela: J },
          itens: [b('1', 2, 'Aguardando publicação GMUD'), b('2', 6, 'Dependência Externa')],
        },
      }),
    )
    const el = await cartao('BLOQUEADOS')
    expect(within(el).getByTestId('leitura-BLOQUEADOS')).toHaveTextContent(
      '2 itens estão bloqueados. O mais antigo está bloqueado há 6 dias úteis por "Dependência Externa"',
    )
    const linhas = within(el).getAllByRole('row').slice(1)
    expect(linhas[0]).toHaveTextContent('Dependência Externa')
    expect(el).not.toHaveTextContent(SEM_PESSOA)
  })
  it('zero bloqueados é sucesso: "Nenhum item bloqueado hoje."', async () => {
    renderizarApp(
      '/operacional?cadencia=diaria',
      new FonteFixa({
        BLOQUEADOS: { ...COMUM, base: { n: 0, unidade: 'itens bloqueados', janela: J }, itens: [] },
      }),
    )
    expect(await screen.findByTestId('bloqueados-nenhum')).toHaveTextContent(
      'Nenhum item bloqueado hoje.',
    )
  })
})

describe('Faixa "Pede atenção hoje"', () => {
  it('lista itens acima do P95, bloqueados e WIP acima do limite, cada um com link ao cartão', async () => {
    renderizarApp('/operacional?cadencia=diaria')
    const faixa = await screen.findByTestId('faixa-atencao')
    await waitFor(() => expect(within(faixa).getAllByRole('link').length).toBeGreaterThan(0))
    for (const l of within(faixa).getAllByRole('link'))
      expect(l.getAttribute('href')).toMatch(/^#(o2|bloqueados|o1)$/)
  })
})

describe('O3 tempo de ciclo (C1 a C3)', () => {
  const classe = (tipo: string, n: number, est: unknown, pontos: unknown[] = []) => ({
    tipo,
    n,
    estatistica: est,
    pontos,
    serieP85: [{ semana: '2026-09-28', n, p85: n >= 20 ? 9 : null }],
    variacaoP85: {
      status: 'indisponivel',
      atual: null,
      anterior: null,
      variacaoPct: null,
      janelaAnterior: J,
    },
  })
  const pt = (id: string, c: number) => ({
    cardId: id,
    titulo: id,
    dataEntrega: '2026-09-30',
    cicloDiasUteis: c,
  })
  const dto = {
    ...COMUM,
    janelaPercentis: JANELA,
    classes: [
      classe('Melhoria', 20, ok(20, { p50: 4, p85: 9, p95: 15, media: 6 }), [
        pt('x1', 3),
        pt('x2', 20),
      ]),
      classe('Incidente', 19, insuf(19), [pt('i1', 2)]),
    ],
  }
  it('C1/C2/C3: n=20 publica P50/P85/P95 e nunca a média; n=19 só pontos; uma classe por vez', async () => {
    renderizarApp('/operacional?cadencia=semanal', new FonteFixa({ O3: dto }))
    const el = await cartao('O3')
    expect(within(el).getByTestId('leitura-O3')).toHaveTextContent(
      'Melhoria: 50 de cada 100 itens ficam prontos em até 4 dias úteis; 85 de cada 100 itens ficam prontos em até 9 dias úteis.',
    )
    expect(within(el).queryByText(/^m[eé]dia/i)).not.toBeInTheDocument()
    expect(
      within(el).getByText('P50, 50 de cada 100 itens terminaram em até 4 dias úteis'),
    ).toBeInTheDocument()
    await userEvent.click(within(el).getByRole('tab', { name: /Incidente/ }))
    expect(await within(el).findByTestId('amostra-insuficiente-O3')).toHaveTextContent(
      'Amostra pequena: 19 itens',
    )
    expect(within(el).queryByText(/50 de cada 100 itens terminaram em até/)).not.toBeInTheDocument()
    expect(within(el).getAllByRole('tab').length).toBe(2)
  })
})

describe('O4 na cadência semanal (D2)', () => {
  it('semana sem entregas aparece como 0 na tabela', async () => {
    renderizarApp(
      '/operacional?cadencia=semanal',
      new FonteFixa({
        O4: {
          ...COMUM,
          semanas: [
            { semana: '2026-09-21', itens: 0, emAndamento: false, porTipo: [] },
            { semana: '2026-09-28', itens: 4, emAndamento: true, porTipo: [] },
          ],
          janelaFaixa: J,
          faixa: insuf(4),
        },
      }),
    )
    const el = await comTabela('O4')
    expect(within(el).getAllByRole('row')[1]).toHaveTextContent('0')
  })
})
