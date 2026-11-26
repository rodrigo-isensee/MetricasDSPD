import { act, cleanup, render } from '@testing-library/react'
import { useRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useGradeSemVazios } from './useGradeSemVazios'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function Grade({ classes }: { classes: string[] }) {
  const ref = useRef<HTMLDivElement>(null)
  useGradeSemVazios(ref)
  return (
    <div ref={ref} data-testid="grade">
      {classes.map((c, i) => (
        <div key={i} data-testid={`c${i}`} className={c} />
      ))}
    </div>
  )
}

/** O jsdom não tem layout: simula a largura real que o navegador daria a cada cartão. */
function simular(fimPorCartao: string[]) {
  const original = window.getComputedStyle.bind(window)
  vi.spyOn(window, 'getComputedStyle').mockImplementation((el: Element, pseudo?: string | null) => {
    const estilo = original(el, pseudo)
    const i = Number((el as HTMLElement).dataset.testid?.slice(1))
    if (Number.isNaN(i)) return estilo
    return { gridColumnEnd: fimPorCartao[i] } as unknown as CSSStyleDeclaration
  })
}

const par = (g: HTMLElement, i: number) =>
  g.querySelector(`[data-testid="c${i}"]`)!.hasAttribute('data-par-largo')

describe('useGradeSemVazios: largura real do cartão na grade', () => {
  it('gridColumnEnd "span 6" vale meia coluna: dois seguidos dividem a linha e o terceiro, sozinho, é promovido', async () => {
    simular(['span 6', 'span 6', 'span 6'])
    const { getByTestId } = render(<Grade classes={['', '', '']} />)
    await act(async () => {})
    const g = getByTestId('grade')
    expect([par(g, 0), par(g, 1), par(g, 2)]).toEqual([false, false, true])
  })

  it('gridColumnEnd "span 12" não é meia coluna, mesmo com a classe lg:col-span-6: ninguém é promovido', async () => {
    simular(['span 12', 'span 12'])
    const { getByTestId } = render(<Grade classes={['lg:col-span-6', 'lg:col-span-6']} />)
    await act(async () => {})
    const g = getByTestId('grade')
    expect([par(g, 0), par(g, 1)]).toEqual([false, false])
  })

  it('a largura real vence a classe: "span 6" sem classe responsiva é meia coluna e fica sozinha', async () => {
    simular(['span 6'])
    const { getByTestId } = render(<Grade classes={['']} />)
    await act(async () => {})
    expect(par(getByTestId('grade'), 0)).toBe(true)
  })

  it('gridColumnEnd "auto" cai nas classes responsivas', async () => {
    simular(['auto'])
    const { getByTestId } = render(<Grade classes={['xl:col-span-6']} />)
    await act(async () => {})
    expect(par(getByTestId('grade'), 0)).toBe(true)
  })

  it('sem elemento na referência (grade ainda não montada), não faz nada e não quebra', () => {
    function SemGrade() {
      const ref = useRef<HTMLDivElement>(null)
      useGradeSemVazios(ref)
      return <p>sem grade</p>
    }
    const { getByText } = render(<SemGrade />)
    expect(getByText('sem grade')).toBeInTheDocument()
  })
})
