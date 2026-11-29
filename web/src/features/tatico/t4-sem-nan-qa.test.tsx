import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { FonteAjustada } from '@/features/painel/testes/fonteFixa'

// QA do K-693 (121 E1.445): nenhum caminho da frase do T4 mostra NaN quando a média da resposta
// falta, vale zero ou vem só de um lado; o plural do D12 (chega/chegam, sai/saem) segue o valor exibido.
type Lado = { min: number; max: number; mediana: number; media?: number | null | undefined }
const ajusta =
  (chegada: Lado, vazao: Lado) =>
  (r: { classes: { classe: string; estatistica: { valor: Record<string, unknown> } }[] }) => {
    const media = r.classes.find((c) => c.classe === 'Média')
    if (!media) throw new Error('fixture sem a prioridade Média')
    media.estatistica.valor['chegada'] = chegada
    media.estatistica.valor['vazao'] = vazao
  }
const leitura = async (c: Lado, v: Lado) => {
  renderizarApp('/tatico', new FonteAjustada({ T4: ajusta(c, v) }))
  const el = await screen.findByTestId('metrica-T4')
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
  return { el, frase: await within(el).findByTestId('leitura-T4') }
}
const L = (media?: number | null): Lado => ({ min: 0, max: 5, mediana: 2, media })

describe('K-693: a frase do T4 nunca mostra NaN', () => {
  it.each([
    ['as duas médias ausentes', undefined, undefined],
    ['só a média de chegada ausente', undefined, 3],
    ['só a média de saída ausente', 3, undefined],
    ['média de chegada nula', null, 3],
    ['média de saída NaN', 3, Number.NaN],
  ])('%s: frase de indisponível, sem NaN', async (_n, c, v) => {
    const { el, frase } = await leitura(L(c), L(v))
    expect(frase).toHaveTextContent('média semanal de chegada e saída indisponível')
    expect(frase).not.toHaveTextContent('média das semanas completas')
    expect(el).not.toHaveTextContent('NaN')
  })

  it('média zero dos dois lados é número válido: mostra 0 itens, no plural, e não a frase de indisponível', async () => {
    const { el, frase } = await leitura(L(0), L(0))
    expect(frase).toHaveTextContent(
      'chegam 0 itens por semana e saem 0 (média das semanas completas)',
    )
    expect(frase).not.toHaveTextContent('indisponível')
    expect(el).not.toHaveTextContent('NaN')
  })

  it.each([
    [0, 'saem 0'],
    [1, 'sai 1'],
    [1.5, 'saem 1,5'],
    [2, 'saem 2'],
  ])('plural da saída com média %s', async (v, texto) => {
    const { frase } = await leitura(L(2), L(v))
    expect(frase).toHaveTextContent(texto)
    expect(frase).not.toHaveTextContent('NaN')
  })
})
