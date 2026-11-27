import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { OpcoesFiltro } from '@metricas-dspd/contratos'
import { describe, expect, it } from 'vitest'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { renderizarBarra } from '@/test/helpers'

// QA da F6 (E2.75), regra nova (113, decisão 31a): "Trabalho de produto" deixou de existir como tipo e se abre nos
// nomes reais do BusinessMap (ex.: História, slug historia). O filtro Tipo mostra os nomes vindos das opções e a URL
// (e a query) usa o slug. Quebra se o rótulo antigo voltar ou se o nome real deixar de valer na URL.
const busca = (r: { roteador: { state: { location: { search: string } } } }) =>
  new URLSearchParams(r.roteador.state.location.search)

/** Opções do BusinessMap com um tipo de nome real (História) além dos fixos. */
class FonteComHistoria extends MockFonteMetricas {
  override async opcoesFiltro<D extends 'businessmap' | 'acelerato'>(
    dominio: D,
  ): Promise<Extract<OpcoesFiltro, { dominio: D }>> {
    const real: OpcoesFiltro = await super.opcoesFiltro(dominio)
    if (real.dominio !== 'businessmap') return real as Extract<OpcoesFiltro, { dominio: D }>
    const alterado = { ...real, tipos: [{ id: 'historia', nome: 'História' }, ...real.tipos] }
    return alterado as Extract<OpcoesFiltro, { dominio: D }>
  }
}
const fonte = new FonteComHistoria({ latenciaMs: 0 })

describe('QA F6: filtro por tipo com os nomes reais', () => {
  it('mostra o nome real das opções, não mostra Trabalho de produto, e marcar grava o slug na URL', async () => {
    const r = renderizarBarra('/operacional', fonte)
    await userEvent.click(await screen.findByTestId('filtro-tipo'))
    expect(await screen.findByLabelText('História')).toBeInTheDocument()
    expect(screen.queryByLabelText('Trabalho de produto')).toBeNull()
    await userEvent.click(screen.getByLabelText('História'))
    expect(busca(r).get('tipo')).toBe('historia')
  })

  it('o link com tipo=historia abre o filtro já aplicado, sem aviso de valor inválido', async () => {
    renderizarBarra('/operacional?tipo=historia', fonte)
    expect(
      await screen.findByRole('button', { name: 'Remover filtro Tipo de demanda: História' }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/Trabalho de produto/)).toBeNull()
  })

  it('o link antigo com tipo=trabalho-produto não aplica mais nenhum filtro', async () => {
    renderizarBarra('/operacional?tipo=trabalho-produto', fonte)
    await screen.findByTestId('filtro-tipo')
    expect(screen.queryByText(/Trabalho de produto/)).toBeNull()
  })
})
