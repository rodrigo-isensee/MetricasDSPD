import { cleanup, screen, waitFor } from '@testing-library/react'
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
    expect(await screen.findByTestId('corpo-executiva')).toBeInTheDocument()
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
      historico: { inicio: '2999-01-01', fim: '2998-12-31' },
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

  describe('vazio do mês (K-956), com data fixa', () => {
    afterEach(() => vi.useRealTimers())

    async function zerada(mes: string, de: string, ate: string) {
      const real = await fonteMockCapacidade.buscar({ mes, de, ate })
      return {
        ...real,
        businessmap: {
          ...real.businessmap,
          capacidade: {
            ...real.businessmap.capacidade,
            total: { ...real.businessmap.capacidade.total, trabalhadas: 0 },
          },
        },
      }
    }

    it('K-956 A5: o mês de hoje sem apontamento mostra o vazio claro do mês, sem número', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      vi.setSystemTime(new Date(2026, 9, 15, 12))
      const buscar = vi
        .spyOn(fonteMockCapacidade, 'buscar')
        .mockResolvedValue(await zerada('2026-10', '2026-10-01', '2026-10-15'))
      renderizarApp('/tatico/capacidade')
      const vazio = await screen.findByTestId('estado-vazio-CAP-mes-corrente')
      expect(vazio).toHaveTextContent('Este mês ainda não tem apontamentos')
      expect(vazio).toHaveTextContent('Ainda não há horas apontadas neste mês.')
      expect(screen.queryByTestId('cartoes-topo')).not.toBeInTheDocument()
      expect(buscar.mock.calls[0]![0].mes).toBe('2026-10')
    })

    it('K-956 E1.912: no mês sem horas, Placar e Cruzamentos seguem com os indicadores do Acelerato e o aviso', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      vi.setSystemTime(new Date(2026, 9, 15, 12))
      vi.spyOn(fonteMockCapacidade, 'buscar').mockResolvedValue(
        await zerada('2026-10', '2026-10-01', '2026-10-15'),
      )
      renderizarApp('/tatico/capacidade?visao=placar')
      expect(await screen.findByTestId('aviso-mes-sem-horas')).toHaveTextContent(
        'Este mês ainda não tem apontamentos',
      )
      expect(screen.queryByTestId('estado-vazio-CAP-mes-corrente')).not.toBeInTheDocument()
      const acelerato = await screen.findAllByTestId('indicadores-acelerato')
      expect(acelerato.length).toBeGreaterThan(0)
      cleanup()
      renderizarApp('/tatico/capacidade?visao=cruzamentos')
      expect(await screen.findByTestId('aviso-mes-sem-horas')).toBeInTheDocument()
      expect((await screen.findAllByTestId('cruzamento')).length).toBeGreaterThan(0)
      expect(screen.queryByTestId('estado-vazio-CAP-mes-corrente')).not.toBeInTheDocument()
    })

    it('K-956 QA A1: um mês passado com zero hora NÃO mostra o vazio do mês', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      vi.setSystemTime(new Date(2026, 9, 15, 12))
      const buscar = vi
        .spyOn(fonteMockCapacidade, 'buscar')
        .mockResolvedValue(await zerada('2026-09', '2026-09-01', '2026-09-30'))
      renderizarApp('/tatico/capacidade?mes=2026-09')
      await waitFor(() => expect(buscar).toHaveBeenCalled())
      expect(buscar.mock.calls[0]![0].mes).toBe('2026-09')
      // O mês passado mostra o painel normal (positivo): só depois disso o vazio do mês pode ser descartado.
      expect(await screen.findByTestId('corpo-executiva')).toBeInTheDocument()
      expect(screen.queryByTestId('estado-vazio-CAP-mes-corrente')).not.toBeInTheDocument()
      expect(screen.queryByText('Este mês ainda não tem apontamentos')).not.toBeInTheDocument()
    })
  })
})
