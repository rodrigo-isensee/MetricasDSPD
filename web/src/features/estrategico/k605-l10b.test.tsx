import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { COMUM, FonteFixa, J } from '@/features/painel/testes/fonteFixa'
import { renderizarApp } from '@/test/helpers'
import { planejarSeriesE2 } from './seriesE2'

/**
 * K-605 L10b (docs/ux/121-k605-l9-l10.md 3.2): E2 com Obrigação legal e Manutenção como séries próprias, objetivos
 * nas cores que sobrarem, o resto em "Outros objetivos" (cor 7) e "Fora de objetivo" na cor 6, sem textura.
 */
type Tipo = 'objetivo' | 'obrigacao-legal' | 'manutencao' | 'fora-de-objetivo'
const seg = (categoria: string, tipo: Tipo, n: number) => ({ categoria, tipo, n })

const OBJETIVOS = [
  seg('Obj A', 'objetivo', 9),
  seg('Obj B', 'objetivo', 8),
  seg('Obj C', 'objetivo', 7),
  seg('Obj D', 'objetivo', 6),
  seg('Obj E', 'objetivo', 5),
  seg('Obj F', 'objetivo', 1),
]
const LEGAL = seg('Obrigação legal', 'obrigacao-legal', 4)
const MANUT = seg('Manutenção', 'manutencao', 3)
const FORA = seg('Fora de objetivo', 'fora-de-objetivo', 2)

describe('K-605 L10b: planejarSeriesE2 (teto de 7 séries, cores sólidas distintas)', () => {
  it('com as duas séries próprias sobram 3 objetivos; o resto soma em Outros (cor 7) e Fora fica na 6', () => {
    const p = planejarSeriesE2([{ segmentos: [...OBJETIVOS, LEGAL, MANUT, FORA] }])
    expect(p.series.map((s) => [s.rotulo, s.cor])).toEqual([
      ['Obj A', 1],
      ['Obj B', 2],
      ['Obj C', 3],
      ['Obrigação legal', 4],
      ['Manutenção', 5],
      ['Outros objetivos', 7],
      ['Fora de objetivo', 6],
    ])
    expect(p.series.length).toBeLessThanOrEqual(7)
    expect(new Set(p.series.map((s) => s.cor)).size).toBe(p.series.length)
    expect(p.valores({ segmentos: [...OBJETIVOS, LEGAL, MANUT, FORA] })['Outros objetivos']).toBe(
      12,
    )
    expect(p.agrupados.map((a) => a.nome)).toEqual(['Obj D', 'Obj E', 'Obj F'])
  })

  it('com uma série própria sobram 4 objetivos; sem nenhuma, 5; série própria sem itens não entra', () => {
    const uma = planejarSeriesE2([{ segmentos: [...OBJETIVOS, LEGAL, FORA] }])
    expect(uma.series.filter((s) => s.cor <= 5)).toHaveLength(5)
    expect(uma.agrupados.map((a) => a.nome)).toEqual(['Obj E', 'Obj F'])
    const zero = planejarSeriesE2([
      { segmentos: [...OBJETIVOS, seg('Obrigação legal', 'obrigacao-legal', 0), FORA] },
    ])
    expect(zero.series.map((s) => s.rotulo)).not.toContain('Obrigação legal')
    expect(zero.agrupados.map((a) => a.nome)).toEqual(['Obj F'])
  })

  it('poucos objetivos: sem Outros objetivos', () => {
    const p = planejarSeriesE2([{ segmentos: [OBJETIVOS[0]!, LEGAL, FORA] }])
    expect(p.series.map((s) => s.rotulo)).toEqual(['Obj A', 'Obrigação legal', 'Fora de objetivo'])
  })
})

const e2 = () => {
  const segmentos = [...OBJETIVOS, LEGAL, MANUT, FORA].map((s) => ({ ...s, pct: 10 }))
  const n = segmentos.reduce((t, s) => t + s.n, 0)
  return {
    ...COMUM,
    base: { n, unidade: 'itens entregues', janela: J },
    trimestres: [
      {
        trimestre: '2026-T1',
        emAndamento: false,
        n,
        segmentos,
        evolucaoVinculada: { status: 'ok' as const, k: 36, n, pct: 70, minimo: 20 as const },
      },
    ],
    evolucaoVinculada: { status: 'ok' as const, k: 36, n, pct: 70, minimo: 20 as const },
    statusMeta: 'dentro' as const,
  }
}

describe('K-605 L10b: cartão E2', () => {
  it('mostra Obrigação legal e Manutenção como séries, lista os objetivos agrupados e titula a tabela em itens', async () => {
    renderizarApp('/estrategico', new FonteFixa({ E2: e2() }))
    const el = await screen.findByTestId('metrica-E2')
    const nota = await within(el).findByTestId('e2-outros-objetivos')
    expect(nota).toHaveTextContent(
      'Outros objetivos reúne, em todos os trimestres publicados, os objetivos: Obj D (6 itens); Obj E',
    )
    expect(nota).toHaveTextContent('Obj F (1 item)')
    await userEvent.click(within(el).getByRole('button', { name: /Ver como tabela/ }))
    const cabecalhos = within(el)
      .getAllByRole('columnheader')
      .map((c) => c.textContent)
    expect(cabecalhos).toContain('Obrigação legal (itens)')
    expect(cabecalhos).toContain('Manutenção (itens)')
    expect(cabecalhos).toContain('Outros objetivos (itens)')
    expect(cabecalhos).toContain('Fora de objetivo (itens)')
    expect(cabecalhos.some((c) => /% da capacidade/.test(c))).toBe(false)
    expect(el).not.toHaveTextContent('(destaque)')
  })
})
