import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useRef, type ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { CartaoMetrica, ProvedorRecolhidos, TabelaDados } from '.'
import { useGradeSemVazios } from './useGradeSemVazios'

afterEach(cleanup)

const colunas = [
  { chave: 'r', titulo: 'Subgrupo' },
  { chave: 'h', titulo: 'Horas', alinhar: 'direita' as const },
]
const linhas = (n: number) => Array.from({ length: n }, (_, i) => ({ r: `Item ${i}`, h: `${i} h` }))
const nota = { oQueE: 'a', comoSeCalcula: 'b', comoLer: 'c', meta: 'd', cuidados: 'e' }

const cartao = (codigo: string, filhos: ReactNode) => (
  <CartaoMetrica
    codigo={codigo}
    titulo={`Cartão ${codigo}`}
    pergunta="Quanto?"
    estado="ok"
    nota={nota}
    fonte="BusinessMap"
    granularidade="demanda"
    className="lg:col-span-6"
  >
    {filhos}
  </CartaoMetrica>
)
const envolver = (filhos: ReactNode) => (
  <MemoryRouter>
    <ProvedorRecolhidos painel="operacional">{filhos}</ProvedorRecolhidos>
  </MemoryRouter>
)

describe('K-625: contagem pelo total de linhas', () => {
  it('com limite 5 e 24 linhas o cartão já nasce largo e Expandir não muda a largura', () => {
    render(
      envolver(
        cartao(
          'Z1',
          <TabelaDados legenda="Horas" colunas={colunas} linhas={linhas(24)} limite={5} />,
        ),
      ),
    )
    const c = screen.getByTestId('metrica-Z1')
    expect(c.style.gridColumn).toBe('1 / -1')
    fireEvent.click(screen.getByRole('button', { name: /expandir/i }))
    expect(c.style.gridColumn).toBe('1 / -1')
  })

  it('com duas tabelas longas, a que encolhe não tira o cartão da largura toda; sem nenhuma, volta à meia coluna', () => {
    const duas = (a: number, b: number) =>
      envolver(
        cartao(
          'Z2',
          <>
            <TabelaDados legenda="A" colunas={colunas} linhas={linhas(a)} />
            <TabelaDados legenda="B" colunas={colunas} linhas={linhas(b)} />
          </>,
        ),
      )
    const { rerender } = render(duas(12, 12))
    const c = screen.getByTestId('metrica-Z2')
    expect(c.style.gridColumn).toBe('1 / -1')
    rerender(duas(3, 12))
    expect(c.style.gridColumn).toBe('1 / -1')
    rerender(duas(3, 3))
    expect(c.style.gridColumn).toBe('')
  })
})

describe('K-625: o vizinho da linha de um cartão largo ocupa a largura toda', () => {
  function Grade({ n }: { n: number }) {
    const ref = useRef<HTMLDivElement>(null)
    useGradeSemVazios(ref)
    return envolver(
      <div ref={ref} className="grade-sem-vazios grid grid-cols-1 gap-4 lg:grid-cols-12">
        {cartao('Y1', <p>a</p>)}
        {cartao('Y2', <TabelaDados legenda="Horas" colunas={colunas} linhas={linhas(n)} />)}
        {cartao('Y3', <p>c</p>)}
        {cartao('Y4', <p>d</p>)}
      </div>,
    )
  }

  it('promove só o par do cartão largo (Y1) e desfaz quando o cartão volta à meia coluna', async () => {
    const { rerender } = render(<Grade n={11} />)
    await act(async () => {})
    expect(screen.getByTestId('metrica-Y1')).toHaveAttribute('data-par-largo')
    expect(screen.getByTestId('metrica-Y2')).not.toHaveAttribute('data-par-largo')
    expect(screen.getByTestId('metrica-Y3')).not.toHaveAttribute('data-par-largo')
    expect(screen.getByTestId('metrica-Y4')).not.toHaveAttribute('data-par-largo')
    rerender(<Grade n={3} />)
    await act(async () => {})
    expect(screen.getByTestId('metrica-Y1')).not.toHaveAttribute('data-par-largo')
  })
})

