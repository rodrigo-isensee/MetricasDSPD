import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { IndicadorPlacarBusinessMap } from '@metricas-dspd/contratos'
import { gerarCapacidadeMockV2 } from '@metricas-dspd/mock'
import { Transversais } from './Transversais'
import { formatarValor } from './formatarUnidade'

const cap = gerarCapacidadeMockV2({ hoje: '2026-11-15T12:00:00-03:00' }).businessmap.capacidade
const TETO = 31680
const placar = gerarCapacidadeMockV2({ hoje: '2026-11-15T12:00:00-03:00' }).businessmap.placar
const indCusto = placar.linhas
  .flatMap((l) => l.indicadores)
  .find((i) => i.id === 'custo-por-entrega') as IndicadorPlacarBusinessMap
const normal = (t: string) => t.replace(/\s/g, ' ')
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

  it('custo por entrega sem indicador fica em "sem dado ainda", sem número, mesmo com a base', () => {
    render(<Transversais totais={cap.total} base={cap.base} tetoSegundos={TETO} />)
    const custo = card('Custo por entrega')
    expect(custo).toHaveTextContent('sem dado ainda')
    expect(custo).not.toHaveTextContent(/\d/)
    expect(custo).not.toHaveTextContent('linha de base')
  })

  it('custo por entrega mostra o mesmo valor e a mesma base do indicador do Placar, sem variação em p.p.', () => {
    render(<Transversais totais={cap.total} base={cap.base} tetoSegundos={TETO} custo={indCusto} />)
    const custo = card('Custo por entrega')
    expect(normal(screen.getByTestId('valor-custo').textContent)).toBe(
      normal(formatarValor('reais', indCusto.atual as number)),
    )
    expect(normal(custo.textContent)).toContain(
      `base: ${normal(formatarValor('reais', indCusto.base as number))}`,
    )
    expect(custo).not.toHaveTextContent('p.p.')
    expect(screen.getAllByTestId('variacao-transversal')).toHaveLength(3)
  })

  it.each([
    ['semDado', { ...indCusto, semDado: true }, false],
    ['atual nulo', { ...indCusto, atual: null }, true],
  ])('custo por entrega com %s mostra "sem dado ainda" e nunca 0', (_n, ind, mostraBase) => {
    render(
      <Transversais
        totais={cap.total}
        base={cap.base}
        tetoSegundos={TETO}
        custo={ind as IndicadorPlacarBusinessMap}
      />,
    )
    const valor = screen.getByTestId('valor-custo')
    expect(valor).toHaveTextContent('sem dado ainda')
    expect(valor).not.toHaveTextContent(/\d/)
    expect(valor.className).toContain('text-sm')
    // como o Placar: só `semDado` esconde a base; valor nulo sem `semDado` ainda a mostra
    if (mostraBase) expect(card('Custo por entrega')).toHaveTextContent('base:')
    else expect(card('Custo por entrega')).not.toHaveTextContent('base:')
  })

  it('custo por entrega sem base diz "sem linha de base" e mostra o aviso quando vem', () => {
    render(
      <Transversais
        totais={cap.total}
        tetoSegundos={TETO}
        custo={
          {
            ...indCusto,
            base: null,
            amostraPequena: true,
            aviso: 'Amostra pequena: 7 entregas (mínimo 20).',
          } as IndicadorPlacarBusinessMap
        }
      />,
    )
    const custo = card('Custo por entrega')
    expect(custo).toHaveTextContent('base: sem linha de base')
    expect(screen.getByTestId('aviso-custo')).toHaveTextContent('Amostra pequena: 7 entregas')
  })

  it('sem aviso no indicador, o cartão não mostra aviso-custo', () => {
    render(
      <Transversais totais={cap.total} tetoSegundos={TETO} custo={{ ...indCusto, aviso: null }} />,
    )
    expect(screen.queryByTestId('aviso-custo')).not.toBeInTheDocument()
  })

  it('semDado com aviso preenchido não mostra aviso-custo', () => {
    render(
      <Transversais
        totais={cap.total}
        tetoSegundos={TETO}
        custo={
          {
            ...indCusto,
            semDado: true,
            aviso: 'Amostra pequena: 3 entregas (mínimo 20).',
          } as unknown as IndicadorPlacarBusinessMap
        }
      />,
    )
    expect(screen.queryByTestId('aviso-custo')).not.toBeInTheDocument()
  })

  it('valor nulo com aviso mostra "sem dado ainda", a base e o aviso, como o Placar', () => {
    render(
      <Transversais
        totais={cap.total}
        tetoSegundos={TETO}
        custo={
          {
            ...indCusto,
            atual: null,
            semDado: false,
            aviso: 'Amostra pequena: 3 entregas (mínimo 20).',
          } as IndicadorPlacarBusinessMap
        }
      />,
    )
    expect(screen.getByTestId('valor-custo')).toHaveTextContent('sem dado ainda')
    expect(card('Custo por entrega')).toHaveTextContent('base:')
    expect(screen.getByTestId('aviso-custo')).toHaveTextContent('Amostra pequena: 3 entregas')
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
