import { screen, waitFor, within } from '@testing-library/react'
import { metaMensalDoDado, type TipoComMeses } from '@/test/o7-meta-fixture'
import { describe, expect, it } from 'vitest'
import { renderizarCartao } from '@/test/helpers'
import { COMUM, FILTROS_FLUXO, FonteFixa, J } from '@/features/painel/testes/fonteFixa'
import { CartaoO7 } from './components/CartaoO7'
import { limiteEspera } from '@/test/espera'

// K-797: a meta do O7 é mensal; a tela marca, mês a mês, se foi cumprida, sem somar o período.
const mes = (m: string, entrada: number, saida: number, emAndamento = false) => ({
  mes: m,
  emAndamento,
  entrada,
  saida,
  saldoAcumulado: 0,
})

// Cada caso monta só o cartão O7, com a própria fonte (sem painel inteiro nem observador compartilhado):
// leve e sem estado de um caso para o outro (K-871, A1 do review).
const montar = async (
  porTipo: TipoComMeses[],
  mesesExibidos: number,
  totais: { entrou: number; saiu: number },
) => {
  renderizarCartao(<CartaoO7 filtros={FILTROS_FLUXO} />, {
    fonte: new FonteFixa({
      O7: {
        ...COMUM,
        base: { n: 30, unidade: 'cards', janela: J },
        mesesExibidos,
        totais,
        metaMensal: metaMensalDoDado(porTipo),
        porTipo,
      },
    }),
  })
  const el = await screen.findByTestId('metrica-O7')
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(4000),
  })
  return el
}

const tipo = (nome: string, meses: ReturnType<typeof mes>[], entrou: number, saiu: number) => ({
  tipo: nome,
  entrou,
  saiu,
  saldoPeriodo: saiu >= entrou ? 0 : entrou - saiu,
  saldoAcumulado: 0,
  situacao: 'estavel',
  entradaAcimaDaSaidaNosMeses: false,
  entradaAcimaDaSaidaNoTrimestre: false,
  meses,
})

const renderizar = (todosEmAndamento = false) =>
  montar(
    [
      tipo(
        'Melhoria',
        [
          mes('2026-07', 3, 5, todosEmAndamento),
          // Soma do período fecha em zero, mas agosto está acima: o mês decide, não a soma.
          mes('2026-08', 7, 2, todosEmAndamento),
          mes('2026-09', 2, 5, todosEmAndamento),
          mes('2026-10', 1, 0, true),
        ],
        12,
        12,
      ),
      tipo(
        'Defeito',
        [
          mes('2026-07', 2, 2),
          mes('2026-08', 3, 3),
          mes('2026-09', 4, 4),
          mes('2026-10', 0, 0, true),
        ],
        9,
        9,
      ),
    ],
    4,
    { entrou: 21, saiu: 21 },
  )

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

  it('K-871 A1: a frase dos tipos vem dos meses e não contradiz a contagem (agosto falha, flag falsa)', async () => {
    const el = await renderizar()
    expect(el).toHaveTextContent(
      'Em algum mês fechado a entrada ficou acima da saída em: Melhoria.',
    )
    expect(el).not.toHaveTextContent(/Nenhum tipo tem entrada acima da saída/)
  })

  it('K-871 A2: mês em andamento diz Não avaliado, mesmo com tipo acima (outubro: Melhoria 1 > 0)', async () => {
    const el = await renderizar()
    const tabela = within(el).getByRole('table', { name: /Meta do O7 em cada mês/ })
    const linhas = within(tabela).getAllByRole('row').slice(1)
    expect(linhas[3]).toHaveTextContent('Não avaliado')
    expect(linhas[3]).not.toHaveTextContent('Nenhum')
  })

  it('K-871 A3: a frase de leitura fica logo acima da tabela de meta', async () => {
    const el = await renderizar()
    const frase = within(el).getByTestId('o7-leitura-meta')
    expect(frase).toHaveTextContent('Meta cumprida em 2 de 3 meses fechados.')
    const tabela = within(el).getByRole('table', { name: /Meta do O7 em cada mês/ })
    const wrapper = tabela.closest('div') as HTMLElement
    expect(frase.nextElementSibling === wrapper || frase.nextElementSibling?.contains(tabela)).toBe(
      true,
    )
  })

  it('K-871: todos os meses cumpridos, a frase diz que nenhum tipo passou', async () => {
    const el = await montar([tipo('Melhoria', [mes('2026-09', 2, 3)], 2, 3)], 1, {
      entrou: 2,
      saiu: 3,
    })
    expect(within(el).getByTestId('o7-leitura-meta')).toHaveTextContent(
      'Meta cumprida em 1 de 1 meses fechados. Em nenhum mês fechado algum tipo teve entrada acima da saída.',
    )
  })

  it('K-871 M1: tipo que falha só no mês em andamento não entra na frase dos tipos', async () => {
    // Setembro fechado e cumprido; outubro em andamento com Melhoria acima (1 > 0). A frase só olha meses fechados.
    const el = await montar(
      [
        tipo('Melhoria', [mes('2026-09', 2, 3), mes('2026-10', 1, 0, true)], 3, 3),
        tipo('Defeito', [mes('2026-09', 4, 4), mes('2026-10', 0, 0, true)], 4, 4),
      ],
      2,
      { entrou: 7, saiu: 7 },
    )
    const frase = within(el).getByTestId('o7-leitura-meta')
    expect(frase).toHaveTextContent(
      'Meta cumprida em 1 de 1 meses fechados. Em nenhum mês fechado algum tipo teve entrada acima da saída.',
    )
    expect(frase).not.toHaveTextContent(/Melhoria/)
    expect(frase).not.toHaveTextContent(/Em algum mês fechado/)
  })

  it('sem mês fechado, a frase não inventa resultado', async () => {
    const el = await renderizar(true)
    expect(within(el).getByTestId('o7-leitura-meta')).toHaveTextContent(
      'Ainda não há mês fechado para avaliar a meta.',
    )
    expect(within(el).getByTestId('o7-leitura-meta')).not.toHaveTextContent(/acima da saída/)
    expect(within(el).queryByText(/Meta cumprida em/)).not.toBeInTheDocument()
  })

  it('K-872 L2: sem metaMensal (servidor antigo), o cartão não mostra a meta mensal nem refaz a regra', async () => {
    renderizarCartao(<CartaoO7 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteFixa({
        O7: {
          ...COMUM,
          base: { n: 30, unidade: 'cards', janela: J },
          mesesExibidos: 1,
          totais: { entrou: 5, saiu: 1 },
          porTipo: [tipo('Melhoria', [mes('2026-09', 5, 1)], 5, 1)],
        },
      }),
    })
    const el = await screen.findByTestId('metrica-O7')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(4000),
    })
    expect(within(el).queryByTestId('o7-leitura-meta')).not.toBeInTheDocument()
    expect(within(el).queryByRole('table', { name: /Meta do O7 em cada mês/ })).toBeNull()
    expect(el).not.toHaveTextContent(/Meta cumprida|A meta é por mês/)
    expect(within(el).getByRole('table', { name: /Entrada e saída por tipo/ })).toBeInTheDocument()
  })
})
