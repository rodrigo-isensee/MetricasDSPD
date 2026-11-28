import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { EstadoColeta, VersaoCriterio } from '@metricas-dspd/contratos'
import type { FonteMetricas } from '@/data'
import { fonteDeTeste, renderizarApp, renderizarCartao } from '@/test/helpers'
import { FalhasRecentes } from './FalhasRecentes'
import { HistoricoColetas } from './HistoricoColetas'
import { MudancasCriterio } from './MudancasCriterio'
import { fmtInteiro } from '@/lib/formatar'
import { fmtDuracao } from './rotulos'

const tabela = async (nome: RegExp) => screen.findByRole('table', { name: nome })
const linhas = (t: HTMLElement) => within(t).getAllByRole('row').slice(1)

const comCriterios = (criterios: () => Promise<VersaoCriterio[]>): FonteMetricas =>
  Object.create(fonteDeTeste, { criterios: { value: criterios } }) as FonteMetricas

describe('/dados: Falhas recentes, Histórico e Mudanças de critério (cenário padrão)', () => {
  it('BusinessMap: a falha de 09/10 com categoria do erro e efeito, sem detalhe sensível', async () => {
    renderizarApp('/dados?fonte=bm')
    const t = await tabela(/Falhas recentes/)
    const [falha, ...resto] = linhas(t)
    expect(resto).toHaveLength(0)
    expect(falha).toHaveTextContent('09/10/2026 06:00')
    expect(falha).toHaveTextContent('Falha: Tempo esgotado ao ler a fonte')
    expect(falha).toHaveTextContent('Painéis continuam com os dados da coleta anterior')
    expect(
      within(t)
        .getAllByRole('columnheader')
        .map((c) => c.textContent.replace('↕', '')),
    ).toEqual(['Data', 'Tipo de erro', 'O que acontece com os dados'])
    const texto = document.body.textContent.toLowerCase()
    for (const proibido of ['apikey', 'password', 'select ', 'stack', 'mysql://'])
      expect(texto).not.toContain(proibido)
  })

  it('Acelerato: sem falhas nos últimos 14 dias', async () => {
    renderizarApp('/dados?fonte=ac')
    expect(await screen.findByText('Nenhuma falha nos últimos 14 dias.')).toBeInTheDocument()
  })

  it('histórico paginado a 20: mais recente primeiro, "Página 1 de N" e navegação', async () => {
    renderizarApp('/dados?fonte=ac')
    const t = await tabela(/Histórico de coletas/)
    expect(linhas(t)).toHaveLength(20)
    expect(
      within(t)
        .getAllByRole('columnheader')
        .map((c) => c.textContent.replace('↕', '')),
    ).toEqual(['Data e hora', 'Resultado', 'Itens lidos', 'Duração'])
    expect(linhas(t)[0]).toHaveTextContent('09/10/2026 06:00')
    expect(linhas(t)[0]).toHaveTextContent('ok')
    const pagina = screen.getByTestId('pagina-acelerato')
    const anterior = screen.getByRole('button', { name: 'Página anterior' })
    const proxima = screen.getByRole('button', { name: 'Próxima página' })
    expect(pagina).toHaveTextContent('Página 1 de 2')
    expect(anterior).toBeDisabled()
    await userEvent.click(proxima)
    await waitFor(() => expect(pagina).toHaveTextContent('Página 2 de 2'))
    await waitFor(() =>
      expect(linhas(screen.getByRole('table', { name: /Histórico/ }))).toHaveLength(5),
    )
    expect(proxima).toBeDisabled()
    await userEvent.click(anterior)
    await waitFor(() => expect(pagina).toHaveTextContent('Página 1 de 2'))
  })

  it('histórico do BusinessMap mostra a falha de 09/10 com "—" em itens lidos', async () => {
    renderizarApp('/dados?fonte=bm')
    const t = await tabela(/Histórico de coletas/)
    expect(linhas(t)[0]).toHaveTextContent('09/10/2026 06:00')
    expect(linhas(t)[0]).toHaveTextContent('falha')
    expect(linhas(t)[0]).toHaveTextContent('—')
    expect(screen.getByTestId('pagina-businessmap')).toHaveTextContent(/Página 1 de 1\d/)
  })

  it('mudanças de critério: só as métricas da fonte da aba, com link para os critérios', async () => {
    const a = renderizarApp('/dados?fonte=bm')
    const bm = await tabela(/Mudanças de critério/)
    expect(linhas(bm)).toHaveLength(2)
    expect(linhas(bm)[0]).toHaveTextContent('02/03/2026')
    expect(linhas(bm)[0]).toHaveTextContent(
      'O7, O9, O10, T1, EI_FL1, EI_FL2, EI_FL3'.replaceAll('_', '-'),
    )
    expect(linhas(bm)[1]).toHaveTextContent('03/08/2026')
    expect(screen.getByRole('link', { name: 'Ver critérios' })).toHaveAttribute(
      'href',
      '/ajuda#criterios',
    )
    a.unmount()
    renderizarApp('/dados?fonte=ac')
    const ac = await tabela(/Mudanças de critério/)
    expect(linhas(ac)).toHaveLength(2)
    expect(linhas(ac)[0]).toHaveTextContent('01/06/2026')
    expect(linhas(ac)[0]).toHaveTextContent('S1, S2, S3, S4, S5, S6, S7, EI-SUST')
    expect(linhas(ac)[1]).toHaveTextContent('03/08/2026')
  })

  it('nenhuma tabela tem coluna por pessoa', async () => {
    renderizarApp('/dados?fonte=bm')
    await tabela(/Mudanças de critério/)
    expect(
      screen.queryByRole('columnheader', { name: /pessoa|responsável|autor|usuário/i }),
    ).not.toBeInTheDocument()
  })
})

