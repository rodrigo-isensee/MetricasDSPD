import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { textoTaxa } from '@/features/painel/propsCartao'
import { textoIndicador, type Indicador } from '@/features/visao-geral/textos'
import { CartaoT1 } from '@/features/tatico/components/CartaoT1'
import { CartaoO5, CartaoO6, CartaoO8 } from './fluxo'
import { CartaoE5, CartaoT15, CartaoT6, CartaoT8 } from './previsao'

vi.setConfig({ testTimeout: 60000 })

// Decisão 11a (ADR 0039), L11: de 1 a 19 itens o valor que o servidor manda aparece SEMPRE com "amostra pequena" e o n.
// Cada teste diz o que precisa quebrar.

/** Estatística de 1 a 19 itens: o `valor` do servidor continua, o status vira `insuficiente`. */
const pequena = (e: { valor?: unknown; janela: unknown }, n: number) => ({
  status: 'insuficiente',
  n,
  minimo: 20,
  valor: e.valor,
  janela: e.janela,
})

async function abrir(codigo: string, el: React.ReactElement, fonte: FonteAjustada) {
  renderizarCartao(el, { fonte })
  const cartao = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(cartao).toHaveAttribute('data-estado', 'ok'), { timeout: 40000 })
  return cartao
}

describe('L11: textoTaxa', () => {
  it('de 1 a 19 com percentual: mostra o percentual, o "k de n" e "amostra pequena"; quebra se o número aparecer nu', () => {
    const t = textoTaxa({ status: 'insuficiente', k: 3, n: 8, pct: 37.5 })
    expect(t).toBe('37,5% (3 de 8, amostra pequena)')
  })
  it('sem percentual: "k de n" com a marca de amostra pequena; com 20 ou mais: só o percentual', () => {
    expect(textoTaxa({ status: 'insuficiente', k: 3, n: 10 })).toBe(
      '3 de 10 (amostra pequena, sem percentual)',
    )
    expect(textoTaxa({ status: 'ok', k: 5, n: 25, pct: 20 })).toBe('20%')
  })
})

describe('L11: Visão geral', () => {
  const ind = (valor: number | null): Indicador =>
    ({
      metrica: 'O1',
      codigo: 'O1',
      valor,
      de: null,
      base: { n: 40, unidade: 'itens' },
      status: 'insuficiente',
      amostra: { n: 12, minimo: 20 },
    }) as unknown as Indicador
  it('com valor do servidor: o número vem com "amostra pequena" e o n', () => {
    expect(textoIndicador(ind(55))).toBe(
      'Trabalho em progresso dentro do limite em 55% dos dias úteis (O1) · amostra pequena: 12 itens',
    )
  })
  it('sem valor: só o aviso e o n', () => {
    expect(textoIndicador(ind(null))).toBe('Amostra pequena: 12 itens')
  })
})

