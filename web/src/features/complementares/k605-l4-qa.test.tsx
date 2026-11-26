import userEvent from '@testing-library/user-event'
import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO5, CartaoO6, CartaoO8 } from './fluxo'

vi.setConfig({ testTimeout: 45000 })

type Dto = { tipos: Linha[]; classes: Linha[] }
type Linha = { tipo?: string; classe?: string; n: number; estatistica: Record<string, unknown> }
/** Sobrepõe campos no valor da estatística da linha, mantendo os demais. */
function sobrepor(linha: Linha | undefined, campos: Record<string, number>) {
  if (!linha) throw new Error('linha ausente no DTO do teste')
  linha.estatistica.valor = { ...(linha.estatistica.valor as Record<string, unknown>), ...campos }
}
const JAN = { inicio: '2026-07-18', fim: '2026-10-09', unidade: 'semanas', quantidade: 12 }

/** Fixa o estado (n de itens) de cada linha do cartão: 20 ou mais publica, abaixo disso não. */
function fixar(lista: (r: Dto) => Linha[], ns: number[]) {
  return (r: never) => {
    const l = lista(r)
    l.forEach((x, i) => {
      const n = ns[i]
      if (n === undefined) return
      x.n = n
      if (n >= 20) x.estatistica.status = 'ok'
      else {
        x.estatistica.status = 'insuficiente'
        x.estatistica.minimo = 20
        // sem valor do servidor: o caso "não calculado" (com valor é o caso da L11, em l11-valor-abaixo-de-20.test.tsx)
        delete x.estatistica.valor
      }
      x.estatistica.n = n
      x.estatistica.janela = JAN
    })
    l.length = Math.min(l.length, ns.length)
  }
}

async function abrir(codigo: string, el: React.ReactElement, fonte: FonteAjustada) {
  renderizarCartao(el, { fonte })
  const c = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() =>
    expect(c).toHaveAttribute('data-estado', expect.stringMatching(/^(ok|vazio)$/)),
  )
  await waitFor(() => expect(c.textContent).not.toMatch(/Carregando/))
  return c
}

const tabelas = (c: HTMLElement) => within(c).queryAllByRole('table')

