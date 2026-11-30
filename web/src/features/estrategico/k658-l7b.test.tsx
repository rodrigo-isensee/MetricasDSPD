import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { COMUM, FonteFixa, J, JANELA } from '@/features/painel/testes/fonteFixa'
import { renderizarApp } from '@/test/helpers'

/** K-658 L7b (regra 4a): a base do E1 não repete o mínimo de 20; diz só quantos projetos entraram. */
const e1 = (n: number) => ({
  ...COMUM,
  base: { n, unidade: 'projetos concluídos', janela: J },
  janelaPercentis: JANELA,
  segmentoPor: 'todos' as const,
  segmentos: [
    {
      chave: 'todos',
      rotulo: 'Todos os projetos',
      n,
      pontos: Array.from({ length: n }, (_, i) => ({
        cardId: `c${i}`,
        titulo: `Projeto ${i}`,
        concluidoEm: '2026-05-01',
        trimestre: '2026-T2',
        leadTimeDiasUteis: 50 + i,
      })),
      estatistica: { status: 'insuficiente' as const, n, minimo: 20 as const, janela: J },
      variacaoMediana: {
        status: 'indisponivel' as const,
        atual: null,
        anterior: null,
        variacaoPct: null,
      },
    },
  ],
})

describe('K-658 L7b: E1 sem "de 20 projetos mínimos"', () => {
  it.each([
    [7, /Percentis: 7 projetos nas últimas/],
    [1, /Percentis: 1 projeto nas últimas/],
  ])('com %i projeto(s) a base diz quantos entraram, sem o mínimo', async (n, esperado) => {
    renderizarApp('/estrategico', new FonteFixa({ E1: e1(n) }))
    const el = await screen.findByTestId('metrica-E1')
    const bases = await within(el).findByTestId('e1-bases')
    expect(bases).toHaveTextContent(esperado)
    expect(bases).not.toHaveTextContent(/mínimos/)
  })
})
