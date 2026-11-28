// K-861: a série mensal do O15 aparece de 1 a 19 bugs (percentual do irmão), com selo de amostra pequena.
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoO15 } from './components/CartaoO15'

vi.setConfig({ testTimeout: 45000 })

type Mes = { mes: string; emAndamento: boolean; contencao: unknown; escape: unknown }
type R = {
  base: { unidade: string; n: number }
  contencao: unknown
  escape: unknown
  serieMensal: Mes[]
}
const montar = async (ajuste: (r: R) => void) => {
  renderizarCartao(<CartaoO15 filtros={FILTROS_FLUXO} />, {
    fonte: new FonteAjustada({ O15: ajuste }),
  })
  const el = await screen.findByTestId('metrica-O15')
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}
const taxa = (n: number, pct: number | undefined) => ({
  status: 'insuficiente',
  k: 1,
  n,
  minimo: 20,
  ...(pct === undefined ? {} : { pct }),
})
const meses = (contencao: unknown, escape: unknown): Mes[] =>
  ['2026-08', '2026-09'].map((mes) => ({ mes, emAndamento: false, contencao, escape }) as never)
const pequena = (comPct: boolean) => (r: R) => {
  r.base.unidade = 'bugs registrados'
  r.base.n = 7
  r.contencao = taxa(7, comPct ? 30 : undefined)
  r.escape = taxa(7, comPct ? 30 : undefined)
  r.serieMensal = meses(taxa(7, 40), taxa(7, 10))
}
/** Abre as tabelas alternativas e diz se a da série mensal existe. */
const temSerie = async (el: HTMLElement) => {
  for (const b of within(el).getAllByRole('button', { name: 'Ver como tabela' }))
    await userEvent.click(b)
  return within(el).queryAllByRole('table', { name: /Contenção e escape por mês/ }).length === 1
}
const seloSerie = (el: HTMLElement) =>
  within(el)
    .queryAllByTestId('selo-amostra-pequena')
    .filter((s) => /na série mensal/.test(s.textContent))

