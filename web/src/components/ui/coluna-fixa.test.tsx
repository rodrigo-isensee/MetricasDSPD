import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { MapaCalor } from '../charts/MapaCalor'
import { TabelaDados, celula } from '.'

afterEach(cleanup)

const colunas = [
  { chave: 'n', titulo: 'Nome' },
  { chave: 'h', titulo: 'Horas', alinhar: 'direita' as const },
]
const dados = [{ n: 'Carla', h: celula('1.200 h', 1200) }]

/** Linhas do fonte que declaram a primeira coluna fixa (sticky left-0). */
const linhasFixas = (caminho: string) =>
  readFileSync(resolve(__dirname, '../..', caminho), 'utf8')
    .split('\n')
    .filter((l) => l.includes('sticky left-0'))

describe('MOB-CA-19 (F12-CA-7): primeira coluna fixa, opaca e com borda direita', () => {
  it('MOB-CA-19: TabelaDados fixa cabeçalho e células da primeira coluna com fundo opaco e borda', () => {
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={dados} />)
    const cab = screen.getByRole('columnheader', { name: 'Nome' })
    const cel = screen.getByRole('rowheader', { name: 'Carla' })
    for (const el of [cab, cel]) {
      expect(el).toHaveClass('sticky', 'left-0', 'border-r', 'border-borda')
    }
    expect(cab).toHaveClass('bg-superficie-2')
    // a célula herda o fundo opaco da linha (preserva zebra e hover)
    expect(cel).toHaveClass('bg-inherit')
    expect(cel.closest('tr')?.className).toMatch(/\bbg-superficie\b/)
  })

  it('MOB-CA-19: MapaCalor fixa a primeira coluna com fundo opaco e borda direita', () => {
    render(
      <MapaCalor
        linhas={['Time A']}
        colunas={['S1']}
        valores={[[3]]}
        descricao="Carga"
        rotuloLinhas="Frente"
      />,
    )
    const cab = screen.getByRole('columnheader', { name: 'Frente' })
    const cel = screen.getByRole('rowheader', { name: 'Time A' })
    for (const el of [cab, cel]) {
      expect(el).toHaveClass('sticky', 'left-0', 'border-r', 'border-borda')
    }
    expect(cab).toHaveClass('bg-superficie-2')
    expect(cel).toHaveClass('bg-inherit')
    expect(cel.closest('tr')?.className).toMatch(/\bbg-superficie\b/)
  })

  it.each(['features/apontamento/components/CartaoDiario.tsx', 'features/percepcao/Tendencia.tsx'])(
    'MOB-CA-19: %s mantém a primeira coluna opaca e com borda direita',
    (arquivo) => {
      const linhas = linhasFixas(arquivo)
      expect(linhas.length).toBeGreaterThan(0)
      for (const l of linhas) {
        expect(l).toContain('border-r border-borda')
        expect(l).toMatch(/\bbg-superficie(-2)?\b/)
        expect(l).not.toContain('bg-inherit')
      }
    },
  )
})
