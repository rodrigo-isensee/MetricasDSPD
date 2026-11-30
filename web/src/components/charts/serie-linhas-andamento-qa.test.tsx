import { render } from '@testing-library/react'
import { cloneElement, type ReactElement } from 'react'
import { MemoryRouter } from 'react-router'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { ModoTabelaContext } from '../ui'
import { definirFilaImediata } from './filaDeGraficos'
import { SerieLinhas } from './SerieLinhas'

// jsdom não mede o contêiner: damos largura e altura para o recharts desenhar os pontos de verdade.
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

const BASE = {
  series: [{ chave: 'a', rotulo: 'Entregas' }],
  formatarX: (x: string) => x,
  unidade: 'itens',
  descricao: 'Entregas por mês',
}

function desenhar(emAndamento: boolean) {
  return render(
    <MemoryRouter>
      <ModoTabelaContext.Provider value={{ modo: 'grafico' }}>
        <SerieLinhas
          {...BASE}
          pontos={[
            { x: '2026-01', valores: { a: 3 } },
            { x: '2026-02', valores: { a: 4 } },
            { x: '2026-03', ...(emAndamento ? { emAndamento: true } : {}), valores: { a: 2 } },
          ]}
        />
      </ModoTabelaContext.Provider>
    </MemoryRouter>,
  )
}

/** CA-9 (B3): o ponto do período em andamento sai vazado no gráfico montado; os demais, cheios. */
describe('SerieLinhas: ponto vazado montado de ponta a ponta (QA, K-605 L0)', () => {
  it('só o último ponto é vazado quando o período está em andamento', () => {
    const { container } = desenhar(true)
    expect(container.querySelectorAll('[data-testid="ponto-em-andamento"]')).toHaveLength(1)
    expect(container.querySelectorAll('[data-testid="ponto-cheio"]')).toHaveLength(2)
  })

  it('sem período em andamento todos os pontos são cheios', () => {
    const { container } = desenhar(false)
    expect(container.querySelectorAll('[data-testid="ponto-em-andamento"]')).toHaveLength(0)
    expect(container.querySelectorAll('[data-testid="ponto-cheio"]')).toHaveLength(3)
  })
})

describe('SerieLinhas: mês de amostra pequena (L13 A2)', () => {
  function com(pequeno: Partial<{ emAndamento: boolean }>) {
    return render(
      <MemoryRouter>
        <ModoTabelaContext.Provider value={{ modo: 'grafico' }}>
          <SerieLinhas
            {...BASE}
            pontos={[
              { x: '2026-01', valores: { a: 3 } },
              { x: '2026-02', amostraPequena: '12 demandas', valores: { a: 4 } },
              { x: '2026-03', ...pequeno, valores: { a: null } },
            ]}
          />
        </ModoTabelaContext.Provider>
      </MemoryRouter>,
    )
  }

  it('só o mês pequeno com valor vira losango; mês normal e ponto nulo não', () => {
    const { container } = com({})
    expect(container.querySelectorAll('[data-testid="ponto-amostra-pequena"]')).toHaveLength(1)
    expect(container.querySelectorAll('[data-testid="ponto-cheio"]')).toHaveLength(1)
  })

  it('mês pequeno e em andamento: losango vazado', () => {
    const { container } = render(
      <MemoryRouter>
        <ModoTabelaContext.Provider value={{ modo: 'grafico' }}>
          <SerieLinhas
            {...BASE}
            pontos={[
              { x: '2026-01', valores: { a: 3 } },
              { x: '2026-02', emAndamento: true, amostraPequena: '8 demandas', valores: { a: 4 } },
            ]}
          />
        </ModoTabelaContext.Provider>
      </MemoryRouter>,
    )
    expect(
      container.querySelectorAll('[data-testid="ponto-amostra-pequena-em-andamento"]'),
    ).toHaveLength(1)
    expect(container.querySelectorAll('[data-testid="ponto-em-andamento"]')).toHaveLength(0)
    // O losango vazado tem o fundo da superfície e o contorno na cor da série; o cheio, a cor da série.
    const vazado = container.querySelector('[data-testid="ponto-amostra-pequena-em-andamento"]')!
    expect(vazado.getAttribute('fill')).toBe('var(--superficie)')
    expect(vazado.getAttribute('stroke')).not.toBe('var(--superficie)')
    expect(vazado.getAttribute('stroke-width')).toBe('2')
  })

  it('losango cheio: fill na cor da série, diferente do vazado', () => {
    const { container } = com({})
    const cheio = container.querySelector('[data-testid="ponto-amostra-pequena"]')!
    expect(cheio.getAttribute('fill')).toBe(cheio.getAttribute('stroke'))
    expect(cheio.getAttribute('fill')).not.toBe('var(--superficie)')
  })

  it('tabela: sufixo com a contagem, combinado com em andamento, e lacuna segue sem n', () => {
    const { container } = render(
      <MemoryRouter>
        <ModoTabelaContext.Provider value={{ modo: 'tabela' }}>
          <SerieLinhas
            {...BASE}
            pontos={[
              { x: '2026-01', amostraPequena: '12 demandas', valores: { a: 3 } },
              { x: '2026-02', emAndamento: true, amostraPequena: '8 demandas', valores: { a: 4 } },
              { x: '2026-03', valores: { a: null } },
            ]}
          />
        </ModoTabelaContext.Provider>
      </MemoryRouter>,
    )
    const t = container.textContent
    expect(t).toContain('2026-01 (amostra pequena, 12 demandas)')
    expect(t).toContain('2026-02 (em andamento; amostra pequena, 8 demandas)')
    expect(t).toContain('— amostra pequena')
  })
})
