import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import { CARTOES } from './textos'
import { ID_SEM_PROJETO } from '@metricas-dspd/contratos'
import type { FonteApontamento, LinhaDistribuicao, RespostaApontamento } from './types'
import { limiteEspera } from '@/test/espera'

const base = RESPOSTA_FICTICIA.distribuicao.porProjeto[0]!

function projetos(qtd: number): LinhaDistribuicao[] {
  return Array.from({ length: qtd }, (_, i) => ({
    ...base,
    id: `p${i}`,
    rotulo: `Projeto ${String(i).padStart(2, '0')}`,
    segundos: (qtd - i) * 3600,
    apontamentos: 25,
  }))
}

function com(qtd: number, incompletos: string[] = []): RespostaApontamento {
  const { registroIncompleto: _descartado, ...resto } = RESPOSTA_FICTICIA
  return {
    ...resto,
    distribuicao: { ...resto.distribuicao, porProjeto: projetos(qtd) },
    ...(incompletos.length > 0
      ? {
          registroIncompleto: {
            total: 1,
            cards: [
              {
                cardId: '9100000001',
                titulo: 'Card incompleto',
                projeto: {
                  id: incompletos[0]!,
                  rotulo: `Projeto ${incompletos[0]!.slice(1).padStart(2, '0')}`,
                  foraDoEscopo: false,
                },
              },
            ],
            projetoIds: incompletos,
          },
        }
      : {}),
  }
}

async function renderizar(resposta: RespostaApontamento) {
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
  await screen.findByTestId('metrica-AP-KPIS')
  // todos os cartões saem do esqueleto cada um no seu tempo (K-355): ler outro cartão logo após o KPI é corrida
  await waitFor(
    () => {
      for (const c of screen.getAllByTestId(/^metrica-/))
        expect(c).toHaveAttribute('data-estado', 'ok')
    },
    { timeout: limiteEspera(8000) },
  )
  return screen.getByTestId('metrica-AP-PROJETO')
}

afterEach(() => vi.unstubAllEnvs())

describe('K-668 F1: o AP-PROJETO mostra todos os projetos, sem Outros nem Fora de projeto', () => {
  it('com 13 projetos, gráfico e tabela têm os 13, sem Demais, sem botão e sem frase de corte', async () => {
    const cartao = await renderizar(com(13))
    expect(within(cartao).queryByTestId('projetos-mostrando')).toBeNull()
    expect(within(cartao).queryByTestId('projetos-demais')).toBeNull()
    expect(within(cartao).queryByRole('button', { name: /Ver todos|Ver só/ })).toBeNull()
    expect(cartao).not.toHaveTextContent(/Outros|Demais/)
    const tabela = within(cartao).getByRole('table')
    expect(within(tabela).getAllByRole('row')).toHaveLength(14)
    expect(within(tabela).getByText('Projeto 12')).toBeInTheDocument()
  })

  it('o gráfico fica numa região rolável focável, com todos os projetos', async () => {
    const cartao = await renderizar(com(13))
    const regiao = within(cartao).getByRole('region', { name: 'Todos os projetos, com rolagem' })
    expect(regiao).toHaveAttribute('tabindex', '0')
    expect(regiao.className).toMatch(/max-h-\[360px\]/)
    expect(regiao.querySelector('figure')).not.toBeNull()
  })

  it('a altura do gráfico é 32 px por linha mais 56, dentro da região rolável', async () => {
    const cartao = await renderizar(com(60))
    const div = cartao.querySelector('figure > div[style]') as HTMLElement
    expect(div.style.height).toBe('1976px') // 60 linhas x 32 + 56
    expect(within(cartao).getAllByRole('row')).toHaveLength(61)
  })

  it('a ordem é por horas e, no empate, alfabética pt-BR', async () => {
    const resposta = com(13)
    const ordem = ['zeta', 'Alfa', 'érico']
    resposta.distribuicao.porProjeto = projetos(13).map((l, i) =>
      i >= 9 && i < 12 ? { ...l, rotulo: ordem[i - 9]!, segundos: 7200 } : l,
    )
    const cartao = await renderizar(resposta)
    const rotulos = within(cartao)
      .getAllByRole('row')
      .slice(1)
      .map((r) => r.textContent)
    expect(rotulos[9]).toMatch(/^Alfa/)
    expect(rotulos[10]).toMatch(/^érico/)
    expect(rotulos[11]).toMatch(/^zeta/)
  })

  it('o selo de incompleto vale para qualquer projeto, sem linha Demais', async () => {
    const cartao = await renderizar(com(13, ['p12']))
    expect(within(cartao).getByTestId('selos-projeto-incompleto')).toHaveTextContent('Projeto 12')
    expect(within(cartao).queryByTestId('projetos-demais')).toBeNull()
  })

  it('a fixture padrão já tem mais de 12 projetos e nenhum é agrupado', async () => {
    expect(RESPOSTA_FICTICIA.distribuicao.porProjeto.length).toBeGreaterThan(12)
    const cartao = await renderizar(RESPOSTA_FICTICIA)
    expect(within(cartao).getAllByRole('row')).toHaveLength(
      RESPOSTA_FICTICIA.distribuicao.porProjeto.length + 1,
    )
  })

  it('defesa: uma linha Fora de projeto de resposta antiga é descartada em silêncio', async () => {
    const resposta = com(3)
    resposta.distribuicao.porProjeto = [
      ...projetos(3),
      { ...base, id: ID_SEM_PROJETO, rotulo: 'Fora de projeto', segundos: 999 * 3600 },
    ]
    const cartao = await renderizar(resposta)
    expect(within(cartao).getAllByRole('row')).toHaveLength(4)
    expect(within(cartao).queryByTestId('linha-sem-projeto')).toBeNull()
    expect(cartao).not.toHaveTextContent(/Fora de projeto|Sem iniciativa|Sem projeto/)
    expect(cartao).toHaveTextContent('O projeto que mais recebeu horas é Projeto 00')
  })
})

