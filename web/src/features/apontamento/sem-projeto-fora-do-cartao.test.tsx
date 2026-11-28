import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ID_SEM_PROJETO } from '@metricas-dspd/contratos'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import { fraseDoAchado } from './textos'
import type { FonteApontamento, LinhaDistribuicao, RespostaApontamento } from './types'
import { limiteEspera } from '@/test/espera'

const base = RESPOSTA_FICTICIA.distribuicao.porProjeto[0]!

const projetos = (qtd: number): LinhaDistribuicao[] =>
  Array.from({ length: qtd }, (_, i) => ({
    ...base,
    id: `p${i}`,
    rotulo: `Projeto ${String(i).padStart(2, '0')}`,
    segundos: (qtd - i + 1) * 3600,
    apontamentos: 25,
  }))

/** Linha sem projeto com `horas` e, por padrão, a maior de todas (a que antes tomava a 1ª vaga). */
const semProjeto = (horas: number): LinhaDistribuicao => ({
  ...base,
  id: ID_SEM_PROJETO,
  rotulo: 'Fora de projeto',
  segundos: horas * 3600,
  apontamentos: 30,
})

function com(linhas: LinhaDistribuicao[]): RespostaApontamento {
  const { registroIncompleto: _descartado, ...resto } = RESPOSTA_FICTICIA
  return { ...resto, distribuicao: { ...resto.distribuicao, porProjeto: linhas } }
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
  const kpis = await screen.findByTestId('metrica-AP-KPIS')
  await waitFor(() => expect(kpis).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return screen.getByTestId('metrica-AP-PROJETO')
}

describe('K-668 F1: a linha Fora de projeto não entra no AP-PROJETO', () => {
  it('a frase de leitura não escolhe a linha, mesmo sendo a de mais horas', async () => {
    const cartao = await renderizar(com([semProjeto(500), ...projetos(3)]))
    expect(cartao).toHaveTextContent('O projeto que mais recebeu horas é Projeto 00')
    expect(cartao).not.toHaveTextContent('é Fora de projeto')
  })

  it('só com a linha, não há frase de leitura nem o rótulo Fora de projeto no cartão', async () => {
    const cartao = await renderizar(com([semProjeto(12)]))
    expect(cartao).not.toHaveTextContent('que mais recebeu horas')
    expect(cartao).not.toHaveTextContent('Fora de projeto')
  })

  it('o selo de incompleto não cita a linha descartada', async () => {
    const resposta = com([...projetos(2), semProjeto(3)])
    resposta.registroIncompleto = {
      total: 1,
      cards: [
        {
          cardId: '9100000001',
          titulo: 'Card incompleto',
          projeto: { id: ID_SEM_PROJETO, rotulo: 'Fora de projeto', foraDoEscopo: false },
        },
      ],
      projetoIds: [ID_SEM_PROJETO],
    }
    const cartao = await renderizar(resposta)
    expect(within(cartao).queryByTestId('selos-projeto-incompleto')).toBeNull()
  })

  it('o resumo recolhido conta só projetos e as horas de projeto', async () => {
    const u = userEvent.setup()
    const cartao = await renderizar(com([semProjeto(50), ...projetos(2)]))
    await u.click(within(cartao).getByTestId('recolher-AP-PROJETO'))
    expect(within(cartao).getByTestId('resumo-recolhido-AP-PROJETO')).toHaveTextContent(
      /^Recolhido\. 2 projetos, 5 h no total\.$/,
    )
  })
})

describe('K-668 F1: achado de concentração em horas de projeto', () => {
  const achado = (valores: Record<string, unknown>) => ({
    codigo: 'concentracao-em-projeto',
    valores,
    rotuloRef: 'Alfa',
  })
  it('diz "das horas de projeto" e ignora horasSemProjeto de resposta antiga', () => {
    expect(fraseDoAchado(achado({ pct: 40, horasSemProjeto: 12.5 }))?.frase).toBe(
      "O projeto 'Alfa' concentra 40% das horas de projeto no período.",
    )
  })
  it('sem horasSemProjeto, a frase é a mesma', () => {
    expect(fraseDoAchado(achado({ pct: 40 }))?.frase).toBe(
      "O projeto 'Alfa' concentra 40% das horas de projeto no período.",
    )
  })
})
