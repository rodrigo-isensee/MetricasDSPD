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
    [1.04, 1.04, 'Média: chega 1 item por semana e sai 1 (média das semanas completas).'],
    [2, 2, 'Média: chegam 2 itens por semana e saem 2 (média das semanas completas).'],
    [1, 2, 'Média: chega 1 item por semana e saem 2 (média das semanas completas).'],
    [2, 1.04, 'Média: chegam 2 itens por semana e sai 1 (média das semanas completas).'],
    [1.5, 1.5, 'Média: chegam 1,5 itens por semana e saem 1,5 (média das semanas completas).'],
  ])('chegada %s, vazão %s', async (c, v, esperado) => {
    expect(await leitura(c, v)).toContain(esperado)
  })
})

describe('K-693 e K-694: frase pela média, razão 1,00 e base do T4', () => {
  it('a frase usa a média, não a mediana, e a razão 1,00 diz para que lado pende', async () => {
    const d = dto(2, 2)
    const e = d.classes[0]!.estatistica
    e.valor.chegada = { min: 1, max: 20, mediana: 69, media: 84 }
    e.valor.vazao = { min: 1, max: 20, mediana: 63, media: 99 }
    e.valor.razao = 1
    e.valor.situacaoFila = 'cresce' as never
    renderizarApp('/tatico', new FonteFixa({ T4: { ...d, semPrioridade: { n: 5, total: 80 } } }))
    const el = await screen.findByTestId('metrica-T4')
    const l = (await within(el).findByTestId('leitura-T4')).textContent
    expect(l).toContain('chegam 84 itens por semana e saem 99 (média das semanas completas)')
    expect(l).not.toContain('69')
    expect(within(el).getByTestId('tabela-T4-classes')).toHaveTextContent(
      '1,00 (chega um pouco mais do que sai)',
    )
    const faixaSem = within(el).getByTestId('sem-prioridade-T4')
    expect(faixaSem).toHaveTextContent('conta 2 vezes')
    expect(faixaSem).not.toHaveTextContent('A chegada total é maior')
  })
})
