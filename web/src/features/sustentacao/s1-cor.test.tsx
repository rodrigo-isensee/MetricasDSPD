import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'

vi.setConfig({ testTimeout: 45000 })

// O gráfico liso não deixa a cor visível ao teste; por isso ele lê o que o S1 pede ao gráfico.
const pedidas = vi.hoisted(() => ({
  series: [] as { chave: string; cor?: number; padrao?: string }[],
}))
vi.mock('@/components/charts', async (importar) => {
  const real = await importar<typeof import('@/components/charts')>()
  return {
    ...real,
    Barras: (props: Parameters<typeof real.Barras>[0]) => {
      if (props.series.some((x) => x.chave === 'p85')) pedidas.series = [...props.series]
      return real.Barras(props)
    },
  }
})

describe('S1: cor e padrão das séries (CA-L10-12)', () => {
  it('tempo típico em cor 1 e prazo seguro em cor 2, as duas com padrão liso, como no O9', async () => {
    renderizarApp('/sustentacao?mock=sem-calibracao')
    const el = await screen.findByTestId('metrica-S1', undefined, { timeout: limiteEspera(8000) })
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(8000),
    })
    expect(pedidas.series.map((s) => [s.chave, s.cor, s.padrao])).toEqual([
      ['p50', 1, 'liso'],
      ['p85', 2, 'liso'],
    ])
  })
})
