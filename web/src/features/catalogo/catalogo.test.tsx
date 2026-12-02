import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { origemDaMetrica } from '@metricas-dspd/contratos'
import { CATALOGO } from '@/content/catalogo-metricas'
import { ocultarPeloPainel, renderizarApp } from '@/test/helpers'
import { linhasDoCatalogo } from './linhas'

const LINHAS = linhasDoCatalogo()
const total = LINHAS.length
const complementares = LINHAS.filter((x) => x.grupo === 'Complementar').length
const sustentacao = LINHAS.filter(
  (x) => x.painel === 'sustentacao' && x.grupo === 'Complementar',
).length

describe('Catálogo de métricas (seção da Ajuda; /metricas continua abrindo)', () => {
  it('/metricas leva à seção do catálogo dentro da Ajuda, por replace, e o foco vai à seção', async () => {
    const { roteador } = renderizarApp('/metricas?equipe=fluig')
    await waitFor(() => expect(roteador.state.location.pathname).toBe('/ajuda'))
    expect(roteador.state.location.hash).toBe('#catalogo')
    expect(roteador.state.historyAction).toBe('REPLACE')
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Catálogo de métricas' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Ajuda')
    await waitFor(() => expect(document.getElementById('catalogo')).toHaveFocus())
  })

  it('a Ajuda mostra o catálogo como seção, com a tabela dentro dela', async () => {
    renderizarApp('/ajuda')
    const h = await screen.findByRole('heading', { level: 2, name: 'Catálogo de métricas' })
    const secao = h.closest('section') as HTMLElement
    expect(secao).toHaveAttribute('id', 'catalogo')
    expect(within(secao).getByRole('table', { name: /^Catálogo de métricas:/ })).toBeInTheDocument()
  })

  it('lista 67 linhas (45 do briefing + a PV1 + 3 níveis extras de espera invisível; 35 complementares), espera invisível uma por nível', () => {
    const l = linhasDoCatalogo()
    expect(l).toHaveLength(67)
    expect(l.filter((x) => x.grupo === 'Complementar')).toHaveLength(35)
    const ei = l.filter((x) => x.codigo === 'EI')
    expect(ei.map((x) => [x.nome, x.painelRotulo, x.fonte, x.destino])).toEqual([
      [
        'Espera invisível · Operacional',
        'Operacional',
        'BusinessMap',
        '/operacional?cadencia=semanal#ei-fl1',
      ],
      ['Espera invisível · Tático', 'Tático', 'BusinessMap', '/tatico#ei-fl2'],
      ['Espera invisível · Estratégico', 'Estratégico', 'BusinessMap', '/estrategico#ei-fl3'],
      [
        'Espera invisível · Sustentação',
        'Operacional · Sustentação',
        'Acelerato',
        '/operacional?cadencia=sustentacao#ei-sust',
      ],
    ])
    expect(l.some((x) => (x.painel as string) === 'espera-invisivel')).toBe(false)
    expect(l.some((x) => x.codigo === 'BLOQUEADOS')).toBe(false)
    const pv1 = l.find((x) => x.codigo === 'PV1')
    expect(pv1).toMatchObject({
      fonte: 'Pesquisa de percepção',
      grupo: 'Núcleo',
      destino: '/operacional?cadencia=sustentacao#pv1',
    })
  })

  it('"Ir ao painel" leva ao cartão da métrica, no núcleo também (IS-005)', () => {
    const l = linhasDoCatalogo()
    expect(l.filter((x) => !x.destino.includes('#')).map((x) => x.codigo)).toEqual([])
    const o3 = l.find((x) => x.codigo === 'O3')
    expect(o3?.destino).toBe('/operacional?cadencia=semanal#o3')
    expect(l.find((x) => x.codigo === 'T1')?.destino).toBe('/tatico#t1')
    // a faixa do dia existe só na visão diária; a Sustentação vive na visão dela (hash → visão)
    expect(l.find((x) => x.codigo === 'O1')?.destino).toBe('/operacional?cadencia=diaria#o1')
    expect(l.find((x) => x.codigo === 'O2')?.destino).toBe('/operacional?cadencia=diaria#o2')
    for (const c of [
      'S1',
      'S2',
      'S3',
      'S4',
      'S5',
      'S6',
      'S7',
      'S8',
      'S9',
      'S10',
      'S11',
      'S12',
      'O17',
      'PV1',
    ]) {
      const x = l.find((y) => y.codigo === c)
      expect(x?.destino, c).toBe(`/operacional?cadencia=sustentacao#${c.toLowerCase()}`)
      expect(x?.painelRotulo, c).toBe('Operacional · Sustentação')
    }
  })

  it('o parágrafo de abertura e a legenda falam de dado real, sem dado fictício', async () => {
    const total = new Set(linhasDoCatalogo().map((x) => x.codigo)).size
    renderizarApp('/ajuda')
    await screen.findByRole('heading', { level: 2, name: 'Catálogo de métricas' })
    expect(
      screen.getByText(
        new RegExp(
          `Tudo o que existe no DSPD: ${total} métricas \\(as do briefing, as complementares acrescentadas depois dele e a de percepção, a pesquisa de valor do serviço\\); a espera invisível aparece em uma linha por nível\\.`,
        ),
      ),
    ).toBeInTheDocument()
    expect(total).toBe(64)
    expect(screen.queryByText(/45 métricas/)).not.toBeInTheDocument()
    expect(
      screen.getByText(
        /A coluna "Dados" diz se a métrica já usa dado real ou ainda está sem dado real; nenhuma mostra número de exemplo\./,
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('table', { name: /situação dos dados \(real ou sem dado real\)/ }),
    ).toBeInTheDocument()
  })

  it('mostra a tabela com status escrito e link que abre o cartão; filtros por painel e grupo', async () => {
    const u = userEvent.setup()
    renderizarApp('/ajuda')
    await screen.findByRole('heading', { level: 2, name: 'Catálogo de métricas' })
    expect(screen.getByTestId('contagem-catalogo')).toHaveTextContent(`${total} de ${total} linhas`)
    const tabela = screen.getByRole('table', { name: /^Catálogo de métricas:/ })
    const linha = within(tabela).getByRole('row', { name: /O5 Eficiência de fluxo/ })
    expect(linha).toHaveTextContent('Complementar')
    // A coluna Dados diz a situação pelo mapa de origem: O5 é real.
    expect(linha).toHaveTextContent('Real')
    expect(within(linha).getByRole('link')).toHaveAttribute(
      'href',
      '/operacional?cadencia=semanal#o5',
    )
    expect(within(tabela).getByRole('row', { name: /O3 Tempo de ciclo/ })).toHaveTextContent('Real')
    expect(within(tabela).queryByText('Da coleta')).not.toBeInTheDocument()
    const linhas = within(tabela).getAllByRole('row').slice(1)
    expect(linhas).toHaveLength(total)
    const reais = CATALOGO.filter(
      (m) => m.id !== 'BLOQUEADOS' && origemDaMetrica(m.id) === 'real',
    ).length
    expect(within(tabela).getAllByRole('cell', { name: /^Real$/ })).toHaveLength(reais)
    expect(within(tabela).getAllByRole('cell', { name: /^Sem dado real$/ })).toHaveLength(
      total - reais,
    )
    expect(within(tabela).getByRole('row', { name: /^S12 / })).toHaveTextContent(
      'Parcial: volume por sistema; reincidência sem fonte',
    )
    expect(within(tabela).queryByText(/fictíci|simulad|exemplo/i)).not.toBeInTheDocument()
    expect(within(tabela).getByRole('row', { name: /^O17 / })).toHaveTextContent('Sustentação')
    expect(within(tabela).getByRole('row', { name: /^PV1 / })).toHaveTextContent(
      'Pesquisa de percepção',
    )
    await u.selectOptions(screen.getByLabelText('Grupo', { selector: 'select' }), 'Complementar')
    expect(screen.getByTestId('contagem-catalogo')).toHaveTextContent(
      `${complementares} de ${total} linhas`,
    )
    const opcoes = within(screen.getByLabelText('Painel', { selector: 'select' }))
      .getAllByRole('option')
      .map((o) => o.textContent)
    expect(opcoes).toContain('Operacional · Sustentação')
    expect(opcoes).not.toContain('Sustentação')
    await u.selectOptions(screen.getByLabelText('Painel', { selector: 'select' }), 'sustentacao')
    expect(screen.getByTestId('contagem-catalogo')).toHaveTextContent(
      `${sustentacao} de ${total} linhas`,
    )
  })

  it('o link do catálogo leva ao painel com a seção aberta no cartão', async () => {
    const u = userEvent.setup()
    renderizarApp('/ajuda')
    await u.click(await screen.findByRole('link', { name: /Ir ao painel de .*, código T6/ }))
    expect(await screen.findByTestId('metrica-T6')).toBeInTheDocument()
  })

  it('"Restaurar padrão" abre a seção na visita', async () => {
    const u = userEvent.setup()
    const { roteador } = renderizarApp('/preferencias')
    await ocultarPeloPainel(roteador, { estrategico: ['e1'] })
    await u.click(await screen.findByRole('button', { name: 'Restaurar padrão' }))
    await u.click(await screen.findByRole('button', { name: 'Restaurar' }))
    await roteador.navigate('/estrategico')
    expect(await screen.findByTestId('metrica-E4')).toBeInTheDocument()
  })
})

