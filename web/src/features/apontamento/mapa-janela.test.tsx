import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import ApontamentoPage from './ApontamentoPage'
import { RESPOSTA_FICTICIA } from './fixture'
import { NOTA_MAPA_ROLAGEM } from './textos'
import type { FonteApontamento, RespostaApontamento } from './types'

/** K-722: com muitas pessoas o mapa desenha só as linhas perto do que se vê, sem perder teclado nem leitor de tela. */
const PESSOAS = 50

function comMuitasPessoas(n: number): RespostaApontamento {
  const base = RESPOSTA_FICTICIA
  const modelo = base.diario.linhas[0]!
  const refs = Array.from({ length: n }, (_, i) => 'p' + String(i + 1))
  return {
    ...base,
    opcoes: {
      ...base.opcoes,
      pessoas: refs.map((r, i) => ({
        pessoaRef: r,
        rotulo: 'Pessoa ' + String(i + 1),
        identificada: true,
      })),
    },
    diario: {
      ...base.diario,
      linhas: refs.map((r) => ({ ...modelo, pessoaRef: r })),
    },
  }
}

/** Sob carga (CI, máquina cheia) o desenho e as 30 setas passam de 1 s; o prazo é explícito, sem pular teste (QA A2). */
const PRAZO = 15_000

function renderizar(
  resposta: RespostaApontamento,
  url = '/operacional/apontamento',
  buscar: FonteApontamento['buscar'] = () => Promise.resolve(resposta),
) {
  const fonte = { buscar } satisfies FonteApontamento
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const roteador = createMemoryRouter([{ path: '*', element: <ApontamentoPage fonte={fonte} /> }], {
    initialEntries: [url],
  })
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={roteador} />
    </QueryClientProvider>,
  )
  return roteador
}

async function mapa() {
  const el = await screen.findByTestId('mapa-diario', {}, { timeout: PRAZO })
  await waitFor(() => expect(el.querySelector('td[data-lin]')).not.toBeNull(), { timeout: PRAZO })
  return el
}

const linhasDesenhadas = (el: HTMLElement) =>
  new Set([...el.querySelectorAll('td[data-lin]')].map((td) => Number(td.getAttribute('data-lin'))))

