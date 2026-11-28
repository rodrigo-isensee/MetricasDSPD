import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { entradaDoCatalogo } from '@/content/catalogo-metricas'
import { NOTAS_COMPLEMENTARES } from './notas'
import { CartaoE5 } from './previsao'

vi.setConfig({ testTimeout: 60000 })

// K-741 (P-118-D, 4a): o E5 mostra a previsão do portfólio e não publica data por projeto; aceita a resposta
// nova (com `portfolio`, projetos vazio) e a antiga (só `projetos`).

type Qualquer = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

const previsaoOk = {
  status: 'ok',
  n: 25,
  valor: {
    periodos: { p50: 28, p85: 32, p95: 35 },
    granularidade: 'semana',
    itens: 63,
    simulacoes: 10000,
  },
  janela: { inicio: '2026-07-18', fim: '2026-10-09', unidade: 'semanas', quantidade: 12 },
}

const comPortfolio = (previsao: unknown) => (r: never) => {
  const d = r as Qualquer
  d.projetos = []
  d.portfolio = {
    projetosEmAndamento: 17,
    frentesRestantes: 63,
    frentesAdicionadasAposInicio: 8,
    previsao,
  }
}

async function abrir(fonte: FonteAjustada) {
  renderizarCartao(<CartaoE5 filtros={FILTROS_FLUXO} />, { fonte })
  const c = (await screen.findAllByTestId('metrica-E5'))[0] as HTMLElement
  await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'), { timeout: 40000 })
  return c
}

describe('K-741: E5 com a previsão do portfólio', () => {
  it('com portfolio: mostra frentes restantes, projetos em andamento, adicionadas e P50, P85 e P95, sem coluna de projeto', async () => {
    const c = await abrir(new FonteAjustada({ E5: comPortfolio(previsaoOk) }))
    const tabela = within(c).getByRole('table')
    const cab = within(tabela)
      .getAllByRole('columnheader')
      .map((x) => x.textContent)
    expect(cab.some((t) => /Projetos em andamento/.test(t))).toBe(true)
    expect(cab.some((t) => /Frentes restantes/.test(t))).toBe(true)
    expect(cab.some((t) => /Adicionadas após o início/.test(t))).toBe(true)
    expect(cab.some((t) => /^Projeto$/.test(t))).toBe(false)
    // A primeira coluna da linha pode ser cabeçalho de linha; lê todos os filhos da linha de dados.
    const celulas = Array.from(within(tabela).getAllByRole('row')[1]!.children).map(
      (x) => x.textContent,
    )
    expect(celulas).toEqual(
      expect.arrayContaining(['17', '63', '8', '28 semanas', '32 semanas', '35 semanas']),
    )
    expect(within(tabela).getAllByRole('row')).toHaveLength(2)
  })

  it('com portfolio e projetos preenchido por engano: nenhuma linha por projeto aparece', async () => {
    const c = await abrir(
      new FonteAjustada({
        E5: (r: never) => {
          const d = r as Qualquer
          const nomes = d.projetos.map((p: Qualquer) => String(p.projeto)) as string[]
          comPortfolio(previsaoOk)(r)
          d.projetos = nomes.map((projeto: string) => ({
            projetoId: projeto,
            projeto,
            frentesRestantes: 1,
            frentesAdicionadasAposInicio: 0,
            previsao: previsaoOk,
          }))
        },
      }),
    )
    expect(within(c).getAllByRole('row')).toHaveLength(2)
  })

  it('com previsao null (nenhuma frente restante): diz isso e nunca mostra aviso de amostra insuficiente', async () => {
    const c = await abrir(new FonteAjustada({ E5: comPortfolio(null) }))
    expect(within(c).getByTestId('sem-frente-restante-E5')).toHaveTextContent(
      'Nenhuma frente restante',
    )
    expect(within(c).queryByTestId('amostra-insuficiente-E5')).toBeNull()
    expect(within(c).queryByTestId('selo-amostra-pequena')).toBeNull()
    expect(within(c).queryByTestId('celula-amostra-pequena')).toBeNull()
    expect(within(c).getByTestId('base-E5')).toHaveAttribute('data-variante', 'ok')
    expect(within(c).getByTestId('base-E5')).not.toHaveTextContent(/Amostra pequena/)
  })

  it('com portfolio e previsão de amostra pequena: selo com as frentes e célula com o aviso', async () => {
    const c = await abrir(
      new FonteAjustada({
        E5: (r: never) => {
          comPortfolio({ ...previsaoOk, status: 'insuficiente', n: 6, minimo: 20 })(r)
          ;(r as Qualquer).vazaoSemanal.n = 6
        },
      }),
    )
    expect(await within(c).findByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 6 frentes',
    )
    expect(c.textContent).toMatch(/\(amostra pequena: 6 frentes\)/)
  })

  it('com portfolio e previsão insuficiente sem valor: mostra o aviso de amostra insuficiente e nenhum número de previsão', async () => {
    const c = await abrir(
      new FonteAjustada({
        E5: comPortfolio({
          status: 'insuficiente',
          n: 6,
          minimo: 20,
          janela: previsaoOk.janela,
        }),
      }),
    )
    expect(within(c).getByTestId('amostra-insuficiente-E5')).toBeInTheDocument()
    expect(within(c).queryByTestId('sem-frente-restante-E5')).toBeNull()
    expect(within(c).queryByTestId('selo-amostra-pequena')).toBeNull()
    expect(within(c).queryByText(/semanas$/)).toBeNull()
  })
})