describe('K-652 L4e: ordenar o catálogo (CA-4)', () => {
  it('Código ordena crescente e a coluna Abrir não ordena', async () => {
    renderizarApp('/ajuda')
    await screen.findByRole('heading', { level: 2, name: 'Catálogo de métricas' })
    const t = await screen.findByRole('table', { name: /^Catálogo de métricas:/ })
    await userEvent.click(await within(t).findByRole('button', { name: /Ordenar por Código/ }))
    await waitFor(() =>
      expect(within(t).getByRole('columnheader', { name: /Código/ })).toHaveAttribute(
        'aria-sort',
        'ascending',
      ),
    )
    expect(within(t).queryByRole('button', { name: /Ordenar por Abrir/ })).not.toBeInTheDocument()
  })
})

describe('Busca no catálogo e cartões no celular (F6b)', () => {
  afterEach(() => vi.unstubAllGlobals())

  const emCelular = () =>
    vi.stubGlobal('matchMedia', (consulta: string) => ({
      matches: consulta === '(max-width: 639px)',
      media: consulta,
      onchange: null,
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent: () => false,
    }))

  const BUSCA = { name: 'Buscar por nome ou pergunta' }

  it('E1.775 P11: o campo atual é o único da tabela (nenhum segundo campo de busca)', async () => {
    renderizarApp('/metricas')
    await screen.findByRole('table', { name: /Catálogo de métricas/ })
    const catalogo = document.getElementById('catalogo') as HTMLElement
    expect(within(catalogo).getAllByRole('searchbox')).toHaveLength(1)
    expect(screen.getByRole('searchbox', BUSCA)).toBeInTheDocument()
  })

  it('CA-1: busca por nome, sem distinguir maiúscula nem acento, e a contagem acompanha', async () => {
    const u = userEvent.setup()
    renderizarApp('/ajuda')
    await screen.findByRole('heading', { level: 2, name: 'Catálogo de métricas' })
    await u.type(screen.getByRole('searchbox', BUSCA), 'TEMPO DE CICLO')
    const esperadas = LINHAS.filter((l) => /tempo de ciclo/i.test(l.nome)).length
    expect(esperadas).toBeGreaterThan(0)
    expect(screen.getByTestId('contagem-catalogo')).toHaveTextContent(
      `${esperadas} de ${total} linhas`,
    )
    const tabela = screen.getByRole('table', { name: /^Catálogo de métricas:/ })
    expect(within(tabela).getAllByRole('row').slice(1)).toHaveLength(esperadas)
  })

  it('CA-2: busca pela pergunta da métrica, e a tabela tem a coluna Pergunta', async () => {
    const u = userEvent.setup()
    renderizarApp('/ajuda')
    await screen.findByRole('heading', { level: 2, name: 'Catálogo de métricas' })
    expect(
      within(screen.getByRole('table', { name: /^Catálogo de métricas:/ })).getByRole(
        'columnheader',
        { name: 'Pergunta' },
      ),
    ).toBeInTheDocument()
    await u.type(screen.getByRole('searchbox', BUSCA), 'comecando mais do que conseguimos')
    const tabela = screen.getByRole('table', { name: /^Catálogo de métricas:/ })
    const o1 = within(tabela).getByRole('row', { name: /^O1 / })
    expect(o1).toHaveTextContent('Estamos começando mais do que conseguimos terminar?')
    expect(within(tabela).getAllByRole('row').slice(1).length).toBeLessThan(total)
  })

  it('CA-2b: nome acentuado digitado sem acento acha a métrica ("vazao semanal" acha "Vazão semanal")', async () => {
    const u = userEvent.setup()
    renderizarApp('/ajuda')
    await screen.findByRole('heading', { level: 2, name: 'Catálogo de métricas' })
    await u.type(screen.getByRole('searchbox', BUSCA), 'vazao semanal')
    expect(screen.queryByTestId('catalogo-vazio')).not.toBeInTheDocument()
    const tabela = screen.getByRole('table', { name: /^Catálogo de métricas:/ })
    const achadas = within(tabela).getAllByRole('row').slice(1)
    expect(achadas.length).toBeGreaterThan(0)
    expect(achadas.length).toBeLessThan(total)
    for (const linha of achadas) expect(linha).toHaveTextContent('Vazão semanal')
  })

  it('CA-3: busca combina com os filtros de painel e grupo', async () => {
    const u = userEvent.setup()
    renderizarApp('/ajuda')
    await screen.findByRole('heading', { level: 2, name: 'Catálogo de métricas' })
    await u.selectOptions(screen.getByLabelText('Painel', { selector: 'select' }), 'sustentacao')
    await u.type(screen.getByRole('searchbox', BUSCA), 'tempo')
    const esperadas = LINHAS.filter(
      (l) => l.painel === 'sustentacao' && /tempo/i.test(`${l.nome} ${l.pergunta}`),
    ).length
    expect(esperadas).toBeGreaterThan(0)
    expect(screen.getByTestId('contagem-catalogo')).toHaveTextContent(
      `${esperadas} de ${total} linhas`,
    )
  })

  it('CA-4: sem resultado, explica e "Limpar busca e filtros" devolve a lista inteira', async () => {
    const u = userEvent.setup()
    renderizarApp('/ajuda')
    await screen.findByRole('heading', { level: 2, name: 'Catálogo de métricas' })
    await u.selectOptions(screen.getByLabelText('Painel', { selector: 'select' }), 'sustentacao')
    await u.selectOptions(screen.getByLabelText('Grupo', { selector: 'select' }), 'Núcleo')
    await u.type(screen.getByRole('searchbox', BUSCA), 'zzzxyz')
    expect(screen.getByTestId('catalogo-vazio')).toHaveTextContent(
      'Nenhuma métrica encontrada para "zzzxyz"',
    )
    expect(screen.queryByRole('table', { name: /^Catálogo de métricas:/ })).not.toBeInTheDocument()
    await u.click(screen.getByRole('button', { name: 'Limpar busca e filtros' }))
    expect(screen.getByLabelText('Painel', { selector: 'select' })).toHaveValue('todos')
    expect(screen.getByLabelText('Grupo', { selector: 'select' })).toHaveValue('Todos')
    expect(screen.getByRole('searchbox', BUSCA)).toHaveValue('')
    expect(screen.getByRole('searchbox', BUSCA)).toHaveFocus()
    expect(screen.getByTestId('contagem-catalogo')).toHaveTextContent(`${total} de ${total} linhas`)
    expect(screen.getByRole('table', { name: /^Catálogo de métricas:/ })).toBeInTheDocument()
  })

  it('CA-5 (T10): no celular cada métrica vira cartão de lista, sem tabela, com pergunta e link', async () => {
    emCelular()
    const u = userEvent.setup()
    renderizarApp('/ajuda')
    await screen.findByRole('heading', { level: 2, name: 'Catálogo de métricas' })
    expect(screen.queryByRole('table', { name: /^Catálogo de métricas:/ })).not.toBeInTheDocument()
    const lista = screen.getByRole('list', { name: 'Catálogo de métricas' })
    expect(within(lista).getAllByRole('listitem')).toHaveLength(total)
    const o1 = within(lista)
      .getAllByRole('listitem')
      .find((li) => li.textContent.includes('(O1)')) as HTMLElement
    expect(o1).toHaveTextContent('Estamos começando mais do que conseguimos terminar?')
    expect(o1).toHaveTextContent('Operacional')
    expect(o1).toHaveTextContent('BusinessMap')
    expect(within(o1).getByRole('link', { name: /Ir ao painel de .*, código O1/ })).toHaveAttribute(
      'href',
      '/operacional?cadencia=diaria#o1',
    )
    await u.type(screen.getByRole('searchbox', BUSCA), 'idade')
    expect(within(lista).getAllByRole('listitem').length).toBeLessThan(total)
  })
})

