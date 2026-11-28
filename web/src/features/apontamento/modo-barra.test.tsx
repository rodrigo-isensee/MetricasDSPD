import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA, fonteFicticia } from './fixture'
import {
  FAMILIA_CRITERIO_SETOR,
  MODOS,
  NOTA_EQUIPE_PELO_CARD,
  NOTA_MAPA_EQUIPE,
  NOTA_MAPA_PROJETO,
} from './textos'
import type { ConsultaApontamento, FonteApontamento } from './types'

afterEach(() => vi.unstubAllEnvs())

function montar(url: string, fonte: FonteApontamento = fonteFicticia) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const roteador = createMemoryRouter([{ path: '*', element: <ApontamentoPage fonte={fonte} /> }], {
    initialEntries: [url],
  })
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={roteador} />
    </QueryClientProvider>,
  )
  return roteador
}
const barra = () => within(screen.getByTestId('barra-filtros-apontamento'))
const busca = (r: ReturnType<typeof montar>) => r.state.location.search
const aba = async (url: string, fonte?: FonteApontamento) => {
  const r = montar(url, fonte)
  await screen.findByTestId('seletor-modo')
  await barra().findByRole('button', { name: /^Tipo: / })
  return r
}

const AVISO_SETOR = /o setor segue o setor da pessoa/
const comMarcaDoSetor = (data: string): FonteApontamento => ({
  buscar: (c: ConsultaApontamento, s?: AbortSignal) =>
    fonteFicticia.buscar(c, s).then((r) => ({
      ...r,
      criterios: [...r.criterios, { id: `${FAMILIA_CRITERIO_SETOR}8`, data, descricao: 'x' }],
    })),
})

