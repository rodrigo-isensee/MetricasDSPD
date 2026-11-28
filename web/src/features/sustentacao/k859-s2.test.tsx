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
    expect(el).not.toHaveTextContent('18 de 20 chamados')
    expect(within(el).queryByTestId('s2-insuficientes')).toBeNull()
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    const tabela = await within(el).findByTestId('tabela-S2')
    // Rótulo puro: sem medida pequena não há selo na categoria.
    expect(within(tabela).getByText('P1')).toBeInTheDocument()
    expect(tabela).not.toHaveTextContent('amostra pequena')
  })

  it('só uma ok: a frase traz o número da ok e não diz que nenhuma chegou a 20', async () => {
    cartao(OK(18, 20), PEQ(3, 5))
    const el = await pronto()
    expect(el).toHaveTextContent(/primeiro atendimento no prazo em .* \(18 de 20\)/)
    expect(el).toHaveTextContent(/restauração no prazo em .* \(3 de 5, amostra pequena\)/)
    expect(el).not.toHaveTextContent('Nenhuma prioridade chegou a 20 chamados')
    expect(within(el).queryByTestId('s2-insuficientes')).toBeNull()
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    const tabela = await within(el).findByTestId('tabela-S2')
    expect(within(tabela).getByText('P1 (restauração: amostra pequena)')).toBeInTheDocument()
  })

  it('nenhuma ok: diz que nenhuma chegou a 20, mantém a barra e marca a amostra pequena', async () => {
    cartao(PEQ(3, 5), PEQ(4, 8))
    const el = await pronto()
    expect(el).toHaveTextContent('Nenhuma prioridade chegou a 20 chamados no período')
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    const tabela = await within(el).findByTestId('tabela-S2')
    expect(
      within(tabela).getByText('P1 (primeiro atendimento e restauração: amostra pequena)'),
    ).toBeInTheDocument()
    expect(tabela).toHaveTextContent(/60\s?%/)
    expect(tabela).not.toHaveTextContent(/60,0/)
    expect(within(el).queryByTestId('s2-insuficientes')).toBeNull()
    expect(el).toHaveTextContent('aparecem no gráfico e na tabela')
    expect(el).not.toHaveTextContent('aparecem na tabela')
  })

  it('com percentual a lista não repete o selo da tabela (alinhado ao S1)', async () => {
    cartao(PEQ(3, 5), OK(19, 25))
    const el = await pronto()
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    const tabela = await within(el).findByTestId('tabela-S2')
    expect(
      within(tabela).getByText('P1 (primeiro atendimento: amostra pequena)'),
    ).toBeInTheDocument()
    expect(within(el).queryByTestId('s2-insuficientes')).toBeNull()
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

  it('percentual de amostra pequena sem casa decimal na tabela e na frase; ok mantém a casa', async () => {
    cartao(OK(17, 23), PEQ(3, 7))
    const el = await pronto()
    const detalhe = within(el).getByTestId('tabela-S2-detalhe')
    expect(detalhe).toHaveTextContent(/43\s?% · 3 de 7/)
    expect(detalhe).toHaveTextContent(/73,9\s?% · 17 de 23/)
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    const grafico = await within(el).findByTestId('tabela-S2')
    expect(grafico).toHaveTextContent(/43\s?%/)
    expect(grafico).not.toHaveTextContent(/42,9/)
    expect(grafico).toHaveTextContent(/73,9\s?%/)
    expect(el).toHaveTextContent(/em 43\s?% dos chamados \(3 de 7, amostra pequena\)/)
  })

  it('valor igual: a casa decimal segue a célula (pequena sem casa, ok com casa) na tabela do gráfico', async () => {
    cartao(PEQ(3, 7), OK(9, 21))
    const el = await pronto()
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    const tabela = await within(el).findByTestId('tabela-S2')
    const linha = within(tabela)
      .getByText('P1 (primeiro atendimento: amostra pequena)')
      .closest('tr')!
    const celulas = within(linha).getAllByRole('cell')
    expect(celulas[0]).toHaveTextContent(/^43\s?%$/)
    expect(celulas[1]).toHaveTextContent(/^42,9\s?%$/)
  })
})
