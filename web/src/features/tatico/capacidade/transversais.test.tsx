import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { gerarCapacidadeMockV2 } from '@metricas-dspd/mock'
import { Transversais } from './Transversais'

const cap = gerarCapacidadeMockV2({ hoje: '2026-11-15T12:00:00-03:00' }).businessmap.capacidade
const TETO = 31680
const card = (rotulo: string) => screen.getByText(rotulo).closest('div')!

describe('Transversais (P7)', () => {
  it('cada cartão traz valor, variação e linha de fórmula', () => {
    render(<Transversais totais={cap.total} base={cap.base} tetoSegundos={TETO} />)
    expect(card('Cobertura do apontamento')).toHaveTextContent(
      'Contam as horas apontadas até 8 h 48 por dia útil, só em dias úteis.',
    )
    expect(card('Cobertura do apontamento')).not.toHaveTextContent('efetivamente trabalhadas')
    expect(card('Disponibilidade')).toHaveTextContent('Capacidade disponível ÷ nominal × 100')
    expect(card('Indisponibilidade')).toHaveTextContent('Horas de ausência ÷ nominal × 100')
    expect(card('Custo por entrega')).toHaveTextContent(
      'Todas as horas do card até a entrega, por entrega concluída',
    )
  })

  it('cada variação lê o seu campo de base.variacao, com valor e sinal no cartão certo', () => {
    const base = {
      ...cap.base!,
      variacao: {
        ...cap.base!.variacao,
        coberturaPp: 1.5,
        disponibilidadePp: 2.5,
        indisponibilidadePp: -3.5,
      },
    }
    render(<Transversais totais={cap.total} base={base} tetoSegundos={TETO} />)
    expect(card('Cobertura do apontamento')).toHaveTextContent('+1,5 p.p. vs. linha de base')
    expect(card('Disponibilidade')).toHaveTextContent('+2,5 p.p. vs. linha de base')
    expect(card('Indisponibilidade')).toHaveTextContent('-3,5 p.p. vs. linha de base')
  })

  it('sem base, cada cartão com variação diz "Sem linha de base"; o custo omite a linha', () => {
    render(<Transversais totais={cap.total} tetoSegundos={TETO} />)
    const itens = screen.getAllByTestId('variacao-transversal')
    expect(itens).toHaveLength(3)
    itens.forEach((i) => expect(within(i).getByText('Sem linha de base')).toBeInTheDocument())
  })

  it('custo por entrega fica em "sem dado ainda", sem número, mesmo com a base', () => {
    render(<Transversais totais={cap.total} base={cap.base} tetoSegundos={TETO} />)
    const custo = card('Custo por entrega')
    expect(custo).toHaveTextContent('sem dado ainda')
    expect(custo).not.toHaveTextContent(/\d/)
    expect(custo).not.toHaveTextContent('linha de base')
  })

  it('percentual nulo no total vira "sem dado ainda"', () => {
    render(
      <Transversais
        totais={{ ...cap.total, coberturaPct: null }}
        base={cap.base}
        tetoSegundos={TETO}
      />,
    )
    expect(card('Cobertura do apontamento')).toHaveTextContent('sem dado ainda')
  })

  it('a legenda da cobertura segue o teto recebido, não um valor fixo', () => {
    render(<Transversais totais={cap.total} base={cap.base} tetoSegundos={28800} />)
    const legenda = card('Cobertura do apontamento')
    expect(legenda).toHaveTextContent(
      'Contam as horas apontadas até 8 h 00 por dia útil, só em dias úteis.',
    )
    expect(legenda).not.toHaveTextContent('8 h 48')
  })
})
