import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'

// K075 (K-074, pedido 121, E1.642), lacuna L1: MOB-CA-4.
// "ENQUANTO o aparelho tem ponteiro de toque O SISTEMA DEVE manter pelo menos 8 px entre alvos vizinhos no cabeçalho do
// cartão, e Ocultar DEVE ser o último controle da linha." O jsdom não mede layout: a prova é o `gap-2` do Tailwind
// (0,5rem = 8 px) na linha de ações, o alvo de toque (`alvo`) em cada controle e a ordem do DOM.
describe('MOB-CA-4: alvos do cabeçalho do cartão', () => {
  it('a linha de ações separa os controles por 8 px, todos são alvos de toque e Ocultar é o último', async () => {
    renderizarApp('/operacional?cadencia=semanal')
    const ocultar = await screen.findByRole('button', { name: 'Ocultar esta métrica O3' })
    const linha = ocultar.parentElement as HTMLElement

    expect(linha.lastElementChild).toBe(ocultar)
    // 8 px entre alvos vizinhos: gap-2, sem outro gap nem espaçamento que o reduza ou o substitua.
    expect(linha).toHaveClass('flex', 'items-center', 'gap-2')
    expect(linha.className).not.toMatch(
      /(^|\s)(gap-(0|px|0\.5|1|1\.5)|gap-x-\S+|space-x-\S+)(\s|$)/,
    )

    const controles = Array.from(linha.children) as HTMLElement[]
    expect(controles.length).toBeGreaterThanOrEqual(2)
    for (const c of controles) {
      // `.alvo` vale 44 px em (any-pointer: coarse) (tokens.test.ts, MOB-CA-1); nenhum controle da linha escapa dela.
      const alvo = c.matches('.alvo') ? c : c.querySelector('.alvo')
      expect(alvo, `controle sem .alvo: ${c.outerHTML.slice(0, 80)}`).not.toBeNull()
      // Nenhuma margem própria: a distância entre vizinhos é só o gap da linha.
      expect(c.className).not.toMatch(/(^|\s)-?m[xlr]-/)
    }
  })

  it('o gap da linha de ações não é trocado por um menor em largura estreita, e a linha quebra com o mesmo espaço', async () => {
    renderizarApp('/operacional?cadencia=semanal')
    const ocultar = await screen.findByRole('button', { name: 'Ocultar esta métrica O3' })
    const linha = ocultar.parentElement as HTMLElement
    // Variante responsiva de gap (ex.: `max-sm:gap-1`) quebraria os 8 px justamente no celular.
    expect(linha.className).not.toMatch(/(max-[a-z]+|min-\[[^\]]+\]|sm|md|lg):gap-/)
    // Se a linha quebra (flex-wrap), o espaço entre linhas também é de 8 px (gap-2 vale nos dois eixos).
    expect(linha).toHaveClass('flex-wrap')
  })
})
