import userEvent from '@testing-library/user-event'
import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { NOTAS_COMPLEMENTARES } from './notas'
import { termo } from '@/content/termos'
import { CartaoO5, CartaoO6, CartaoO8 } from './fluxo'

type Qualquer = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

vi.setConfig({ testTimeout: 45000 })

async function abrir(codigo: string, el: React.ReactElement) {
  renderizarCartao(el)
  const cartao = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(cartao).toHaveAttribute('data-estado', 'ok'))
  return cartao
}

describe('K-605 L4: O5, O6 e O8 para leigos', () => {
  it('O5: pergunta e unidade em palavras, uma só medida no gráfico e a razão agregada na tabela', async () => {
    const c = await abrir('O5', <CartaoO5 filtros={FILTROS_FLUXO} />)
    expect(c).toHaveTextContent('Que parte do tempo o item está de fato sendo trabalhado?')
    expect(c).toHaveTextContent('% do tempo em execução')
    expect(c).toHaveTextContent(/o item típico passa \d+% do tempo sendo trabalhado/)
    expect(c).toHaveTextContent(/Razão agregada/)
    const tabela = within(c)
      .getAllByRole('table')
      .find((t) => /Razão agregada/.test(t.textContent))
    expect(tabela).toBeDefined()
    expect(within(c).getByText(/quanto do tempo de todos os itens do tipo/)).toBeInTheDocument()
  })

  it('O6: unidade "vezes", pergunta nova e frase com prazo seguro contra tempo típico', async () => {
    const c = await abrir('O6', <CartaoO6 filtros={FILTROS_FLUXO} />)
    expect(c).toHaveTextContent('Quanto o prazo seguro é maior que o tempo típico?')
    expect(c).toHaveTextContent(/o prazo seguro é [\d,]+ vezes o tempo típico \(.+ contra .+\)/)
    expect(c.textContent).not.toMatch(/P85 ÷ P50 =/)
  })

  it('O8: barras por tamanho em cor sólida (sem hachura) e a média só na tabela', async () => {
    const c = await abrir('O8', <CartaoO8 filtros={FILTROS_FLUXO} />)
    expect(c).toHaveTextContent('Tamanho P')
    expect(c).toHaveTextContent('Tamanho G')
    expect(c.querySelector('path[fill^="url("], rect[fill^="url("]')).toBeNull()
    const tabela = within(c).getAllByRole('table')[0] as HTMLElement
    expect(within(tabela).getByRole('columnheader', { name: /Média/ })).toBeInTheDocument()
  })

  // K-629: os tamanhos seguem a rampa sequencial, do menor ao maior, sem cor de bom ou ruim.
  it('O8: a legenda pinta PP a XG numa rampa sequencial, um degrau por tamanho, na ordem', async () => {
    const c = await abrir('O8', <CartaoO8 filtros={FILTROS_FLUXO} />)
    const cores = Array.from(c.querySelectorAll('[fill^="var(--tamanho-"]')).map((n) =>
      n.getAttribute('fill'),
    )
    expect(cores.length).toBeGreaterThan(1)
    const degraus = [...new Set(cores)].map((f) => Number(/--tamanho-(\d)/.exec(f ?? '')?.[1]))
    expect(degraus).toEqual([...degraus].sort((a, b) => a - b))
  })

  // K-629 (QA A1, review A4): "Sem tamanho" fica no cinza 7, fora da rampa --tamanho-*, e cada degrau tem a sua cor.
  it('O8: "Sem tamanho" com n maior que 0 usa var(--serie-7), fora da rampa, e os degraus têm cores diferentes', async () => {
    const faixas = [
      { tamanho: 'PP', n: 25, mediana: 1 },
      { tamanho: 'M', n: 25, mediana: 3 },
      { tamanho: 'XG', n: 25, mediana: 9 },
      { tamanho: 'Sem tamanho', n: 25, mediana: 5 },
    ]
    const fonte = new FonteAjustada({
      O8: (r: Qualquer) => {
        r.motivoPorTamanho = null
        r.tipos.forEach((t: Qualquer) => {
          t.estatistica = {
            status: 'ok',
            n: 30,
            valor: { mediana: 4, media: 5, p85: 9, acimaP85AnteriorPct: null },
            janela: r.base.janela,
          }
          t.porTamanho = faixas
        })
      },
    })
    renderizarCartao(<CartaoO8 filtros={FILTROS_FLUXO} />, { fonte })
    const c = await screen.findByTestId('metrica-O8')
    await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'))
    const legenda = within(c).getByRole('list', { name: 'Legenda' })
    const corDe = (r: string) => {
      const item = within(legenda).getByText(r).closest('li')!
      return item.querySelector('rect[rx]')?.getAttribute('fill')
    }
    expect(corDe('Sem tamanho')).toBe('var(--serie-7)')
    const rampa = ['Tamanho PP', 'Tamanho M', 'Tamanho XG'].map(corDe)
    for (const f of rampa) expect(f).toMatch(/^var\(--tamanho-\d\)$/)
    expect(new Set(rampa).size).toBe(3)
    expect(rampa).not.toContain('var(--serie-7)')
  })

  // K-640 (review A1 do L4): o teste acima diz "uma só medida", este o afirma. Tirar a série agregada do gráfico o derruba.
  it('O5: o gráfico tem uma só série (Mediana por item); a razão agregada só existe na tabela fixa', async () => {
    const c = await abrir('O5', <CartaoO5 filtros={FILTROS_FLUXO} />)
    expect(within(c).queryByRole('list', { name: 'Legenda' })).toBeNull()
    await userEvent.setup().click(within(c).getByRole('button', { name: /Ver como tabela/ }))
    const doGrafico = within(c)
      .getAllByRole('table')
      .filter((t) => !/Razão agregada/.test(t.textContent))
    expect(doGrafico).toHaveLength(1)
    const cabecalhos = within(doGrafico[0] as HTMLElement).getAllByRole('columnheader')
    // K-805 (QA A2): sem legenda (`semLegenda`) a asserção acima passa sempre; uma série extra
    // com dado (M9) só aparece como coluna a mais na tabela do gráfico. Tipo + a única série.
    expect(cabecalhos).toHaveLength(2)
    expect(cabecalhos[1]).toHaveTextContent(/Mediana por item/)
  })

  // K-640 (UX A6): cabeçalhos da tabela do O8 em palavras, com a sigla só entre parênteses.
  it('O8: os cabeçalhos da tabela dizem tempo típico e prazo seguro, não Mediana e P85 soltos', async () => {
    const c = await abrir('O8', <CartaoO8 filtros={FILTROS_FLUXO} />)
    const tabela = within(c).getAllByRole('table')[0] as HTMLElement
    expect(
      within(tabela).getByRole('columnheader', { name: /Mediana \(tempo típico\)/ }),
    ).toBeInTheDocument()
    expect(
      within(tabela).getByRole('columnheader', { name: /Prazo seguro \(P85\)/ }),
    ).toBeInTheDocument()
    expect(within(tabela).queryByRole('columnheader', { name: /^P85$/ })).toBeNull()
  })

  // K-640 (review A4): são seis faixas pela régua do time; card de time sem régua também cai em "Sem tamanho".
  it('O8: a nota diz as faixas PP a XG pela régua de cada time e o card sem régua', () => {
    const calc = NOTAS_COMPLEMENTARES.O8.comoSeCalcula
    expect(calc).toContain('(PP a XG, pela régua de cada time)')
    expect(calc).toContain('sem tamanho ou sem régua')
    expect(calc).not.toContain('(P, M, G)')
  })

  // K-640 (QA A1 do L4): o glossário do O6 sem a conta com siglas no título.
  it('glossário: a razão do O6 tem título em palavras, não "P85 ÷ P50"', () => {
    expect(termo('razao-p85-p50').rotulo).toBe(
      'Razão entre o prazo seguro (P85) e o tempo típico (P50)',
    )
  })
})
