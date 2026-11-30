import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { gerarCapacidadeMock } from '@metricas-dspd/mock'
import { Distribuicao } from './Distribuicao'
import { Transversais } from './Transversais'
import { COMO_LER, LEGENDA_ADMINISTRATIVO, TIPOS_ADMINISTRATIVO } from './textos'

// Lista fechada de capacidade-categorias.json (develop do back, versão 2026-11-29-v3): regras com categoria administrativo.
const TIPOS_DA_BK1B = ['Gestão', 'Status report', 'Sprint']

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

  it('linha Sustentação sempre presente, sem barra, sem % e com o texto da fonte (FK1, E1.177)', () => {
    render(<Distribuicao investimento={inv} />)
    const linha = screen.getByTestId('linha-sem-horas')
    expect(within(linha).getByRole('rowheader')).toHaveTextContent('Sustentação')
    expect(linha).toHaveTextContent('Sem horas: Sustentação vem do Acelerato')
    expect(linha).not.toHaveTextContent('%')
    expect(linha.querySelector('[data-testid="barra-celula"], [role="img"]')).toBeNull()
    expect(screen.getAllByTestId('linha-categoria').length).toBe(
      screen.getAllByTestId('faixa-categoria').length,
    )
  })

  it('mesmo se a categoria sustentacao vier no DTO, a linha não ganha faixa nem %', () => {
    const base = inv.categorias[0]!
    const alterado = {
      ...inv,
      categorias: [...inv.categorias, { ...base, categoria: 'sustentacao' as const, pct: 0 }],
    }
    render(<Distribuicao investimento={alterado} />)
    expect(screen.getAllByTestId('linha-sem-horas')).toHaveLength(1)
    expect(screen.getAllByTestId('faixa-categoria')).toHaveLength(inv.categorias.length)
  })

  it('legenda do Administrativo e Como ler dizem a regra da BK1b, com tipos da lista e sem pessoa nem meta (FK2)', () => {
    render(<Distribuicao investimento={inv} />)
    const linha = screen
      .getAllByTestId('linha-categoria')
      .find((l) => within(l).queryByTestId('legenda-administrativo'))!
    expect(linha).toHaveTextContent('Administrativo')
    const comoLer = COMO_LER.itens.find((i) => i.startsWith('Administrativo'))!
    for (const texto of [screen.getByTestId('legenda-administrativo').textContent, comoLer]) {
      for (const t of TIPOS_DA_BK1B) expect(texto).toContain(t)
      expect(texto).not.toMatch(/meta/i)
    }
    expect(screen.getByTestId('legenda-administrativo').textContent).toBe(
      'Horas apontadas em cards dos tipos Gestão, Status report e Sprint. Entram os cards do template Gestão / Administrativa (lidos pelo tipo Gestão ou Status report) e os cards do ciclo (lidos pelo tipo Sprint).',
    )
    expect(LEGENDA_ADMINISTRATIVO).toBe(screen.getByTestId('legenda-administrativo').textContent)
    expect(comoLer).toBe(
      'Administrativo reúne as horas apontadas em cards dos tipos Gestão, Status report e Sprint. Entram os cards do template Gestão / Administrativa (lidos pelo tipo Gestão ou Status report) e os cards do ciclo (lidos pelo tipo Sprint). Exceção: card desses tipos com objetivo Obrigação legal vai para o Regulatório. A regra é por tipo de card, não por pessoa.',
    )
    expect([...TIPOS_ADMINISTRATIVO]).toEqual(TIPOS_DA_BK1B)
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
