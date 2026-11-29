import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import type { FonteApontamento, RespostaApontamento } from './types'

const MARCA = {
  id: 'qualidade-criterio-2026-11-28-apontamento-completo-so-texto',
  data: '2026-11-28',
  descricao: "O 'completo' da aba Apontamento passou a medir só o texto",
}

const COMO_LER_ANTES =
  "Cada apontamento pode ter mais de um problema (por exemplo, sem comentário e sem vínculo). Por isso, se algum apontamento tiver dois ou mais problemas, a soma das barras passa do total de apontamentos e os percentuais somam mais de 100%. 'Completo' significa nenhum problema encontrado. A qualidade avalia o texto do apontamento, não a pessoa nem o trabalho."

function renderizar(resposta: RespostaApontamento) {
  const fonte: FonteApontamento = { buscar: () => Promise.resolve(resposta) }
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const roteador = createMemoryRouter([{ path: '*', element: <ApontamentoPage fonte={fonte} /> }], {
    initialEntries: ['/operacional/apontamento'],
  })
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={roteador} />
    </QueryClientProvider>,
  )
}

async function cartao(codigo: string) {
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
  return el
}

const comMarca: RespostaApontamento = {
  ...RESPOSTA_FICTICIA,
  criterios: [...RESPOSTA_FICTICIA.criterios, MARCA],
}

/** Recorte sem apontamento de card com iniciativa: base do completo vazia (n = 0). */
const semBase: RespostaApontamento = {
  ...RESPOSTA_FICTICIA,
  kpis: {
    ...RESPOSTA_FICTICIA.kpis,
    completos: { status: 'insuficiente', k: 0, n: 0, minimo: 20 },
  },
  qualidade: {
    ...RESPOSTA_FICTICIA.qualidade,
    geral: {
      ...RESPOSTA_FICTICIA.qualidade.geral,
      completos: { status: 'insuficiente', k: 0, n: 0, minimo: 20 },
    },
  },
}

const poucos: RespostaApontamento = {
  ...RESPOSTA_FICTICIA,
  kpis: {
    ...RESPOSTA_FICTICIA.kpis,
    completos: { status: 'insuficiente', k: 9, n: 12, minimo: 20 },
  },
  qualidade: {
    ...RESPOSTA_FICTICIA.qualidade,
    geral: {
      ...RESPOSTA_FICTICIA.qualidade.geral,
      completos: { status: 'insuficiente', k: 9, n: 12, minimo: 20 },
    },
  },
}

