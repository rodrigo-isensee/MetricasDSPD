import { renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { ProvedorCalibracao } from './Calibracao'
import { useItensPublicados, type EstadoFaixa, type ItemAtencao } from './FaixaAtencao'

const O3: ItemAtencao = { id: 'o3', codigo: 'O3', texto: 'P85 subiu', para: '#o3' }
const O10: ItemAtencao = { id: 'o10', codigo: 'O10', texto: 'Backlog parado', para: '#o10' }
const S2: ItemAtencao = { id: 's2', texto: 'Aderência baixa', para: '#s2' }

function rodar(
  itens: readonly ItemAtencao[],
  estado: EstadoFaixa | undefined,
  calibracao: { metricas: string[]; pronta: boolean } = { metricas: [], pronta: true },
) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ProvedorCalibracao metricas={new Set(calibracao.metricas)} pronta={calibracao.pronta}>
      {children}
    </ProvedorCalibracao>
  )
  return renderHook(() => useItensPublicados(itens, estado), { wrapper }).result.current
}

describe('useItensPublicados: o que a faixa publica, também para o índice', () => {
  it('estado ok (padrão): publica todos os itens', () => {
    const r = rodar([O3, O10], undefined)
    expect(r.estado).toBe('ok')
    expect(r.itens).toEqual([O3, O10])
    expect(r.publicados).toEqual([O3, O10])
    expect(r.omitidos).toBe(0)
  })

  it('métrica em calibração não pede atenção: sai dos publicados e conta como omitida (pelo código)', () => {
    const r = rodar([O3, O10], 'ok', { metricas: ['O3'], pronta: true })
    expect(r.publicados).toEqual([O10])
    expect(r.omitidos).toBe(1)
  })

  it('item sem código usa o id (Sustentação): s2 em calibração sai', () => {
    const r = rodar([S2], 'ok', { metricas: ['S2'], pronta: true })
    expect(r.publicados).toEqual([])
    expect(r.omitidos).toBe(1)
  })

  it('parcial também publica (os alertas das demais aparecem)', () => {
    const r = rodar([O10], 'parcial')
    expect(r.estado).toBe('parcial')
    expect(r.publicados).toEqual([O10])
  })

  it('calibração ainda não pronta: nada é afirmado (estado carregando, publicados nulo)', () => {
    const r = rodar([O3], 'ok', { metricas: [], pronta: false })
    expect(r.estado).toBe('carregando')
    expect(r.publicados).toBeNull()
  })

  it('carregando, erro e sem dado real: publicados nulo, nunca lista vazia', () => {
    for (const e of ['carregando', 'erro', 'sem-dado-real'] as const) {
      const r = rodar([O3], e)
      expect(r.estado).toBe(e)
      expect(r.publicados, e).toBeNull()
    }
  })
})