describe('K-605 L4 (QA): O5, O6 e O8 com 0, 1 a 19 e 20 ou mais itens', () => {
  it('O5 com 0 itens: sem gráfico, sem tabela e sem leitura de percentual', async () => {
    const f = new FonteAjustada({ O5: fixar((r) => r.tipos, [0, 0, 0]) })
    const c = await abrir('O5', <CartaoO5 filtros={FILTROS_FLUXO} />, f)
    expect(c.textContent).not.toMatch(/Razão agregada/)
    expect(c.textContent).not.toMatch(/o item típico passa/)
    expect(tabelas(c)).toHaveLength(0)
    expect(c.textContent).toMatch(/Nenhum tipo tem 20 itens|insuficiente|Amostra/i)
  })

  it('O5 com 19 itens: não publica (sem barra, sem tabela de dados, sem número)', async () => {
    const f = new FonteAjustada({ O5: fixar((r) => r.tipos, [19]) })
    const c = await abrir('O5', <CartaoO5 filtros={FILTROS_FLUXO} />, f)
    expect(tabelas(c)).toHaveLength(0)
    expect(c.textContent).not.toMatch(/o item típico passa/)
    expect(c.textContent).toMatch(/ainda não têm valor calculado|sem valor calculado/)
  })

  it('O5 com 20 itens publica; 19 do outro tipo fica fora da tabela e entra na lista de insuficientes', async () => {
    const f = new FonteAjustada({ O5: fixar((r) => r.tipos, [20, 19]) })
    const c = await abrir('O5', <CartaoO5 filtros={FILTROS_FLUXO} />, f)
    const t = tabelas(c).find((x) => /Razão agregada/.test(x.textContent)) as HTMLElement
    expect(t).toBeDefined()
    expect(within(t).getAllByRole('row')).toHaveLength(2) // cabeçalho + 1 tipo
    expect(c.textContent).toMatch(/o item típico passa \d+% do tempo sendo trabalhado/)
    expect(c.textContent).toMatch(/19/)
  })

  it('O5 tabela equivalente traz todos os tipos publicados com as duas medidas', async () => {
    const f = new FonteAjustada({ O5: fixar((r) => r.tipos, [20, 25, 30]) })
    const c = await abrir('O5', <CartaoO5 filtros={FILTROS_FLUXO} />, f)
    const t = tabelas(c).find((x) => /Razão agregada/.test(x.textContent)) as HTMLElement
    const linhas = within(t).getAllByRole('row').slice(1)
    expect(linhas).toHaveLength(3)
    for (const l of linhas) {
      const cel = within(l).getAllByRole('cell')
      expect(cel.length + within(l).queryAllByRole('rowheader').length).toBe(3)
      expect(l.textContent).toMatch(/\d+%.*\d+%/)
    }
    expect(within(t).getByRole('columnheader', { name: /Mediana por item/ })).toBeInTheDocument()
    expect(within(t).getByRole('columnheader', { name: /Razão agregada/ })).toBeInTheDocument()
  })

  it('O5: o gráfico tem uma só série (sem legenda) e a razão agregada não vira barra', async () => {
    const f = new FonteAjustada({ O5: fixar((r) => r.tipos, [20, 25]) })
    const c = await abrir('O5', <CartaoO5 filtros={FILTROS_FLUXO} />, f)
    expect(c.querySelector('svg [fill^="url("]')).toBeNull()
    expect(c.textContent).not.toMatch(/hachurad|laranja/i)
  })

  it('O6 com 0 e com 19 itens não publica a razão; com 20 publica "vezes"', async () => {
    for (const n of [0, 19]) {
      const f = new FonteAjustada({ O6: fixar((r) => r.classes, [n, n]) })
      const c = await abrir('O6', <CartaoO6 filtros={FILTROS_FLUXO} />, f)
      expect(c.textContent).not.toMatch(/o prazo seguro é [\d,]+ vezes o tempo típico/)
      expect(c.textContent).toMatch(/Nenhuma prioridade tem valor calculado|sem prioridade/)
      document.body.innerHTML = ''
    }
    const f = new FonteAjustada({ O6: fixar((r) => r.classes, [20]) })
    const c = await abrir('O6', <CartaoO6 filtros={FILTROS_FLUXO} />, f)
    expect(c.textContent).toMatch(/o prazo seguro é [\d,]+ vezes o tempo típico/)
    expect(c.textContent).not.toMatch(/P85 ÷ P50 =/)
  })

  it('O6 com 1 item publicável e 19 no outro: só a publicável na frase', async () => {
    const f = new FonteAjustada({ O6: fixar((r) => r.classes, [20, 19]) })
    const c = await abrir('O6', <CartaoO6 filtros={FILTROS_FLUXO} />, f)
    expect(c.textContent).toMatch(/vezes o tempo típico/)
  })

  it('O8 com 0, 19 e 20 itens', async () => {
    for (const n of [0, 19]) {
      const f = new FonteAjustada({ O8: fixar((r) => r.tipos, [n]) })
      const c = await abrir('O8', <CartaoO8 filtros={FILTROS_FLUXO} />, f)
      expect(c.textContent).not.toMatch(/o tempo típico em execução é/)
      expect(within(c).queryByRole('columnheader', { name: /Média/ })).toBeNull()
      document.body.innerHTML = ''
    }
    const f = new FonteAjustada({ O8: fixar((r) => r.tipos, [20]) })
    const c = await abrir('O8', <CartaoO8 filtros={FILTROS_FLUXO} />, f)
    expect(c.textContent).toMatch(/o tempo típico em execução é/)
    expect(within(c).getByRole('columnheader', { name: /Média/ })).toBeInTheDocument()
    expect(c.querySelector('[fill^="url("]')).toBeNull()
  })

  it('O8: os dados por tamanho que o gráfico mostra também estão em texto (lista por faixa), um item por faixa', async () => {
    const f = new FonteAjustada({ O8: fixar((r) => r.tipos, [20, 30]) })
    const c = await abrir('O8', <CartaoO8 filtros={FILTROS_FLUXO} />, f)
    const itens = within(c)
      .getAllByRole('listitem')
      .map((x) => x.textContent)
    for (const faixa of ['PP', 'P', 'M', 'G', 'GG', 'XG'])
      expect(itens.some((t) => t.startsWith(`${faixa}:`))).toBe(true)
  })

  it('O5 com valores fixos: leitura da mediana, tabela com as duas medidas em colunas certas, sem legenda', async () => {
    const f = new FonteAjustada({
      O5: (r: never) => {
        fixar((x) => x.tipos, [20, 25])(r)
        const d = r as unknown as Dto
        sobrepor(d.tipos[0], { medianaPct: 41, agregadaPct: 23 })
        sobrepor(d.tipos[1], { medianaPct: 62, agregadaPct: 57 })
      },
    })
    const c = await abrir('O5', <CartaoO5 filtros={FILTROS_FLUXO} />, f)
    const t = tabelas(c).find((x) => /Razão agregada/.test(x.textContent)) as HTMLElement
    const l = within(t).getAllByRole('row')
    expect(l[1]?.textContent).toMatch(/41\s*%.*23\s*%/)
    expect(l[2]?.textContent).toMatch(/62\s*%.*57\s*%/)
    expect(c.textContent).toMatch(/o item típico passa 41\s*% do tempo sendo trabalhado/)
    expect(within(c).queryByRole('list', { name: 'Legenda' })).toBeNull()
    expect(c.textContent).not.toMatch(/% do ciclo/)
    expect(within(c).getByText(/a razão agregada, na tabela, vê o conjunto/)).toBeInTheDocument()
    await userEvent.setup().click(within(c).getByRole('button', { name: /Ver como tabela/ }))
    const eq = within(c)
      .getAllByRole('table')
      .find((x) => !/Razão agregada/.test(x.textContent)) as HTMLElement
    expect(eq.textContent).toMatch(/41/)
    expect(eq.textContent).toMatch(/% do tempo em execução/)
    expect(eq.textContent).not.toMatch(/23\s*%/)
  })

  it('O6 com valores fixos: razão, p85 e p50 nos lugares certos, unidade em vezes', async () => {
    const f = new FonteAjustada({
      O6: (r: never) => {
        fixar((x) => x.classes, [20, 25])(r)
        const d = r as unknown as Dto
        sobrepor(d.classes[0], { p50: 2, p85: 5, razao: 2.5 })
        sobrepor(d.classes[1], { p50: 3, p85: 4, razao: 1.3 })
      },
    })
    const c = await abrir('O6', <CartaoO6 filtros={FILTROS_FLUXO} />, f)
    expect(c.textContent).toMatch(
      /o prazo seguro é 2,5 vezes o tempo típico \(5[^)]*contra 2[^)]*\)/,
    )
    await userEvent.setup().click(within(c).getByRole('button', { name: /Ver como tabela/ }))
    const t = within(c).getAllByRole('table')[0] as HTMLElement
    expect(t.textContent).toMatch(/2,5/)
    expect(t.textContent).toMatch(/1,3/)
    expect(t.textContent).toMatch(/vezes/i)
    expect(t.textContent).not.toMatch(/P85 ÷ P50/)
  })

  it('teclado: Ver como tabela do O5 e do O6 recebe foco e abre por Enter, e a tabela traz as medidas', async () => {
    for (const [cod, El, ajuste, col] of [
      ['O5', CartaoO5, { O5: fixar((r) => r.tipos, [20, 25]) }, /Mediana por item/],
      ['O6', CartaoO6, { O6: fixar((r) => r.classes, [20, 25]) }, /vezes/i],
    ] as const) {
      const c = await abrir(cod, <El filtros={FILTROS_FLUXO} />, new FonteAjustada(ajuste))
      const b = within(c).getByRole('button', { name: /Ver como tabela/ })
      b.focus()
      expect(b).toHaveFocus()
      await userEvent.setup().keyboard('{Enter}')
      const t = within(c).getAllByRole('table')
      expect(t.some((x) => col.test(x.textContent))).toBe(true)
      expect(within(c).getByRole('button', { name: /Ver como gráfico/ })).toBeInTheDocument()
      document.body.innerHTML = ''
    }
  })
})
