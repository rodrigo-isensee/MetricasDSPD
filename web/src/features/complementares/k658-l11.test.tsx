import { screen, waitFor, within } from '@testing-library/react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { MetricaId } from '@metricas-dspd/contratos'
import { FILTROS_SUSTENTACAO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { definirFilaImediata } from '@/components/charts/filaDeGraficos'
import { renderizarCartao } from '@/test/helpers'
import { NOTAS_COMPLEMENTARES } from './notas'
import { CartaoO17, CartaoS10, CartaoS12, CartaoS8, CartaoS9 } from './sustentacao'

vi.setConfig({ testTimeout: 45000 })
beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

type Qualquer = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

async function abrir(codigo: MetricaId, ui: React.ReactElement, ajuste: (r: Qualquer) => void) {
  renderizarCartao(ui, { fonte: new FonteAjustada({ [codigo]: ajuste }) })
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
  return el
}

const JANELA = { de: '2026-01-01', ate: '2026-10-31' }
const pequena = (n: number) => ({
  status: 'insuficiente',
  n,
  minimo: 20,
  valor: { p50: 3, p85: 7, p95: 11 },
  janela: JANELA,
})

describe('K-658 L11: sustentação com o valor de 1 a 19 do servidor', () => {
  it('S9: o motivo com 5 pendências mostra os tempos e o aviso de amostra pequena', async () => {
    const el = await abrir('S9', <CartaoS9 filtros={FILTROS_SUSTENTACAO} />, (r) => {
      r.porMotivo = [{ motivo: 'Solicitante', n: 5, estatistica: pequena(5) }]
    })
    const lista = within(el).getByTestId('lista-insuficientes')
    expect(lista).toHaveTextContent(
      /Solicitante: P50 3 horas úteis, P85 7 horas úteis.*amostra pequena \(.*5/,
    )
    expect(lista).not.toHaveTextContent(/P50 6 horas|P85 14 horas/)
    const linha = within(el).getByRole('row', { name: /Solicitante/ })
    const celulas = within(linha).getAllByRole('cell')
    expect(celulas.map((c) => c.textContent)).toEqual(
      expect.arrayContaining(['3 horas úteis', '7 horas úteis', '11 horas úteis']),
    )
    expect(NOTAS_COMPLEMENTARES.S9.comoSeCalcula).toMatch(/amostra pequena/)
  })

  it('S10: com 1 chamado, mostra a frase, o selo com n = 1 e o histograma de 1 a 19', async () => {
    const el = await abrir('S10', <CartaoS10 filtros={FILTROS_SUSTENTACAO} />, (r) => {
      r.prioridades = [
        {
          prioridade: 'P1',
          n: 1,
          estatistica: pequena(1),
          histograma: null,
          histogramaAmostraPequena: {
            n: 1,
            valor: [{ rotulo: '0 a 4', min: 0, max: 4, contagem: 1 }],
          },
          aceitosEm15min: { status: 'insuficiente', k: 0, n: 1, minimo: 20, pct: 0 },
        },
      ]
    })
    expect(within(el).getByTestId('frase-S10')).toBeInTheDocument()
    expect(within(el).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      /Amostra pequena: 1 \(/,
    )
    expect(el).toHaveTextContent(/0% \(0 de 1, amostra pequena\)/)
    expect(el).toHaveTextContent('0 a 4')
  })

  it('S8: com 8 respostas, mostra o percentual, o selo e o semáforo do servidor', async () => {
    const el = await abrir('S8', <CartaoS8 filtros={FILTROS_SUSTENTACAO} />, (r) => {
      r.total = { status: 'insuficiente', k: 1, n: 8, minimo: 20, pct: 12.5 }
      r.statusMeta = 'dentro'
      r.statusMetaAmostraPequena = { n: 8, valor: 'fora' }
    })
    expect(el).toHaveTextContent(/12,5% \(1 de 8, amostra pequena\)/)
    expect(within(el).getByTestId('selo-amostra-pequena')).toBeInTheDocument()
    expect(el).toHaveTextContent('Acima de 5%')
    expect(el.querySelector('[data-status]')).toHaveAttribute('data-status', 'fora')
  })

  it('S8: com 0 reincidentes em 8 respostas, o 0% fica visível com o selo', async () => {
    const el = await abrir('S8', <CartaoS8 filtros={FILTROS_SUSTENTACAO} />, (r) => {
      r.total = { status: 'insuficiente', k: 0, n: 8, minimo: 20, pct: 0 }
      r.statusMeta = 'fora'
      r.statusMetaAmostraPequena = { n: 8, valor: 'dentro' }
    })
    expect(el).toHaveTextContent(/0% \(0 de 8, amostra pequena\)/)
    expect(within(el).getByTestId('selo-amostra-pequena')).toBeInTheDocument()
    expect(el.querySelector('[data-status]')).toHaveAttribute('data-status', 'dentro')
  })

  it('S12: o sistema com 3 respostas mostra a proporção com o aviso de amostra pequena', async () => {
    const el = await abrir('S12', <CartaoS12 filtros={FILTROS_SUSTENTACAO} />, (r) => {
      r.campoDisponivel = true
      r.reincidencia = [
        {
          sistema: 'ERP',
          chamados: 3,
          informados: 3,
          reincidentes: 0,
          proporcao: { status: 'insuficiente', k: 0, n: 3, minimo: 20, pct: 0 },
        },
      ]
    })
    expect(within(el).getByTestId('lista-insuficientes')).toHaveTextContent(
      /ERP: 0%, amostra pequena/,
    )
  })

  it('O17: com 1 incidente a frase fica no singular', async () => {
    const el = await abrir('O17', <CartaoO17 filtros={FILTROS_SUSTENTACAO} />, (r) => {
      r.porCausa = [{ causa: 'Não informada', n: 1 }]
    })
    expect(el).toHaveTextContent(/Não informada, com 1 incidente\./)
  })
})