describe('K-625: pares pela linha real da grade', () => {
  const casos = (
    itens: { c: string; classe: string; longa?: boolean; grafico?: boolean }[],
  ): ReactNode => {
    function G() {
      const ref = useRef<HTMLDivElement>(null)
      useGradeSemVazios(ref)
      return (
        <div ref={ref} className="grade-sem-vazios grid grid-cols-1 gap-4 lg:grid-cols-12">
          {itens.map((i) => (
            <CartaoMetrica
              key={i.c}
              codigo={i.c}
              titulo={`Cartão ${i.c}`}
              pergunta="Quanto?"
              estado="ok"
              nota={nota}
              fonte="BusinessMap"
              granularidade="demanda"
              className={i.classe}
            >
              {i.longa ? (
                <TabelaDados legenda="Horas" colunas={colunas} linhas={linhas(11)} />
              ) : (
                <p>x</p>
              )}
            </CartaoMetrica>
          ))}
        </div>
      )
    }
    return envolver(<G />)
  }
  const par = (c: string) => screen.getByTestId(`metrica-${c}`).hasAttribute('data-par-largo')

  it('[largo, B, C]: B e C dividem a linha e nenhum é promovido', async () => {
    render(
      casos([
        { c: 'QW1', classe: 'lg:col-span-6', longa: true },
        { c: 'QW2', classe: 'lg:col-span-6' },
        { c: 'QW3', classe: 'lg:col-span-6' },
      ]),
    )
    await act(async () => {})
    expect([par('QW1'), par('QW2'), par('QW3')]).toEqual([false, false, false])
  })

  it('[A, largo]: A fica sozinho ao lado do largo e é promovido; [largo, B] no fim também', async () => {
    render(
      casos([
        { c: 'QV1', classe: 'lg:col-span-6' },
        { c: 'QV2', classe: 'lg:col-span-6', longa: true },
        { c: 'QV3', classe: 'lg:col-span-6' },
      ]),
    )
    await act(async () => {})
    expect([par('QV1'), par('QV2'), par('QV3')]).toEqual([true, false, true])
  })

  it('[largo, B, col-span-12]: B fica sozinho logo depois do largo e é promovido', async () => {
    render(
      casos([
        { c: 'QS1', classe: 'lg:col-span-6', longa: true },
        { c: 'QS2', classe: 'lg:col-span-6' },
        { c: 'QS3', classe: 'lg:col-span-12' },
      ]),
    )
    await act(async () => {})
    expect([par('QS1'), par('QS2'), par('QS3')]).toEqual([false, true, false])
  })

  it('[largo, B, C, D]: B e C dividem a linha; D fica sozinho na última linha (corrida ímpar) e é promovido', async () => {
    render(
      casos([
        { c: 'QR1', classe: 'lg:col-span-6', longa: true },
        { c: 'QR2', classe: 'lg:col-span-6' },
        { c: 'QR3', classe: 'lg:col-span-6' },
        { c: 'QR4', classe: 'lg:col-span-6' },
      ]),
    )
    await act(async () => {})
    expect([par('QR1'), par('QR2'), par('QR3'), par('QR4')]).toEqual([false, false, false, true])
  })

  it('reconhece a meia coluna responsiva (lg:col-span-12 xl:col-span-6), como O10 e O7', async () => {
    render(
      casos([
        { c: 'QU1', classe: 'lg:col-span-12 xl:col-span-6' },
        { c: 'QU2', classe: 'lg:col-span-12 xl:col-span-6', longa: true },
      ]),
    )
    await act(async () => {})
    expect([par('QU1'), par('QU2')]).toEqual([true, false])
  })

  it('cartão col-span-12 corta a corrida: a meia coluna antes dele fica sozinha e sobe à largura toda', async () => {
    render(
      casos([
        { c: 'QT1', classe: 'lg:col-span-6' },
        { c: 'QT2', classe: 'lg:col-span-12' },
        { c: 'QT3', classe: 'lg:col-span-6', longa: true },
        { c: 'QT4', classe: 'lg:col-span-6' },
      ]),
    )
    await act(async () => {})
    // T1 fica sozinho antes do col-span-12 (T2); T4 fica sozinho depois do largo T3: os dois sobem à largura toda.
    expect([par('QT1'), par('QT2'), par('QT3'), par('QT4')]).toEqual([true, false, false, true])
  })

  it('único cartão meia coluna da seção (O4 em Fluxo, T5, E4) ocupa a linha toda', async () => {
    render(casos([{ c: 'QO1', classe: 'lg:col-span-6' }]))
    await act(async () => {})
    expect(par('QO1')).toBe(true)
  })

  it('corrida ímpar [A, B, C]: A e B dividem a linha e só C, a última, é promovido', async () => {
    render(
      casos([
        { c: 'QN1', classe: 'lg:col-span-6' },
        { c: 'QN2', classe: 'lg:col-span-6' },
        { c: 'QN3', classe: 'lg:col-span-6' },
      ]),
    )
    await act(async () => {})
    expect([par('QN1'), par('QN2'), par('QN3')]).toEqual([false, false, true])
  })

  it('corrida par [A, B]: ninguém é promovido', async () => {
    render(
      casos([
        { c: 'QM1', classe: 'lg:col-span-6' },
        { c: 'QM2', classe: 'lg:col-span-6' },
      ]),
    )
    await act(async () => {})
    expect([par('QM1'), par('QM2')]).toEqual([false, false])
  })
})