describe('K-741: E5 com o back antigo (sem portfolio)', () => {
  it('só com projetos: o cartão continua como antes, com a tabela por projeto', async () => {
    // A biblioteca 0.12.0 já devolve só `portfolio` (projetos vazio): a forma antiga é montada aqui, de propósito.
    const c = await abrir(
      new FonteAjustada({
        E5: (r: never) => {
          const d = r as Qualquer
          delete d.portfolio
          d.projetos = [
            {
              projetoId: 'P-1',
              projeto: 'Projeto antigo',
              frentesRestantes: 4,
              frentesAdicionadasAposInicio: 1,
              previsao: previsaoOk,
            },
          ]
        },
      }),
    )
    const cab = within(c)
      .getAllByRole('columnheader')
      .map((x) => x.textContent)
    expect(cab.some((t) => /^Projeto$/.test(t))).toBe(true)
    expect(within(c).queryByTestId('sem-frente-restante-E5')).toBeNull()
  })
})

describe('K-772: leitura do E5 com o portfolio do contrato 0.12.0', () => {
  it('a leitura conta os projetos em andamento do portfolio, não os projetos por linha (vazio)', async () => {
    const c = await abrir(new FonteAjustada({ E5: comPortfolio(previsaoOk) }))
    expect(within(c).getByTestId('leitura-E5')).toHaveTextContent(
      /^17 projetos com frentes no escopo\./,
    )
    expect(within(c).queryByTestId('previsao-portfolio-indisponivel-E5')).toBeNull()
  })

  it('com um projeto em andamento a leitura fica no singular', async () => {
    const c = await abrir(
      new FonteAjustada({
        E5: (r: never) => {
          comPortfolio(previsaoOk)(r)
          ;(r as Qualquer).portfolio.projetosEmAndamento = 1
        },
      }),
    )
    expect(within(c).getByTestId('leitura-E5')).toHaveTextContent(
      /^1 projeto com frentes no escopo\./,
    )
  })
})

describe('K-741: título do E5 no catálogo', () => {
  it('fala do conjunto de projetos em andamento, não de quando termina o projeto', () => {
    const e5 = entradaDoCatalogo('E5')
    expect(e5.nome).toMatch(/portfólio/)
    expect(e5.pergunta).toMatch(/conjunto de projetos em andamento/)
    expect(e5.pergunta).not.toMatch(/termina o projeto/)
  })
})

describe('K-741: nota Como ler do E5', () => {
  it('fala do conjunto dos projetos em andamento e não de data por projeto', () => {
    const n = NOTAS_COMPLEMENTARES.E5
    expect(n.comoLer).toMatch(/conjunto dos projetos em andamento/)
    expect(`${n.oQueE} ${n.comoSeCalcula} ${n.comoLer} ${n.cuidados}`).not.toMatch(
      /por projeto|do projeto deve|data por projeto/i,
    )
  })
})
