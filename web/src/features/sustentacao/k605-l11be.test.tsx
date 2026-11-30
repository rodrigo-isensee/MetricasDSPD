import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import {
  MOTIVOS_ENCERRAMENTO_PUBLICADOS,
  MOTIVOS_ESCALACAO_PUBLICADOS,
} from '@metricas-dspd/contratos'
import { FILTROS_SUSTENTACAO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoS5 } from './components/CartaoS5'
import { CartaoS6 } from './components/CartaoS6'

const vistas: { chave: string; cor?: unknown }[][] = []
// O desenho é SVG do recharts: o espião guarda as séries (chave e cor) recebidas pela evolução.
vi.mock('@/components/charts', async (orig) => {
  const m = await orig<typeof import('@/components/charts')>()
  return {
    ...m,
    Barras: (p: Parameters<typeof m.Barras>[0]) => {
      if (p.modo === 'empilhado') vistas.push(p.series.map((s) => ({ chave: s.chave, cor: s.cor })))
      return <m.Barras {...p} />
    },
  }
})

interface Dist {
  motivos: { motivo: string; n: number; pct: number | null }[]
  base: { n: number }
}
const invertido = (r: Dist) => {
  r.base.n = 48
  r.motivos.reverse()
}
const esperada = (dominio: readonly string[], motivo: string) => {
  const i = dominio.indexOf(motivo)
  return motivo === 'Outro' ? 7 : i + 1
}
const ultimas = async (codigo: string) => {
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return vistas[vistas.length - 1]!
}

describe('S5 e S6: cor fixa por motivo (K-605 L11b-e, CA-L11b-28)', () => {
  it.each([
    ['S5', MOTIVOS_ESCALACAO_PUBLICADOS, CartaoS5],
    ['S6', MOTIVOS_ENCERRAMENTO_PUBLICADOS, CartaoS6],
  ] as const)(
    '%s: a cor segue a posição na lista do contrato, com o ranking invertido',
    async (codigo, dominio, Cartao) => {
      vistas.length = 0
      renderizarCartao(<Cartao filtros={FILTROS_SUSTENTACAO} />, {
        url: `/?${codigo.toLowerCase()}=evolucao`,
        fonte: new FonteAjustada({ [codigo]: invertido }),
      })
      const series = await ultimas(codigo)
      expect(series.length).toBeGreaterThan(0)
      for (const s of series) expect(s.cor).toBe(esperada(dominio, s.chave))
      expect(series.find((s) => s.chave === 'Outro')?.cor).toBe(7)
    },
  )

  it('sem "Demais motivos": a lista publicada tem no máximo 6 valores (CA-L11b-29 não aplicável)', () => {
    expect(MOTIVOS_ESCALACAO_PUBLICADOS.length).toBeLessThanOrEqual(6)
    expect(MOTIVOS_ENCERRAMENTO_PUBLICADOS.length).toBeLessThanOrEqual(6)
  })
})