describe('L11: O5, O6 e O8 com 1 a 19 itens', () => {
  it('O5: a mediana e a razão aparecem com "amostra pequena" e o n; nunca o aviso "sem valor"', async () => {
    const fonte = new FonteAjustada({
      O5: (r: never) => {
        const d = r as { tipos: { n: number; estatistica: unknown }[] }
        for (const t of d.tipos) {
          t.n = 7
          t.estatistica = pequena(t.estatistica as { valor?: unknown; janela: unknown }, 7)
        }
      },
    })
    const c = await abrir('O5', <CartaoO5 filtros={FILTROS_FLUXO} />, fonte)
    const lista = await within(c).findByTestId('lista-insuficientes')
    expect(lista).toHaveTextContent(/mediana por item \d+%, razão agregada \d+%/)
    expect(lista).toHaveTextContent('amostra pequena (7 itens concluídos)')
    expect(within(c).queryByTestId('amostra-insuficiente-O5')).not.toBeInTheDocument()
  })

  it('O6: a razão aparece com "amostra pequena" e o n', async () => {
    const fonte = new FonteAjustada({
      O6: (r: never) => {
        const d = r as { classes: { n: number; estatistica: unknown }[] }
        for (const k of d.classes) {
          k.n = 9
          k.estatistica = pequena(k.estatistica as { valor?: unknown; janela: unknown }, 9)
        }
      },
    })
    const c = await abrir('O6', <CartaoO6 filtros={FILTROS_FLUXO} />, fonte)
    const lista = await within(c).findByTestId('lista-insuficientes')
    expect(lista).toHaveTextContent(/prazo seguro [\d,]+ vezes o tempo típico/)
    expect(lista).toHaveTextContent('amostra pequena (9 itens concluídos)')
    expect(within(c).queryByTestId('amostra-insuficiente-O6')).not.toBeInTheDocument()
  })

  it('O8: a mediana e o P85 entram na tabela com "amostra pequena" e o n', async () => {
    const fonte = new FonteAjustada({
      O8: (r: never) => {
        const d = r as { tipos: { n: number; estatistica: unknown }[] }
        for (const t of d.tipos) {
          t.n = 5
          t.estatistica = pequena(t.estatistica as { valor?: unknown; janela: unknown }, 5)
        }
      },
    })
    const c = await abrir('O8', <CartaoO8 filtros={FILTROS_FLUXO} />, fonte)
    const tabela = within(c).getAllByRole('table')[0] as HTMLElement
    expect(tabela).toHaveTextContent('5 (amostra pequena)')
    expect(within(c).queryByTestId('amostra-insuficiente-O8')).not.toBeInTheDocument()
  })

  it('O8: a faixa de tamanho com tempo típico e menos de 20 itens diz "amostra pequena" e o n', async () => {
    const fonte = new FonteAjustada({
      O8: (r: never) => {
        const d = r as { tipos: { porTamanho: unknown }[] }
        for (const t of d.tipos)
          t.porTamanho = [
            { tamanho: 'P', n: 3, mediana: 2 },
            { tamanho: 'M', n: 25, mediana: 4 },
          ]
      },
    })
    const c = await abrir('O8', <CartaoO8 filtros={FILTROS_FLUXO} />, fonte)
    const bloco = (await within(c).findAllByTestId(/^faixas-O8-/))[0] as HTMLElement
    const itens = within(bloco).getAllByRole('listitem')
    expect(itens.find((i) => i.textContent.startsWith('P:'))).toHaveTextContent(
      /tempo típico .* \(amostra pequena: 3 itens concluídos\)/,
    )
    expect(itens.find((i) => i.textContent.startsWith('M:'))).not.toHaveTextContent(/pequena/)
  })
})

describe('L11: com 0 itens, só o aviso e o n (sem número, sem selo de valor)', () => {
  const vazia = (e: { janela: unknown }) => ({
    status: 'insuficiente',
    n: 0,
    minimo: 20,
    janela: e.janela,
  })
  const soAviso = (c: HTMLElement, codigo: string) => {
    expect(within(c).getByTestId(`amostra-insuficiente-${codigo}`)).toHaveTextContent('0 itens')
    expect(within(c).queryByTestId('selo-amostra-pequena')).not.toBeInTheDocument()
  }

  it('O5, O6 e O8', async () => {
    for (const [cod, El, campo] of [
      ['O5', CartaoO5, 'tipos'],
      ['O6', CartaoO6, 'classes'],
      ['O8', CartaoO8, 'tipos'],
    ] as const) {
      const fonte = new FonteAjustada({
        [cod]: (r: never) => {
          for (const t of (r as Record<string, { n: number; estatistica: { janela: unknown } }[]>)[
            campo
          ]!) {
            t.n = 0
            t.estatistica = vazia(t.estatistica)
          }
        },
      })
      const a = renderizarCartao(<El filtros={FILTROS_FLUXO} />, { fonte })
      const c = await screen.findByTestId(`metrica-${cod}`)
      await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'), { timeout: 40000 })
      soAviso(c, cod)
      a.unmount()
    }
  })

  it('T6', async () => {
    const fonte = new FonteAjustada({
      T6: (r: never) => {
        const d = r as {
          classes: { n: number; termino: { previsao: unknown }[]; itens: { previsao: unknown }[] }[]
        }
        for (const k of d.classes) {
          k.n = 0
          for (const t of [...k.termino, ...k.itens])
            t.previsao = vazia(t.previsao as { janela: unknown })
        }
      },
    })
    soAviso(await abrir('T6', <CartaoT6 filtros={FILTROS_FLUXO} />, fonte), 'T6')
  })

  it('T8: só o aviso das sprints, nunca "0 itens"', async () => {
    const fonte = new FonteAjustada({
      T8: (r: never) => {
        const d = r as {
          sprintsNoRecorte?: number
          agregado: Record<string, unknown>
        }
        d.sprintsNoRecorte = 0
        for (const k of ['entreguePct', 'naoPlanejadoPct'])
          d.agregado[k] = { status: 'insuficiente', k: 0, n: 0, minimo: 20 }
      },
    })
    const c = await abrir('T8', <CartaoT8 filtros={FILTROS_FLUXO} />, fonte)
    expect(c).toHaveTextContent(/Só 0 sprints no recorte: amostra pequena/)
    expect(within(c).queryByTestId('selo-amostra-pequena')).not.toBeInTheDocument()
  })

  it('T15: só o aviso das sprints', async () => {
    const fonte = new FonteAjustada({
      T15: (r: never) => {
        const d = r as { sprintsNoRecorte: number; estatistica: { janela: unknown } }
        d.sprintsNoRecorte = 0
        d.estatistica = vazia(d.estatistica)
      },
    })
    const c = await abrir('T15', <CartaoT15 filtros={FILTROS_FLUXO} />, fonte)
    expect(c).toHaveTextContent('Só 0 sprints no recorte: amostra pequena, sem valor calculado.')
    expect(within(c).queryByTestId('selo-amostra-pequena')).not.toBeInTheDocument()
  })
})

