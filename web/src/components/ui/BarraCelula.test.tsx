import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { BarraCelula } from './BarraCelula'

afterEach(cleanup)

const largura = () =>
  (screen.getByTestId('barra-celula').querySelector('[aria-hidden="true"] > span') as HTMLElement)
    .style.width

describe('BarraCelula', () => {
  it('máximo zero não desenha comprimento, mas o valor continua escrito', () => {
    render(
      <BarraCelula valor={5} maximo={0}>
        5 h
      </BarraCelula>,
    )
    expect(largura()).toBe('0%')
    expect(screen.getByText('5 h')).toBeVisible()
  })
  it('limita o comprimento entre 0% e 100%', () => {
    render(
      <BarraCelula valor={30} maximo={10}>
        30 h
      </BarraCelula>,
    )
    expect(largura()).toBe('100%')
    cleanup()
    render(
      <BarraCelula valor={-3} maximo={10}>
        -3 h
      </BarraCelula>,
    )
    expect(largura()).toBe('0%')
  })
})