describe('mapa diário com muitas pessoas: linhas sob demanda (K-722)', () => {
  it(
    'desenha só as linhas perto do topo e diz ao leitor de tela quantas existem',
    async () => {
      renderizar(comMuitasPessoas(PESSOAS))
      const el = await mapa()
      const desenhadas = linhasDesenhadas(el)
      expect(desenhadas.size).toBeLessThan(PESSOAS / 2)
      expect(desenhadas.has(0)).toBe(true)
      expect(desenhadas.has(PESSOAS - 1)).toBe(false)
      const grade = within(el).getByRole('grid')
      expect(grade).toHaveAttribute('aria-rowcount', String(PESSOAS + 1))
      expect(el.querySelector('tbody tr[aria-rowindex="2"]')).not.toBeNull()
      // o espaço das linhas que não existem fica reservado e escondido do leitor de tela
      expect(el.querySelector('tr[data-espaco]')).toHaveAttribute('aria-hidden', 'true')
      expect(el).toHaveAttribute('data-vertical', 'true')
    },
    2 * PRAZO,
  )

  it(
    'com poucas pessoas desenha todas, como antes',
    async () => {
      renderizar(comMuitasPessoas(12))
      const el = await mapa()
      expect(linhasDesenhadas(el).size).toBe(12)
      expect(within(el).getByRole('grid')).not.toHaveAttribute('aria-rowcount')
      expect(el.querySelector('tr[data-espaco]')).toBeNull()
    },
    2 * PRAZO,
  )

  it(
    'ao rolar, as linhas novas entram e as distantes saem',
    async () => {
      renderizar(comMuitasPessoas(PESSOAS))
      const el = await mapa()
      el.scrollTop = 33 * 30
      fireEvent.scroll(el)
      await waitFor(() => expect(linhasDesenhadas(el).has(35)).toBe(true), { timeout: PRAZO })
      expect(linhasDesenhadas(el).has(40)).toBe(true)
      // a linha 0 fica por ser a da parada do Tab; a 1 e as outras do topo saem
      expect(linhasDesenhadas(el).has(1)).toBe(false)
      expect(linhasDesenhadas(el).has(20)).toBe(false)
    },
    2 * PRAZO,
  )

  it(
    'a seta para baixo chega a uma linha ainda não desenhada, com o foco nela e uma parada do Tab',
    async () => {
      renderizar(comMuitasPessoas(PESSOAS))
      const el = await mapa()
      el.querySelector<HTMLElement>('td[data-lin="0"][data-col="0"]')!.focus()
      for (let k = 0; k < 30; k++) await userEvent.keyboard('{ArrowDown}')
      expect(document.activeElement).toHaveAttribute('data-lin', '30')
      expect(document.activeElement).toHaveAccessibleName(/^Pessoa 31, /)
      const paradas = el.querySelectorAll('td[role="gridcell"][tabindex="0"]')
      expect(paradas).toHaveLength(1)
      expect(paradas[0]).toBe(document.activeElement)
    },
    2 * PRAZO,
  )

  it(
    'a célula ativa continua desenhada ao rolar para longe, para o foco não sumir',
    async () => {
      renderizar(comMuitasPessoas(PESSOAS))
      const el = await mapa()
      el.querySelector<HTMLElement>('td[data-lin="2"][data-col="1"]')!.focus()
      el.scrollTop = 33 * 40
      fireEvent.scroll(el)
      await waitFor(() => expect(linhasDesenhadas(el).has(42)).toBe(true), { timeout: PRAZO })
      const ativa = el.querySelector('td[data-lin="2"][data-col="1"]')
      expect(ativa).not.toBeNull()
      expect(el.querySelectorAll('td[role="gridcell"][tabindex="0"]')).toHaveLength(1)
      expect(ativa).toHaveAttribute('tabindex', '0')
    },
    2 * PRAZO,
  )

  it(
    'seta para a direita e para a esquerda não refazem as linhas já desenhadas',
    async () => {
      renderizar(comMuitasPessoas(PESSOAS))
      const el = await mapa()
      const outra = el.querySelector('td[data-lin="5"][data-col="3"]')!
      el.querySelector<HTMLElement>('td[data-lin="0"][data-col="0"]')!.focus()
      await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowLeft}')
      expect(document.activeElement).toHaveAttribute('data-col', '1')
      // o mesmo nó do DOM: a linha não foi recriada
      expect(el.querySelector('td[data-lin="5"][data-col="3"]')).toBe(outra)
    },
    2 * PRAZO,
  )

  it(
    'logo depois do salto para a primeira linha não desenhada o foco já está nela (review A1)',
    async () => {
      renderizar(comMuitasPessoas(PESSOAS))
      const el = await mapa()
      // a janela inicial desenha as linhas 0 a 16; a 17 é a primeira que ainda não existe
      expect(linhasDesenhadas(el).has(17)).toBe(false)
      el.querySelector<HTMLElement>('td[data-lin="16"][data-col="0"]')!.focus()
      await userEvent.keyboard('{ArrowDown}')
      expect(document.activeElement).toHaveAttribute('data-lin', '17')
      expect(document.activeElement).toHaveAttribute('data-col', '0')
    },
    2 * PRAZO,
  )

  it(
    'cada linha desenhada diz a sua posição: o cabeçalho é a 1, a pessoa i é a i + 2 (QA A1)',
    async () => {
      renderizar(comMuitasPessoas(PESSOAS))
      const el = await mapa()
      expect(el.querySelector('thead tr')).toHaveAttribute('aria-rowindex', '1')
      for (const td of el.querySelectorAll('td[data-lin]')) {
        const i = Number(td.getAttribute('data-lin'))
        expect(td.closest('tr')).toHaveAttribute('aria-rowindex', String(i + 2))
      }
    },
    2 * PRAZO,
  )

  it(
    'todo espaçador, do meio e do fim, fica escondido do leitor de tela (QA A1)',
    async () => {
      renderizar(comMuitasPessoas(PESSOAS))
      const el = await mapa()
      el.scrollTop = 33 * 25
      fireEvent.scroll(el)
      await waitFor(() => expect(linhasDesenhadas(el).has(30)).toBe(true), { timeout: PRAZO })
      const espacos = el.querySelectorAll('tr[data-espaco]')
      expect(espacos.length).toBeGreaterThanOrEqual(2)
      for (const e of espacos) expect(e).toHaveAttribute('aria-hidden', 'true')
    },
    2 * PRAZO,
  )

  it(
    'com a ativa fora da janela, a seta leva o foco a uma linha não desenhada e rola até ela (QA A1)',
    async () => {
      renderizar(comMuitasPessoas(PESSOAS))
      const el = await mapa()
      el.querySelector<HTMLElement>('td[data-lin="2"][data-col="1"]')!.focus()
      el.scrollTop = 33 * 40
      fireEvent.scroll(el)
      await waitFor(() => expect(linhasDesenhadas(el).has(42)).toBe(true), { timeout: PRAZO })
      expect(linhasDesenhadas(el).has(1)).toBe(false)
      await userEvent.keyboard('{ArrowUp}')
      expect(document.activeElement).toHaveAttribute('data-lin', '1')
      expect(document.activeElement).toHaveAttribute('data-col', '1')
      expect(el.scrollTop).toBe(33 * 1)
    },
    2 * PRAZO,
  )

  it(
    'acima de 20 pessoas avisa que o mapa rola e como achar alguém; até 20 não avisa (UX A1)',
    async () => {
      renderizar(comMuitasPessoas(PESSOAS))
      await mapa()
      expect(screen.getByTestId('nota-mapa-rolagem')).toHaveTextContent(NOTA_MAPA_ROLAGEM(PESSOAS))
      expect(screen.getByTestId('nota-mapa-rolagem')).toHaveTextContent(/filtro Setor ou Equipe/)
    },
    2 * PRAZO,
  )

  it(
    'com 20 pessoas o mapa é inteiro e sem aviso de rolagem (fronteira, UX A1)',
    async () => {
      renderizar(comMuitasPessoas(20))
      const el = await mapa()
      expect(linhasDesenhadas(el).size).toBe(20)
      expect(screen.queryByTestId('nota-mapa-rolagem')).toBeNull()
    },
    2 * PRAZO,
  )

  it(
    'a região tem a altura de 10 linhas de 33 px mais o cabeçalho de 48 px (UX A2)',
    async () => {
      renderizar(comMuitasPessoas(PESSOAS))
      const el = await mapa()
      expect(el.style.maxHeight).toBe(`${48 + 10 * 33}px`)
      expect(el).toHaveAttribute('data-linhas-visiveis', '10')
    },
    2 * PRAZO,
  )

  it(
    'a célula rola para baixo do cabeçalho fixo de 48 px, sem folga a mais (UX A3)',
    async () => {
      renderizar(comMuitasPessoas(PESSOAS))
      const el = await mapa()
      const td = el.querySelector('td[data-lin="0"]')!
      expect(td).toHaveClass('scroll-mt-12')
      expect(td).not.toHaveClass('scroll-mt-14')
    },
    2 * PRAZO,
  )

  it(
    'o filtro que leva o mapa de mais de 20 para até 20 pessoas e volta não deixa a região vazia (QA A3)',
    async () => {
      const roteador = renderizar(comMuitasPessoas(PESSOAS), '/operacional/apontamento', (c) =>
        Promise.resolve(comMuitasPessoas(c.equipe ? 12 : PESSOAS)),
      )
      let el = await mapa()
      el.scrollTop = 33 * 40
      fireEvent.scroll(el)
      await waitFor(() => expect(linhasDesenhadas(el).has(42)).toBe(true), { timeout: PRAZO })
      await roteador.navigate('/operacional/apontamento?equipe=portal')
      await waitFor(
        () => expect(linhasDesenhadas(screen.getByTestId('mapa-diario')).size).toBe(12),
        {
          timeout: PRAZO,
        },
      )
      // o navegador encurta a rolagem quando o conteúdo diminui; o jsdom não, então o teste faz o mesmo
      screen.getByTestId('mapa-diario').scrollTop = 0
      await roteador.navigate('/operacional/apontamento')
      await waitFor(() => expect(screen.getByTestId('nota-mapa-rolagem')).toBeInTheDocument(), {
        timeout: PRAZO,
      })
      el = screen.getByTestId('mapa-diario')
      // no topo da região as linhas de cima existem; a janela não ficou presa na posição velha (linha 40)
      expect(el.scrollTop).toBe(0)
      for (const i of [0, 5, 9]) expect(linhasDesenhadas(el).has(i)).toBe(true)
      expect(linhasDesenhadas(el).has(40)).toBe(false)
      expect(linhasDesenhadas(el).has(PESSOAS - 1)).toBe(false)
    },
    2 * PRAZO,
  )
})
