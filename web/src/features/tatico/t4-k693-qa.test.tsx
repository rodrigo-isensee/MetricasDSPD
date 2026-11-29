import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { COMUM, FonteFixa, J } from '@/features/painel/testes/fonteFixa'

// QA do K-693 (121 E1.434): a frase do T4 usa a média (a mesma conta da razão e das semanas para
// zerar); a razão 1,00 só ganha o sentido quando a situação não é "estável" (K-657 segue igual).
type Situacao = 'cresce' | 'diminui' | 'estavel'
const dto = (o: {
  chegada: { mediana: number; media: number }
  vazao: { mediana: number; media: number }
  razao: number
  situacaoFila: Situacao
  semanasParaZerar: number | null
}) => ({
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
          chegada: { min: 1, max: 462, ...o.chegada },
          vazao: { min: 1, max: 462, ...o.vazao },
          razao: o.razao,
          backlog: 10,
          semanasParaZerar: o.semanasParaZerar,
          filaCresce: o.situacaoFila === 'cresce',
          situacaoFila: o.situacaoFila,
          saldo: 0,
        },
      },
      statusMeta: 'sem-referencia' as const,
      totais: { chegadas: 10, saidas: 10, backlog: 10 },
      semanas: [{ semana: '2026-09-28', emAndamento: false, chegada: 5, vazao: 4 }],
    },
  ],
})

const render = async (d: ReturnType<typeof dto>) => {
  renderizarApp('/tatico', new FonteFixa({ T4: d }))
  const el = await screen.findByTestId('metrica-T4')
  const frase = (await within(el).findByTestId('leitura-T4')).textContent
  const tabela = within(el).getByTestId('tabela-T4-classes').textContent
  return { frase, tabela }
}

describe('K-693: semana atípica, frase pela média e coerente com a razão', () => {
  it('medianas dizem que a fila cresce (69 x 63) mas a média e a razão 0,85 dizem que diminui: a frase segue a média', async () => {
    const { frase, tabela } = await render(
      dto({
        chegada: { mediana: 69, media: 84 },
        vazao: { mediana: 63, media: 99 },
        razao: 0.85,
        situacaoFila: 'diminui',
        semanasParaZerar: 7,
      }),
    )
    expect(frase).toContain('chegam 84 itens por semana e saem 99 (média das semanas completas)')
    expect(frase).toContain('Semanas para zerar a fila: 7')
    expect(frase).not.toContain('69')
    expect(frase).not.toContain('63')
    expect(frase).not.toContain('medianas')
    expect(tabela).toContain('0,85')
    expect(tabela).not.toContain('1,00 (')
  })

  it('estável com razão 1: a razão sai sem parêntese de sentido (K-657 igual)', async () => {
    const { frase, tabela } = await render(
      dto({
        chegada: { mediana: 5, media: 10 },
        vazao: { mediana: 5, media: 10 },
        razao: 1,
        situacaoFila: 'estavel',
        semanasParaZerar: null,
      }),
    )
    expect(frase).toContain('(média das semanas completas)')
    expect(tabela).not.toContain('chega um pouco')
    expect(tabela).not.toContain('sai um pouco')
    expect(tabela).toContain('Não zera: a fila está estável')
  })

  it('razão 1,00 com a fila diminuindo mostra o sentido "sai um pouco mais"', async () => {
    const { tabela } = await render(
      dto({
        chegada: { mediana: 5, media: 10 },
        vazao: { mediana: 5, media: 10 },
        razao: 1,
        situacaoFila: 'diminui',
        semanasParaZerar: 90,
      }),
    )
    expect(tabela).toContain('1,00 (sai um pouco mais do que chega)')
  })
})
