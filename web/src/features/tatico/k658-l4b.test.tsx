// K-658 L4b (regra 4b/11a): T7 mostra referência e histograma com o valor do servidor de 1 a 19, com selo e n;
// sem o valor, só o aviso; com n = 20, sem selo. As notas não dizem mais que as linhas somem abaixo de 20.
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { NOTAS_TATICO } from './notas'
import { CartaoT7 } from './components/CartaoT7'

const pronto = async () => {
  const el = await screen.findByTestId('metrica-T7')
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}
// O histograma só desenha na sua vez; a tabela equivalente ("Ver como tabela") mostra a descrição de imediato.
const hist = async (el: HTMLElement) => {
  await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
  return within(el).queryAllByText(/Tempo de ciclo das frentes concluídas/)
}
const selos = (el: HTMLElement) => within(el).queryAllByTestId('selo-amostra-pequena')

const JANELA = { inicio: '2026-07-18', fim: '2026-10-09', unidade: 'semanas', quantidade: 12 }
const REF = { p50: 10, p85: 30, p95: 50 }
const HIST = { faixas: [{ rotulo: 'FX', min: 0, max: 10, contagem: 1 }] }

type R = { referencia: unknown; histograma: unknown }
const t7 = (n: number, irmao: boolean) => (r: R) => {
  const env = (valor: unknown) =>
    n >= 20
      ? { status: 'ok', n, valor, janela: JANELA }
      : { status: 'insuficiente', n, minimo: 20, janela: JANELA, ...(irmao ? { valor } : {}) }
  r.referencia = env(REF)
  r.histograma = env(HIST)
}

describe.each([1, 19])('K-658 L4b, T7 com n = %i', (n) => {
  it('com irmão: linhas P50/P85/P95, histograma e dois selos com o n', async () => {
    renderizarCartao(<CartaoT7 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T7: t7(n, true) }),
    })
    const el = await pronto()
    expect(selos(el)).toHaveLength(2)
    selos(el).forEach((s) =>
      expect(s).toHaveTextContent(`Amostra pequena: ${n} ${n === 1 ? 'frente' : 'frentes'}`),
    )
    expect((await hist(el)).length).toBeGreaterThan(0)
    expect(within(el).getByTestId('legenda-percentis')).toBeInTheDocument()
    expect(within(el).queryByTestId('amostra-insuficiente-T7')).toBeNull()
    expect(within(el).getByTestId('leitura-T7')).not.toHaveTextContent('acima do P85')
  })
  it('sem irmão: só o aviso, sem selo nem histograma', async () => {
    renderizarCartao(<CartaoT7 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T7: t7(n, false) }),
    })
    const el = await pronto()
    expect(selos(el)).toHaveLength(0)
    expect(within(el).getByTestId('amostra-insuficiente-T7')).toBeInTheDocument()
    expect(within(el).queryByTestId('legenda-percentis')).toBeNull()
    expect(await hist(el)).toHaveLength(0)
  })
})

// A2: caso misto, um envelope com valor e o outro sem; o n do aviso vem do que está sem valor.
const misto = (refComValor: boolean) => (r: R) => {
  const env = (n: number, comValor: boolean, valor: unknown) => ({
    status: 'insuficiente',
    n,
    minimo: 20,
    janela: JANELA,
    ...(comValor ? { valor } : {}),
  })
  r.referencia = env(7, refComValor, REF)
  r.histograma = env(9, !refComValor, HIST)
}

describe('K-658 L4b, T7 misto', () => {
  it('referência com valor e histograma sem: um selo, legenda e aviso com o n do histograma', async () => {
    renderizarCartao(<CartaoT7 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T7: misto(true) }),
    })
    const el = await pronto()
    expect(selos(el)).toHaveLength(1)
    expect(selos(el)[0]).toHaveTextContent('Amostra pequena: 7 frentes')
    expect(within(el).getByTestId('legenda-percentis')).toBeInTheDocument()
    expect(within(el).getByTestId('amostra-insuficiente-T7')).toHaveTextContent('9')
    expect(await hist(el)).toHaveLength(0)
    expect(within(el).getByTestId('leitura-T7')).not.toHaveTextContent('acima do P85')
  })
  it('referência sem valor e histograma com: um selo, histograma e aviso com o n da referência', async () => {
    renderizarCartao(<CartaoT7 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T7: misto(false) }),
    })
    const el = await pronto()
    expect(selos(el)).toHaveLength(1)
    expect(selos(el)[0]).toHaveTextContent('Amostra pequena: 9 frentes')
    expect(within(el).queryByTestId('legenda-percentis')).toBeNull()
    expect(within(el).getByTestId('amostra-insuficiente-T7')).toHaveTextContent('7')
    expect((await hist(el)).length).toBeGreaterThan(0)
  })
})

describe('K-658 L4b, T7 com n = 20', () => {
  it('publica sem selo e sem aviso', async () => {
    renderizarCartao(<CartaoT7 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T7: t7(20, false) }),
    })
    const el = await pronto()
    expect(selos(el)).toHaveLength(0)
    expect(within(el).queryByTestId('amostra-insuficiente-T7')).toBeNull()
    expect(within(el).getByTestId('legenda-percentis')).toBeInTheDocument()
    expect((await hist(el)).length).toBeGreaterThan(0)
  })
})

describe('K-658 L4b, nota do T7', () => {
  it('não diz que as linhas somem abaixo de 20 e fala do selo', () => {
    const t = JSON.stringify(NOTAS_TATICO.T7)
    expect(t).not.toMatch(/Com menos de 20 frentes entregues, as linhas não aparecem/)
    expect(t).toMatch(/selo de amostra pequena/)
  })
})
