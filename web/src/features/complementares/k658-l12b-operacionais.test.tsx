import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO19, CartaoO21, CartaoO22, CartaoO24, CartaoO25 } from './operacionais'

vi.setConfig({ testTimeout: 60000 })

// K-658 L12b: de 1 a 19 o valor do servidor aparece com "amostra pequena" e o n; nada é calculado no front.
async function abrir(codigo: string, el: React.ReactElement, fonte: MockFonteMetricas) {
  renderizarCartao(el, { fonte })
  const c = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'), { timeout: 40000 })
  return c
}
const janela = { inicio: '2026-01-01', fim: '2026-03-25' }
const grupo = (status: 'ok' | 'insuficiente', n: number) => ({
  status,
  n,
  minimo: 20,
  valor: { p50: 3, p85: 6, p95: 8 },
  janela,
})

describe('K-658 L12b: O19, O21 e O22 com 1 a 19', () => {
  const o19 = (pct: unknown, duracao: unknown) => (r: never) => {
    const m = (r as { motivos: Record<string, unknown>[] }).motivos[0]!
    m.pctDoTotal = pct
    m.duracao = duracao
  }
  const pctO19 = (status: 'ok' | 'insuficiente', bloqueios: number) => ({
    status,
    bloqueios,
    diasUteis: 9,
    totalDiasUteis: 30,
    minimo: 20,
    pct: 30,
  })

  it('O19: a causa com menos de 20 bloqueios mostra percentual e P50/P85 com o selo e o n, cada um na sua célula', async () => {
    const fonte = new FonteAjustada({
      O19: o19(pctO19('insuficiente', 7), {
        ...grupo('insuficiente', 6),
        valor: { p50: 1, p85: 3, p95: 4 },
      }),
    })
    const c = await abrir('O19', <CartaoO19 filtros={FILTROS_FLUXO} />, fonte)
    const t = within(c).getByTestId('tabela-O19')
    // O selo de cada célula fica dentro dela: o da duração não pode ser o do percentual.
    const pct = within(t).getByText(/^30%/).closest('td')!
    expect(within(pct).getByTestId('selo-amostra-pequena')).toHaveTextContent('7 bloqueios')
    const dur = within(t)
      .getByText(/P50 1 · P85 3/)
      .closest('td')!
    expect(within(dur).getByTestId('selo-amostra-pequena')).toHaveTextContent('6 bloqueios')
  })

  it('O19: com 20 bloqueios o percentual e a duração saem sem selo', async () => {
    const fonte = new FonteAjustada({
      O19: o19(pctO19('ok', 20), { ...grupo('ok', 20), valor: { p50: 1, p85: 3, p95: 4 } }),
    })
    const c = await abrir('O19', <CartaoO19 filtros={FILTROS_FLUXO} />, fonte)
    const t = within(c).getByTestId('tabela-O19')
    expect(t).toHaveTextContent('P50 1 · P85 3 dias úteis')
    const linha = within(t).getByText(/^30%/).closest('tr')!
    expect(within(linha).queryByTestId('selo-amostra-pequena')).toBeNull()
  })

  const o21 = (entregas: unknown, com: unknown, sem: unknown) => (r: never) => {
    const d = r as { entregas: unknown; comparacoes: unknown[] }
    d.entregas = entregas
    d.comparacoes = [{ tipo: 'Melhoria', com, sem, grupoAbaixoDoMinimo: null }]
  }
  const taxa = (status: 'ok' | 'insuficiente', k: number, n: number, pct: number) => ({
    status,
    k,
    n,
    minimo: 20,
    pct,
  })

  it('O21: o destaque e o par com x sem retorno de 1 a 19 levam o selo e o n', async () => {
    const fonte = new FonteAjustada({
      O21: o21(taxa('insuficiente', 3, 12, 25), grupo('insuficiente', 7), grupo('ok', 30)),
    })
    const c = await abrir('O21', <CartaoO21 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(c).getByTestId('o21-destaque')).toHaveTextContent(
      '3 de 12 entregas (25%) voltaram ao menos uma vez',
    )
    expect(within(c).getByTestId('tabela-O21')).toBeInTheDocument()
    const selos = within(c).getAllByTestId('selo-amostra-pequena')
    expect(selos).toHaveLength(2)
    expect(selos[0]).toHaveTextContent('12')
    expect(selos[1]).toHaveTextContent('7')
  })

  it('O21: com 1 entrega o selo do destaque diz 1', async () => {
    const c = await abrir(
      'O21',
      <CartaoO21 filtros={FILTROS_FLUXO} />,
      new FonteAjustada({
        O21: o21(taxa('insuficiente', 1, 1, 100), grupo('ok', 20), grupo('ok', 20)),
      }),
    )
    expect(within(c).getByTestId('o21-destaque')).toHaveTextContent('1 de 1 entregas (100%)')
    expect(within(c).getByTestId('selo-amostra-pequena')).toHaveTextContent(/Amostra pequena: 1 /)
  })

  it('O21: com 20 entregas e grupos de 20, o valor sai sem selo', async () => {
    const c = await abrir(
      'O21',
      <CartaoO21 filtros={FILTROS_FLUXO} />,
      new FonteAjustada({ O21: o21(taxa('ok', 5, 20, 25), grupo('ok', 20), grupo('ok', 20)) }),
    )
    expect(within(c).getByTestId('o21-destaque')).toHaveTextContent('5 de 20 entregas (25%)')
    expect(within(c).queryByTestId('selo-amostra-pequena')).toBeNull()
  })

  const o22 = (distribuicao: unknown) => (r: never) => {
    const d = r as { base: { unidade: string }; porTipo: { distribuicao: unknown }[] }
    d.base.unidade = 'pedidos'
    for (const b of d.porTipo) b.distribuicao = distribuicao
  }

  it('O22: a faixa de 1 a 19 pedidos leva o selo e a leitura diz amostra pequena', async () => {
    const c = await abrir(
      'O22',
      <CartaoO22 filtros={FILTROS_FLUXO} />,
      new FonteAjustada({ O22: o22(grupo('insuficiente', 9)) }),
    )
    expect(within(c).getByTestId('o22-faixa')).toHaveTextContent('P50 3 · P85 6 · P95 8 dias úteis')
    expect(within(c).getByTestId('selo-amostra-pequena')).toHaveTextContent('9 pedidos')
    // Uma vez no selo e outra na frase de leitura do cartão.
    expect(c.textContent.match(/Amostra pequena: 9 pedidos/g)).toHaveLength(2)
  })

  it('O22: com 20 pedidos a faixa sai sem selo e sem aviso', async () => {
    const c = await abrir(
      'O22',
      <CartaoO22 filtros={FILTROS_FLUXO} />,
      new FonteAjustada({ O22: o22(grupo('ok', 20)) }),
    )
    expect(within(c).getByTestId('o22-faixa')).toBeInTheDocument()
    expect(within(c).queryByTestId('selo-amostra-pequena')).toBeNull()
    expect(c).not.toHaveTextContent(/Amostra pequena: \d/)
  })

  it('O22: com 1 pedido o selo diz 1 pedido', async () => {
    const c = await abrir(
      'O22',
      <CartaoO22 filtros={FILTROS_FLUXO} />,
      new FonteAjustada({ O22: o22(grupo('insuficiente', 1)) }),
    )
    expect(within(c).getByTestId('selo-amostra-pequena')).toHaveTextContent('1 pedido')
  })
})

