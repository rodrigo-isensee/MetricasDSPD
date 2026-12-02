import { render, screen, within } from '@testing-library/react'
import { gerarCapacidadeMockV2 } from '@metricas-dspd/mock'
import { semOpcionaisV2 } from '@/test/semOpcionaisV2'
import type { RespostaCapacidadeV2 } from '@metricas-dspd/contratos'
import { describe, expect, it } from 'vitest'
import { BlocoCapacidade } from './BlocoCapacidade'

const HOJE = '2026-11-15T12:00:00-03:00'

function comTotal(
  dados: RespostaCapacidadeV2,
  mudanca: Record<string, unknown>,
): RespostaCapacidadeV2 {
  const c = structuredClone(dados)
  Object.assign(c.businessmap.capacidade.total, mudanca)
  return c
}

describe('E1.495 P5: bloco Capacidade do protótipo', () => {
  it('abre com o título com a seta e a linha explicativa', () => {
    render(<BlocoCapacidade dados={gerarCapacidadeMockV2({ hoje: HOJE })} />)
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Capacidade: nominal → ausências → disponível',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Ausências são apontadas, mas ficam fora da soma das categorias.'),
    ).toBeInTheDocument()
  })

  it('mostra as seis barras, cada uma com o valor escrito e a cor do protótipo', () => {
    render(<BlocoCapacidade dados={gerarCapacidadeMockV2({ hoje: HOJE })} />)
    const linhas = screen.getAllByTestId('barra-celula')
    expect(linhas.map((l) => within(l).getByRole('term').textContent)).toEqual([
      'Nominal',
      'Ausências',
      'Disponível',
      'Horas extras',
      'Trabalhadas',
      'Apontadas',
    ])
    for (const l of linhas) expect(within(l).getByRole('definition').textContent).toMatch(/h/)
    const cores = linhas.map((l) => within(l).getByTestId('barra-preenchimento').style.background)
    expect(cores[1]).toBe('rgb(154, 163, 175)')
    expect(cores[3]).toBe('rgb(43, 140, 196)')
    expect(cores[5]).toBe('rgb(79, 122, 22)')
    expect(cores[0]).toContain('--cap-indigo')
  })

  it('K-1005: o trilho fica dentro do dd, e o grupo do dl só tem dt e dd como filhos', () => {
    render(<BlocoCapacidade dados={gerarCapacidadeMockV2({ hoje: HOJE })} />)
    for (const l of screen.getAllByTestId('barra-celula')) {
      expect(Array.from(l.children).map((c) => c.tagName)).toEqual(['DT', 'DD'])
      expect(within(l).getByRole('definition')).toContainElement(
        within(l).getByTestId('barra-preenchimento'),
      )
    }
  })

  it('K-1005: com as seis horas zeradas, as seis barras ficam em 0% (nunca NaN%)', () => {
    const base = gerarCapacidadeMockV2({ hoje: HOJE })
    const zero = { nominal: 0, ausencia: 0, disponivel: 0, extras: 0, trabalhadas: 0, apontadas: 0 }
    render(<BlocoCapacidade dados={comTotal(base, zero)} />)
    const larguras = screen.getAllByTestId('barra-preenchimento').map((b) => b.style.width)
    expect(larguras).toEqual(['0%', '0%', '0%', '0%', '0%', '0%'])
  })

  it('usa a mesma escala: a maior barra enche o trilho e as outras ficam proporcionais', () => {
    const base = gerarCapacidadeMockV2({ hoje: HOJE })
    const dados = comTotal(base, {
      nominal: 100 * 3600,
      ausencia: 25 * 3600,
      disponivel: 75 * 3600,
      extras: 0,
      trabalhadas: 50 * 3600,
      apontadas: 10 * 3600,
    })
    render(<BlocoCapacidade dados={dados} />)
    const larguras = screen.getAllByTestId('barra-preenchimento').map((b) => b.style.width)
    expect(larguras).toEqual(['100%', '25%', '75%', '0%', '50%', '10%'])
  })

  it('traz Disponibilidade e Indisponibilidade numa linha só, sem variação contra a base', () => {
    render(<BlocoCapacidade dados={gerarCapacidadeMockV2({ hoje: HOJE })} />)
    const linha = screen.getByTestId('linha-disponibilidade')
    expect(within(linha).getByText('Disponibilidade')).toBeInTheDocument()
    expect(within(linha).getByText('Indisponibilidade')).toBeInTheDocument()
    expect(linha.textContent).toMatch(/Disponibilidade: .+ · Indisponibilidade: /)
    const bloco = screen.getByTestId('bloco-capacidade')
    expect(bloco).not.toHaveTextContent('linha de base')
    expect(bloco).not.toHaveTextContent('p.p.')
  })

  it('sem percentual, a linha mostra "sem dado ainda" no mesmo desenho', () => {
    const base = semOpcionaisV2(gerarCapacidadeMockV2({ hoje: HOJE }))
    render(
      <BlocoCapacidade
        dados={comTotal(base, { disponibilidadePct: null, indisponibilidadePct: null })}
      />,
    )
    expect(screen.getByTestId('linha-disponibilidade').textContent).toBe(
      'Disponibilidade: sem dado ainda · Indisponibilidade: sem dado ainda',
    )
    expect(screen.getAllByTestId('barra-celula')).toHaveLength(6)
  })

  it('avisa as horas fora da vigência só quando há (4b)', () => {
    const base = gerarCapacidadeMockV2({ hoje: HOJE })
    const { unmount } = render(
      <BlocoCapacidade dados={comTotal(base, { apontadasForaDaVigencia: 7200 })} />,
    )
    expect(screen.getByTestId('aviso-fora-vigencia')).toHaveTextContent('2 h apontadas em dias')
    unmount()
    render(<BlocoCapacidade dados={comTotal(base, { apontadasForaDaVigencia: 0 })} />)
    expect(screen.queryByTestId('aviso-fora-vigencia')).not.toBeInTheDocument()
  })
})
