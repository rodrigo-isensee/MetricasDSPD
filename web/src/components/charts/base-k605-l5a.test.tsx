import { render, screen } from '@testing-library/react'
import { cloneElement, useEffect, type ReactElement } from 'react'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { ModoTabelaContext } from '../ui'
import { definirFilaImediata } from './filaDeGraficos'
import { PadroesSvg } from './PadroesSvg'
import { idPadrao, marcaDoTipo, ORDEM_TIPOS, preenchimento } from './tema'
import { Barras, Legenda, type CategoriaBarra, type SerieBarra } from '.'

// jsdom não mede layout: o contêiner informa a largura simulada pelo mesmo `onResize` que o navegador aciona.
vi.mock('recharts', async (importar) => {
  const real = await importar<typeof import('recharts')>()
  return {
    ...real,
    ResponsiveContainer: ({
      children,
      onResize,
    }: {
      children: ReactElement
      onResize?: (largura: number, altura: number) => void
    }) => {
      useEffect(() => onResize?.(640, 300), [onResize])
      return cloneElement(children as ReactElement<{ width?: number; height?: number }>, {
        width: 640,
        height: 300,
      })
    },
  }
})

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

const CATEGORIAS: CategoriaBarra[] = [
  { rotulo: 'Abril', valores: { a: 4, b: 2, c: 1 } },
  { rotulo: 'Maio', valores: { a: 5, b: 3, c: 2 } },
]

function desenhar(
  series: SerieBarra[],
  props: Record<string, unknown> = {},
  categorias = CATEGORIAS,
) {
  return render(
    <ModoTabelaContext.Provider value={{ modo: 'grafico' }}>
      <Barras
        descricao="Entregas por mês"
        unidade="itens"
        series={series}
        categorias={categorias}
        {...props}
      />
    </ModoTabelaContext.Provider>,
  ).container
}

const preenchimentos = (c: HTMLElement) =>
  [...c.querySelectorAll('.recharts-bar-rectangle path, .recharts-bar-rectangle rect')].map((n) =>
    n.getAttribute('fill'),
  )

const TRES = [
  { chave: 'a', rotulo: 'A' },
  { chave: 'b', rotulo: 'B' },
  { chave: 'c', rotulo: 'C' },
]

