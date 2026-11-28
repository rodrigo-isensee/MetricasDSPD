// K-933 (A1 do review do K-820): o tooltip dos cartões O4, O7 e O14 diz o nome do tipo junto da cor.
// O recharts não monta o tooltip real em jsdom (sem layout nem ponteiro), então o teste renderiza o `TooltipTema`
// com as mesmas props que `Barras` passa nas barras empilhadas (`total`, `unidade` e `cores` por série).
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TooltipTema, corSerie, marcaDoTipo, marcasDosTipos } from '.'

describe('K-933: nome do tipo no conteúdo do tooltip', () => {
  const NOMES = ['Tarefa', 'Spike']
  const marcas = marcasDosTipos(NOMES)
  const cores = Object.fromEntries(marcas.map((m) => [m.tipo, corSerie(m.cor)]))

  it('a premissa vale: os dois nomes colidem no hash e só o nome os distingue', () => {
    expect(marcaDoTipo('Tarefa').cor).toBe(marcaDoTipo('Spike').cor)
  })

  it('cada linha traz o nome do tipo em texto, com o valor e a amostra de cor', () => {
    render(
      <TooltipTema
        active
        label="Semana 1"
        total={() => 'Semana 1: 6 itens'}
        unidade="itens"
        cores={cores}
        formatar={(v) => String(v)}
        payload={NOMES.map((n) => ({ name: n, dataKey: n, value: 3 }))}
      />,
    )
    const linhas = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(linhas.map((l) => l.textContent)).toEqual(['Tarefa: 3 itens', 'Spike: 3 itens'])
    for (const l of linhas) expect(within(l).getByTestId('tooltip-amostra')).toBeInTheDocument()
  })
})
