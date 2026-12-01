import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { gerarCapacidadeMock, gerarCapacidadeMockSemOpcionais } from '@metricas-dspd/mock'
import type { RespostaCapacidade } from '@metricas-dspd/contratos'
import { describe, expect, it } from 'vitest'
import { Provedores } from '@/app/App'
import { fonteDeTeste } from '@/test/helpers'
import CapacidadePage from './CapacidadePage'

const HOJE = '2026-11-15T12:00:00-03:00'

function montar(dados: RespostaCapacidade) {
  return render(
    <Provedores fonte={fonteDeTeste}>
      <MemoryRouter initialEntries={['/tatico/capacidade']}>
        <CapacidadePage estado="vazio" dados={dados} />
      </MemoryRouter>
    </Provedores>,
  )
}

function comTotal(dados: RespostaCapacidade, mudanca: Record<string, number>): RespostaCapacidade {
  const c = structuredClone(dados)
  Object.assign(c.businessmap.capacidade.total, mudanca)
  return c
}

describe('119 F2b: cartões do topo e bloco Capacidade', () => {
  it('mostra os quatro cartões com os nomes do HTML e a legenda da cobertura da G4', () => {
    montar(gerarCapacidadeMock({ hoje: HOJE }))
    const cartoes = within(screen.getByTestId('cartoes-topo')).getAllByTestId('cartao-topo')
    expect(cartoes.map((c) => within(c).getByRole('heading', { level: 3 }).textContent)).toEqual([
      'Horas trabalhadas',
      'Evolução e adequação',
      'Sustentação',
      'Cobertura do apontamento',
    ])
    expect(cartoes[3]).toHaveTextContent('até 8 h 48 por dia útil')
    expect(cartoes[0]).toHaveTextContent('linha de base')
    expect(screen.queryByText('Sem linha de base')).not.toBeInTheDocument()
  })

  it('P12 UX A1: grade de 2 colunas até 850 px, 4 a partir de 851 px, com 14 px de espaço', () => {
    montar(gerarCapacidadeMock({ hoje: HOJE }))
    const grade = screen.getByTestId('cartoes-topo')
    expect(grade).toHaveClass('grid-cols-2', 'min-[851px]:grid-cols-4', 'gap-3.5')
    expect(grade).not.toHaveClass('sm:grid-cols-2')
    expect(grade).not.toHaveClass('lg:grid-cols-4')
  })

  it('cartão Sustentação mostra "sem dado ainda" no valor e a fonte como linha de baixo (Q5a)', () => {
    montar(gerarCapacidadeMock({ hoje: HOJE }))
    const sust = screen.getAllByTestId('cartao-topo')[2]!
    expect(within(sust).getByText('sem dado ainda')).toBeInTheDocument()
    expect(within(sust).getByText('Sustentação vem do Acelerato')).toBeInTheDocument()
    expect(sust).not.toHaveTextContent('%')
    expect(sust).not.toHaveTextContent('p.p.')
    expect(sust).not.toHaveTextContent('linha de base')
  })

  it('traz a linha de descrição do protótipo nos cartões de horas e de evolução', () => {
    montar(gerarCapacidadeMock({ hoje: HOJE }))
    const cartoes = screen.getAllByTestId('cartao-topo')
    expect(cartoes[0]).toHaveTextContent('Inclui horas extras')
    expect(cartoes[1]).toHaveTextContent('Negócio + saúde + eficiência + regulatório')
  })

  it('sem base, a variação some e aparece "sem linha de base" nos cartões com horas', () => {
    montar(gerarCapacidadeMockSemOpcionais({ hoje: HOJE }))
    const cartoes = screen.getAllByTestId('cartao-topo')
    for (const c of cartoes.filter((_, i) => i !== 2)) {
      expect(c).toHaveTextContent('Sem linha de base')
    }
    expect(cartoes[1]).toHaveTextContent('sem dado ainda')
  })

  it('traz as seis barras, a Disponibilidade e a Indisponibilidade', () => {
    montar(gerarCapacidadeMock({ hoje: HOJE }))
    const bloco = screen.getByTestId('bloco-capacidade')
    for (const nome of [
      'Nominal',
      'Ausências',
      'Disponível',
      'Horas extras',
      'Trabalhadas',
      'Apontadas',
    ])
      expect(within(bloco).getByText(nome)).toBeInTheDocument()
    expect(within(bloco).getAllByTestId('barra-celula')).toHaveLength(6)
    expect(within(bloco).getByText('Disponibilidade')).toBeInTheDocument()
    expect(within(bloco).getByText('Indisponibilidade')).toBeInTheDocument()
  })

  it('avisa as horas fora da vigência só quando há (4b)', () => {
    const base = gerarCapacidadeMock({ hoje: HOJE })
    const { unmount } = montar(comTotal(base, { apontadasForaDaVigencia: 7200 }))
    expect(screen.getByTestId('aviso-fora-vigencia')).toHaveTextContent('2 h apontadas em dias')
    unmount()
    montar(comTotal(base, { apontadasForaDaVigencia: 0 }))
    expect(screen.queryByTestId('aviso-fora-vigencia')).not.toBeInTheDocument()
  })
})