describe('K-605 L5a: tokens (CA-1)', () => {
  const css = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8')
  const claro = css.slice(css.indexOf(':root'), css.indexOf("[data-theme='dark'] {"))
  const escuro = css.slice(css.indexOf("[data-theme='dark'] {"))

  it('declara serie-neutra, serie-neutra-borda e serie-alerta nos dois temas, com os valores da UX', () => {
    expect(claro).toMatch(/--serie-neutra:\s*#cfd5e0/i)
    expect(claro).toMatch(/--serie-neutra-borda:\s*#6b7488/i)
    expect(claro).toMatch(/--serie-alerta:\s*#b42318/i)
    expect(escuro).toMatch(/--serie-neutra:\s*#3b4457/i)
    expect(escuro).toMatch(/--serie-neutra-borda:\s*#8590a6/i)
    expect(escuro).toMatch(/--serie-alerta:\s*#ff8a80/i)
  })
})

describe('K-605 L5a: série sólida (CA-2, CA-3)', () => {
  it('CA-2: três séries sem padrão agrupadas são sólidas, sem url(#) de textura', () => {
    const c = desenhar(TRES, { modo: 'agrupado' })
    const fills = preenchimentos(c)
    expect(fills.length).toBeGreaterThan(0)
    for (const f of fills) expect(f).not.toMatch(/^url\(/)
    expect(fills).toContain('var(--serie-1)')
    expect(fills).toContain('var(--serie-2)')
  })

  it('CA-2: a legenda de séries sem padrão também é sólida', () => {
    const c = desenhar(TRES, { modo: 'agrupado' })
    expect(c.querySelectorAll('ul[aria-label="Legenda"] pattern')).toHaveLength(0)
  })

  it('CA-3: marcaDoTipo devolve liso para os sete tipos e mais', () => {
    for (const t of ORDEM_TIPOS) expect(marcaDoTipo(t).padrao).toBe('liso')
  })
})

describe('K-605 L5a: papéis neutra e alerta (CA-4)', () => {
  const ESTADO: SerieBarra[] = [
    { chave: 'a', rotulo: 'Em andamento, sem bloqueio', papel: 'neutra' },
    { chave: 'b', rotulo: 'Bloqueados', papel: 'alerta' },
  ]

  it('a barra neutra usa --serie-neutra com contorno --serie-neutra-borda de 1,5 px', () => {
    const c = desenhar(ESTADO, { modo: 'empilhado' })
    const neutra = [...c.querySelectorAll('.recharts-bar-rectangle path')].filter(
      (n) => n.getAttribute('fill') === 'var(--serie-neutra)',
    )
    expect(neutra.length).toBeGreaterThan(0)
    for (const n of neutra) {
      expect(n.getAttribute('stroke')).toBe('var(--serie-neutra-borda)')
      expect(n.getAttribute('stroke-width')).toBe('1.5')
    }
  })

  it('a barra alerta usa --serie-alerta', () => {
    const c = desenhar(ESTADO, { modo: 'empilhado' })
    expect(preenchimentos(c)).toContain('var(--serie-alerta)')
  })

  it('preenchimento com papel devolve a cor do papel', () => {
    expect(preenchimento('liso', 3, 'u', 'neutra')).toBe('var(--serie-neutra)')
    expect(preenchimento('liso', 3, 'u', 'alerta')).toBe('var(--serie-alerta)')
  })
})

describe('K-605 L5a: PadroesSvg e preenchimento (CA-5)', () => {
  const definidos = () =>
    new Set(
      [
        ...render(
          <svg>
            <PadroesSvg uid="u" />
          </svg>,
        ).container.querySelectorAll('pattern'),
      ].map((n) => n.id),
    )

  it('define só listras e cruzado', () => {
    const ids = definidos()
    expect(ids.has(idPadrao('listras', 1, 'u'))).toBe(true)
    expect(ids.has(idPadrao('cruzado', 1, 'u'))).toBe(true)
    expect(ids.has(idPadrao('pontos', 1, 'u'))).toBe(false)
    expect(ids.has(idPadrao('hachura', 1, 'u'))).toBe(false)
  })

  it('pontos e hachura caem em liso', () => {
    expect(preenchimento('pontos', 2, 'u')).toBe('var(--serie-2)')
    expect(preenchimento('hachura', 2, 'u')).toBe('var(--serie-2)')
    expect(preenchimento('listras', 2, 'u')).toBe('url(#pat-u-listras-2)')
    expect(preenchimento('cruzado', 2, 'u')).toBe('url(#pat-u-cruzado-2)')
  })
})

describe('K-605 L5a: em andamento (CA-6)', () => {
  it('a categoria em andamento usa listras na cor da série e um único item de legenda', () => {
    const c = desenhar([{ chave: 'a', rotulo: 'A' }], {}, [
      { rotulo: 'Abril', valores: { a: 4 } },
      { rotulo: 'Maio', emAndamento: true, valores: { a: 3 } },
    ])
    expect(preenchimentos(c).some((f) => f?.includes('-listras-1)'))).toBe(true)
    expect(screen.getAllByText('Em andamento (fora das estatísticas)')).toHaveLength(1)
  })
})

describe('K-605 L5a: Legenda (CA-7, CA-8, CA-11)', () => {
  const amostras = (c: HTMLElement) => [...c.querySelectorAll('li rect[rx]')]

  it('CA-7: série sem padrão é sólida; neutra tem borda; textura só listras e cruzado', () => {
    const { container } = render(
      <Legenda
        itens={[
          { rotulo: 'Lisa', cor: 4 },
          { rotulo: 'Sem bloqueio', cor: 7, papel: 'neutra' },
          { rotulo: 'Bloqueados', cor: 7, papel: 'alerta' },
          { rotulo: 'Pontos', cor: 6, padrao: 'pontos' },
          { rotulo: 'Hachura', cor: 6, padrao: 'hachura' },
          { rotulo: 'Listras', cor: 5, padrao: 'listras' },
          { rotulo: 'Cruzado', cor: 1, padrao: 'cruzado' },
        ]}
      />,
    )
    const [lisa, neutra, alerta, pontos, hachura, listras, cruzado] = amostras(container)
    expect(lisa?.getAttribute('fill')).toBe('var(--serie-4)')
    expect(neutra?.getAttribute('fill')).toBe('var(--serie-neutra)')
    expect(neutra?.getAttribute('stroke')).toBe('var(--serie-neutra-borda)')
    expect(alerta?.getAttribute('fill')).toBe('var(--serie-alerta)')
    expect(pontos?.getAttribute('fill')).toBe('var(--serie-6)')
    expect(hachura?.getAttribute('fill')).toBe('var(--serie-6)')
    expect(listras?.getAttribute('fill')).toMatch(/^url\(#lg-/)
    expect(cruzado?.getAttribute('fill')).toMatch(/^url\(#lg-/)
    expect(container.querySelectorAll('pattern')).toHaveLength(2)
  })

  it('CA-8: o item mostra o nome do estado, não só "Problema"', () => {
    render(
      <Legenda
        itens={[
          { rotulo: 'Em andamento, sem bloqueio', cor: 7, papel: 'neutra' },
          { rotulo: 'Bloqueados', cor: 7, papel: 'alerta' },
        ]}
      />,
    )
    expect(screen.getByText('Bloqueados')).toBeTruthy()
    expect(screen.queryByText('Problema')).toBeNull()
  })

  it('CA-11: a legenda quebra em linhas, na ordem recebida', () => {
    render(
      <Legenda
        itens={[
          { rotulo: 'Primeira', cor: 1 },
          { rotulo: 'Segunda', cor: 2 },
        ]}
      />,
    )
    const lista = screen.getByRole('list', { name: 'Legenda' })
    expect(lista.className).toContain('flex-wrap')
    expect(screen.getAllByRole('listitem').map((l) => l.textContent)).toEqual([
      'Primeira',
      'Segunda',
    ])
  })
})

describe('K-605 L5a: faixa mín a máx (proposta da seção 5)', () => {
  it('tinta clara neutra com borda tracejada, sem textura, e a legenda sem pontos', () => {
    const c = desenhar([{ chave: 'a', rotulo: 'A' }], {
      faixa: { min: 2, max: 4, rotulo: 'Faixa histórica' },
    })
    const area = c.querySelector('.recharts-reference-area-rect')
    expect(area?.getAttribute('fill')).toBe('var(--serie-neutra)')
    expect(area?.getAttribute('stroke')).toBe('var(--serie-neutra-borda)')
    expect(area?.getAttribute('stroke-dasharray')).toBeTruthy()
    expect(c.querySelector('ul[aria-label="Legenda"] pattern')).toBeNull()
    expect(screen.getByText('Faixa histórica')).toBeTruthy()
  })
})
