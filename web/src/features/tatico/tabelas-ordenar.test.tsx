import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoT1 } from './components/CartaoT1'
import { CartaoT4 } from './components/CartaoT4'
import { CartaoT5 } from './components/CartaoT5'
import { CartaoT7 } from './components/CartaoT7'

const pronto = async (codigo: string) => {
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}
const primeiraColuna = (tabela: HTMLElement) =>
  within(tabela)
    .getAllByRole('row')
    .slice(1)
    .map((r) => within(r).getByRole('rowheader').textContent)

describe('pedido 114, L4b: T7 troca o Expandir pelo seletor de linhas e ordena pelo número', () => {
  const frentes = (x: { idades: Record<string, unknown>[] }) => {
    const modelo = x.idades[0] as Record<string, unknown>
    // idades 30, 7, 20, ... : "9" não pode vir depois de "10" (número, não texto).
    const idades = [30, 9, 20, 10, 5, 12, 8, 15, 11, 6, 40, 3]
    x.idades = idades.map((idade, i) => ({
      ...modelo,
      titulo: `Frente ${String(i).padStart(2, '0')}`,
      idadeDiasUteis: idade,
    }))
  }

  it('sem botão Expandir; com 12 frentes aparece o seletor, com 10 linhas por padrão', async () => {
    renderizarCartao(<CartaoT7 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T7: frentes }),
    })
    const el = await pronto('T7')
    expect(within(el).queryByRole('button', { name: /expandir \(mais/i })).toBeNull()
    expect(within(el).getByLabelText('Linhas visíveis')).toHaveValue('10')
    expect(within(el).getByText('Mostrando 10 de 12 frentes')).toBeVisible()
  })

  it('abre do mais antigo ao mais novo e ordena Idade em número nos dois sentidos', async () => {
    const u = userEvent.setup()
    renderizarCartao(<CartaoT7 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T7: frentes }),
    })
    const el = await pronto('T7')
    const tabela = within(el).getByRole('region', { name: /Frentes abertas/ })
    expect(primeiraColuna(tabela)[0]).toBe('Frente 10')
    // A1 da UX: a legenda diz a ordem de abertura, que continua verdadeira depois de ordenar.
    expect(
      within(el).getByRole('table', { name: /Ordem inicial: da mais antiga/ }),
    ).toBeInTheDocument()
    await u.click(within(tabela).getByRole('button', { name: 'Ordenar por Idade' }))
    expect(primeiraColuna(tabela).slice(0, 3)).toEqual(['Frente 11', 'Frente 04', 'Frente 09'])
    await u.click(within(tabela).getByRole('button', { name: 'Ordenar por Idade' }))
    expect(primeiraColuna(tabela)[0]).toBe('Frente 10')
  })

  it('K-783 A1: depois de ordenar por uma coluna, a legenda diz a ordem ativa e não a de abertura', async () => {
    const u = userEvent.setup()
    renderizarCartao(<CartaoT7 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T7: frentes }),
    })
    const el = await pronto('T7')
    const tabela = within(el).getByRole('region', { name: /Frentes abertas/ })
    await u.click(within(tabela).getByRole('button', { name: 'Ordenar por Idade' }))
    expect(within(el).queryByRole('table', { name: /Ordem inicial: da mais antiga/ })).toBeNull()
    expect(
      within(el).getByRole('table', { name: 'Frentes abertas; ordenada por Idade, crescente' }),
    ).toBeInTheDocument()
    await u.click(within(tabela).getByRole('button', { name: 'Ordenar por Idade' }))
    expect(within(el).getByRole('table', { name: /ordenada por Idade, decrescente/ })).toBeVisible()
    await u.click(within(el).getByRole('button', { name: 'Voltar à ordem padrão' }))
    expect(
      within(el).getByRole('table', { name: /Ordem inicial: da mais antiga/ }),
    ).toBeInTheDocument()
  })
})

