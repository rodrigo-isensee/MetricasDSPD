import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO1 } from './components/CartaoO1'

vi.setConfig({ testTimeout: 45000 })

type Q = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

async function abrirO1(ajuste: (r: Q) => void) {
  renderizarCartao(<CartaoO1 filtros={FILTROS_FLUXO} />, {
    fonte: new FonteAjustada({ O1: ajuste }),
  })
  const c = await screen.findByTestId('metrica-O1')
  await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'))
  return c
}

// K-751 (decisão do dono P-K621-1 = 1a): time com menos de 2 pessoas fica sem limite calculado, com aviso na tela.
describe('O1: aviso do piso de pessoas por equipe (K-751)', () => {
  it('com um time abaixo do piso, diz qual equipe ficou sem limite e por quê, sem limite por pessoa', async () => {
    const c = await abrirO1((r) => {
      r.avisoPisoTime = { piso: 2, times: ['Alfa'] }
    })
    expect(within(c).getByTestId('o1-aviso-piso')).toHaveTextContent(
      'Sem limite de itens em andamento para a equipe Alfa: o limite é calculado pelo tamanho da equipe e só vale a partir de 2 pessoas.',
    )
  })

  it('com vários times, lista todos no plural', async () => {
    const c = await abrirO1((r) => {
      r.avisoPisoTime = { piso: 2, times: ['Alfa', 'Beta', 'Gama'] }
    })
    expect(within(c).getByTestId('o1-aviso-piso')).toHaveTextContent(
      'Sem limite de itens em andamento para as equipes Alfa, Beta e Gama: o limite é calculado pelo tamanho da equipe e só vale a partir de 2 pessoas.',
    )
  })

  it('usa o piso que veio do contrato, não um número fixo', async () => {
    const c = await abrirO1((r) => {
      r.avisoPisoTime = { piso: 3, times: ['Alfa', 'Beta'] }
    })
    expect(within(c).getByTestId('o1-aviso-piso')).toHaveTextContent(
      'Sem limite de itens em andamento para as equipes Alfa e Beta: o limite é calculado pelo tamanho da equipe e só vale a partir de 3 pessoas.',
    )
  })

  it('o aviso nunca fala de limite por pessoa nem usa "time" no lugar de "equipe"', async () => {
    const c = await abrirO1((r) => {
      r.avisoPisoTime = { piso: 2, times: ['Alfa'] }
    })
    const aviso = within(c).getByTestId('o1-aviso-piso')
    expect(aviso).not.toHaveTextContent(/por pessoa/)
    expect(aviso).not.toHaveTextContent(/\btimes?\b/i)
  })

  it('com o aviso e sem limite, a leitura usa o mesmo vocabulário do aviso', async () => {
    const c = await abrirO1((r) => {
      r.avisoPisoTime = { piso: 2, times: ['Alfa'] }
      r.hoje.limite = 0
      r.porColuna = null
    })
    expect(within(c).getByTestId('leitura-O1')).toHaveTextContent(
      'Sem limite de itens em andamento para as equipes do recorte.',
    )
    expect(within(c).getByTestId('leitura-O1')).not.toHaveTextContent('Sem limite definido')
  })

  it('com piso de 1, o aviso usa "1 pessoa" no singular', async () => {
    const c = await abrirO1((r) => {
      r.avisoPisoTime = { piso: 1, times: ['Alfa'] }
    })
    expect(within(c).getByTestId('o1-aviso-piso')).toHaveTextContent(
      'só vale a partir de 1 pessoa.',
    )
  })

  it('com o aviso e a quebra por coluna de uma equipe, a leitura fala "esta equipe"', async () => {
    const c = await abrirO1((r) => {
      r.avisoPisoTime = { piso: 2, times: ['Alfa'] }
      r.hoje.limite = 0
      r.porColuna = r.porColuna ?? [{ coluna: 'Em andamento', itens: 1, limite: 0 }]
    })
    expect(within(c).getByTestId('leitura-O1')).toHaveTextContent(
      'Sem limite de itens em andamento para esta equipe.',
    )
  })

  it('sem o aviso (ausente), não mostra nada', async () => {
    const c = await abrirO1((r) => {
      delete r.avisoPisoTime
    })
    expect(within(c).queryByTestId('o1-aviso-piso')).not.toBeInTheDocument()
  })

  it('com a lista de times vazia, não mostra nada', async () => {
    const c = await abrirO1((r) => {
      r.avisoPisoTime = { piso: 2, times: [] }
    })
    expect(within(c).queryByTestId('o1-aviso-piso')).not.toBeInTheDocument()
  })
})