describe('/dados: ramos das tabelas', () => {
  it('falha parcial mostra o ícone de relógio e o efeito; sem tipo de erro, só o resultado', async () => {
    const base = await fonteDeTeste.estadoColeta('businessmap')
    const ok = (await fonteDeTeste.historicoColetas('businessmap', 1)).itens[1]!
    const estado: EstadoColeta = {
      ...base,
      falhasRecentes: [
        { ...ok, resultado: 'parcial', tipoErro: 'autenticacao', efeito: 'parcial-aplicada' },
        { ...ok, id: 'x', resultado: 'falha', tipoErro: null, efeito: 'anteriores-mantidos' },
      ],
    }
    renderizarCartao(<FalhasRecentes estado={estado} />)
    const [parcial, falha] = linhas(await tabela(/Falhas recentes/))
    expect(parcial).toHaveTextContent('Parcial: Falha de autenticação')
    expect(parcial).toHaveTextContent('Itens lidos mantidos; o restante fica para a próxima coleta')
    expect(falha).toHaveTextContent(/Falha$|Falha\s*Painéis/)
  })

  it('histórico: carregando, erro com "Tentar de novo" e vazio', async () => {
    const a = renderizarCartao(<HistoricoColetas dominio="businessmap" />, {
      url: '/?mock=carregando',
    })
    expect(await screen.findByText('Carregando o histórico…')).toBeInTheDocument()
    a.unmount()
    const b = renderizarCartao(<HistoricoColetas dominio="businessmap" />, {
      url: '/?mock=coleta-erro:bm',
    })
    const erro = await screen.findByRole('alert')
    expect(erro).toHaveTextContent('Não foi possível carregar o histórico.')
    await userEvent.click(within(erro).getByRole('button', { name: 'Tentar de novo' }))
    await screen.findByRole('alert')
    b.unmount()
    renderizarCartao(<HistoricoColetas dominio="businessmap" />, { url: '/?mock=coleta-vazia:bm' })
    expect(await screen.findByText('Nenhuma coleta registrada.')).toBeInTheDocument()
    expect(screen.getByTestId('pagina-businessmap')).toHaveTextContent('Página 1 de 1')
  })

  it('critérios: uma mudança que afeta as duas fontes aparece em cada aba só com as métricas dela (a PV1, da pesquisa, não entra em nenhuma)', async () => {
    const fonte = comCriterios(() =>
      Promise.resolve([
        {
          id: 'c',
          data: '2026-05-05',
          descricao: 'Regra comum',
          afeta: ['O2', 'S1', 'VISAO_GERAL', 'PV1'],
        },
      ]),
    )
    const a = renderizarCartao(<MudancasCriterio dominio="businessmap" />, {
      fonte: fonte as never,
    })
    expect(linhas(await tabela(/Mudanças/))[0]).toHaveTextContent(/^05\/05\/2026Regra comumO2$/)
    a.unmount()
    renderizarCartao(<MudancasCriterio dominio="acelerato" />, { fonte: fonte as never })
    expect(linhas(await tabela(/Mudanças/))[0]).toHaveTextContent(/^05\/05\/2026Regra comumS1$/)
  })

  it('critérios: vazio, carregando e erro', async () => {
    const a = renderizarCartao(<MudancasCriterio dominio="businessmap" />, {
      fonte: comCriterios(() => Promise.resolve([])) as never,
    })
    expect(
      await screen.findByText('Nenhuma mudança de critério registrada para esta fonte.'),
    ).toBeInTheDocument()
    a.unmount()
    const b = renderizarCartao(<MudancasCriterio dominio="businessmap" />, {
      fonte: comCriterios(() => new Promise(() => undefined)) as never,
    })
    expect(await screen.findByText('Carregando as mudanças de critério…')).toBeInTheDocument()
    b.unmount()
    renderizarCartao(<MudancasCriterio dominio="businessmap" />, {
      fonte: comCriterios(() => Promise.reject(new Error('x'))) as never,
    })
    expect(
      await screen.findByText('Não foi possível carregar as mudanças de critério.'),
    ).toBeInTheDocument()
  })

  it('duração em segundos ou minutos', () => {
    expect(fmtDuracao(45_000)).toBe('45 s')
    expect(fmtDuracao(240_000)).toBe('4 min')
  })
})

