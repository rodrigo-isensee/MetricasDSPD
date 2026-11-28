// K-878 (QA A1 e A2 do K-605 L7): a dica da barra guarda a cor do papel da série e a precedência da frase do "Outros" do agrupamento.
import { render, screen, within } from '@testing-library/react'
import { cloneElement, useEffect, type ReactElement } from 'react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { ModoTabelaContext } from '../ui'
import { definirFilaImediata } from './filaDeGraficos'
import { Barras, type CategoriaBarra } from '.'

const alvo = vi.hoisted(() => ({ label: 'S2', chave: 'n' }))

// jsdom não move o ponteiro: o Tooltip já nasce ativo no rótulo escolhido pelo teste.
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
    Tooltip: ({ content }: { content: ReactElement }) =>
      cloneElement(content as ReactElement<Record<string, unknown>>, {
        active: true,
        label: alvo.label,
        payload: [{ name: 'Itens', value: 3, dataKey: alvo.chave }],
      }),
  }
})

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

describe('dica da barra: cor da amostra (K-878 A1)', () => {
  const desenhar = (papel?: 'alerta' | 'neutra') => {
    alvo.label = 'S2'
    alvo.chave = 'n'
    render(
      <ModoTabelaContext.Provider value={{ modo: 'grafico' }}>
        <Barras
          descricao="Itens por semana"
          orientacao="vertical"
          modo="empilhado"
          somaTotal
          unidade="itens"
          semLegenda
          series={[{ chave: 'n', rotulo: 'Itens', cor: 3, ...(papel ? { papel } : {}) }]}
          categorias={[
            { rotulo: 'S1', valores: { n: 3 } },
            { rotulo: 'S2', valores: { n: 4 } },
          ]}
        />
      </ModoTabelaContext.Provider>,
    )
    return screen.getByTestId('tooltip-amostra')
  }
  it('série com papel de alerta: a amostra usa a cor do papel, não a do índice', () => {
    expect(desenhar('alerta').style.backgroundColor).toBe('var(--serie-alerta)')
  })
  it('série neutra: a amostra usa a cor do papel neutro', () => {
    expect(desenhar('neutra').style.backgroundColor).toBe('var(--serie-neutra)')
  })
  it('série sem papel: a amostra usa a cor do índice', () => {
    expect(desenhar().style.backgroundColor).toBe('var(--serie-3)')
  })
})

describe('dica da barra: frase do Outros do agrupamento e nota da categoria (K-878 A2)', () => {
  const sistemas = (n: number): CategoriaBarra[] =>
    Array.from({ length: n }, (_, i) => ({ rotulo: `Sistema ${i + 1}`, valores: { n: 100 - i } }))
  const desenhar = (label: string) => {
    alvo.label = label
    alvo.chave = 'n'
    render(
      <ModoTabelaContext.Provider value={{ modo: 'grafico' }}>
        <Barras
          descricao="Chamados por sistema"
          orientacao="horizontal"
          modo="empilhado"
          somaTotal
          unidade="chamados"
          semLegenda
          series={[{ chave: 'n', rotulo: 'Chamados' }]}
          agrupar={{ substantivo: 'sistemas', unidade: 'chamados' }}
          categorias={sistemas(13)}
          notaDaCategoria={(r) => `Nota de ${r}.`}
        />
      </ModoTabelaContext.Provider>,
    )
    return screen.getByTestId('tooltip-total').parentElement!
  }
  it('na barra "Outros" a dica traz a frase do agrupamento e não a nota da categoria', () => {
    const dica = desenhar('Outros (3 sistemas)')
    expect(within(dica).getByText(/Outros: 3 sistemas, 267 chamados\./)).toBeInTheDocument()
    expect(within(dica).queryByText(/Nota de/)).not.toBeInTheDocument()
  })
  it('numa barra comum a dica traz a nota da categoria e não a frase do Outros', () => {
    const dica = desenhar('Sistema 2')
    expect(within(dica).getByText('Nota de Sistema 2.')).toBeInTheDocument()
    expect(within(dica).queryByText(/Outros: 3 sistemas/)).not.toBeInTheDocument()
  })
})
