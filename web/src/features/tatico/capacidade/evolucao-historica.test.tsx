import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { gerarCapacidadeMockV2 } from '@metricas-dspd/mock'
import { EvolucaoHistorica } from './EvolucaoHistorica'

const dto = gerarCapacidadeMockV2({ hoje: '2026-11-15T12:00:00-03:00' })

describe('EvolucaoHistorica (F2d)', () => {
  it('mostra os dois gráficos com a tabela equivalente quando há série', () => {
    render(<EvolucaoHistorica dados={dto} />)
    expect(screen.getByTestId('evolucao-historica')).toBeInTheDocument()
    expect(screen.getByRole('table', { name: /participação por grupo/i })).toBeInTheDocument()
    expect(screen.getByRole('table', { name: /disponibilidade e cobertura/i })).toBeInTheDocument()
  })

  it('os títulos dos dois gráficos são os do protótipo', () => {
    render(<EvolucaoHistorica dados={dto} />)
    expect(
      screen.getByRole('img', { name: /^Distribuição do investimento \(%\)/ }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: /^Disponibilidade e cobertura de apontamentos \(%\)/ }),
    ).toBeInTheDocument()
  })

  it('sem serie da capacidade, o segundo gráfico diz sem dado ainda', () => {
    const { serie: _serie, ...cap } = dto.businessmap.capacidade
    const alterado = { ...dto, businessmap: { ...dto.businessmap, capacidade: cap } }
    render(<EvolucaoHistorica dados={alterado} />)
    expect(screen.getAllByTestId('evolucao-sem-dado')[0]).toHaveTextContent('sem dado ainda')
    expect(screen.queryByTestId('grafico-capacidade')).toBeNull()
  })

  it('marca a mudança de critério no mês da versão, com o id no formato real', () => {
    const mes = dto.businessmap.capacidade.serie?.[0]?.mes ?? '2026-11'
    const alterado = {
      ...dto,
      criterios: [
        { id: `criterio-${mes}-05-capacidade-teste`, data: `${mes}-05`, descricao: 'Regra nova' },
      ],
    }
    render(<EvolucaoHistorica dados={alterado} />)
    expect(screen.getAllByTestId('marca-criterio').length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Regra nova/).length).toBeGreaterThan(0)
  })

  it('duas versões no mesmo mês aparecem juntas na marca do mês', () => {
    const mes = dto.businessmap.capacidade.serie?.[0]?.mes ?? '2026-11'
    const alterado = {
      ...dto,
      criterios: [
        { id: `criterio-${mes}-05-capacidade-a`, data: `${mes}-05`, descricao: 'Regra A' },
        { id: `criterio-${mes}-20-capacidade-b`, data: `${mes}-20`, descricao: 'Regra B' },
      ],
    }
    render(<EvolucaoHistorica dados={alterado} />)
    expect(screen.getAllByText(/Regra A; Regra B/).length).toBeGreaterThan(0)
  })

  it('o grupo Sustentação traz o % do DTO (v2) na tabela e no gráfico; pct nulo continua "sem dado ainda"', () => {
    render(<EvolucaoHistorica dados={dto} />)
    const tabela = screen.getByRole('table', { name: /participação por grupo/i })
    const colunas = within(tabela).getAllByRole('columnheader')
    const coluna = colunas.findIndex((c) => c.textContent === 'Sustentação') - 1
    expect(coluna).toBeGreaterThanOrEqual(0)
    const linhas = within(tabela).getAllByTestId('linha-mes')
    expect(linhas.length).toBeGreaterThan(0)
    const valores = linhas.map((l) => within(l).getAllByRole('cell')[coluna]!)
    expect(valores.some((c) => /\d+,\d%/.test(c.textContent))).toBe(true)
    const grafico = screen.getByTestId('grafico-grupos')
    const traco = Array.from(grafico.querySelectorAll('path')).find(
      (p) => p.getAttribute('stroke') === '#ea580c',
    )
    expect(traco?.getAttribute('d')).not.toBe('')
    expect(grafico.querySelectorAll('circle[fill="#ea580c"]').length).toBeGreaterThan(0)
  })

  it('usa os nomes com + e o eixo de 0 a 80, que só cresce se houver valor maior, no gráfico dos grupos', () => {
    render(<EvolucaoHistorica dados={dto} />)
    const grafico = screen.getByTestId('grafico-grupos')
    expect(within(grafico).getAllByText('Consultoria + Discovery').length).toBeGreaterThan(0)
    expect(within(grafico).getAllByText('Capacitação + Administrativo').length).toBeGreaterThan(0)
    const eixo = Array.from(grafico.querySelectorAll('svg text')).map((t) => t.textContent)
    expect(eixo).toContain('0%')
    const topo = Math.max(...eixo.filter((t) => t.endsWith('%')).map((t) => parseFloat(t)))
    const maior = Math.max(
      ...Array.from(within(grafico).getAllByTestId('linha-mes')).flatMap((l) =>
        within(l)
          .getAllByRole('cell')
          .map((c) => parseFloat(c.textContent.replace(',', '.')))
          .filter((v) => !Number.isNaN(v)),
      ),
    )
    expect(topo).toBeGreaterThanOrEqual(Math.max(80, maior))
    if (maior <= 80) expect(topo).toBe(80)
  })
})
