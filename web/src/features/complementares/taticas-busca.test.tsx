import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada, FonteFixa, COMUM } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoT8, CartaoT15, CartaoT6 } from './previsao'
import { CartaoT10, CartaoT12, CartaoT13, CartaoT14 } from './taticas'

vi.setConfig({ testTimeout: 60000 })

// E1.779, P6 Tático B: busca nas tabelas das táticas e da previsão (decisões do dono P1, P2 e P5).
async function abrir(id: string, el: React.ReactElement, fonte?: FonteAjustada | FonteFixa) {
  renderizarCartao(el, fonte ? { fonte } : {})
  const c = await screen.findByTestId(`metrica-${id}`)
  await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'), { timeout: 40000 })
  return c
}

const aumentar = <T,>(lista: T[], n: number, mudar: (x: T, i: number) => void) => {
  const base = lista[0] as T
  while (lista.length < n) lista.push(structuredClone(base))
  lista.forEach(mudar)
}

describe('E1.779: busca nas tabelas táticas', () => {
  it('T12: com 6 áreas a tabela ganha o campo e filtra pelo texto exibido', async () => {
    const fonte = new FonteAjustada({
      T12: (r: never) => {
        const d = r as { areas: { area: string }[] }
        aumentar(d.areas, 6, (a, i) => {
          a.area = `Area ${['alfa', 'beta', 'gama', 'delta', 'epsilon', 'zeta'][i]}`
        })
      },
    })
    const c = await abrir('T12', <CartaoT12 filtros={FILTROS_FLUXO} />, fonte)
    const tabela = within(c).getByTestId('tabela-T12')
    await userEvent.type(within(c).getByRole('searchbox', { name: /Buscar nesta tabela/ }), 'delta')
    await waitFor(() => {
      expect(within(tabela).getByText('Area delta')).toBeInTheDocument()
      expect(within(tabela).queryByText('Area alfa')).not.toBeInTheDocument()
    })
  })

  it('T12: com até 5 áreas fica sem o campo (decisão P2)', async () => {
    const fonte = new FonteAjustada({
      T12: (r: never) => {
        const d = r as { areas: unknown[] }
        d.areas.splice(5)
      },
    })
    const c = await abrir('T12', <CartaoT12 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(c).getByTestId('tabela-T12')).toBeInTheDocument()
    expect(within(c).queryByRole('searchbox')).not.toBeInTheDocument()
  })

  it('T10 e T13 (ordem fixa) nunca têm o campo', async () => {
    const c10 = await abrir('T10', <CartaoT10 filtros={FILTROS_FLUXO} />)
    expect(within(c10).queryByRole('searchbox')).not.toBeInTheDocument()
    const c13 = await abrir('T13', <CartaoT13 filtros={FILTROS_FLUXO} />)
    expect(within(c13).queryByRole('searchbox')).not.toBeInTheDocument()
  })

  it('T14: com 6 projetos busca pelo projeto e o texto volta limpo ao remontar (decisão P5)', async () => {
    const taxa = { status: 'ok' as const, k: 5, n: 25, pct: 20 }
    const projetos = ['A1', 'B2', 'C3', 'D4', 'E5', 'F6'].map((codigo) => ({
      oculto: false as const,
      projetoId: `id-${codigo}`,
      codigo: `PRJ-${codigo}`,
      titulo: `Projeto ${codigo}`,
      total: 25,
      meuTime: taxa,
      outrosTimes: 15,
      semTime: 5,
    }))
    const dto = {
      ...COMUM,
      base: { ...COMUM.base, n: 150, unidade: 'demandas com time informado' },
      equipe: 'Time A',
      semEquipe: false,
      porGranularidade: [{ granularidade: 'story', total: taxa, projetos }],
    }
    const filtros = { ...FILTROS_FLUXO, equipe: ['time-a'] }
    const el = <CartaoT14 filtros={filtros} />
    const c = await abrir('T14', el, new FonteFixa({ T14: dto }))
    const tabela = within(c).getByTestId('tabela-T14')
    const campo = within(c).getByRole('searchbox', { name: /Buscar nesta tabela/ })
    await userEvent.type(campo, 'prj-c3')
    await waitFor(() => {
      expect(within(tabela).getByText(/PRJ-C3/)).toBeInTheDocument()
      expect(within(tabela).queryByText(/PRJ-A1/)).not.toBeInTheDocument()
    })
    expect(within(tabela).queryByText(/PRJ-A1/)).not.toBeInTheDocument()
  })
})

