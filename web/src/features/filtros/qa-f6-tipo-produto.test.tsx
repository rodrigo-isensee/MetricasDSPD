import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderizarBarra } from '@/test/helpers'

// QA da F6 (E2.75) sob o contrato 0.10.0: "Trabalho de produto" saiu de TIPOS_FILTRO (os tipos vêm pelo nome real, K-791).
// A barra do operacional oferece os tipos das opções e o id vale na URL; o link antigo tipo=trabalho-produto cai com aviso.
const busca = (r: { roteador: { state: { location: { search: string } } } }) =>
  new URLSearchParams(r.roteador.state.location.search)

describe('QA F6: filtro por tipo (contrato 0.10.0)', () => {
  it('a opção aparece no filtro de tipo e marcá-la grava o id na URL', async () => {
    const r = renderizarBarra('/operacional')
    await userEvent.click(await screen.findByTestId('filtro-tipo'))
    await userEvent.click(await screen.findByLabelText('Habilitador'))
    expect(busca(r).get('tipo')).toBe('habilitador')
  })

  it('o link com tipo=habilitador abre o filtro já aplicado, sem aviso de valor inválido', async () => {
    renderizarBarra('/operacional?tipo=habilitador')
    expect(
      await screen.findByRole('button', { name: 'Remover filtro Tipo de demanda: Habilitador' }),
    ).toBeInTheDocument()
    expect(screen.queryByTestId('aviso-filtros-invalidos')).toBeNull()
  })

  it('o link antigo tipo=trabalho-produto cai sem erro: sem chip, com o aviso de valor inexistente', async () => {
    const r = renderizarBarra('/operacional?tipo=trabalho-produto')
    expect(await screen.findByTestId('aviso-filtros-invalidos')).toHaveTextContent(
      'O tipo "trabalho-produto" do link não existe mais e foi ignorado; escolha o tipo no filtro Tipo de demanda.',
    )
    expect(screen.queryByRole('button', { name: /^Remover filtro Tipo de demanda/ })).toBeNull()
    expect(busca(r).get('tipo')).toBeNull()
  })
})