describe('L11: n nas células do T6 e do E5, e tooltip do T8', () => {
  it('T6: cada célula com valor diz "amostra pequena: n itens" (não só o selo e a aba)', async () => {
    const fonte = new FonteAjustada({
      T6: (r: never) => {
        const d = r as {
          classes: { n: number; termino: { previsao: unknown }[]; itens: { previsao: unknown }[] }[]
        }
        for (const k of d.classes) {
          k.n = 11
          for (const t of [...k.termino, ...k.itens])
            t.previsao = pequena(t.previsao as { valor?: unknown; janela: unknown }, 11)
        }
      },
    })
    const c = await abrir('T6', <CartaoT6 filtros={FILTROS_FLUXO} />, fonte)
    const tabelas = within(c).getAllByRole('table')
    for (const t of tabelas.slice(0, 2)) {
      const celulas = within(t)
        .getAllByRole('cell')
        .filter((x) => /amostra pequena/.test(x.textContent))
      expect(celulas.length).toBeGreaterThan(0)
      for (const x of celulas) expect(x).toHaveTextContent('(amostra pequena: 11 itens)')
    }
  })

  it('E5: o selo conta frentes e cada célula diz "amostra pequena: n frentes"', async () => {
    const fonte = new FonteAjustada({
      E5: (r: never) => {
        // Desde a biblioteca 0.12.0 a previsão está em `portfolio` (projetos vazio).
        const d = r as {
          vazaoSemanal: { n: number }
          portfolio: { previsao: unknown }
        }
        d.vazaoSemanal.n = 6
        d.portfolio.previsao = pequena(
          d.portfolio.previsao as { valor?: unknown; janela: unknown },
          6,
        )
      },
    })
    renderizarCartao(<CartaoE5 filtros={FILTROS_FLUXO} />, { fonte })
    const c = (await screen.findAllByTestId('metrica-E5'))[0] as HTMLElement
    await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'), { timeout: 40000 })
    expect(await within(c).findByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 6 frentes',
    )
    expect(c.textContent).toMatch(/\(amostra pequena: 6 frentes\)/)
  })

  it('T8: a sprint com poucos itens leva o aviso no rótulo da barra (tooltip e leitor de tela)', async () => {
    const fonte = new FonteAjustada({
      T8: (r: never) => {
        const d = r as {
          sprints: { entreguePct: Record<string, unknown> }[]
        }
        const s = d.sprints[0]!
        s.entreguePct = { status: 'insuficiente', k: 2, n: 5, minimo: 20, pct: 40 }
      },
    })
    const c = await abrir('T8', <CartaoT8 filtros={FILTROS_FLUXO} />, fonte)
    await userEvent.click(within(c).getByRole('button', { name: 'Ver como tabela' }))
    expect(
      within(c)
        .getAllByRole('table')
        .some((t) => /\(amostra pequena: 5 itens\)/.test(t.textContent)),
    ).toBe(true)
  })
})

