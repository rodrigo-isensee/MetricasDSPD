import { render, screen } from '@testing-library/react'
import { cloneElement, type ReactElement } from 'react'
import { MemoryRouter } from 'react-router'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { ReguaPercentis } from '../ui/ReguaPercentis'
import { definirFilaImediata } from './filaDeGraficos'
import { Barras, Dispersao, REGUA, SerieLinhas, referenciasDaRegua } from '.'

vi.mock('recharts', async (importar) => {
  const real = await importar<typeof import('recharts')>()
  return {
    ...real,
    ResponsiveContainer: ({ children }: { children: ReactElement }) =>
      cloneElement(children as ReactElement<{ width?: number; height?: number }>, {
        width: 640,
        height: 300,
      }),
  }
})

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

describe('referenciasDaRegua (CA-22)', () => {
  it('monta as referências na ordem 50, 85, 95 com cor, traço e rótulo da régua', () => {
    const r = referenciasDaRegua({ p95: 20, p50: 4, p85: 9 }, 'dias úteis', String)
    expect(r.map((x) => x.rotulo)).toEqual([
      'Tempo típico (P50): 4 dias úteis',
      'Prazo seguro (P85): 9 dias úteis',
      'Limite do normal (P95): 20 dias úteis',
    ])
    expect(r.map((x) => x.traco)).toEqual(['solido', 'tracejado', 'pontilhado'])
    expect(r.map((x) => x.cor)).toEqual(REGUA.map((d) => d.cor))
  })

  it('pula o nível ausente ou nulo', () => {
    const r = referenciasDaRegua({ p50: 4, p85: null }, 'dias úteis', String)
    expect(r).toHaveLength(1)
  })
})

describe('Dispersao com referência colorida (CA-21)', () => {
  // Um ponto acima das referências (9 e 5) mantém as linhas dentro do domínio do eixo.
  const pontos = [
    { id: 'a', x: 1, y: 3 },
    { id: 'b', x: 2, y: 30 },
  ]
  const eixoX = { tipo: 'data', formatar: String } as const

  it('desenha a linha na cor da referência e a amostra da legenda também', () => {
    const { container } = render(
      <Dispersao
        pontos={pontos}
        eixoX={eixoX}
        rotuloY="Dias"
        descricao="Itens"
        referencias={referenciasDaRegua({ p85: 9 }, 'dias úteis', String)}
      />,
    )
    expect(container.querySelector('.recharts-reference-line line')?.getAttribute('stroke')).toBe(
      'var(--regua-p85)',
    )
    expect(screen.getAllByText('Prazo seguro (P85): 9 dias úteis').length).toBeGreaterThan(0)
  })

  it('sem cor mantém --texto', () => {
    const { container } = render(
      <Dispersao
        pontos={pontos}
        eixoX={eixoX}
        rotuloY="Dias"
        descricao="Itens"
        referencias={[{ valor: 5, rotulo: 'Meta', traco: 'solido' }]}
      />,
    )
    expect(container.querySelector('.recharts-reference-line line')?.getAttribute('stroke')).toBe(
      'var(--texto)',
    )
  })
})

describe('Dispersao com referência acima do maior ponto (A4)', () => {
  it('estende o eixo e mantém a linha da referência', () => {
    const { container } = render(
      <Dispersao
        pontos={[{ id: 'a', x: 1, y: 3 }]}
        eixoX={{ tipo: 'data', formatar: String }}
        rotuloY="Dias"
        descricao="Itens"
        referencias={referenciasDaRegua({ p95: 20 }, 'dias úteis', String)}
      />,
    )
    expect(container.querySelector('.recharts-reference-line line')?.getAttribute('stroke')).toBe(
      'var(--regua-p95)',
    )
  })
})

describe('Barras com marca de nível (CA-24)', () => {
  it('desenha a marca na cor da régua', () => {
    const { container } = render(
      <Barras
        descricao="Histograma"
        unidade="itens"
        categorias={[
          { rotulo: '1', valores: { n: 3 } },
          { rotulo: '2', valores: { n: 5 } },
        ]}
        series={[{ chave: 'n', rotulo: 'Itens' }]}
        marcasNaCategoria={[
          {
            categoria: '2',
            rotulo: 'Limite do normal (P95): 2',
            traco: 'pontilhado',
            cor: 'var(--regua-p95)',
          },
        ]}
      />,
    )
    const linha = [...container.querySelectorAll('.recharts-reference-line line')].find(
      (l) => l.getAttribute('stroke') === 'var(--regua-p95)',
    )
    expect(linha).toBeTruthy()
    expect(linha?.getAttribute('stroke-dasharray')).toBe('2 4')
  })
})

describe('SerieLinhas com nivel (CA-24)', () => {
  it('usa nome, cor e traço do nível da régua', () => {
    const { container } = render(
      <SerieLinhas
        descricao="Prazo por semana"
        unidade="dias"
        formatarX={(x) => x}
        pontos={[
          { x: '2026-01', valores: { a: 5 } },
          { x: '2026-02', valores: { a: 6 } },
        ]}
        series={[{ chave: 'a', rotulo: 'qualquer', nivel: 'p85' }]}
      />,
    )
    expect(screen.getAllByText('Prazo seguro (P85)').length).toBeGreaterThan(0)
    expect(screen.queryByText('qualquer')).toBeNull()
    const linha = container.querySelector('path.recharts-line-curve')
    expect(linha?.getAttribute('stroke')).toBe('var(--regua-p85)')
    expect(linha?.getAttribute('stroke-dasharray')).toBe('7 4')
  })
})

describe('ReguaPercentis com janela (CA-25)', () => {
  const valores = [{ nivel: 'p85', valor: 9 }] as const

  it('escreve o rodapé da janela com o link', () => {
    render(
      <MemoryRouter>
        <ReguaPercentis
          valores={valores}
          unidade="dias úteis"
          janela={{ unidade: 'semanas', quantidade: 12 }}
        />
      </MemoryRouter>,
    )
    expect(screen.getByTestId('regua-janela').textContent).toMatch(
      /Últimas 12 semanas · só itens entregues/,
    )
    expect(screen.getByRole('link', { name: 'O que é percentil?' })).toBeInTheDocument()
  })

  it('A1 do QA: o rodapé da régua fica a mt-2 da lista (UX L8a A3)', () => {
    render(
      <MemoryRouter>
        <ReguaPercentis
          valores={valores}
          unidade="dias úteis"
          janela={{ unidade: 'semanas', quantidade: 12 }}
        />
      </MemoryRouter>,
    )
    const rodape = screen.getByTestId('regua-janela')
    expect(rodape).toHaveClass('mt-2')
    expect(rodape).not.toHaveClass('mt-1')
  })

  it('sem janela não escreve rodapé', () => {
    render(<ReguaPercentis valores={valores} unidade="dias úteis" />)
    expect(screen.queryByTestId('regua-janela')).toBeNull()
  })
})
