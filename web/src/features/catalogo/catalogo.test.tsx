import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { CHAVE_PREFERENCIAS, origemDaMetrica } from '@metricas-dspd/contratos'
import { CATALOGO } from '@/content/catalogo-metricas'
import { renderizarApp } from '@/test/helpers'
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
    await u.selectOptions(screen.getByLabelText('Grupo'), 'Complementar')
    expect(screen.getByTestId('contagem-catalogo')).toHaveTextContent(
      `${complementares} de ${total} linhas`,
    )
    const opcoes = within(screen.getByLabelText('Painel'))
      .getAllByRole('option')
      .map((o) => o.textContent)
    expect(opcoes).toContain('Operacional · Sustentação')
    expect(opcoes).not.toContain('Sustentação')
    await u.selectOptions(screen.getByLabelText('Painel'), 'sustentacao')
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
    window.localStorage.setItem(
      CHAVE_PREFERENCIAS,
      JSON.stringify({
        versao: 1,
        paineis: { estrategico: { ocultar: ['e1'] } },
        atualizadoEm: '2026-10-10T00:00:00.000Z',
      }),
    )
    const { roteador } = renderizarApp('/preferencias')
    await u.click(await screen.findByRole('button', { name: 'Restaurar padrão' }))
    await u.click(await screen.findByRole('button', { name: 'Restaurar' }))
    await roteador.navigate('/estrategico')
    expect(await screen.findByTestId('metrica-E4')).toBeInTheDocument()
  })
})
