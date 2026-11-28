import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { COMUM, FonteFixa, J } from '@/features/painel/testes/fonteFixa'

// QA do K-677 (118 P12-5): a leitura do T4 compara o valor formatado, então 1,04 e 0,96 (que
// aparecem como "1") entram no singular e 2 fica no plural; chegada e saída variam de forma independente.
const faixa = (m: number) => ({ min: 1, max: 20, mediana: m, media: m })
const dto = (chegada: number, vazao: number) => ({
  ...COMUM,
  semPrioridade: { n: 0, total: 80 },
  classes: [
    {
      classe: 'Média',
      n: 100,
      estatistica: {
        status: 'ok' as const,
        n: 100,
        janela: J,
        valor: {
          chegada: faixa(chegada),
          vazao: faixa(vazao),
          razao: 1,
          backlog: 0,
          semanasParaZerar: 2,
          filaCresce: false,
          situacaoFila: 'diminui' as const,
          saldo: 0,
        },
      },
      statusMeta: 'sem-referencia' as const,
      totais: { chegadas: 10, saidas: 10, backlog: 0 },
      semanas: [{ semana: '2026-09-28', emAndamento: false, chegada: 5, vazao: 4 }],
    },
  ],
})

const leitura = async (chegada: number, vazao: number) => {
  renderizarApp('/tatico', new FonteFixa({ T4: dto(chegada, vazao) }))
  const el = await screen.findByTestId('metrica-T4')
  return (await within(el).findByTestId('leitura-T4')).textContent
}

describe('T4 leitura, singular pelo valor exibido (K-677)', () => {
  it.each([
    [1.04, 1.04, 'Média: chega 1 item por semana e sai 1 (medianas).'],
    [2, 2, 'Média: chegam 2 itens por semana e saem 2 (medianas).'],
    [1, 2, 'Média: chega 1 item por semana e saem 2 (medianas).'],
    [2, 1.04, 'Média: chegam 2 itens por semana e sai 1 (medianas).'],
    [1.5, 1.5, 'Média: chegam 1,5 itens por semana e saem 1,5 (medianas).'],
  ])('chegada %s, vazão %s', async (c, v, esperado) => {
    expect(await leitura(c, v)).toContain(esperado)
  })
})
