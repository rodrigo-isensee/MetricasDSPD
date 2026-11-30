import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { limiteEspera } from '@/test/espera'
import { renderizarApp } from '@/test/helpers'

// K075 (K-074, pedido 121, E1.642), lacunas L7 (só a folha de Exportar) e L8b: MOB-CA-23 e MOB-CA-27.
// O jsdom não mede viewport nem layout: as provas são estruturais (classes e meta).

describe('MOB-CA-27: zoom com pinça disponível', () => {
  const html = readFileSync(resolve(__dirname, '../index.html'), 'utf8')
  const viewport = /<meta\s+name="viewport"\s+content="([^"]*)"/i.exec(html)?.[1]

  it('o meta viewport existe e segue a largura do aparelho', () => {
    expect(viewport).toBeDefined()
    expect(viewport).toMatch(/width=device-width/)
  })

  it('o meta viewport não traz maximum-scale, minimum-scale nem user-scalable', () => {
    expect(viewport).not.toMatch(/maximum-scale/i)
    expect(viewport).not.toMatch(/minimum-scale/i)
    expect(viewport).not.toMatch(/user-scalable/i)
  })

  it('há um único meta viewport no documento', () => {
    expect(html.match(/<meta\s+name="viewport"/gi)).toHaveLength(1)
  })
})

describe('MOB-CA-23: ação primária da folha de Exportar visível sem rolar a folha', () => {
  it('a folha não rola (flex-col, overflow-hidden, altura limitada); rola só o corpo, e a ação primária fica no rodapé da folha', async () => {
    renderizarApp('/tatico')
    await userEvent.click(
      await screen.findByTestId('botao-exportar', undefined, { timeout: limiteEspera(8000) }),
    )
    const folha = await screen.findByTestId('dialogo-exportar')
    // A folha em si não rola: o limite de altura vem com overflow-hidden, e a coluna reparte o espaço entre corpo e rodapé.
    expect(folha).toHaveClass('flex', 'flex-col', 'overflow-hidden')
    expect(folha.className).toMatch(/(^|\s)max-h-\[\d+dvh\]/)
    expect(folha.className).not.toMatch(/(^|\s)overflow-(auto|y-auto|scroll)/)

    const corpo = screen.getByTestId('exportar-corpo')
    const rodape = screen.getByTestId('exportar-rodape')
    // Corpo e rodapé são filhos diretos da folha; o corpo encolhe e rola, o rodapé não encolhe.
    expect(corpo.parentElement).toBe(folha)
    expect(rodape.parentElement).toBe(folha)
    expect(corpo).toHaveClass('min-h-0', 'flex-1', 'overflow-y-auto')
    expect(rodape).toHaveClass('shrink-0')
    expect(rodape.className).not.toMatch(/overflow-/)
    expect(folha.lastElementChild).toBe(rodape)
    // O rodapé não está dentro do corpo: nunca rola junto com ele.
    expect(corpo.contains(rodape)).toBe(false)

    const primaria = await screen.findByRole('button', { name: 'Gerar arquivo' })
    expect(rodape.contains(primaria)).toBe(true)
    expect(corpo.contains(primaria)).toBe(false)
  })
})