describe('K-861, O15: série mensal com amostra pequena', () => {
  it('de 1 a 19 bugs com percentual do irmão: a série aparece com um selo só', async () => {
    const el = await montar(pequena(true))
    expect(await temSerie(el)).toBe(true)
    expect(seloSerie(el)).toHaveLength(1)
    expect(seloSerie(el)[0]?.textContent).toBe(
      'Amostra pequena na série mensal: ago/2026 (7 bugs registrados), set/2026 (7 bugs registrados). Use com cuidado.',
    )
  })
  it('o selo único lista o n de cada mês, não o do total', async () => {
    const el = await montar((r) => {
      pequena(true)(r)
      r.serieMensal = [
        { mes: '2026-08', emAndamento: false, contencao: taxa(3, 40), escape: taxa(3, 10) },
        { mes: '2026-09', emAndamento: false, contencao: taxa(4, 40), escape: taxa(4, 10) },
      ]
    })
    await temSerie(el)
    expect(seloSerie(el)).toHaveLength(1)
    expect(seloSerie(el)[0]?.textContent).toBe(
      'Amostra pequena na série mensal: ago/2026 (3 bugs registrados), set/2026 (4 bugs registrados). Use com cuidado.',
    )
  })
  it('mês com os dois irmãos pequenos e de n diferentes: mostra o n de cada um', async () => {
    const el = await montar((r) => {
      pequena(true)(r)
      r.serieMensal = [
        { mes: '2026-08', emAndamento: false, contencao: taxa(3, 40), escape: taxa(5, 10) },
      ]
    })
    await temSerie(el)
    expect(seloSerie(el)[0]?.textContent).toBe(
      'Amostra pequena na série mensal: ago/2026 (contenção 3 bugs registrados, escape 5 bugs registrados). Use com cuidado.',
    )
  })
  it('totais ok, mês com os dois irmãos pequenos sob total ok: sem percentual e sem selo', async () => {
    const ok = { status: 'ok', k: 5, n: 25, pct: 20 }
    const el = await montar((r) => {
      r.base.n = 50
      r.contencao = { status: 'ok', k: 10, n: 50, pct: 20 }
      r.escape = { status: 'ok', k: 10, n: 50, pct: 20 }
      r.serieMensal = [
        { mes: '2026-08', emAndamento: false, contencao: taxa(2, 77), escape: taxa(3, 66) },
        { mes: '2026-09', emAndamento: false, contencao: ok, escape: ok },
      ]
    })
    expect(await temSerie(el)).toBe(true)
    expect(seloSerie(el)).toHaveLength(0)
  })
  it('mês com percentual em um só irmão pequeno: o selo cita só o n desse irmão', async () => {
    const el = await montar((r) => {
      pequena(true)(r)
      r.serieMensal = [
        { mes: '2026-08', emAndamento: false, contencao: taxa(2, undefined), escape: taxa(4, 10) },
      ]
    })
    await temSerie(el)
    expect(seloSerie(el)[0]?.textContent).toBe(
      'Amostra pequena na série mensal: ago/2026 (escape 4 bugs registrados). Use com cuidado.',
    )
  })
  it('totais ok e um mês de 1 a 19: o mês não vira percentual nem selo (regra dos 20 itens)', async () => {
    const ok = { status: 'ok', k: 5, n: 25, pct: 20 }
    const el = await montar((r) => {
      r.base.n = 50
      r.contencao = { status: 'ok', k: 10, n: 50, pct: 20 }
      r.escape = { status: 'ok', k: 10, n: 50, pct: 20 }
      r.serieMensal = [
        { mes: '2026-08', emAndamento: false, contencao: taxa(5, 77), escape: taxa(5, 66) },
        { mes: '2026-09', emAndamento: false, contencao: ok, escape: ok },
      ]
    })
    expect(await temSerie(el)).toBe(true)
    const tabela = within(el).getByRole('table', { name: /Contenção e escape por mês/ })
    expect(tabela).not.toHaveTextContent('77')
    expect(tabela).not.toHaveTextContent('66')
    expect(seloSerie(el)).toHaveLength(0)
  })
  it('total com um irmão ok e o outro pequeno, mês com um irmão pequeno: o selo aparece', async () => {
    const el = await montar((r) => {
      r.base.n = 30
      r.contencao = { status: 'ok', k: 6, n: 30, pct: 20 }
      r.escape = taxa(8, 30)
      r.serieMensal = [
        {
          mes: '2026-08',
          emAndamento: false,
          contencao: { status: 'ok', k: 5, n: 25, pct: 20 },
          escape: taxa(5, 10),
        },
      ]
    })
    expect(await temSerie(el)).toBe(true)
    // K-874: a tabela da série traz o percentual do irmão pequeno (10%) ao lado do ok (20%).
    const tabela = within(el).getByRole('table', { name: /Contenção e escape por mês/ })
    expect(tabela).toHaveTextContent('10%')
    expect(tabela).toHaveTextContent('20%')
    expect(seloSerie(el)).toHaveLength(1)
    expect(seloSerie(el)[0]?.textContent).toBe(
      'Amostra pequena na série mensal: ago/2026 (escape 5 bugs registrados). Use com cuidado.',
    )
  })
  it('sem nenhum percentual: sem série e sem selo da série', async () => {
    const el = await montar(pequena(false))
    expect(await temSerie(el)).toBe(false)
    expect(seloSerie(el)).toHaveLength(0)
  })
  it('com 20 bugs ou mais: a série aparece sem selo', async () => {
    const el = await montar((r) => {
      r.base.n = 25
      r.contencao = { status: 'ok', k: 5, n: 25, pct: 20 }
      r.escape = { status: 'ok', k: 5, n: 25, pct: 20 }
      r.serieMensal = meses(
        { status: 'ok', k: 5, n: 25, pct: 20 },
        { status: 'ok', k: 5, n: 25, pct: 20 },
      )
    })
    expect(await temSerie(el)).toBe(true)
    expect(seloSerie(el)).toHaveLength(0)
  })
})
