import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ErroApi } from '@/data/http/ErroApi'
import { fonteDeTeste, renderizarApp } from '@/test/helpers'
import { fonteMockCapacidade } from './api'

describe('rota /tatico/capacidade (F-D2), no modo mock', () => {
  afterEach(() => vi.restoreAllMocks())

  it('busca a fixture e a Visão executiva mostra os blocos', async () => {
    renderizarApp('/tatico/capacidade')
    expect(await screen.findByTestId('aba-capacidade')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByTestId('erro-capacidade')).not.toBeInTheDocument())
    expect(
      await screen.findByRole('combobox', { name: /mês|periodo|período/i }),
    ).toBeInTheDocument()
  })

  it('lista de meses com no máximo 12 opções', async () => {
    renderizarApp('/tatico/capacidade')
    const seletor = await screen.findByRole('combobox', { name: /mês|periodo|período/i })
    await waitFor(() => expect(seletor.querySelectorAll('option').length).toBeGreaterThan(0))
    expect(seletor.querySelectorAll('option').length).toBeLessThanOrEqual(12)
  })

  it('equipe da URL fora da lista cai em Todas', async () => {
    renderizarApp('/tatico/capacidade?equipe=inexistente')
    const seletor = await screen.findByRole('combobox', { name: /equipe/i })
    expect(seletor).toHaveValue('todas')
  })

  it('trocar o mês grava mes na URL', async () => {
    const u = userEvent.setup()
    const { roteador } = renderizarApp('/tatico/capacidade')
    const seletor = await screen.findByRole('combobox', { name: /mês|periodo|período/i })
    await waitFor(() => expect(seletor.querySelectorAll('option').length).toBeGreaterThan(1))
    const segunda = (seletor.querySelectorAll('option')[1] as HTMLOptionElement).value
    await u.selectOptions(seletor, segunda)
    await waitFor(() => expect(roteador.state.location.search).toContain(`mes=${segunda}`))
  })

  it('erro da fonte mostra o alerta e "Tentar de novo" busca de novo', async () => {
    const u = userEvent.setup()
    const buscar = vi
      .spyOn(fonteMockCapacidade, 'buscar')
      .mockRejectedValueOnce(new ErroApi(500, 'ERRO_INTERNO'))
    renderizarApp('/tatico/capacidade')
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar a capacidade',
    )
    expect(buscar).toHaveBeenCalledTimes(1)
    await u.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    await waitFor(() => expect(buscar).toHaveBeenCalledTimes(2))
    expect(await screen.findByTestId('cartoes-topo')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('trocar o mês busca de novo com o mês na chave da consulta', async () => {
    const u = userEvent.setup()
    const buscar = vi.spyOn(fonteMockCapacidade, 'buscar')
    renderizarApp('/tatico/capacidade')
    const seletor = await screen.findByRole('combobox', { name: /mês|periodo|período/i })
    await waitFor(() => expect(seletor.querySelectorAll('option').length).toBeGreaterThan(1))
    await waitFor(() => expect(buscar).toHaveBeenCalledTimes(1))
    const primeira = buscar.mock.calls[0]![0]
    const segunda = (seletor.querySelectorAll('option')[1] as HTMLOptionElement).value
    await u.selectOptions(seletor, segunda)
    await waitFor(() => expect(buscar).toHaveBeenCalledTimes(2))
    const nova = buscar.mock.calls[1]![0]
    expect(nova.mes).toBe(segunda)
    expect(nova.mes).not.toBe(primeira.mes)
  })

  it('opções do fluxo sem mês: estado vazio da aba, sem número e sem botão', async () => {
    const reais = await fonteDeTeste.opcoesFiltro('businessmap')
    vi.spyOn(fonteDeTeste, 'opcoesFiltro').mockResolvedValue({
      ...reais,
      historico: { inicio: '2026-05-01', fim: '2026-04-30' },
    })
    const buscar = vi.spyOn(fonteMockCapacidade, 'buscar')
    renderizarApp('/tatico/capacidade')
    expect(await screen.findByTestId('estado-vazio-CAP')).toHaveTextContent(
      'Ainda não há dado de capacidade',
    )
    expect(screen.queryByTestId('estado-carregando-CAP')).not.toBeInTheDocument()
    expect(screen.queryByTestId('cartoes-topo')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /exportar/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).not.toBeInTheDocument()
    expect(buscar).not.toHaveBeenCalled()
  })
})
