import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CATEGORIAS_CAPACIDADE } from '@metricas-dspd/contratos'
import { gerarCapacidadeMockV2 } from '@metricas-dspd/mock'
import { Distribuicao } from './Distribuicao'
import { Placar } from './Placar'
import { COR_CATEGORIA, ROTULO_CATEGORIA } from './textos'

// DTO com os ids do servidor (CHECK da 0055): evolucao-negocio e eficiencia-engenharia.
const dto = gerarCapacidadeMockV2({ hoje: '2026-11-15T12:00:00-03:00' })

describe('ids de categoria do servidor (119, F-ID2)', () => {
  it('Distribuição mostra Evolução de negócio e Eficiência de engenharia, sem id cru, com uma faixa por categoria na largura do percentual', () => {
    const ids = dto.businessmap.investimento.categorias.map((c) => c.categoria)
    expect(ids).toContain('evolucao-negocio')
    expect(ids).toContain('eficiencia-engenharia')
    render(<Distribuicao investimento={dto.businessmap.investimento} />)
    const cabecalhos = screen.getAllByTestId('linha-barra').map((h) => h.textContent)
    expect(cabecalhos.some((t) => t.startsWith('Evolução de negócio'))).toBe(true)
    expect(cabecalhos.some((t) => t.startsWith('Eficiência de engenharia'))).toBe(true)
    expect(screen.queryByText(/evolucao-negocio|eficiencia-engenharia/)).toBeNull()
    const categorias = dto.businessmap.investimento.categorias
    const ordem = [
      ...categorias.filter((c) => c.categoria !== 'nao-classificado'),
      ...categorias.filter((c) => c.categoria === 'nao-classificado'),
    ]
    const larguras = screen.getAllByTestId('faixa-categoria').map((f) => parseFloat(f.style.width))
    expect(larguras).toHaveLength(ordem.length)
    ordem.forEach((c, i) => expect(larguras[i]).toBeCloseTo(c.pct ?? 0, 3))
  })

  it('Placar mostra os dois rótulos e o marcador com a cor da categoria', () => {
    render(<Placar dados={dto} />)
    for (const [id, rotulo] of [
      ['evolucao-negocio', 'Evolução de negócio'],
      ['eficiencia-engenharia', 'Eficiência de engenharia'],
    ] as const) {
      const linha = screen
        .getAllByTestId('linha-placar')
        .find((l) => within(l).getByRole('rowheader').textContent.includes(rotulo))!
      const marcador = within(linha).getByRole('rowheader').querySelector('span[aria-hidden]')!
      expect((marcador as HTMLElement).style.background).not.toBe('')
      expect(COR_CATEGORIA[id]).toMatch(/^#[0-9a-f]{6}$/)
    }
  })

  it('todo id do contrato tem rótulo e cor próprios', () => {
    for (const id of CATEGORIAS_CAPACIDADE) {
      expect(ROTULO_CATEGORIA[id]).toBeTruthy()
      expect(ROTULO_CATEGORIA[id]).not.toBe(id)
      expect(COR_CATEGORIA[id]).toMatch(/^#[0-9a-f]{6}$/)
    }
  })
})
