import { render, screen, waitFor, within } from '@testing-library/react'
import { NIVEIS_PRIORIDADE_BM } from '@metricas-dspd/contratos'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { slug } from '@/features/painel/propsCartao'
import { CartaoT1 } from '@/features/tatico/components/CartaoT1'
import { TextoInsuficiente } from '@/features/sustentacao/components/comuns'
import { CartaoO5, CartaoO6, CartaoO8 } from './fluxo'

vi.setConfig({ testTimeout: 60000 })

// K-778: os textos de amostra pequena dos cartões dizem a unidade da base (`base.unidade`), nunca "itens" fixo.

type Estatistica = { valor?: unknown; janela: unknown }
const pequena = (e: Estatistica, n: number) => ({
  status: 'insuficiente',
  n,
  minimo: 20,
  valor: e.valor,
  janela: e.janela,
})

async function abrir(codigo: string, el: React.ReactElement, fonte: FonteAjustada, url = '/') {
  renderizarCartao(el, { fonte, url })
  const cartao = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(cartao).toHaveAttribute('data-estado', 'ok'), { timeout: 40000 })
  return cartao
}

const comN = (campo: 'tipos' | 'classes', n: number) => (r: never) => {
  const d = r as unknown as {
    base: { unidade: string }
  } & Record<string, { n: number; estatistica: Estatistica }[]>
  d.base.unidade = 'cards'
  for (const t of d[campo]!) {
    t.n = n
    t.estatistica = pequena(t.estatistica, n)
  }
}

describe('K-778: leituras e faixas com a unidade da base', () => {
  it('O5: "amostra pequena: 1 card" e "3 cards", sem a palavra itens', async () => {
    const c = await abrir(
      'O5',
      <CartaoO5 filtros={FILTROS_FLUXO} />,
      new FonteAjustada({ O5: comN('tipos', 1) }),
    )
    const leitura = within(c).getByTestId('leitura-O5')
    expect(leitura).toHaveTextContent('(amostra pequena: 1 card).')
    expect(leitura.textContent).not.toMatch(/itens?\)/)
  })

  it('O6: "amostra pequena: 3 cards"', async () => {
    const c = await abrir(
      'O6',
      <CartaoO6 filtros={FILTROS_FLUXO} />,
      new FonteAjustada({ O6: comN('classes', 3) }),
    )
    expect(within(c).getByTestId('leitura-O6')).toHaveTextContent('amostra pequena: 3 cards.')
  })

  it('O8: leitura e faixas de tamanho dizem cards', async () => {
    const ajustar = comN('tipos', 1)
    const fonte = new FonteAjustada({
      O8: (r: never) => {
        ajustar(r)
        for (const t of (r as { tipos: { porTamanho: unknown }[] }).tipos)
          t.porTamanho = [
            { tamanho: 'P', n: 1, mediana: null },
            { tamanho: 'M', n: 2, mediana: 4 },
            { tamanho: 'G', n: 25, mediana: 6 },
          ]
      },
    })
    const c = await abrir('O8', <CartaoO8 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(c).getByTestId('leitura-O8')).toHaveTextContent('(amostra pequena: 1 card)')
    const bloco = (await within(c).findAllByTestId(/^faixas-O8-/))[0] as HTMLElement
    const linhas = within(bloco).getAllByRole('listitem')
    const de = (t: string) => linhas.find((i) => i.textContent.startsWith(`${t}:`))
    expect(de('P')).toHaveTextContent('amostra pequena (1 card), sem tempo típico calculado')
    expect(de('M')).toHaveTextContent('(amostra pequena: 2 cards)')
    expect(de('G')).toHaveTextContent('(25 cards)')
  })

  it('T1: a leitura diz "amostra pequena: 1 card"', async () => {
    const fonte = new FonteAjustada({
      T1: (r: never) => {
        const d = r as unknown as {
          base: { unidade: string }
          classes: { n: number; estatistica: Estatistica }[]
        }
        d.base.unidade = 'cards'
        for (const k of d.classes) {
          k.n = 1
          k.estatistica = pequena(k.estatistica, 1)
        }
      },
    })
    const c = await abrir(
      'T1',
      <CartaoT1 filtros={FILTROS_FLUXO} />,
      fonte,
      `/?t1=${slug(NIVEIS_PRIORIDADE_BM[0])}`,
    )
    expect(within(c).getByTestId('leitura-T1')).toHaveTextContent(/\(amostra pequena: 1 card\)\./)
  })
})

describe('K-778: sustentação conta chamados', () => {
  it('TextoInsuficiente diz chamados (plural) e chamado (singular), nunca itens', () => {
    const { rerender } = render(<TextoInsuficiente n={12} testid="t" />)
    expect(screen.getByTestId('t')).toHaveTextContent('Amostra pequena: 12 chamados')
    rerender(<TextoInsuficiente n={1} testid="t" />)
    expect(screen.getByTestId('t')).toHaveTextContent('Amostra pequena: 1 chamado')
    expect(screen.getByTestId('t').textContent).not.toMatch(/itens?/)
  })
})