beforeEach(() => vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada'))

describe('K-742 F1, CA-10: o completo com iniciativa na qualidade geral', () => {
  it('a linha Completo diz "k de n com iniciativa (pct)", com a base de apontamentos com iniciativa', async () => {
    renderizar(RESPOSTA_FICTICIA)
    const el = await cartao('AP-QUALIDADE')
    const { k, n } = RESPOSTA_FICTICIA.qualidade.geral.completos
    const tabela = within(el).getByTestId('tabela-AP-QUALIDADE-detalhe')
    const linha = within(tabela).getByRole('row', { name: /Completo \(com iniciativa\)/ })
    expect(linha).toHaveTextContent(new RegExp(`${k} de ${n} com iniciativa \\(\\d+%\\)`))
    expect(within(el).getByTestId('base-AP-QUALIDADE')).toHaveTextContent(
      `${n} apontamentos com iniciativa`,
    )
    expect(within(el).getByTestId('leitura-AP-QUALIDADE')).toHaveTextContent(
      /\d+% dos apontamentos de card com iniciativa estão completos/,
    )
  })

  it('sem-iniciativa sai da tabela de problemas e vira a linha à parte, sobre todos os apontamentos', async () => {
    renderizar(RESPOSTA_FICTICIA)
    const el = await cartao('AP-QUALIDADE')
    const tabela = within(el).getByTestId('tabela-AP-QUALIDADE-detalhe')
    expect(within(tabela).queryByText('Card sem iniciativa')).toBeNull()
    expect(within(tabela).queryByText(/^Sem iniciativa/)).toBeNull()
    const f = RESPOSTA_FICTICIA.qualidade.geral.porFlag.find((x) => x.flag === 'sem-iniciativa')!
    const linha = within(el).getByTestId('linha-sem-iniciativa')
    expect(tabela).not.toContainElement(linha)
    expect(linha).toHaveTextContent(
      new RegExp(
        `^Fora da base do Completo, sem iniciativa: ${f.apontamentos} de ${f.pct.n} apontamentos \\(\\d+%\\)$`,
      ),
    )
    // As outras quatro flags seguem na tabela de problemas.
    for (const rotulo of [
      'Sem comentário',
      'Comentário genérico',
      'Sem vínculo claro',
      'Possível erro de apontamento',
    ]) {
      expect(within(tabela).getByText(rotulo)).toBeInTheDocument()
    }
  })

  it('o "Como ler" de qualidadeGeral continua igual ao de antes', async () => {
    renderizar(RESPOSTA_FICTICIA)
    const el = await cartao('AP-QUALIDADE')
    expect(within(el).getByTestId('nota-AP-QUALIDADE')).toHaveTextContent(COMO_LER_ANTES)
  })

  it('abaixo do piso, a leitura diz que o percentual aparece com 20 apontamentos com iniciativa ou mais', async () => {
    renderizar(poucos)
    const el = await cartao('AP-QUALIDADE')
    expect(el).toHaveTextContent('o percentual aparece com 20 apontamentos com iniciativa ou mais.')
  })

  it('com amostra pequena (k de n), mostra a contagem com iniciativa e nenhum percentual', async () => {
    renderizar(poucos)
    const el = await cartao('AP-QUALIDADE')
    const linha = within(within(el).getByTestId('tabela-AP-QUALIDADE-detalhe')).getByRole('row', {
      name: /Completo \(com iniciativa\)/,
    })
    expect(linha).toHaveTextContent('9 de 12 com iniciativa')
    expect(linha).not.toHaveTextContent('%')
    expect(within(el).getByTestId('amostra-insuficiente-AP-QUALIDADE')).toHaveTextContent(
      '12 apontamentos com iniciativa',
    )
  })

  it('a tabela por pessoa mantém a coluna Card sem iniciativa e só rotula o Completo com iniciativa', async () => {
    renderizar(RESPOSTA_FICTICIA)
    await cartao('AP-QUALIDADE-PESSOA')
    const tabela = await screen.findByTestId('tabela-AP-QUALIDADE-PESSOA-detalhe')
    expect(within(tabela).getByRole('columnheader', { name: /Card sem iniciativa/ })).toBeVisible()
    expect(
      within(tabela).getByRole('columnheader', { name: /Completo \(com iniciativa\)/ }),
    ).toBeVisible()
  })
})

const COMO_LER_KPI =
  "'Completos' é a parte dos apontamentos de card com iniciativa sem nenhum problema de qualidade; só aparece como percentual com 20 apontamentos com iniciativa ou mais."

const umSo: RespostaApontamento = {
  ...RESPOSTA_FICTICIA,
  qualidade: {
    ...RESPOSTA_FICTICIA.qualidade,
    geral: {
      ...RESPOSTA_FICTICIA.qualidade.geral,
      completos: { status: 'insuficiente', k: 1, n: 1, minimo: 20 },
    },
  },
}

describe('K-885: textos do completo com iniciativa', () => {
  it('o Como ler do KPI Completos cita a base card com iniciativa e o piso sobre ela', async () => {
    renderizar(RESPOSTA_FICTICIA)
    const el = await cartao('AP-KPIS')
    expect(within(el).getByTestId('nota-AP-KPIS')).toHaveTextContent(COMO_LER_KPI)
  })

  it('a linha à parte diz que está fora da base do Completo', async () => {
    renderizar(RESPOSTA_FICTICIA)
    const el = await cartao('AP-QUALIDADE')
    expect(within(el).getByTestId('linha-sem-iniciativa')).toHaveTextContent(
      /^Fora da base do Completo, sem iniciativa: /,
    )
  })

  it('com n = 1, a base fica no singular: "1 apontamento com iniciativa"', async () => {
    renderizar(umSo)
    const el = await cartao('AP-QUALIDADE')
    expect(within(el).getByTestId('amostra-insuficiente-AP-QUALIDADE')).toHaveTextContent(
      '1 apontamento com iniciativa',
    )
    expect(within(el).getByTestId('base-AP-QUALIDADE')).toHaveTextContent(
      '1 apontamento com iniciativa',
    )
    expect(within(el).getByTestId('base-AP-QUALIDADE')).not.toHaveTextContent(
      '1 apontamentos com iniciativa',
    )
  })
})

describe('K-742 F1, CA-11: sem apontamento de card com iniciativa', () => {
  it('o KPI diz que não há apontamento com iniciativa, sem "0 de 0" nem percentual', async () => {
    renderizar(semBase)
    const el = await cartao('AP-KPIS')
    const kpi = within(el).getByTestId('kpi-completos')
    expect(kpi).toHaveTextContent('nenhum apontamento de card com iniciativa no recorte')
    expect(kpi).not.toHaveTextContent('0 de 0')
    expect(kpi).not.toHaveTextContent('%')
    expect(within(el).queryByTestId('amostra-insuficiente-AP-KPIS')).toBeNull()
  })

  it('a qualidade geral diz o mesmo na leitura e na tabela, sem "0 de 0"', async () => {
    renderizar(semBase)
    const el = await cartao('AP-QUALIDADE')
    expect(within(el).getByTestId('leitura-AP-QUALIDADE')).toHaveTextContent(
      'Nenhum apontamento de card com iniciativa no recorte.',
    )
    expect(el).not.toHaveTextContent('0 de 0')
    expect(within(el).queryByTestId('amostra-insuficiente-AP-QUALIDADE')).toBeNull()
  })
})

describe('K-742 F1: KPI com iniciativa e a marca de critério qualidade', () => {
  it('o KPI mostra "k de n com iniciativa"', async () => {
    renderizar(RESPOSTA_FICTICIA)
    const el = await cartao('AP-KPIS')
    const { k, n } = RESPOSTA_FICTICIA.kpis.completos
    expect(within(el).getByTestId('kpi-completos')).toHaveTextContent(`${k} de ${n} com iniciativa`)
  })

  it('a marca qualidade aparece em AP-QUALIDADE, AP-QUALIDADE-PESSOA e no KPI', async () => {
    renderizar(comMarca)
    for (const codigo of ['AP-QUALIDADE', 'AP-QUALIDADE-PESSOA', 'AP-KPIS']) {
      const el = await cartao(codigo)
      expect(within(el).getByTestId('aviso-criterio')).toHaveTextContent(MARCA.descricao)
    }
  })

  it('a marca qualidade não aparece em distribuição nem em matriz (a do dicionário segue lá)', async () => {
    renderizar(comMarca)
    await cartao('AP-QUALIDADE')
    for (const codigo of ['AP-PROJETO', 'AP-TIPO', 'AP-MATRIZ']) {
      const el = await cartao(codigo)
      expect(within(el).queryByText(MARCA.descricao, { exact: false })).toBeNull()
    }
    const qualidade = await cartao('AP-QUALIDADE')
    expect(within(qualidade).getByTestId('aviso-criterio')).toHaveTextContent(
      'Dicionário de subgrupos, revisão 2',
    )
  })
})
