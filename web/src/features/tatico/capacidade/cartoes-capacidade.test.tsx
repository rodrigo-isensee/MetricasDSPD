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
    expect(screen.queryByText('sem linha de base')).not.toBeInTheDocument()
  })

  it('cartão Sustentação não mostra % nem variação, só o texto da fonte (FK1, E1.177)', () => {
    montar(gerarCapacidadeMock({ hoje: HOJE }))
    const sust = screen.getAllByTestId('cartao-topo')[2]!
    expect(sust).toHaveTextContent('Sem horas: Sustentação vem do Acelerato')
    expect(sust).not.toHaveTextContent('%')
    expect(sust).not.toHaveTextContent('p.p.')
    expect(sust).not.toHaveTextContent('linha de base')
  })

  it('sem base, a variação some e aparece "sem linha de base" nos cartões com horas', () => {
    montar(gerarCapacidadeMockSemOpcionais({ hoje: HOJE }))
    const cartoes = screen.getAllByTestId('cartao-topo')
    for (const c of cartoes.filter((_, i) => i !== 2)) {
      expect(c).toHaveTextContent('sem linha de base')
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