describe('K-658 L12b: O24 e O25 com 1 a 19', () => {
  const taxa = (status: 'ok' | 'insuficiente', k: number, n: number, pct: number) => ({
    status,
    k,
    n,
    minimo: 20,
    pct,
  })
  const o24 = (inicios: unknown, estatistica: unknown) => (r: never) => {
    const d = r as { inicios: unknown; custo: { porTipo: { estatistica: unknown }[] } }
    d.inicios = inicios
    for (const c of d.custo.porTipo) c.estatistica = estatistica
  }

  it('O24: o destaque e o custo por tipo de 1 a 19 levam cada um o selo e o n', async () => {
    const fonte = new FonteAjustada({
      O24: o24(taxa('insuficiente', 2, 8, 25), grupo('insuficiente', 6)),
    })
    const c = await abrir('O24', <CartaoO24 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(c).getByTestId('o24-destaque')).toHaveTextContent('2 de 8 inícios (25%) passaram')
    expect(within(c).getByTestId('o24-custo')).toHaveTextContent('P50 3 e P85 6')
    const selos = within(c).getAllByTestId('selo-amostra-pequena')
    expect(selos).toHaveLength(2)
    expect(selos[0]).toHaveTextContent(/Amostra pequena: 8 /)
    expect(selos[1]).toHaveTextContent(/Amostra pequena: 6 /)
  })

  it('O24: com 20 inícios e 20 ultrapassados o valor sai sem selo', async () => {
    const c = await abrir(
      'O24',
      <CartaoO24 filtros={FILTROS_FLUXO} />,
      new FonteAjustada({ O24: o24(taxa('ok', 5, 20, 25), grupo('ok', 20)) }),
    )
    expect(within(c).getByTestId('o24-destaque')).toHaveTextContent('5 de 20 inícios (25%)')
    expect(within(c).getByTestId('o24-custo')).toBeInTheDocument()
    expect(within(c).queryByTestId('selo-amostra-pequena')).toBeNull()
  })

  it('O24: com 1 início o selo diz 1', async () => {
    const c = await abrir(
      'O24',
      <CartaoO24 filtros={FILTROS_FLUXO} />,
      new FonteAjustada({ O24: o24(taxa('insuficiente', 1, 1, 100), grupo('ok', 20)) }),
    )
    expect(within(c).getByTestId('o24-destaque')).toHaveTextContent('1 de 1 inícios (100%)')
    expect(within(c).getByTestId('selo-amostra-pequena')).toHaveTextContent(/Amostra pequena: 1 /)
  })

  const o25 = (encerrados: unknown, meses: unknown, estatistica: unknown) => (r: never) => {
    const d = r as {
      encerrados: unknown
      meses: { taxa: unknown }[]
      consumido: { depoisDoInicio: { porTipo: { estatistica: unknown }[] } }
    }
    d.encerrados = encerrados
    for (const m of d.meses) m.taxa = meses
    for (const t of d.consumido.depoisDoInicio.porTipo) t.estatistica = estatistica
  }

  it('O25: o destaque, o mês e os percentis por tipo de 1 a 19 levam o selo e o n', async () => {
    const fonte = new FonteAjustada({
      O25: o25(
        taxa('insuficiente', 1, 5, 20),
        taxa('insuficiente', 1, 5, 20),
        grupo('insuficiente', 6),
      ),
    })
    const c = await abrir('O25', <CartaoO25 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(c).getByTestId('o25-destaque')).toHaveTextContent(
      '1 descartados de 5 encerrados (20%)',
    )
    expect(within(c).getAllByTestId('lista-insuficientes')[0]).toHaveTextContent(
      /20%, amostra pequena \(5/,
    )
    expect(within(c).getByTestId('o25-percentis')).toHaveTextContent('P50 3 e P85 6')
    const selos = within(c).getAllByTestId('selo-amostra-pequena')
    expect(selos).toHaveLength(2)
    expect(selos[0]).toHaveTextContent(/Amostra pequena: 5 /)
    expect(selos[1]).toHaveTextContent(/Amostra pequena: 6 /)
  })

  it('O25: com 20 encerrados em cada mês o valor sai sem selo e sem lista de meses pequenos', async () => {
    const c = await abrir(
      'O25',
      <CartaoO25 filtros={FILTROS_FLUXO} />,
      new FonteAjustada({
        O25: o25(taxa('ok', 4, 20, 20), taxa('ok', 4, 20, 20), grupo('ok', 20)),
      }),
    )
    expect(within(c).getByTestId('o25-destaque')).toHaveTextContent(
      '4 descartados de 20 encerrados (20%)',
    )
    expect(within(c).getByTestId('o25-percentis')).toBeInTheDocument()
    expect(within(c).queryByTestId('selo-amostra-pequena')).toBeNull()
    expect(within(c).queryByTestId('lista-insuficientes')).toBeNull()
  })

  it('O25: com 1 encerrado o selo diz 1', async () => {
    const c = await abrir(
      'O25',
      <CartaoO25 filtros={FILTROS_FLUXO} />,
      new FonteAjustada({
        O25: o25(taxa('insuficiente', 1, 1, 100), taxa('ok', 4, 20, 20), grupo('ok', 20)),
      }),
    )
    expect(within(c).getByTestId('selo-amostra-pequena')).toHaveTextContent(/Amostra pequena: 1 /)
  })
})
