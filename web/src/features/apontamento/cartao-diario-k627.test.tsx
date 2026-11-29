import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { fonteFicticia } from './fixture'
import { AVISO_FINALIDADE_DIARIO, CARTOES, NOTA_FAIXA_JORNADA } from './textos'

async function abrirMapa() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const roteador = createMemoryRouter(
    [{ path: '*', element: <ApontamentoPage fonte={fonteFicticia} /> }],
    { initialEntries: ['/operacional/apontamento'] },
  )
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={roteador} />
    </QueryClientProvider>,
  )
  const mapa = await screen.findByTestId('mapa-diario')
  await waitFor(() => expect(mapa.querySelector('td[data-lin]')).not.toBeNull())
  return mapa
}

describe('K-627 F1: cartão AP-DIARIO', () => {
  it('o Como ler diz a finalidade e o que o cartão não é', () => {
    const t = CARTOES.diario.comoLer
    expect(t).toMatch(/gestão do apontamento/)
    expect(t).toMatch(/Não é ponto, meta nem avaliação/)
    expect(t).toMatch(/não compara pessoas/)
    expect(t).toMatch(/não são a jornada de trabalho/)
  })

  function conferirAvisoELegenda() {
    const aviso = screen.getByTestId('aviso-finalidade-diario')
    const nota = screen.getByTestId('nota-faixa-jornada')
    expect(aviso).not.toBe(nota)
    expect(aviso.contains(nota)).toBe(false)
    expect(aviso).toHaveTextContent(AVISO_FINALIDADE_DIARIO)
    expect(aviso).toHaveTextContent(/não são ponto, meta nem avaliação, e não comparam pessoas/)
    expect(nota).toHaveTextContent(NOTA_FAIXA_JORNADA)
    expect(nota).toHaveTextContent(/só separam as faixas de cor; não são a jornada/)
    expect(nota).toHaveTextContent(/não indica bom nem ruim/)
    expect(nota).toHaveTextContent(/mais intensa/)
    expect(nota).not.toHaveTextContent(/escura/)
  }

  it('o aviso e a legenda, em parágrafos separados, aparecem na visão em mapa', async () => {
    await abrirMapa()
    conferirAvisoELegenda()
  })

  it('o aviso e a legenda continuam na visão em tabela', async () => {
    await abrirMapa()
    const cartao = screen.getByTestId('metrica-AP-DIARIO')
    await userEvent.click(within(cartao).getByRole('button', { name: /ver como tabela/i }))
    expect(within(cartao).getByRole('table')).toBeInTheDocument()
    expect(screen.queryByTestId('mapa-diario')).toBeNull()
    conferirAvisoELegenda()
  })

  it('a escala é de uma cor só, em intensidade, sem verde, amarelo ou vermelho', async () => {
    const mapa = await abrirMapa()
    const legenda = screen.getByTestId('legenda-diario')
    const fundos = [...mapa.querySelectorAll<HTMLElement>('td[data-faixa]')].map(
      (td) => td.style.background,
    )
    const amostras = [...legenda.querySelectorAll<HTMLElement>('span[style]')].map(
      (s) => s.style.background,
    )
    const usados = [...fundos, ...amostras].filter(Boolean)
    expect(usados.length).toBeGreaterThan(0)
    for (const f of usados) expect(f).toMatch(/^var\(--rampa-[1-5]\)$/)
    // O ícone da legenda do possível erro não usa a cor de atenção (amarelo).
    expect(legenda.innerHTML).not.toMatch(/text-atencao|text-(erro|perigo|sucesso|alerta)/)
  })

  it('o mapa não oferece reordenação nem exportação e lista as pessoas em ordem neutra', async () => {
    const mapa = await abrirMapa()
    expect(within(mapa).queryAllByRole('button')).toHaveLength(0)
    const cartao = mapa.closest('section, article, div[data-codigo]') ?? document.body
    expect(
      within(cartao as HTMLElement).queryByRole('button', { name: /exportar|baixar|copiar/i }),
    ).toBeNull()
    const nomes = [...mapa.querySelectorAll('tbody th[scope="row"]')].map((th) => th.textContent)
    const naturais = [...nomes].sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true }))
    expect(nomes).toEqual(naturais)
  })
})
