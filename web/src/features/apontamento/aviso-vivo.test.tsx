import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { FaixaLinkAntigo } from './components/ModoRecorte'
import { RESPOSTA_FICTICIA, fonteFicticia } from './fixture'

afterEach(cleanup)

async function aba(url: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const roteador = createMemoryRouter(
    [{ path: '*', element: <ApontamentoPage fonte={fonteFicticia} /> }],
    { initialEntries: [url] },
  )
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={roteador} />
    </QueryClientProvider>,
  )
  await screen.findByTestId('seletor-modo')
  return roteador
}

/** K-739 A1: o leitor de tela só anuncia o que muda dentro de um `role="status"` que já estava na página. */
describe('K-739 A1: contêiner vivo montado antes do texto', () => {
  it('o aviso da troca existe vazio antes da troca, é o mesmo nó depois dela e volta a esvaziar', async () => {
    await aba('/x?modo=equipe&equipe=portal&tipo=7')
    const antes = screen.getByTestId('status-troca-modo')
    expect(antes).toHaveAttribute('role', 'status')
    expect(antes).toBeEmptyDOMElement()
    await userEvent.click(screen.getByRole('radio', { name: 'Por projeto' }))
    await waitFor(() =>
      expect(screen.getByTestId('status-troca-modo')).toHaveTextContent('Filtros removidos'),
    )
    const depois = screen.getByTestId('status-troca-modo')
    expect(depois).toBe(antes)
    await userEvent.click(within(depois).getByRole('button', { name: 'Desfazer' }))
    await waitFor(() => expect(screen.getByTestId('status-troca-modo')).toBeEmptyDOMElement())
    expect(screen.getByTestId('status-troca-modo')).toBe(antes)
  })

  it('a faixa do link antigo é um status que continua no DOM, vazio, depois do "Entendi"', async () => {
    await aba('/x?projeto=1042&equipe=portal')
    const faixa = screen.getByTestId('faixa-link-antigo')
    expect(faixa).toHaveAttribute('role', 'status')
    expect(faixa).toHaveTextContent('Este link tinha projeto e equipe juntos')
    await userEvent.click(screen.getByRole('button', { name: 'Entendi' }))
    await waitFor(() => expect(screen.getByTestId('faixa-link-antigo')).toBeEmptyDOMElement())
    expect(screen.getByTestId('faixa-link-antigo')).toBe(faixa)
  })

  it('sem link antigo a faixa já está na página, vazia', async () => {
    await aba('/x')
    const faixa = screen.getByTestId('faixa-link-antigo')
    expect(faixa).toHaveAttribute('role', 'status')
    expect(faixa).toBeEmptyDOMElement()
  })
})

/** K-739 A2: a faixa nunca mostra o id cru do projeto nem parênteses vazios. */
describe('K-739 A2: texto da faixa sem id nem parênteses vazios', () => {
  it('projeto fora das opções: não mostra o id e não deixa parênteses no botão', async () => {
    await aba('/x?projeto=9999&equipe=portal')
    const faixa = screen.getByTestId('faixa-link-antigo')
    expect(faixa).not.toHaveTextContent('9999')
    expect(faixa).toHaveTextContent('retiramos o projeto do link.')
    expect(faixa).toHaveTextContent('Mostramos o recorte Por setor e equipe (Portal)')
    expect(within(faixa).getByRole('button', { name: 'Ver por projeto' })).toBeVisible()
  })

  it('recorte vazio: diz "Por setor e equipe" sem parênteses', () => {
    const t = { trocar: () => undefined, fixar: () => undefined } as unknown as Parameters<
      typeof FaixaLinkAntigo
    >[0]['t']
    const uso = { linkAntigo: ['1042'] } as unknown as Parameters<typeof FaixaLinkAntigo>[0]['uso']
    render(<FaixaLinkAntigo t={t} uso={uso} ativos={[]} opcoes={RESPOSTA_FICTICIA.opcoes} />)
    const faixa = screen.getByTestId('faixa-link-antigo')
    expect(faixa).not.toHaveTextContent('()')
    expect(faixa).toHaveTextContent('Mostramos o recorte Por setor e equipe e retiramos')
  })
})