describe('L11: T1, T6, T8 e T15 com 1 a 19 itens', () => {
  it('T1: a barra do lead time aparece com "amostra pequena" e o n; nada de "sem barra"', async () => {
    const fonte = new FonteAjustada({
      T1: (r: never) => {
        const d = r as { classes: { n: number; estatistica: unknown }[] }
        for (const k of d.classes) {
          k.n = 6
          k.estatistica = pequena(k.estatistica as { valor?: unknown; janela: unknown }, 6)
        }
      },
    })
    const c = await abrir('T1', <CartaoT1 filtros={FILTROS_FLUXO} />, fonte)
    expect((await within(c).findAllByTestId('selo-amostra-pequena'))[0]).toHaveTextContent(
      'Amostra pequena: 6 demandas entregues',
    )
    expect(c).not.toHaveTextContent('sem barra')
    expect(c.textContent).toMatch(/amostra pequena: 6 demandas entregues/)
  })

  it('T15: P50, P85 e média aparecem com o selo e o n das sprints', async () => {
    const fonte = new FonteAjustada({
      T15: (r: never) => {
        const d = r as { sprintsNoRecorte: number; estatistica: unknown }
        d.sprintsNoRecorte = 8
        const e = d.estatistica as { janela: unknown }
        d.estatistica = pequena({ ...e, valor: { p50: 8, p85: 12, p95: 15, media: 9 } }, 8)
      },
    })
    const c = await abrir('T15', <CartaoT15 filtros={FILTROS_FLUXO} />, fonte)
    expect(await within(c).findByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 8 sprints',
    )
    expect(within(c).getAllByRole('table')[0]).toHaveTextContent(/P50/)
    expect(within(c).queryByTestId('amostra-insuficiente-T15')).not.toBeInTheDocument()
  })

  it('T8: com percentual do servidor, a taxa aparece com o selo e o n de sprints', async () => {
    const fonte = new FonteAjustada({
      T8: (r: never) => {
        const d = r as {
          sprintsNoRecorte?: number
          agregado: {
            entreguePct: Record<string, unknown>
            naoPlanejadoPct: Record<string, unknown>
          }
        }
        d.sprintsNoRecorte = 9
        for (const k of ['entreguePct', 'naoPlanejadoPct'] as const) {
          const t = d.agregado[k] as { k: number; pct?: number }
          d.agregado[k] = { status: 'insuficiente', k: t.k, n: 9, minimo: 20, pct: t.pct ?? 40 }
        }
      },
    })
    const c = await abrir('T8', <CartaoT8 filtros={FILTROS_FLUXO} />, fonte)
    expect(await within(c).findByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 9 sprints',
    )
    expect(c.textContent).toMatch(/amostra pequena/)
  })

  it('T6: a previsão com valor aparece com o selo e o n; nada de "amostra insuficiente"', async () => {
    const fonte = new FonteAjustada({
      T6: (r: never) => {
        const d = r as {
          classes: {
            n: number
            termino: { previsao: unknown }[]
            itens: { previsao: unknown }[]
          }[]
        }
        for (const k of d.classes) {
          k.n = 11
          for (const t of [...k.termino, ...k.itens])
            t.previsao = pequena(t.previsao as { valor?: unknown; janela: unknown }, 11)
        }
      },
    })
    const c = await abrir('T6', <CartaoT6 filtros={FILTROS_FLUXO} />, fonte)
    expect((await within(c).findAllByTestId('selo-amostra-pequena'))[0]).toHaveTextContent(
      'Amostra pequena: 11 itens',
    )
    expect(c).not.toHaveTextContent('amostra insuficiente')
    expect(c.textContent).toMatch(/\(amostra pequena\)/)
  })
})
