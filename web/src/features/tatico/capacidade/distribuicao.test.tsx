import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { gerarCapacidadeMock } from '@metricas-dspd/mock'
import { Distribuicao } from './Distribuicao'
import { Transversais } from './Transversais'

const dto = gerarCapacidadeMock({ hoje: '2026-11-15T12:00:00-03:00' })
const inv = dto.businessmap.investimento
const totais = dto.businessmap.capacidade.total

describe('Distribuicao (F2c)', () => {
  it('tabela equivalente tem uma linha por categoria com os números do DTO e Não classificado por último', () => {
    render(<Distribuicao investimento={inv} />)
    const linhas = screen.getAllByTestId('linha-categoria')
    expect(linhas).toHaveLength(inv.categorias.length)
    expect(screen.getAllByTestId('faixa-categoria')).toHaveLength(inv.categorias.length)
    expect(within(linhas[linhas.length - 1]!).getByRole('rowheader')).toHaveTextContent(
      'Não classificado',
    )
    expect(within(linhas[0]!).getAllByRole('cell')[1]).toHaveTextContent(/\d+,\d h/)
    expect(screen.getByRole('img', { name: /distribuição proporcional/i })).toBeInTheDocument()
  })

  it('amostra pequena mostra o aviso com a quantidade', () => {
    const alterado = {
      ...inv,
      categorias: inv.categorias.map((c, i) =>
        i === 0 ? { ...c, amostraPequena: true, apontamentos: 7 } : c,
      ),
    }
    render(<Distribuicao investimento={alterado} />)
    expect(screen.getByText('Amostra pequena: 7 apontamentos')).toBeInTheDocument()
  })

  it('sem base mostra "sem linha de base" no lugar dos p.p.', () => {
    const alterado = {
      ...inv,
      categorias: inv.categorias.map((c) => ({ ...c, variacaoPp: null })),
    }
    render(<Distribuicao investimento={alterado} />)
    expect(screen.getAllByText('sem linha de base')).toHaveLength(inv.categorias.length)
  })
})

describe('Transversais (F2c)', () => {
  it('custo por entrega mostra "sem dado ainda" e nenhum número', () => {
    render(<Transversais totais={totais} />)
    const custo = screen.getByText('Custo por entrega').closest('div')!
    expect(custo).toHaveTextContent('sem dado ainda')
    expect(custo).not.toHaveTextContent(/\d/)
    expect(screen.getByText('Cobertura do apontamento')).toBeInTheDocument()
    expect(screen.getByText('Indisponibilidade')).toBeInTheDocument()
  })
})