// Fica por último: resetModules recarrega as páginas, e os testes seguintes não podem compartilhar o contexto antigo.
describe('Filtros que zeram a lista (F6b)', () => {
  it('CA-4b: só os filtros (painel e grupo) zeram a lista, com a busca vazia, e a mensagem diz "com estes filtros"', async () => {
    // No catálogo real todo painel tem os dois grupos; um catálogo sem complementares do painel de sustentação cria o caso.
    vi.resetModules()
    vi.doMock('./linhas', () => ({
      linhasDoCatalogo: () =>
        LINHAS.filter((l) => !(l.painel === 'sustentacao' && l.grupo === 'Complementar')),
    }))
    try {
      const { renderizarApp: renderizar } = await import('@/test/helpers')
      const u = userEvent.setup()
      renderizar('/ajuda')
      await screen.findByRole('heading', { level: 2, name: 'Catálogo de métricas' })
      await u.selectOptions(screen.getByLabelText('Painel', { selector: 'select' }), 'sustentacao')
      await u.selectOptions(screen.getByLabelText('Grupo', { selector: 'select' }), 'Complementar')
      expect(screen.getByRole('searchbox', { name: 'Buscar por nome ou pergunta' })).toHaveValue('')
      expect(screen.getByTestId('catalogo-vazio')).toHaveTextContent(
        'Nenhuma métrica encontrada com estes filtros.',
      )
    } finally {
      vi.doUnmock('./linhas')
      vi.resetModules()
    }
  })
})
