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
