import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { COMUM, FonteFixa, J } from '@/features/painel/testes/fonteFixa'
import { limiteEspera } from '@/test/espera'

// K-797: a meta do O7 é mensal; a tela marca, mês a mês, se foi cumprida, sem somar o período.
const mes = (m: string, entrada: number, saida: number, emAndamento = false) => ({
  mes: m,
  emAndamento,
  entrada,
  saida,
  saldoAcumulado: 0,
})

const renderizar = async (todosEmAndamento = false) => {
  renderizarApp(
    '/operacional?cadencia=semanal&periodo=4s',
    new FonteFixa({
      O7: {
        ...COMUM,
        base: { n: 30, unidade: 'cards', janela: J },
        mesesExibidos: 4,
        totais: { entrou: 21, saiu: 21 },
        porTipo: [
          {
            tipo: 'Melhoria',
            entrou: 12,
            saiu: 12,
            saldoPeriodo: 0,
            saldoAcumulado: 0,
            situacao: 'estavel',
            entradaAcimaDaSaidaNosMeses: false,
            entradaAcimaDaSaidaNoTrimestre: false,
            // Soma do período fecha em zero, mas agosto está acima: o mês decide, não a soma.
            meses: [
              mes('2026-07', 3, 5, todosEmAndamento),
              mes('2026-08', 7, 2, todosEmAndamento),
              mes('2026-09', 2, 5, todosEmAndamento),
              mes('2026-10', 1, 0, true),
            ],
          },
          {
            tipo: 'Defeito',
            entrou: 9,
            saiu: 9,
            saldoPeriodo: 0,
            saldoAcumulado: 0,
            situacao: 'estavel',
            entradaAcimaDaSaidaNosMeses: false,
            entradaAcimaDaSaidaNoTrimestre: false,
            meses: [
              mes('2026-07', 2, 2),
              mes('2026-08', 3, 3),
              mes('2026-09', 4, 4),
              mes('2026-10', 0, 0, true),
            ],
          },
        ],
      },
    }),
  )
  const el = await screen.findByTestId('metrica-O7')
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(4000),
  })
  return el
}

describe('O7 meta mensal (K-797)', () => {
  it('marca cada mês: cumprida, não cumprida e em andamento', async () => {
    const el = await renderizar()
    const tabela = within(el).getByRole('table', { name: /Meta do O7 em cada mês/ })
    const linhas = within(tabela).getAllByRole('row').slice(1)
    expect(linhas).toHaveLength(4)
    expect(linhas[0]).toHaveTextContent(/Meta cumprida/)
    expect(linhas[0]).toHaveTextContent('Nenhum')
    expect(linhas[1]).toHaveTextContent(/Meta não cumprida/)
    expect(linhas[1]).toHaveTextContent('Melhoria')
    expect(linhas[2]).toHaveTextContent(/Meta cumprida/)
    expect(linhas[3]).toHaveTextContent(/em andamento/)
  })

  it('a frase diz que a meta é por mês e conta só meses fechados', async () => {
    const el = await renderizar()
    expect(
      within(el).getByText(/A meta é por mês:.*Meta cumprida em 2 de 3 meses fechados\./),
    ).toBeInTheDocument()
  })

  it('sem mês fechado, a frase não inventa resultado', async () => {
    const el = await renderizar(true)
    expect(
      within(el).getByText(/Ainda não há mês fechado para avaliar a meta\./),
    ).toBeInTheDocument()
    expect(within(el).queryByText(/Meta cumprida em/)).not.toBeInTheDocument()
  })
})
