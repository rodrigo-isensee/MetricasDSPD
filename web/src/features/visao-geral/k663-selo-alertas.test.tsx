import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarApp } from '@/test/helpers'

type Alerta = Record<string, unknown>
const comAlertas = (alertas: Alerta[]) =>
  new FonteAjustada({
    VISAO_GERAL: (r: { alertas: Alerta[]; semDadoReal?: unknown }) => {
      r.alertas = alertas
      delete r.semDadoReal
    },
  })
const base = { nivel: 'tatico', metrica: 'T2', ancora: 't2', codigo: 'T2_ABAIXO_85', de: 20 }
const faixa = async () => within(await screen.findByTestId('faixa-atencao'))

describe('K-663: selo de amostra pequena nos alertas da Visão geral', () => {
  it('alerta com o marcador do servidor (classe de 1 a 19) mostra o selo', async () => {
    renderizarApp('/', comAlertas([{ ...base, valor: 2, amostraPequena: true }]))
    const f = await faixa()
    expect(await f.findByTestId('atencao-amostra-pequena-tatico-T2_ABAIXO_85')).toHaveTextContent(
      'Amostra pequena',
    )
  })

  it('alerta sem o marcador (20 ou mais) não mostra o selo', async () => {
    renderizarApp('/', comAlertas([{ ...base, valor: 2 }]))
    const f = await faixa()
    expect(
      await f.findByText(/Aderência ao prazo combinado \(SLE\) abaixo de 85%/),
    ).toBeInTheDocument()
    expect(f.queryByText(/Amostra pequena/)).toBeNull()
  })

  it('só o alerta marcado leva o selo; o vizinho sem marcador não', async () => {
    renderizarApp(
      '/',
      comAlertas([
        { ...base, valor: 2, amostraPequena: true },
        { ...base, metrica: 'T4', ancora: 't4', codigo: 'T4_RAZAO_FORA', valor: 1 },
      ]),
    )
    const f = await faixa()
    await f.findByText(/Razão chegada\/vazão/)
    expect(f.getAllByText(/Amostra pequena/)).toHaveLength(1)
    expect(f.queryByTestId('atencao-amostra-pequena-tatico-T4_RAZAO_FORA')).toBeNull()
  })
})
