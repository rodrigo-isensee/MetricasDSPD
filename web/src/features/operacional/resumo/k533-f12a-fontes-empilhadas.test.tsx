import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'

describe('K-533 F12a: BM e AC empilhados (F12-CA-2)', () => {
  it('F12-CA-2: o contêiner das duas fontes é coluna, sem colunas nem linha em nenhuma largura', async () => {
    renderizarApp('/operacional')
    const c = await screen.findByTestId('blocos-fontes')
    expect(c.className).toMatch(/\bflex-col\b/)
    expect(c.className).not.toMatch(/(^|\s)(\w+:)?(grid-cols-[2-9]|flex-row)/)
    expect(c.children).toHaveLength(2)
  })
})