describe('pedido 114, L4b: T5 sem Expandir', () => {
  it('com mais de 5 grupos publicados mostra o seletor e não o Expandir', async () => {
    renderizarCartao(<CartaoT5 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T5: (x: { porSistema: Record<string, unknown>[] }) => {
          const modelo = x.porSistema.find(
            (g) => (g.estatistica as { status: string }).status === 'ok',
          ) as Record<string, unknown>
          x.porSistema = Array.from({ length: 8 }, (_, i) => ({
            ...modelo,
            id: `s${i}`,
            nome: `Sistema ${i}`,
            n: 100 + i,
          }))
        },
      }),
    })
    const el = await pronto('T5')
    expect(within(el).queryByRole('button', { name: /expandir \(mais/i })).toBeNull()
    expect(within(el).getByLabelText('Linhas visíveis')).toBeVisible()
    expect(within(el).getByText('Mostrando 8 de 8 itens')).toBeVisible()
    // A4 da UX: o gráfico logo acima já desenha o volume; a tabela não repete a barra.
    expect(within(el).queryByTestId('barra-celula')).toBeNull()
  })
})

describe('pedido 114, L4b: T4 ordena razão e backlog, com a amostra insuficiente ao fim', () => {
  type Estatistica = { status: string; valor?: Record<string, unknown>; janela: unknown }
  type Classe = { classe: string; estatistica: Estatistica }
  const classes = (x: { classes: Classe[] }) => {
    const ok = x.classes.find((c) => c.estatistica.status === 'ok')!
    const com = (classe: string, razao: number | null, backlog: number) => ({
      ...ok,
      classe,
      estatistica: { ...ok.estatistica, valor: { ...ok.estatistica.valor, razao, backlog } },
    })
    const pouca = {
      ...ok,
      classe: 'Pouca',
      estatistica: { status: 'insuficiente', n: 4, minimo: 20, janela: ok.estatistica.janela },
    }
    x.classes = [pouca, com('Alta', 1.5, 10), com('Média', 0.9, 9), com('Baixa', null, 100)]
  }
  const abrirT4 = async () => {
    renderizarCartao(<CartaoT4 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T4: classes }),
    })
    return within(await pronto('T4')).getByTestId('tabela-T4-classes')
  }

  it('CA-7 e CA-8: razão e backlog ordenam em número; sem valor e insuficiente vão ao fim', async () => {
    const u = userEvent.setup()
    const tabela = await abrirT4()
    expect(primeiraColuna(tabela)).toEqual(['Pouca', 'Alta', 'Média', 'Baixa'])
    await u.click(within(tabela).getByRole('button', { name: 'Ordenar por Razão chegada/vazão' }))
    expect(primeiraColuna(tabela)).toEqual(['Média', 'Alta', 'Pouca', 'Baixa'])
    await u.click(within(tabela).getByRole('button', { name: 'Ordenar por Razão chegada/vazão' }))
    expect(primeiraColuna(tabela)).toEqual(['Alta', 'Média', 'Pouca', 'Baixa'])
    await u.click(within(tabela).getByRole('button', { name: 'Ordenar por Backlog' }))
    expect(primeiraColuna(tabela)).toEqual(['Média', 'Alta', 'Baixa', 'Pouca'])
  })

  it('CA-13: a coluna Prioridade não ordena (a ordem das prioridades é a informação)', async () => {
    const tabela = await abrirT4()
    expect(within(tabela).queryByRole('button', { name: 'Ordenar por Prioridade' })).toBeNull()
  })
})

describe('pedido 114, L4b: T1 é de ordem fixa', () => {
  it('CA-13: os blocos do lead time seguem em sequência, sem botão de ordenar nem seletor', async () => {
    renderizarCartao(<CartaoT1 filtros={FILTROS_FLUXO} />, { fonte: new FonteAjustada({}) })
    const el = await pronto('T1')
    const tabela = within(el).getByRole('region', { name: /Decomposição do lead time/ })
    expect(primeiraColuna(tabela)).toEqual(['Fila', 'Espera', 'Execução', 'Homologação'])
    expect(within(tabela).queryByRole('button', { name: /^Ordenar por/ })).toBeNull()
    expect(within(el).queryByLabelText('Linhas visíveis')).toBeNull()
  })
})
