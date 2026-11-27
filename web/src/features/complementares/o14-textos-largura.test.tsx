import { cleanup, renderHook, screen, waitFor, within } from '@testing-library/react'
import { ORIGENS_DEMANDA_CAMPO49 } from '@metricas-dspd/contratos'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { entradaDoCatalogo } from '@/content/catalogo-metricas'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { corteDoRotulo } from '@/components/charts/Barras'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO14 } from './fluxo'
import { TEXTO_FORA_DO_RECORTE } from '@/components/ui'
import { NOTAS_COMPLEMENTARES } from './notas'
import { LARGURA_ROTULO_O14, LARGURA_ROTULO_O14_ESTREITA, useLarguraRotuloO14 } from './rotulos-o14'

const larguras = vi.hoisted(() => ({ recebidas: [] as (number | undefined)[] }))
vi.mock('@/components/charts/Barras', async (original) => {
  const m = await original<typeof import('@/components/charts/Barras')>()
  return {
    ...m,
    Barras: (p: Parameters<typeof m.Barras>[0]) => {
      larguras.recebidas.push(p.larguraRotulos)
      return m.Barras(p)
    },
  }
})

type Qualquer = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

afterEach(() => vi.unstubAllGlobals())

async function aviso(semCampo: number) {
  const fonte = new FonteAjustada({
    O14: (r: Qualquer) => {
      r.porOrigem.semCampo = semCampo
    },
  })
  renderizarCartao(<CartaoO14 filtros={FILTROS_FLUXO} />, { fonte })
  const el = await screen.findByTestId('metrica-O14')
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
  return el
}

describe('O14: textos iguais aos do back (K-488)', () => {
  it('aviso no singular com 1 demanda', async () => {
    const el = await aviso(1)
    expect(
      within(el).getByText(
        'Por origem da demanda, nunca por pessoa. 1 demanda do período sem origem informada, fora do gráfico.',
      ),
    ).toBeInTheDocument()
  })

  it('aviso no plural com mais de 1 demanda', async () => {
    const el = await aviso(2)
    expect(
      within(el).getByText(
        'Por origem da demanda, nunca por pessoa. 2 demandas do período sem origem informada, fora do gráfico.',
      ),
    ).toBeInTheDocument()
  })

  it('sem demanda sem origem, não há aviso', async () => {
    const el = await aviso(0)
    expect(
      within(el).queryByText(/do período sem origem informada, fora do gráfico/),
    ).not.toBeInTheDocument()
  })

  it('a nota leva o número de origens do contrato, só os entregues e o cuidado novo', () => {
    const n = ORIGENS_DEMANDA_CAMPO49.length
    const nota = NOTAS_COMPLEMENTARES.O14
    expect(nota.oQueE).toBe(
      `De onde vem a demanda: volume por Origem da demanda, o campo do card com ${n} categorias.`,
    )
    expect(nota.comoSeCalcula).toBe(
      `Contamos os itens entregues no período por Origem da demanda (um campo do card com uma lista fixa de ${n} categorias), separados por tipo. Item sem origem informada fica fora do gráfico e é contado ao lado.`,
    )
    expect(nota.comoLer).toBe(
      `Mostra de onde vem o trabalho. Serve para conversar sobre a demanda com quem a origina, não para cobrar nada da origem. ${TEXTO_FORA_DO_RECORTE}`,
    )
    expect(nota.cuidados).toBe(
      'Nunca por pessoa. Demanda entregue ou criada no período sem origem informada fica fora do gráfico e é contada ao lado.',
    )
  })

  it('a pergunta e a meta do catálogo falam de origem', () => {
    const e = entradaDoCatalogo('O14')
    expect(e.pergunta).toBe('De onde vem a demanda: de que origens?')
    expect(e.meta).toBe('Sem meta; por Origem da demanda, nunca por pessoa')
  })
})

describe('O14: largura dos rótulos (UX E4.59 A12)', () => {
  const maisLonga = ORIGENS_DEMANDA_CAMPO49.map((o) => o.rotulo).reduce((a, b) =>
    b.length > a.length ? b : a,
  )

  it('medida: a origem mais longa é cortada pela largura/6,5 e o número que a identifica sobra', () => {
    expect(maisLonga).toBe('5. Processo manual que deveria estar automatizado')
    expect(corteDoRotulo(LARGURA_ROTULO_O14)).toBe(33)
    expect(corteDoRotulo(LARGURA_ROTULO_O14_ESTREITA)).toBe(21)
    // O corte é sempre menor que o nome mais longo; o nome completo fica no tooltip e na tabela.
    expect(maisLonga.length).toBeGreaterThan(corteDoRotulo(LARGURA_ROTULO_O14))
    // Em qualquer largura a numeração "N. " (3 caracteres) cabe antes do corte.
    expect(corteDoRotulo(LARGURA_ROTULO_O14_ESTREITA)).toBeGreaterThan(3)
  })

  it('o cartão passa ao gráfico a largura do hook, estreita ou não', async () => {
    for (const [estreita, esperada] of [
      [false, LARGURA_ROTULO_O14],
      [true, LARGURA_ROTULO_O14_ESTREITA],
    ] as const) {
      simular(estreita)
      larguras.recebidas.length = 0
      await aviso(0)
      expect(larguras.recebidas.length).toBeGreaterThan(0)
      expect(new Set(larguras.recebidas)).toEqual(new Set([esperada]))
      cleanup()
    }
  })

  function simular(estreita: boolean) {
    const ouvintes: (() => void)[] = []
    const mq = {
      matches: estreita,
      addEventListener: (_: string, f: () => void) => ouvintes.push(f),
      removeEventListener: (_: string, f: () => void) => {
        ouvintes.splice(ouvintes.indexOf(f), 1)
      },
    }
    vi.stubGlobal('matchMedia', () => mq)
    return { mq, ouvintes }
  }

  it('a partir de 640 px usa 220 px', () => {
    simular(false)
    const { result } = renderHook(() => useLarguraRotuloO14())
    expect(result.current).toBe(220)
  })

  it('abaixo de 640 px usa 140 px e acompanha a mudança de tamanho', () => {
    const { mq, ouvintes } = simular(true)
    const { result, rerender, unmount } = renderHook(() => useLarguraRotuloO14())
    expect(result.current).toBe(140)
    mq.matches = false
    for (const f of ouvintes) f()
    rerender()
    expect(result.current).toBe(220)
    unmount()
    expect(ouvintes).toHaveLength(0)
  })
})
