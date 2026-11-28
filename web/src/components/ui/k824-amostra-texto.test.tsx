import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import type { BaseAmostral } from '@metricas-dspd/contratos'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AmostraInsuficiente, CartaoMetrica, ProvedorRecolhidos } from '.'

const nota = {
  oQueE: 'Nota',
  comoSeCalcula: 'Nota',
  comoLer: 'Nota',
  meta: 'Nota',
  cuidados: 'Nota',
}

// O mesmo regex do e2e (estados.spec.ts, ST-05b, e b12-fluxo.spec.ts, O3): tem de aceitar o textContent real do bloco.
const REGEX_E2E =
  /^\s*Amostra pequena: (?:1 item concluído|(?:[2-9]|1\d) itens concluídos)(?=Aqui há)/

// textContent cru, sem aparar nem colapsar: o toHaveText com RegExp aplica o regex a esse texto (o bloco começa com espaço, após o svg).
const textoDoBloco = (id: string) => screen.getByTestId(id).textContent

const janela = { inicio: '2026-07-18', fim: '2026-10-09' }

function Cartao({ n, unidade }: { n: number; unidade?: string }) {
  return (
    <MemoryRouter>
      <ProvedorRecolhidos painel="operacional">
        <main>
          <CartaoMetrica
            codigo="O4"
            titulo="Tempo de ciclo"
            pergunta="Quanto tempo?"
            estado="ok"
            nota={nota}
            fonte="BusinessMap"
            granularidade="demanda"
            // Cast deliberado: o caso sem unidade (campo ausente) segue coberto, embora o contrato exija unidade.
            base={{ n, ...(unidade ? { unidade } : {}), janela } as BaseAmostral}
          >
            <p>corpo</p>
          </CartaoMetrica>
        </main>
      </ProvedorRecolhidos>
    </MemoryRouter>
  )
}

beforeEach(() => localStorage.clear())
afterEach(cleanup)

describe('K-824: texto real do aviso de amostra pequena e o regex do e2e', () => {
  it.each([1, 2, 5, 9, 10, 19])(
    'n = %i: o textContent colado do bloco casa o regex do e2e',
    (n) => {
      render(
        <MemoryRouter>
          <AmostraInsuficiente n={n} codigo="O4" unidade="itens concluídos" />
        </MemoryRouter>,
      )
      const texto = textoDoBloco('amostra-insuficiente-O4')
      // Os dois parágrafos vêm sem espaço entre si: é o que o toHaveText lê.
      expect(texto).toMatch(/concluídos?Aqui há /)
      expect(texto).toMatch(REGEX_E2E)
    },
  )

  it('n = 20 e 0 não casam o regex (fora de 1 a 19 itens concluídos)', () => {
    for (const n of [0, 20]) {
      render(
        <MemoryRouter>
          <AmostraInsuficiente n={n} codigo="O4" unidade="itens concluídos" />
        </MemoryRouter>,
      )
      const texto = textoDoBloco('amostra-insuficiente-O4')
      expect(texto).not.toMatch(REGEX_E2E)
      cleanup()
    }
  })

  it('o regex sem o espaço inicial rejeita o texto real cru: a prova do achado A1', () => {
    render(
      <MemoryRouter>
        <AmostraInsuficiente n={5} codigo="O4" unidade="itens concluídos" />
      </MemoryRouter>,
    )
    const texto = textoDoBloco('amostra-insuficiente-O4')
    expect(texto).not.toMatch(
      /^Amostra pequena: (?:1 item concluído|(?:[2-9]|1\d) itens concluídos)(?=Aqui há)/,
    )
    expect(texto).toMatch(/^\s+/)
  })
})

describe('K-825/A2: Base amostral do cartão com n = 0 e sem unidade', () => {
  it('n = 0 com unidade: "0 itens concluídos" no selo de base e no resumo recolhido', async () => {
    render(<Cartao n={0} unidade="itens concluídos" />)
    expect(screen.getByTestId('base-O4')).toHaveTextContent('0 itens concluídos')
    await userEvent.setup().click(screen.getByRole('button', { name: /Recolher cartão/ }))
    expect(screen.getByTestId('resumo-recolhido-O4')).toHaveTextContent(
      'Recolhido. 0 itens concluídos.',
    )
  })

  it('unidade ausente: o resumo recolhido cai em "item(ns)" (1 item, 0 itens); o selo de base só omite a unidade', async () => {
    const { unmount } = render(<Cartao n={1} />)
    expect(screen.getByTestId('base-O4')).toHaveTextContent('Base: 1 · 18/07 a 09/10/2026')
    expect(screen.getByTestId('base-O4').textContent).not.toMatch(/undefined/)
    await userEvent.setup().click(screen.getByRole('button', { name: /Recolher cartão/ }))
    expect(screen.getByTestId('resumo-recolhido-O4')).toHaveTextContent('Recolhido. 1 item.')
    unmount()
    localStorage.clear()
    render(<Cartao n={0} />)
    await userEvent.setup().click(screen.getByRole('button', { name: /Recolher cartão/ }))
    expect(screen.getByTestId('resumo-recolhido-O4')).toHaveTextContent('Recolhido. 0 itens.')
    expect(screen.getByTestId('resumo-recolhido-O4').textContent).not.toMatch(/undefined/)
  })
})