describe('K-652 L4e: ordenar as tabelas de Dados (CA-4, CA-7)', () => {
  it('histórico: ordena a data do mais antigo ao mais novo, depois decrescente, depois volta ao padrão', async () => {
    renderizarApp('/dados?fonte=ac')
    const t = await tabela(/Histórico de coletas/)
    const primeira = () => linhas(t)[0]?.textContent
    const padrao = primeira()
    await userEvent.click(within(t).getByRole('button', { name: /Ordenar por Data e hora/ }))
    expect(within(t).getByRole('columnheader', { name: /Data e hora/ })).toHaveAttribute(
      'aria-sort',
      'ascending',
    )
    expect(primeira()).not.toBe(padrao)
    await userEvent.click(within(t).getByRole('button', { name: /Ordenar por Data e hora/ }))
    expect(primeira()).toBe(padrao)
  })

  it('histórico: Itens lidos e Duração ordenam pelo valor numérico, não pelo texto formatado (CA-7)', async () => {
    const itens = (await fonteDeTeste.historicoColetas('acelerato', 1)).itens
    renderizarApp('/dados?fonte=ac')
    const t = await tabela(/Histórico de coletas/)
    const coluna = (n: number) =>
      linhas(t).map((l) => within(l).getAllByRole('cell')[n]?.textContent)
    await userEvent.click(within(t).getByRole('button', { name: /Ordenar por Itens lidos/ }))
    expect(within(t).getByRole('columnheader', { name: /Itens lidos/ })).toHaveAttribute(
      'aria-sort',
      'ascending',
    )
    const lidos = itens.map((e) => e.contagens?.lidos).filter((n): n is number => n !== undefined)
    expect(new Set(lidos.map((n) => String(n).length)).size).toBeGreaterThan(1)
    expect(coluna(1)).toEqual([...lidos].sort((a, b) => a - b).map((n) => fmtInteiro(n)))
    await userEvent.click(within(t).getByRole('button', { name: /Ordenar por Duração/ }))
    expect(coluna(2)).toEqual(
      itens
        .map((e) => e.duracaoMs)
        .sort((a, b) => a - b)
        .map((ms) => fmtDuracao(ms)),
    )
  })

  it('histórico: Itens lidos com milhares ("1.500") ordena pelo número e não pelo texto formatado (CA-7)', async () => {
    const base = (await fonteDeTeste.historicoColetas('acelerato', 1)).itens[0]!
    const fonte = Object.create(fonteDeTeste, {
      historicoColetas: {
        value: () =>
          Promise.resolve({
            total: 4,
            itens: [900, 1500, 12000, 2000].map((lidos, i) => ({
              ...base,
              id: `m${i}`,
              contagens: { ...base.contagens!, lidos },
            })),
          }),
      },
    }) as FonteMetricas
    renderizarCartao(<HistoricoColetas dominio="acelerato" />, { fonte: fonte as never })
    const t = await tabela(/Histórico de coletas/)
    await userEvent.click(within(t).getByRole('button', { name: /Ordenar por Itens lidos/ }))
    expect(linhas(t).map((l) => within(l).getAllByRole('cell')[1]?.textContent)).toEqual([
      '900',
      '1.500',
      '2.000',
      '12.000',
    ])
  })

  it('falhas: Tipo de erro ordena pelo rótulo exibido, não pelo código interno (dois tipos)', async () => {
    const base = await fonteDeTeste.estadoColeta('businessmap')
    const ok = (await fonteDeTeste.historicoColetas('businessmap', 1)).itens[1]!
    // Código: autenticacao < dados-invalidos; rótulo: "Dados recebidos inválidos" < "Falha de autenticação".
    const estado: EstadoColeta = {
      ...base,
      falhasRecentes: [
        { ...ok, id: 'a', resultado: 'falha', tipoErro: 'autenticacao', efeito: 'aplicada' },
        { ...ok, id: 'b', resultado: 'falha', tipoErro: 'dados-invalidos', efeito: 'aplicada' },
      ],
    }
    renderizarCartao(<FalhasRecentes estado={estado} />)
    const t = await tabela(/Falhas recentes/)
    await userEvent.click(within(t).getByRole('button', { name: /Ordenar por Tipo de erro/ }))
    expect(within(t).getByRole('columnheader', { name: /Tipo de erro/ })).toHaveAttribute(
      'aria-sort',
      'ascending',
    )
    const rows = linhas(t)
    expect(rows[0]).toHaveTextContent('Falha: Dados recebidos inválidos')
    expect(rows[1]).toHaveTextContent('Falha: Falha de autenticação')
  })

  it('falhas e mudanças de critério com mais linhas que o antigo limite declaram colunas ordenáveis e não têm o corte "Expandir"', async () => {
    const base = await fonteDeTeste.estadoColeta('businessmap')
    const ok = (await fonteDeTeste.historicoColetas('businessmap', 1)).itens[1]!
    const estado: EstadoColeta = {
      ...base,
      falhasRecentes: Array.from({ length: 8 }, (_, i) => ({
        ...ok,
        id: `f${i}`,
        resultado: 'falha' as const,
        tipoErro: 'desconhecido' as const,
        efeito: 'aplicada' as const,
      })),
    }
    const a = renderizarCartao(<FalhasRecentes estado={estado} />)
    const f = await tabela(/Falhas recentes/)
    expect(linhas(f)).toHaveLength(8)
    expect(within(f).getByRole('button', { name: /Ordenar por Data/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Expandir/ })).not.toBeInTheDocument()
    a.unmount()
    const fonte = comCriterios(() =>
      Promise.resolve(
        Array.from({ length: 8 }, (_, i) => ({
          id: `c${i}`,
          data: `2026-05-0${i + 1}`,
          descricao: `Regra ${i}`,
          afeta: ['O2'],
        })),
      ),
    )
    renderizarCartao(<MudancasCriterio dominio="businessmap" />, { fonte: fonte as never })
    const c = await tabela(/Mudanças de critério/)
    expect(linhas(c)).toHaveLength(8)
    expect(within(c).getByRole('button', { name: /Ordenar por Descrição/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Expandir/ })).not.toBeInTheDocument()
  })

  it('histórico: o caption avisa que a ordenação vale só para a página mostrada e não há seletor de linhas', async () => {
    renderizarApp('/dados?fonte=ac')
    const t = await tabela(/Histórico de coletas/)
    expect(t.querySelector('caption')).toHaveTextContent(/ordenação vale só para a página mostrada/)
    expect(screen.queryByLabelText(/Linhas visíveis/)).not.toBeInTheDocument()
  })
})
