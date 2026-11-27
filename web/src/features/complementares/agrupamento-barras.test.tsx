import { screen, waitFor, within } from '@testing-library/react'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { MetricaId } from '@metricas-dspd/contratos'
import {
  FILTROS_FLUXO,
  FILTROS_SUSTENTACAO,
  FonteAjustada,
} from '@/features/painel/testes/fonteFixa'
import { CartaoT5 } from '@/features/tatico/components/CartaoT5'
import { CartaoT7 } from '@/features/tatico/components/CartaoT7'
import { definirFilaImediata } from '@/components/charts/filaDeGraficos'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO19 } from './operacionais'
import { CartaoO17, CartaoS12 } from './sustentacao'

vi.setConfig({ testTimeout: 45000 })

// O gráfico entra numa fila (filaDeGraficos.test.tsx cobre); aqui o desenho vem na hora.
beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

type Qualquer = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

async function abrir(codigo: MetricaId, ui: React.ReactElement, ajuste: (r: Qualquer) => void) {
  renderizarCartao(ui, { fonte: new FonteAjustada({ [codigo]: ajuste }) })
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
  return el
}

const nomes = (el: HTMLElement) =>
  [...el.querySelectorAll('figure text > title')].map((t) => t.textContent)

/** Teste de cada gráfico migrado ao padrão 10 maiores + Outros (111, G-1 e G-3). */
describe('barras agrupadas nos gráficos migrados', () => {
  it('S12: 14 sistemas mostram os 10 maiores e Outros (4 sistemas), com a frase que fecha a conta', async () => {
    const el = await abrir('S12', <CartaoS12 filtros={FILTROS_SUSTENTACAO} />, (r) => {
      r.meses = [
        {
          mes: '2026-10',
          emAndamento: false,
          total: 0,
          porSistema: Array.from({ length: 14 }, (_, i) => ({
            sistema: `Sis ${i + 1}`,
            n: 100 - i,
          })),
        },
      ]
    })
    expect(nomes(el)).toHaveLength(11)
    expect(nomes(el).at(-1)).toBe('Outros (4 sistemas)')
    // 100..91 = 955; 90..87 = 354.
    expect(within(el).getByTestId('barras-frase-outros')).toHaveTextContent(
      'Os 10 maiores somam 955 de 1.309 chamados (73%). Outros: 4 sistemas, 354 chamados.',
    )
  })

  it('S12: com 12 sistemas desenha todos, sem Outros', async () => {
    const el = await abrir('S12', <CartaoS12 filtros={FILTROS_SUSTENTACAO} />, (r) => {
      r.meses = [
        {
          mes: '2026-10',
          emAndamento: false,
          total: 0,
          porSistema: Array.from({ length: 12 }, (_, i) => ({
            sistema: `Sis ${i + 1}`,
            n: 50 - i,
          })),
        },
      ]
    })
    expect(nomes(el)).toHaveLength(12)
    expect(within(el).queryByTestId('barras-frase-outros')).toBeNull()
  })

  it('O17: causa raiz e sistema agrupam em Outros cada um na sua lista, sem se misturar', async () => {
    const el = await abrir('O17', <CartaoO17 filtros={FILTROS_SUSTENTACAO} />, (r) => {
      r.porCausa = Array.from({ length: 13 }, (_, i) => ({ causa: `Causa ${i + 1}`, n: 40 - i }))
      r.porSistema = Array.from({ length: 15 }, (_, i) => ({ sistema: `Sis ${i + 1}`, n: 60 - i }))
      r.motivoCausaRaiz = null
    })
    const frases = within(el).getAllByTestId('barras-frase-outros')
    expect(frases).toHaveLength(2)
    expect(frases[0]).toHaveTextContent('Outros: 3 causas')
    expect(frases[1]).toHaveTextContent('Outros: 5 sistemas')
  })

  it('O19: motivos de bloqueio agrupam em Outros somando os dias úteis', async () => {
    const el = await abrir('O19', <CartaoO19 filtros={FILTROS_FLUXO} />, (r) => {
      const modelo: Qualquer = r.motivos[0]
      r.motivos = Array.from({ length: 13 }, (_, i) => ({
        ...modelo,
        motivo: `Motivo ${i + 1}`,
        bloqueios: 3,
        diasUteis: 30 - i,
      }))
    })
    expect(nomes(el).at(-1)).toBe('Outros (3 motivos)')
    // 30..21 = 255; 20+19+18 = 57.
    expect(within(el).getByTestId('barras-frase-outros')).toHaveTextContent(
      'Os 10 maiores somam 255 de 312 dias úteis (82%). Outros: 3 motivos, 57 dias úteis.',
    )
  })

  it('T7: frentes por projeto agrupam em Outros e a altura deixa de crescer sem teto', async () => {
    const el = await abrir('T7', <CartaoT7 filtros={FILTROS_FLUXO} />, (r) => {
      r.porProjeto = Array.from({ length: 40 }, (_, i) => ({
        projeto: `Projeto ${i + 1}`,
        abertas: 5,
      }))
    })
    expect(nomes(el).at(-1)).toBe('Outros (30 projetos)')
    const grafico = el.querySelector<HTMLElement>('figure > div[style]')!
    expect(grafico.style.height).toBe('408px')
  })

  it('T7: "Sem projeto" fica no fim, fora dos 10 maiores e da conta da frase (118 K-703)', async () => {
    const el = await abrir('T7', <CartaoT7 filtros={FILTROS_FLUXO} />, (r) => {
      r.porProjeto = [
        { projetoId: '-', projeto: 'Sem projeto', abertas: 35 },
        ...Array.from({ length: 13 }, (_, i) => ({
          projetoId: `p${i + 1}`,
          projeto: `Projeto ${i + 1}`,
          abertas: 2,
        })),
      ]
    })
    expect(nomes(el).at(-1)).toBe('Sem projeto')
    expect(nomes(el)).toContain('Outros (3 projetos)')
    expect(within(el).getByTestId('barras-frase-outros')).toHaveTextContent(
      'Os 10 maiores somam 20 de 26 frentes (77%). Outros: 3 projetos, 6 frentes. Sem projeto: 35 frentes, fora desta conta.',
    )
  })

  it('T5: demanda de falha 100% soma as contagens de cada origem em Outros', async () => {
    const el = await abrir('T5', <CartaoT5 filtros={FILTROS_FLUXO} />, (r) => {
      const modelo: Qualquer = r.porSistema.find((g: Qualquer) => g.estatistica.status === 'ok')
      r.porSistema = Array.from({ length: 14 }, (_, i) => ({
        ...modelo,
        nome: `Sistema ${i + 1}`,
        n: 100 - i,
      }))
    })
    expect(nomes(el).at(-1)).toBe('Outros (4 sistemas)')
    expect(within(el).getByTestId('barras-frase-outros')).toHaveTextContent('Outros: 4 sistemas')
  })
})
