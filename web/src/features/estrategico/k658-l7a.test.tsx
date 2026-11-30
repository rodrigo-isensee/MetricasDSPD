import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { COMUM, FonteFixa, J } from '@/features/painel/testes/fonteFixa'
import { renderizarApp } from '@/test/helpers'

/**
 * K-658 L7a (regra 4a): o E2 mostra o percentual da categoria e o semáforo de 1 a 19 itens, com o selo e o n do
 * servidor; sem o irmão, só o aviso. O número é o do DTO; o front não calcula.
 */
type Obj = Record<string, unknown>

const segmentos = (n: number, irmao: boolean) => [
  {
    categoria: 'Objetivo A',
    tipo: 'objetivo' as const,
    n: n - 3,
    pct: null,
    ...(irmao ? { pctAmostraPequena: { n, valor: 80 } } : {}),
  },
  {
    categoria: 'Fora de objetivo',
    tipo: 'fora-de-objetivo' as const,
    n: 3,
    pct: null,
    ...(irmao ? { pctAmostraPequena: { n, valor: 20 } } : {}),
  },
]

const e2 = (n: number, irmao: boolean, extra: Obj = {}) => ({
  ...COMUM,
  base: { n, unidade: 'itens entregues', janela: J },
  trimestres: [
    {
      trimestre: '2026-T1',
      emAndamento: false,
      n,
      segmentos: segmentos(n, irmao),
      evolucaoVinculada: { status: 'insuficiente' as const, k: n - 3, n, minimo: 20 as const },
    },
  ],
  evolucaoVinculada: { status: 'insuficiente' as const, k: n - 3, n, minimo: 20 as const },
  statusMeta: 'sem-referencia' as const,
  ...extra,
})

const abrir = async (dto: unknown) => {
  renderizarApp('/estrategico', new FonteFixa({ E2: dto }))
  return screen.findByTestId('metrica-E2')
}

describe('K-658 L7a: E2 com 1 a 19 itens', () => {
  it('mostra o percentual da categoria com o selo e o n do servidor', async () => {
    const el = await abrir(e2(12, true))
    const lista = await within(el).findByTestId('e2-sem-percentual')
    expect(lista).toHaveTextContent('1º tri/2026: Objetivo A 80%; Fora de objetivo 20%.')
    expect(within(lista).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 12 itens entregues.',
    )
    expect(lista).not.toHaveTextContent('percentuais indisponíveis')
  })

  it('mostra o semáforo do irmão com o selo', async () => {
    const el = await abrir(
      e2(12, true, { statusMetaAmostraPequena: { n: 12, valor: 'fora' as const } }),
    )
    expect(await within(el).findAllByTestId('selo-amostra-pequena')).toHaveLength(2)
    expect(el).toHaveTextContent('Fora da meta')
  })

  it('sem o irmão, só o aviso: sem percentual, sem selo e sem semáforo', async () => {
    const el = await abrir(e2(12, false))
    expect(await within(el).findByTestId('e2-sem-percentual')).toHaveTextContent(
      '1º tri/2026: percentuais indisponíveis: amostra pequena, 12 itens entregues.',
    )
    expect(within(el).queryByTestId('selo-amostra-pequena')).not.toBeInTheDocument()
    expect(el).not.toHaveTextContent(/Dentro da meta|Fora da meta/)
  })
})
