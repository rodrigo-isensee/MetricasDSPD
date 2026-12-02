import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { FonteMetricas } from '@/data'
import { fonteDeTeste, renderizarApp, renderizarCartao } from '@/test/helpers'
import { MudancasCriterio } from './MudancasCriterio'

const tabela = (nome: RegExp) => screen.findByRole('table', { name: nome })
const linhas = (t: HTMLElement) => within(t).getAllByRole('row').slice(1)
const comCriterios = (criterios: () => Promise<unknown[]>): FonteMetricas =>
  Object.create(fonteDeTeste, { criterios: { value: criterios } }) as FonteMetricas

describe('E1.775 P11: busca nas tabelas de /dados e do Catálogo', () => {
  it('Histórico de coletas: campo, filtro só na página mostrada e aviso das linhas carregadas', async () => {
    renderizarApp('/dados?fonte=ac')
    const t = await tabela(/Histórico de coletas/)
    expect(linhas(t)).toHaveLength(20)
    const campo = screen.getByRole('searchbox', { name: /Buscar nesta tabela/ })
    expect(screen.getByText(/buscando só nas 20 coletas desta página, de \d+/)).toBeInTheDocument()
    await userEvent.type(campo, 'zzzxyz')
    expect(screen.getByText(/Nenhuma linha encontrada para/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Limpar busca' }))
    expect(linhas(await tabela(/Histórico de coletas/))).toHaveLength(20)
  })

  it('Mudanças de critério: campo com 6 ou mais linhas e filtro por descrição', async () => {
    const fonte = comCriterios(() =>
      Promise.resolve(
        Array.from({ length: 8 }, (_, i) => ({
          id: `c${i}`,
          data: `2026-05-0${i + 1}`,
          descricao: i === 3 ? 'Regra especial' : `Regra ${i}`,
          afeta: ['O2'],
        })),
      ),
    )
    renderizarCartao(<MudancasCriterio dominio="businessmap" />, { fonte: fonte as never })
    const t = await tabela(/Mudanças de critério/)
    await userEvent.type(screen.getByRole('searchbox', { name: /Buscar nesta tabela/ }), 'especial')
    expect(linhas(t)).toHaveLength(1)
    expect(linhas(t)[0]).toHaveTextContent('Regra especial')
  })

  it('tabelas pequenas (Falhas recentes e Mudanças com poucas linhas) ficam sem campo', async () => {
    renderizarApp('/dados?fonte=bm')
    expect(linhas(await tabela(/Falhas recentes/))).toHaveLength(1)
    expect(linhas(await tabela(/Mudanças de critério/))).toHaveLength(2)
    expect(screen.getAllByRole('searchbox')).toHaveLength(1)
  })
})