describe('barra dos dois modos (K-600 L5b)', () => {
  it('CA-1: seletor com dois rádios, exatamente um marcado, fora do bloco recolhível', async () => {
    await aba('/x')
    const grupo = screen.getByRole('radiogroup', { name: MODOS.rotulo })
    const radios = within(grupo).getAllByRole('radio')
    expect(radios.map((r) => (r as HTMLInputElement).labels?.[0]?.textContent.trim())).toEqual([
      'Por projeto',
      'Por setor e equipe',
    ])
    expect(radios.filter((r) => (r as HTMLInputElement).checked)).toHaveLength(1)
    // CA-19: o seletor não está dentro do painel recolhível "Filtros (n)"
    const painel = screen.getByRole('button', { name: /^Filtros \(/ }).getAttribute('aria-controls')
    expect(document.getElementById(painel as string)?.contains(grupo)).toBe(false)
  })

  it('CA-2: Por projeto trava Setor e Equipe com a frase ligada por aria-describedby e envia modo=projeto', async () => {
    const consultas: ConsultaApontamento[] = []
    await aba('/x', {
      buscar: (c, s) => (consultas.push(c), fonteFicticia.buscar(c, s)),
    })
    for (const nome of ['Setor', 'Equipe']) {
      const campo = barra().getByRole('button', { name: `${nome} ${MODOS.indisponivel}` })
      expect(campo).toHaveAttribute('aria-disabled', 'true')
      expect(campo).toHaveAccessibleDescription(MODOS.trava.projeto)
      await userEvent.click(campo)
      expect(screen.queryByRole('listbox')).toBeNull()
      expect(screen.queryByTestId('equipe-vazio')).toBeNull()
    }
    expect(barra().getByRole('button', { name: /^Projeto: / })).not.toHaveAttribute('aria-disabled')
    expect(consultas.at(-1)).toMatchObject({ modo: 'projeto' })
    expect(consultas.at(-1)?.equipe).toBeUndefined()
  })

  it('CA-3 e CA-15: Por setor e equipe trava Projeto, mostra a nota da equipe pelo card e deixa Equipe aberta', async () => {
    await aba('/x?modo=equipe')
    const campo = barra().getByRole('button', { name: `Projeto ${MODOS.indisponivel}` })
    expect(campo).toHaveAccessibleDescription(MODOS.trava.equipe)
    expect(screen.getByTestId('nota-equipe-card')).toHaveTextContent(NOTA_EQUIPE_PELO_CARD)
    expect(barra().getByRole('button', { name: /^Equipe: / })).not.toHaveAttribute('aria-disabled')
  })

  it('trocar pelo seletor muda o modo na URL e destrava o outro lado', async () => {
    const r = await aba('/x')
    await userEvent.click(screen.getByRole('radio', { name: 'Por setor e equipe' }))
    await waitFor(() => expect(busca(r)).toBe('?modo=equipe'))
    expect(
      await barra().findByRole('button', { name: `Projeto ${MODOS.indisponivel}` }),
    ).toBeVisible()
    expect(barra().getByRole('button', { name: /^Equipe: / })).not.toHaveAttribute('aria-disabled')
    await userEvent.click(screen.getByRole('radio', { name: 'Por projeto' }))
    await waitFor(() => expect(busca(r)).toBe('?modo=projeto'))
    expect(barra().getByRole('button', { name: `Equipe ${MODOS.indisponivel}` })).toBeVisible()
  })
  it('CA-4, CA-5 e CA-7: a troca tira o outro modo da URL, anuncia o que saiu e o Desfazer restaura', async () => {
    const r = await aba('/x?modo=equipe&equipe=portal&tipo=7')
    await userEvent.click(screen.getByRole('radio', { name: 'Por projeto' }))
    expect(busca(r)).toBe('?modo=projeto&tipo=7')
    const status = await screen.findByTestId('status-troca-modo')
    expect(status).toHaveTextContent('Modo Por projeto. Filtros removidos: Equipe Portal.')
    await userEvent.click(within(status).getByRole('button', { name: 'Desfazer' }))
    expect(busca(r)).toBe('?modo=equipe&equipe=portal&tipo=7')
    expect(screen.getByTestId('status-troca-modo')).toBeEmptyDOMElement()
  })

  it('o aviso da troca some na próxima ação da pessoa e não existe sem filtro removido além do modo', async () => {
    await aba('/x')
    await userEvent.click(screen.getByRole('radio', { name: 'Por setor e equipe' }))
    expect(await screen.findByTestId('status-troca-modo')).toHaveTextContent(
      /^Modo Por setor e equipe\.\s*Desfazer$/,
    )
    await userEvent.click(screen.getByRole('checkbox', { name: 'Ocultar possíveis erros' }))
    await waitFor(() => expect(screen.getByTestId('status-troca-modo')).toBeEmptyDOMElement())
  })

  it('CA-8 e CA-9: "Limpar filtros" mantém o modo e o modo não é chip nem entra em "Filtros (n)"', async () => {
    const r = await aba('/x?modo=equipe&equipe=portal')
    expect(screen.getByRole('button', { name: 'Filtros (1)' })).toBeInTheDocument()
    expect(screen.queryByText(/Recortar por/, { selector: '[data-testid^="chip"] *' })).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    expect(busca(r)).toBe('?modo=equipe')
  })
  it('CA-10 e CA-11: link antigo abre em Por setor e equipe, com a faixa do que saiu e o botão que troca', async () => {
    const r = await aba('/x?projeto=1042&equipe=portal')
    expect(screen.getByRole('radio', { name: 'Por setor e equipe' })).toBeChecked()
    const faixa = screen.getByTestId('faixa-link-antigo')
    expect(faixa).toHaveTextContent(
      'Este link tinha projeto e equipe juntos, e os dois não valem ao mesmo tempo. Mostramos o recorte Por setor e equipe (Portal) e retiramos o projeto Iniciativa Portal do Cliente.',
    )
    expect(screen.queryByTestId('filtros-invalidos')).toBeNull()
    await userEvent.click(within(faixa).getByRole('button', { name: /^Ver por projeto/ }))
    expect(busca(r)).toBe('?projeto=1042&modo=projeto')
    expect(screen.getByTestId('faixa-link-antigo')).toBeEmptyDOMElement()
    expect(await screen.findByTestId('status-troca-modo')).toHaveTextContent('Equipe Portal')
  })

  it('"Entendi" fecha a faixa, fixa o modo na URL e não anuncia troca', async () => {
    const r = await aba('/x?projeto=1042&equipe=portal')
    await userEvent.click(screen.getByRole('button', { name: 'Entendi' }))
    expect(busca(r)).toBe('?equipe=portal&modo=equipe')
    expect(screen.getByTestId('faixa-link-antigo')).toBeEmptyDOMElement()
    expect(screen.getByTestId('status-troca-modo')).toBeEmptyDOMElement()
  })

  it('CA-12 e CA-13: link só com um modo não tem faixa; com modo e filtro do outro, o aviso nomeia o filtro', async () => {
    await aba('/x?projeto=1042')
    expect(screen.getByRole('radio', { name: 'Por projeto' })).toBeChecked()
    expect(screen.getByTestId('faixa-link-antigo')).toBeEmptyDOMElement()
    expect(screen.queryByTestId('filtros-invalidos')).toBeNull()
    cleanup()
    await aba('/x?modo=projeto&equipe=portal')
    expect(screen.getByTestId('filtros-invalidos')).toHaveTextContent('Equipe')
    cleanup()
    // Modo explícito com projeto não é link antigo: sem faixa, só o aviso genérico com o rótulo.
    await aba('/x?modo=equipe&projeto=1042')
    expect(screen.getByTestId('faixa-link-antigo')).toBeEmptyDOMElement()
    expect(screen.getByTestId('filtros-invalidos')).toHaveTextContent('Projeto')
  })

  it('CA-14: no modo projeto o mapa traz a nota fixa; no modo setor e equipe, a nota do recorte', async () => {
    await aba('/x')
    expect(screen.getByTestId('nota-mapa-modo')).toHaveTextContent(NOTA_MAPA_PROJETO)
    await userEvent.click(screen.getByRole('radio', { name: 'Por setor e equipe' }))
    await waitFor(() =>
      expect(screen.getByTestId('nota-mapa-modo')).toHaveTextContent(NOTA_MAPA_EQUIPE),
    )
  })

  it('CA-16: o aviso de mudança de critério do setor só aparece no modo equipe com o período cruzando a data', async () => {
    vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada')
    const h = RESPOSTA_FICTICIA.opcoes.historico
    const fonte = {
      buscar: (c: ConsultaApontamento, s?: AbortSignal) =>
        fonteFicticia.buscar(c, s).then((r) => ({
          ...r,
          criterios: [
            ...r.criterios,
            { id: `${FAMILIA_CRITERIO_SETOR}8`, data: h.fim, descricao: 'x' },
          ],
        })),
    }
    await aba('/x?modo=equipe', fonte)
    expect(await screen.findByText(/o setor segue o setor da pessoa/)).toBeInTheDocument()
  })
  it('CA-16: a marca de 23/11/2026 aparece no gráfico mensal só no modo setor e equipe, pelo id real do back', async () => {
    vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada')
    const fonte = {
      buscar: (c: ConsultaApontamento, s?: AbortSignal) =>
        fonteFicticia.buscar(c, s).then((r) => ({
          ...r,
          criterios: [
            ...r.criterios,
            {
              id: `${FAMILIA_CRITERIO_SETOR}8`,
              data: '2026-11-23',
              descricao: 'setor pela pessoa',
            },
          ],
        })),
    }
    const mensal = () => within(screen.getByTestId('metrica-AP-CAPACIDADE-MENSAL'))
    await aba('/x?modo=equipe', fonte)
    expect(await mensal().findByText(/Mudança de critério em 23\/11\/2026/)).toBeInTheDocument()
    cleanup()
    await aba('/x?modo=projeto', fonte)
    expect(await screen.findByTestId('metrica-AP-CAPACIDADE-MENSAL')).toBeInTheDocument()
    expect(mensal().queryByText(/Mudança de critério em 23\/11\/2026/)).toBeNull()
  })

  it('CA-15 e CA-16: no modo Por projeto não há nota da equipe nem aviso do setor, mesmo com a marca no período', async () => {
    vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada')
    const h = RESPOSTA_FICTICIA.opcoes.historico
    await aba('/x?modo=projeto', comMarcaDoSetor(h.fim))
    expect(screen.queryByTestId('nota-equipe-card')).toBeNull()
    expect(screen.queryByText(AVISO_SETOR)).toBeNull()
  })

  it('CA-16: marca do setor depois do fim do período não gera aviso', async () => {
    vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada')
    const h = RESPOSTA_FICTICIA.opcoes.historico
    await aba('/x?modo=equipe', comMarcaDoSetor(h.fim))
    expect(await screen.findByText(AVISO_SETOR)).toBeInTheDocument()
    cleanup()
    await aba('/x?modo=equipe&de=2026-02-02&ate=2026-03-02', comMarcaDoSetor(h.fim))
    expect(screen.queryByText(AVISO_SETOR)).toBeNull()
  })
})
