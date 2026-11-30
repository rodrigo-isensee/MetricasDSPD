import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { COMUM, FonteFixa, J } from '@/features/painel/testes/fonteFixa'
import { renderizarApp } from '@/test/helpers'

vi.setConfig({ testTimeout: 45000 })

// A empilhada desenha tudo liso e esconde o padrão pedido; por isso o teste lê o que o cartão pede ao gráfico.
const pedidas = vi.hoisted(() => ({ series: [] as { rotulo: string; padrao?: string }[] }))
vi.mock('@/components/charts', async (importar) => {
  const real = await importar<typeof import('@/components/charts')>()
  return {
    ...real,
    Barras: (props: Parameters<typeof real.Barras>[0]) => {
      if (props.series.some((x) => x.rotulo === 'Chegou ao negócio'))
        pedidas.series = [...props.series]
      return real.Barras(props)
    },
  }
})

describe('O15: preenchimento das barras (CA-L11a-4)', () => {
  it('as três fases pedem padrão liso', async () => {
    const fases = [
      ['Desenvolvimento', 'contido', 5],
      ['Homologação do negócio', 'negocio', 2],
      ['Produção', 'producao', 1],
    ].map(([fase, grupo, contagem]) => ({ fase, grupo, contagem }))
    const taxa = (k: number, n: number) => ({ status: 'ok' as const, k, n, pct: (k / n) * 100 })
    renderizarApp(
      '/operacional?cadencia=semanal',
      new FonteFixa({
        O15: {
          ...COMUM,
          base: { n: 20, unidade: 'bugs', janela: J },
          fases,
          bugsSemFase: 0,
          contencao: taxa(12, 20),
          escape: taxa(1, 20),
          serieMensal: [],
        },
      }),
    )
    const el = await screen.findByTestId('metrica-O15')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
    expect(pedidas.series.map((s) => s.rotulo)).toEqual([
      'Contido pela equipe',
      'Chegou ao negócio',
      'Escapou para produção',
    ])
    expect(pedidas.series.map((s) => s.padrao)).toEqual(['liso', 'liso', 'liso'])
  })
})