describe('E1.779: busca nas tabelas da previsão tática', () => {
  it('T8: com 6 sprints a tabela de detalhe ganha o campo e filtra pelo nome', async () => {
    const fonte = new FonteAjustada({
      T8: (r: never) => {
        const d = r as { sprints: { nome: string }[] }
        aumentar(d.sprints, 6, (s, i) => {
          s.nome = `Sprint ${100 + i}`
        })
      },
    })
    const c = await abrir('T8', <CartaoT8 filtros={FILTROS_FLUXO} />, fonte)
    const tabela = within(c).getByTestId('tabela-T8-detalhe')
    await userEvent.type(within(c).getByRole('searchbox', { name: /Sprints: comprometido/ }), '103')
    await waitFor(() => {
      expect(within(tabela).getByText('Sprint 103')).toBeInTheDocument()
      expect(within(tabela).queryByText('Sprint 100')).not.toBeInTheDocument()
    })
  })

  it('T15 (uma linha) fica sem o campo', async () => {
    const c = await abrir('T15', <CartaoT15 filtros={FILTROS_FLUXO} />)
    expect(within(c).queryByRole('searchbox')).not.toBeInTheDocument()
  })

  it('T6: com 6 linhas de término a tabela ganha o campo e filtra pelo texto exibido', async () => {
    const fonte = new FonteAjustada({
      T6: (r: never) => {
        const d = r as { classes: { termino: { itens: number }[] }[] }
        aumentar(d.classes[0]!.termino, 6, (t, i) => {
          t.itens = 10 * (i + 1)
        })
      },
    })
    const c = await abrir('T6', <CartaoT6 filtros={FILTROS_FLUXO} />, fonte)
    const tabela = within(c).getByTestId('tabela-T6-termino')
    await userEvent.type(within(c).getByRole('searchbox', { name: /Quando terminam/ }), '40')
    await waitFor(() => {
      expect(within(tabela).queryByText('10')).not.toBeInTheDocument()
      expect(within(tabela).getByText('40')).toBeInTheDocument()
    })
  })
  it('T6: ao trocar a prioridade a busca volta limpa (decisão P5, A1 do QA do P6)', async () => {
    const fonte = new FonteAjustada({
      T6: (r: never) => {
        const d = r as { classes: { termino: { itens: number }[] }[] }
        d.classes.forEach((cl) =>
          aumentar(cl.termino, 6, (t, i) => {
            t.itens = 10 * (i + 1)
          }),
        )
      },
    })
    const c = await abrir('T6', <CartaoT6 filtros={FILTROS_FLUXO} />, fonte)
    const abas = within(c).getAllByRole('tab')
    expect(abas.length).toBeGreaterThan(1)
    const campo = () => within(c).getByRole('searchbox', { name: /Quando terminam/ })
    await userEvent.type(campo(), 'zzz')
    await waitFor(() =>
      expect(within(c).getAllByText(/Nenhuma linha encontrada/).length).toBeGreaterThan(0),
    )
    await userEvent.click(abas[1]!)
    await waitFor(() => expect(abas[1]).toHaveAttribute('aria-selected', 'true'))
    expect(campo()).toHaveValue('')
    expect(within(c).queryByText(/Nenhuma linha encontrada/)).not.toBeInTheDocument()
  })
})
