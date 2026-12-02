import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { TabelaDados, celula } from '.'

afterEach(cleanup)

const Resultado = ({ ok }: { ok: boolean }) => (
  <span>
    <b>{ok ? 'Dentro da meta' : 'Fora da meta'}</b> <i>Revisão &amp; teste</i>
  </span>
)
const colunas = [
  { chave: 'n', titulo: 'Nome' },
  { chave: 'r', titulo: 'Resultado' },
]
const linhas = [
  { n: 'A', r: <Resultado ok /> },
  { n: 'B', r: celula(<Resultado ok={false} />, 1) },
]
const nomes = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((r) => within(r).queryAllByRole('rowheader')[0]?.textContent)

describe('busca em célula montada como componente', () => {
  it('acha o texto que o componente mostra na tela', async () => {
    const u = userEvent.setup()
    render(
      <TabelaDados busca buscaMinimoLinhas={1} legenda="L" colunas={colunas} linhas={linhas} />,
    )
    const campo = screen.getByRole('searchbox', { name: /Buscar nesta tabela/ })
    await u.type(campo, 'fora da meta')
    await waitFor(() => expect(nomes()).toEqual(['B']))
    await u.clear(campo)
    await u.type(campo, 'revisao & teste')
    await waitFor(() => expect(nomes()).toEqual(['A', 'B']))
    await u.clear(campo)
    await u.type(campo, 'dentro')
    await waitFor(() => expect(nomes()).toEqual(['A']))
  })

  it('ao trocar as linhas, busca o texto novo e não acha o antigo (A6)', async () => {
    const u = userEvent.setup()
    const Antigo = () => <b>Texto antigo</b>
    const Novo = () => <b>Texto novo</b>
    const tabela = (l: typeof linhas) => (
      <TabelaDados busca buscaMinimoLinhas={1} legenda="L" colunas={colunas} linhas={l} />
    )
    const { rerender } = render(tabela([{ n: 'A', r: <Antigo /> }]))
    const campo = screen.getByRole('searchbox', { name: /Buscar nesta tabela/ })
    await u.type(campo, 'texto antigo')
    await waitFor(() => expect(nomes()).toEqual(['A']))
    await u.clear(campo)
    rerender(tabela([{ n: 'B', r: <Novo /> }]))
    // Síncrono: antes de o leitor reler as linhas novas, o texto das antigas não pode valer.
    fireEvent.change(campo, { target: { value: 'texto antigo' } })
    expect(screen.queryByRole('rowheader', { name: 'B' })).toBeNull()
    await u.clear(campo)
    await u.type(campo, 'texto novo')
    await waitFor(() => expect(nomes()).toEqual(['B']))
  })
})
