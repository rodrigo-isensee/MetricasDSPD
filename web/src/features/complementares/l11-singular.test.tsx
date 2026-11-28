import { screen, waitFor, within } from '@testing-library/react'
import { NIVEIS_PRIORIDADE_BM } from '@metricas-dspd/contratos'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { slug, textoTaxa } from '@/features/painel/propsCartao'
import { CartaoT1 } from '@/features/tatico/components/CartaoT1'
import { CartaoO5, CartaoO6, CartaoO8 } from './fluxo'

vi.setConfig({ testTimeout: 60000 })

// Decisão 11a (ADR 0039), L11: com 1 item o aviso de amostra pequena diz "1 item" (singular), nunca "1 itens".
// Cada teste diz o que precisa quebrar.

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

// A unidade da base é a do cartão (K-778): os testes fixam "cards" para o singular ficar legível.
const comUmItem = (campo: 'tipos' | 'classes') => (r: never) => {
  ;(r as unknown as { base: { unidade: string } }).base.unidade = 'cards'
  for (const t of (r as Record<string, { n: number; estatistica: Estatistica }[]>)[campo]!) {
    t.n = 1
    t.estatistica = pequena(t.estatistica, 1)
  }
}

describe('L11: taxa sem percentual com 20 itens ou mais', () => {
  it('status ok sem percentual mostra só "k de n"; quebra se a marca de amostra pequena aparecer', () => {
    expect(textoTaxa({ status: 'ok', k: 25, n: 40 })).toBe('25 de 40')
  })
})

describe('L11: singular com 1 item', () => {
  it('O5: a leitura diz "amostra pequena: 1 item"', async () => {
    const c = await abrir(
      'O5',
      <CartaoO5 filtros={FILTROS_FLUXO} />,
      new FonteAjustada({ O5: comUmItem('tipos') }),
    )
    expect(within(c).getByTestId('leitura-O5')).toHaveTextContent('(amostra pequena: 1 card).')
  })

  it('O6: a leitura diz "amostra pequena: 1 item"', async () => {
    const c = await abrir(
      'O6',
      <CartaoO6 filtros={FILTROS_FLUXO} />,
      new FonteAjustada({ O6: comUmItem('classes') }),
    )
    expect(within(c).getByTestId('leitura-O6')).toHaveTextContent('amostra pequena: 1 card.')
  })

  it('O8: a leitura diz "amostra pequena: 1 item"', async () => {
    const c = await abrir(
      'O8',
      <CartaoO8 filtros={FILTROS_FLUXO} />,
      new FonteAjustada({ O8: comUmItem('tipos') }),
    )
    expect(within(c).getByTestId('leitura-O8')).toHaveTextContent('(amostra pequena: 1 card)')
  })

  it('O8: a faixa de tamanho com 1 item diz "1 item", com ou sem tempo típico', async () => {
    const fonte = new FonteAjustada({
      O8: (r: never) => {
        const d = r as { tipos: { porTamanho: unknown }[]; base: { unidade: string } }
        d.base.unidade = 'cards'
        for (const t of d.tipos)
          t.porTamanho = [
            { tamanho: 'P', n: 1, mediana: null },
            { tamanho: 'M', n: 1, mediana: 4 },
            { tamanho: 'G', n: 2, mediana: null },
            { tamanho: 'GG', n: 2, mediana: 6 },
          ]
      },
    })
    const c = await abrir('O8', <CartaoO8 filtros={FILTROS_FLUXO} />, fonte)
    const bloco = (await within(c).findAllByTestId(/^faixas-O8-/))[0] as HTMLElement
    const itens = within(bloco).getAllByRole('listitem')
    const de = (t: string) => itens.find((i) => i.textContent.startsWith(`${t}:`))
    expect(de('P')).toHaveTextContent('amostra pequena (1 card), sem tempo típico calculado')
    expect(de('M')).toHaveTextContent(/\(amostra pequena: 1 card\)/)
    expect(de('G')).toHaveTextContent('amostra pequena (2 cards), sem tempo típico calculado')
    expect(de('GG')).toHaveTextContent(/\(amostra pequena: 2 cards\)/)
  })

  it('T1: a prioridade escolhida e a barra dizem "amostra pequena: 1 item"', async () => {
    const fonte = new FonteAjustada({
      T1: (r: never) => {
        const d = r as {
          classes: { n: number; estatistica: Estatistica }[]
          base: { unidade: string }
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
    await userEvent.click(within(c).getByRole('button', { name: 'Ver como tabela' }))
    expect(
      within(c)
        .getAllByRole('table')
        .some((t) => /P85 do total: \d+ dias úteis; amostra pequena: 1 card\)/.test(t.textContent)),
    ).toBe(true)
  })
})
