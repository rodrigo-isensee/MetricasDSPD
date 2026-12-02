import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { GraficoLinhas } from './GraficoLinhas'

const meses = [
  { mes: '2026-09', parcial: false },
  { mes: '2026-10', parcial: false, criterio: 'Nova regra de ausência' },
  { mes: '2026-11', parcial: true },
]
const series = [{ id: 'a', rotulo: 'Disponibilidade', cor: '#4f46e5', valores: [90, null, 95] }]

const montar = () =>
  render(
    <GraficoLinhas
      titulo="Gráfico de teste"
      tabela="Tabela de teste"
      meses={meses}
      series={series}
      eixo={{ min: 80, max: 100 }}
      testid="g"
    />,
  )

describe('GraficoLinhas (F2d)', () => {
  it('desenha o gráfico com nome e a tabela equivalente com uma linha por mês', () => {
    montar()
    expect(screen.getByRole('img', { name: 'Gráfico de teste' })).toBeInTheDocument()
    expect(screen.getAllByTestId('linha-mes')).toHaveLength(3)
  })

  it('marca a mudança de critério só no mês da versão, no gráfico e na tabela', () => {
    montar()
    expect(screen.getAllByTestId('marca-criterio')).toHaveLength(1)
    const linhas = screen.getAllByTestId('linha-mes')
    expect(linhas[1]).toHaveTextContent('Nova regra de ausência')
    expect(linhas[0]).not.toHaveTextContent('Mudança de critério')
  })

  it('marca o mês parcial e mostra sem dado ainda onde o valor é nulo', () => {
    montar()
    const linhas = screen.getAllByTestId('linha-mes')
    expect(linhas[2]).toHaveTextContent('mês parcial')
    expect(within(linhas[1]!).getAllByRole('cell')[0]).toHaveTextContent('sem dado ainda')
  })

  it('põe o asterisco só no rótulo do mês parcial dentro do SVG', () => {
    montar()
    const rotulos = screen.getByRole('img', { name: 'Gráfico de teste' }).querySelectorAll('text')
    const comAsterisco = Array.from(rotulos).filter((t) => t.textContent.endsWith('*'))
    expect(comAsterisco).toHaveLength(1)
    expect(comAsterisco[0]).toHaveTextContent(/2026\*$/)
  })

  it('com um mês só, desenha o gráfico e a tabela com uma linha', () => {
    render(
      <GraficoLinhas
        titulo="Um mês"
        tabela="Tabela de um mês"
        meses={[{ mes: '2026-11', parcial: false }]}
        series={[{ id: 'a', rotulo: 'Disponibilidade', cor: '#4f46e5', valores: [90] }]}
        eixo={{ min: 80, max: 100 }}
        testid="g1"
      />,
    )
    expect(screen.getByRole('img', { name: 'Um mês' })).toBeInTheDocument()
    expect(screen.getAllByTestId('linha-mes')).toHaveLength(1)
  })

  it('liga com traço contínuo dois meses seguidos com valor e deixa o mês sem dado fora', () => {
    const { container } = render(
      <GraficoLinhas
        titulo="Dois meses"
        tabela="Tabela de dois meses"
        meses={meses}
        series={[{ id: 'a', rotulo: 'Disponibilidade', cor: '#4f46e5', valores: [90, 92, null] }]}
        eixo={{ min: 80, max: 100 }}
        testid="g2"
      />,
    )
    const d = container.querySelector('path')?.getAttribute('d') ?? ''
    expect(d).toMatch(/^M[\d.]+,[\d.]+ L[\d.]+,[\d.]+$/)
  })

  it('desenha 5 marcas no eixo, de 80 a 100', () => {
    montar()
    const svg = screen.getByRole('img', { name: 'Gráfico de teste' })
    const marcas = Array.from(svg.querySelectorAll('text'))
      .map((t) => t.textContent)
      .filter((t) => t.includes('%'))
    expect(marcas).toHaveLength(5)
    expect(marcas[0]).toMatch(/80/)
    expect(marcas[4]).toMatch(/100/)
  })

  it('a legenda traz a amostra de cada série com o mesmo traço da linha do gráfico', () => {
    const duas = [
      ...series,
      { id: 'b', rotulo: 'Cobertura', cor: '#ea580c', valores: [85, 86, 87] },
    ]
    const { container } = render(
      <GraficoLinhas
        titulo="Gráfico de teste"
        tabela="Tabela de teste"
        meses={meses}
        series={duas}
        eixo={{ min: 80, max: 100 }}
        testid="g3"
      />,
    )
    const amostras = screen.getAllByTestId('amostra-serie')
    expect(amostras).toHaveLength(2)
    const tracoLegenda = amostras.map((a) =>
      a.querySelector('line')?.getAttribute('stroke-dasharray'),
    )
    const tracoGrafico = Array.from(container.querySelectorAll('svg[role="img"] path')).map((p) =>
      p.getAttribute('stroke-dasharray'),
    )
    expect(tracoLegenda).toEqual(tracoGrafico)
    expect(tracoLegenda[0]).not.toBe(tracoLegenda[1])
    // K-1006 A1: a cor da amostra da legenda é a da linha de cada série.
    const corLegenda = amostras.map((a) => a.querySelector('line')?.getAttribute('stroke'))
    const corGrafico = Array.from(container.querySelectorAll('svg[role="img"] path')).map((p) =>
      p.getAttribute('stroke'),
    )
    expect(corLegenda).toEqual(corGrafico)
    expect(corLegenda).toEqual([duas[0]!.cor, duas[1]!.cor])
  })

  it('deixa a tabela equivalente recolhida atrás de Ver como tabela', () => {
    montar()
    const detalhes = screen.getByTestId<HTMLDetailsElement>('tabela-recolhida')
    expect(detalhes.open).toBe(false)
    expect(within(detalhes).getByText('Ver como tabela')).toBeInTheDocument()
  })

  describe('eixo que cresce', () => {
    const desenhar = (valores: (number | null)[]) =>
      render(
        <GraficoLinhas
          titulo="Eixo"
          tabela="Tabela do eixo"
          meses={[
            { mes: '2026-09', parcial: false },
            { mes: '2026-10', parcial: false },
          ]}
          series={[{ id: 'a', rotulo: 'Uso', cor: '#4f46e5', valores }]}
          eixo={{ min: 0, max: 80 }}
          testid="g"
        />,
      )
    const rotulosEixo = () =>
      Array.from(screen.getByRole('img', { name: 'Eixo' }).querySelectorAll('text'))
        .map((t) => t.textContent)
        .filter((t) => t.includes('%'))
    const ys = () =>
      Array.from(screen.getByRole('img', { name: 'Eixo' }).querySelectorAll('circle')).map((c) =>
        Number(c.getAttribute('cy')),
      )

    it('sem valor acima de 80 o eixo fica de 0 a 80', () => {
      desenhar([40, 80])
      const r = rotulosEixo()
      expect(r).toHaveLength(5)
      expect(r[0]).toMatch(/^0/)
      expect(r[4]).toMatch(/^80/)
    })

    it('com 95 o topo cobre 95 e a linha não é cortada', () => {
      desenhar([40, 95])
      const r = rotulosEixo()
      expect(r[4]).toMatch(/^100/)
      const [y40, y95] = ys() as [number, number]
      expect(y95).toBeGreaterThan(12)
      expect(y95).toBeLessThan(y40)
      // 95 fica abaixo do topo (100), não colado nele
      expect(y95).not.toBe(12)
    })
  })
})
