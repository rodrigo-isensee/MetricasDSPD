import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { FILTROS_SUSTENTACAO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoS2 } from './components/CartaoS2'

type Taxa = { status: string; k: number; n: number; pct?: number; minimo?: number; janela?: null }
type R = { prioridades: { primeiroAtendimento: { taxa: Taxa }; restauracao: { taxa: Taxa } }[] }

const OK = (k: number, n: number): Taxa => ({ status: 'ok', k, n, pct: (k / n) * 100 })
const PEQ = (k: number, n: number): Taxa => ({
  status: 'insuficiente',
  k,
  n,
  pct: (k / n) * 100,
  minimo: 20,
  janela: null,
})

const ZERO: Taxa = { status: 'insuficiente', k: 0, n: 0, minimo: 20, janela: null }

const pronto = async () => {
  const el = await screen.findByTestId('metrica-S2')
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}

const cartao = (pa: Taxa, re: Taxa) =>
  renderizarCartao(<CartaoS2 filtros={FILTROS_SUSTENTACAO} />, {
    fonte: new FonteAjustada({
      S2: (r: R) => {
        r.prioridades = r.prioridades.slice(0, 1)
        r.prioridades[0]!.primeiroAtendimento.taxa = pa
        r.prioridades[0]!.restauracao.taxa = re
      },
    }),
  })

describe('S2 com 1 a 19 chamados (K-859)', () => {
  it('as duas medidas ok: frase com os dois números e sem lista de insuficientes', async () => {
    cartao(OK(18, 20), OK(19, 25))
    const el = await pronto()
    expect(el).toHaveTextContent(/primeiro atendimento no prazo em .* \(18 de 20\)/)
    expect(el).toHaveTextContent(/restauração no prazo em .* \(19 de 25\)/)
    expect(within(el).queryByTestId('s2-insuficientes')).toBeNull()
  })

  it('só uma ok: a frase traz o número da ok e não diz que nenhuma chegou a 20', async () => {
    cartao(OK(18, 20), PEQ(3, 5))
    const el = await pronto()
    expect(el).toHaveTextContent(/primeiro atendimento no prazo em .* \(18 de 20\)/)
    expect(el).toHaveTextContent(/restauração no prazo em .* \(3 de 5, amostra pequena\)/)
    expect(el).not.toHaveTextContent('Nenhuma prioridade chegou a 20 chamados')
    expect(within(el).getByTestId('s2-insuficientes')).toHaveTextContent('5 chamados')
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    const tabela = await within(el).findByTestId('tabela-S2')
    expect(within(tabela).getByText('P1 (amostra pequena)')).toBeInTheDocument()
  })

  it('nenhuma ok: diz que nenhuma chegou a 20, mantém a barra e marca a amostra pequena', async () => {
    cartao(PEQ(3, 5), PEQ(4, 8))
    const el = await pronto()
    expect(el).toHaveTextContent('Nenhuma prioridade chegou a 20 chamados no período')
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    const tabela = await within(el).findByTestId('tabela-S2')
    expect(within(tabela).getByText('P1 (amostra pequena)')).toBeInTheDocument()
    expect(tabela).toHaveTextContent(/60\s?%/)
    expect(within(el).getByTestId('s2-insuficiente-p1-pa')).toHaveTextContent('5 chamados')
    expect(within(el).getByTestId('s2-insuficiente-p1-re')).toHaveTextContent('8 chamados')
  })

  it('a lista de insuficientes também aparece no modo tabela', async () => {
    cartao(PEQ(3, 5), OK(19, 25))
    const el = await pronto()
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    const tabela = await within(el).findByTestId('tabela-S2')
    expect(within(tabela).getByText('P1 (amostra pequena)')).toBeInTheDocument()
    expect(within(el).getByTestId('s2-insuficiente-p1-pa')).toHaveTextContent('5 chamados')
  })

  it('prioridade com 0 chamados: frase sem percentual, lista com 0 chamados e tabela 0 de 0', async () => {
    cartao(ZERO, ZERO)
    const el = await pronto()
    expect(el).toHaveTextContent('Sem percentual para mostrar neste período')
    expect(within(el).getByTestId('s2-insuficiente-p1-pa')).toHaveTextContent('0 chamados')
    const detalhe = within(el).getByTestId('tabela-S2-detalhe')
    expect(detalhe).toHaveTextContent('P1')
    expect(detalhe.textContent.match(/0 de 0/g)).toHaveLength(2)
    expect(within(el).queryByText('P1 (amostra pequena)')).toBeNull()
  })
})
