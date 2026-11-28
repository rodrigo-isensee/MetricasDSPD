import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { MetricaId } from '@metricas-dspd/contratos'
import { FILTROS_SUSTENTACAO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { definirFilaImediata } from '@/components/charts/filaDeGraficos'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO17, CartaoS12 } from './sustentacao'

vi.setConfig({ testTimeout: 45000 })
beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

type Qualquer = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

async function abrir(codigo: MetricaId, ui: React.ReactElement, ajuste: (r: Qualquer) => void) {
  renderizarCartao(ui, { fonte: new FonteAjustada({ [codigo]: ajuste }) })
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
  return el
}

const s12 = (sem: number | undefined, janela?: Qualquer) => (r: Qualquer) => {
  r.parametros.janelaSemanas = 8
  r.meses = [
    {
      mes: '2026-10',
      emAndamento: false,
      total: 10 + (sem ?? 0),
      porSistema: [{ sistema: 'ERP', n: 10 }],
      ...(sem === undefined ? {} : { semSistema: sem }),
    },
    { mes: '2026-11', emAndamento: false, total: 5, porSistema: [{ sistema: 'CRM', n: 5 }] },
  ]
  if (janela) r.semSistemaJanela = janela
  else delete r.semSistemaJanela
}

describe('K-562: S12 sem sistema informado', () => {
  it('CA-1/CA-2/CA-8: linha com N e total, leitura e descrição', async () => {
    const el = await abrir('S12', <CartaoS12 filtros={FILTROS_SUSTENTACAO} />, s12(12))
    expect(within(el).getByTestId('s12-sem-sistema')).toHaveTextContent(
      'Sem sistema informado: 12 chamados. Fora das barras; com eles, os sistemas somam o total do período (27).',
    )
    expect(el).toHaveTextContent('Fora desta lista: 12 chamados sem sistema informado.')
    await userEvent.click(within(el).getByRole('button', { name: /Ver como tabela/ }))
    const legenda = (await within(el).findAllByRole('table'))[0]!.querySelector('caption')
    expect(legenda).toHaveTextContent('Fora do gráfico: 12 chamados sem sistema informado.')
  })

  it('singular com 1 chamado', async () => {
    const el = await abrir('S12', <CartaoS12 filtros={FILTROS_SUSTENTACAO} />, s12(1))
    expect(within(el).getByTestId('s12-sem-sistema')).toHaveTextContent(
      'Sem sistema informado: 1 chamado.',
    )
  })

  it.each([undefined, 0])('CA-0/CA-3: semSistema %s não mostra linha nem 0', async (v) => {
    const el = await abrir('S12', <CartaoS12 filtros={FILTROS_SUSTENTACAO} />, s12(v))
    expect(within(el).queryByTestId('s12-sem-sistema')).toBeNull()
    expect(el).not.toHaveTextContent('sem sistema informado')
  })

  it('CA-5 e A2: linha da janela usa janelaSemanas do resultado', async () => {
    const el = await abrir('S12', <CartaoS12 filtros={FILTROS_SUSTENTACAO} />, (r) => {
      s12(0, { chamados: 5, informados: 3, reincidentes: 1 })(r)
      r.campoDisponivel = true
    })
    expect(within(el).getByTestId('s12-sem-sistema-janela')).toHaveTextContent(
      'Sem sistema informado na janela de 8 semanas: 5 chamados, 3 com campo informado, 1 reincidente. Fora da tabela.',
    )
  })

  it('CA-6: campo indisponível mostra só os chamados da janela', async () => {
    const el = await abrir('S12', <CartaoS12 filtros={FILTROS_SUSTENTACAO} />, (r) => {
      s12(0, { chamados: 5, informados: 0, reincidentes: 0 })(r)
      r.campoDisponivel = false
    })
    const linha = within(el).getByTestId('s12-sem-sistema-janela')
    expect(linha).toHaveTextContent(
      'Sem sistema informado na janela de 8 semanas: 5 chamados. Fora da tabela.',
    )
    expect(linha).not.toHaveTextContent('informado:')
    expect(linha).not.toHaveTextContent('reincidente')
  })

  it('janela com 0 chamados não aparece', async () => {
    const el = await abrir('S12', <CartaoS12 filtros={FILTROS_SUSTENTACAO} />, (r) => {
      s12(0, { chamados: 0, informados: 0, reincidentes: 0 })(r)
      r.campoDisponivel = true
    })
    expect(within(el).queryByTestId('s12-sem-sistema-janela')).toBeNull()
  })

  it('CA-9: sem sistema nomeado troca as barras pelo texto de vazio e a leitura', async () => {
    const el = await abrir('S12', <CartaoS12 filtros={FILTROS_SUSTENTACAO} />, (r) => {
      r.meses = [{ mes: '2026-10', emAndamento: false, total: 7, porSistema: [], semSistema: 7 }]
    })
    expect(within(el).getByTestId('s12-barras-vazio')).toHaveTextContent(
      'Nenhum sistema com nome no período.',
    )
    expect(within(el).getByTestId('s12-sem-sistema').textContent).toBe(
      'Sem sistema informado: 7 chamados.',
    )
    expect(el).toHaveTextContent(
      'Nenhum chamado do período tem sistema informado. Fora desta lista: 7 chamados sem sistema informado.',
    )
    expect(el).not.toHaveTextContent('undefined')
  })
})

const o17 =
  (sem: number | undefined, porSistema = [{ sistema: 'ERP', n: 4 }]) =>
  (r: Qualquer) => {
    r.porSistema = porSistema
    r.base = { ...r.base, n: 4 + (sem ?? 0) }
    if (sem === undefined) delete r.semSistema
    else r.semSistema = sem
  }

describe('K-579: O17 sem sistema informado', () => {
  it('linha com N, total da base e descrição, em incidentes', async () => {
    const el = await abrir('O17', <CartaoO17 filtros={FILTROS_SUSTENTACAO} />, o17(3))
    expect(within(el).getByTestId('o17-sem-sistema')).toHaveTextContent(
      'Sem sistema informado: 3 incidentes. Fora das barras; com eles, os sistemas somam os incidentes encerrados (7).',
    )
    expect(el.textContent).not.toMatch(/3 chamados/)
    await userEvent.click(within(el).getAllByRole('button', { name: /Ver como tabela/ })[0]!)
    expect(el.textContent).toContain('Fora do gráfico: 3 incidentes sem sistema informado.')
  })

  it.each([undefined, 0])('semSistema %s não mostra nada', async (v) => {
    const el = await abrir('O17', <CartaoO17 filtros={FILTROS_SUSTENTACAO} />, o17(v))
    expect(within(el).queryByTestId('o17-sem-sistema')).toBeNull()
    expect(el).not.toHaveTextContent('sem sistema informado')
  })

  it('sem sistema nomeado: texto de vazio e linha só com N', async () => {
    const el = await abrir('O17', <CartaoO17 filtros={FILTROS_SUSTENTACAO} />, o17(1, []))
    expect(within(el).getByTestId('o17-barras-vazio')).toHaveTextContent(
      'Nenhum sistema com nome no período.',
    )
    expect(within(el).getByTestId('o17-sem-sistema').textContent).toBe(
      'Sem sistema informado: 1 incidente.',
    )
  })
})