describe('K-668 R1: resposta antiga em cache com foraDoEscopo verdadeiro não leva sufixo', () => {
  const SUFIXO = /Fora dos quadros coletados/i

  it('gráfico, tabela, selo e achado de concentração mostram só o nome do projeto', async () => {
    const resposta = com(3, ['p0'])
    resposta.distribuicao.porProjeto = projetos(3).map((l, i) =>
      i === 0 ? { ...l, foraDoEscopo: true } : l,
    )
    resposta.opcoes = {
      ...resposta.opcoes,
      projetos: [{ id: 'p0', rotulo: 'Projeto 00', foraDoEscopo: true }],
    }
    resposta.registroIncompleto = {
      ...resposta.registroIncompleto!,
      cards: resposta.registroIncompleto!.cards.map((c) => ({
        ...c,
        projeto: { ...c.projeto, foraDoEscopo: true },
      })),
    }
    resposta.achados = [
      { codigo: 'concentracao-em-projeto', valores: { pct: 60 }, rotuloRef: 'Projeto 00' },
    ]
    const cartao = await renderizar(resposta)
    expect(within(within(cartao).getByRole('table')).getByText('Projeto 00')).toBeInTheDocument()
    expect(cartao).not.toHaveTextContent(SUFIXO)
    expect(screen.getByTestId('selos-projeto-incompleto')).toHaveTextContent('Projeto 00')
    const achado = screen.getByTestId('lista-achados')
    expect(achado).toHaveTextContent("O projeto 'Projeto 00' concentra 60% das horas de projeto")
    expect(achado).not.toHaveTextContent(SUFIXO)
  })
})

describe('K-668 F1: textos do AP-PROJETO falam em horas de projeto', () => {
  it('a frase de leitura diz "% das horas de projeto" e a coluna da tabela também', async () => {
    const cartao = await renderizar(com(3))
    expect(cartao).toHaveTextContent(/\(\d+% das horas de projeto\)/)
    expect(cartao).not.toHaveTextContent('% do total')
    expect(
      within(cartao)
        .getAllByRole('columnheader')
        .map((c) => c.getAttribute('aria-label') ?? c.textContent),
    ).toContain('Parte das horas de projeto')
  })

  it('o "Como ler" diz que só contam cards do tipo Projeto e que a parte é sobre as horas de projeto', () => {
    expect(CARTOES.projeto.comoLer).toMatch(/cards do tipo Projeto do quadro do Gerente/)
    expect(CARTOES.projeto.comoLer).toMatch(/horas de projeto/)
    expect(CARTOES.projeto.comoLer).not.toMatch(/iniciativa raiz|Fora dos quadros coletados/)
  })
})

describe('K-668 F1: o aviso de amostra pequena usa a soma dos apontamentos de projeto', () => {
  const comAp = (nTotal: number, apPorProjeto: number[]): RespostaApontamento => {
    const r = com(apPorProjeto.length)
    return {
      ...r,
      distribuicao: {
        ...r.distribuicao,
        base: { n: nTotal, unidade: 'apontamentos' },
        porProjeto: r.distribuicao.porProjeto.map((l, i) => ({
          ...l,
          apontamentos: apPorProjeto[i]!,
        })),
      },
    }
  }

  it('total da aba alto, mas só 7 apontamentos de projeto: o aviso usa a contagem de projeto', async () => {
    const cartao = await renderizar(comAp(500, [4, 3]))
    expect(within(cartao).getByTestId('amostra-insuficiente-AP-PROJETO')).toHaveTextContent(
      'Amostra pequena: 7 apontamentos de projeto',
    )
  })

  it('com 1 apontamento de projeto, a unidade vai ao singular', async () => {
    const cartao = await renderizar(comAp(500, [1]))
    expect(within(cartao).getByTestId('amostra-insuficiente-AP-PROJETO')).toHaveTextContent(
      'Amostra pequena: 1 apontamento de projeto',
    )
  })

  it('total da aba baixo, mas 25 apontamentos de projeto: sem aviso', async () => {
    const cartao = await renderizar(comAp(5, [15, 10]))
    expect(within(cartao).queryByTestId('amostra-insuficiente-AP-PROJETO')).toBeNull()
  })
})

describe('K-841: marca de critério do AP-PROJETO', () => {
  it('a marca de critério da família projeto-N aparece só no AP-PROJETO, com a data mais recente dela (K-841, A1)', async () => {
    vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada')
    const cartao = await renderizar({
      ...com(13),
      criterios: [
        { id: 'projeto-1', data: '2026-10-05', descricao: 'p1' },
        { id: 'projeto-2', data: '2026-11-20', descricao: 'p2' },
        { id: 'dicionario-9', data: '2026-12-31', descricao: 'outra familia' },
      ],
    })
    expect(within(cartao).getByText(/Versão vigente desde 20\/11\/2026\./)).toBeInTheDocument()
    expect(within(cartao).queryByText(/31\/12\/2026/)).toBeNull()
  })
})
