import { render, screen, within } from '@testing-library/react'
import { gerarCapacidadeMockV2 } from '@metricas-dspd/mock'
import { semOpcionaisV2 } from '@/test/semOpcionaisV2'
import { describe, expect, it } from 'vitest'
import { Governanca } from './Governanca'
import { COR_CATEGORIA } from './textos'

const HOJE = '2026-11-15T12:00:00-03:00'
const gov = () => gerarCapacidadeMockV2({ hoje: HOJE }).businessmap.investimento.governanca

describe('119 GV-F: Governança × finalidade (E1.257)', () => {
  it('a coluna do Unidesk não mostra número e a Sustentação vem do DTO como as demais categorias (v2)', () => {
    render(<Governanca governanca={gov()} />)
    const linhas = screen.getAllByTestId('linha-governanca')
    linhas.forEach((l, i) => {
      const [melhoria, , propria] = within(l).getAllByRole('cell')
      if (i < 4) {
        expect(melhoria).toHaveTextContent('sem dado ainda')
        expect(propria).toHaveTextContent('—')
      } else {
        expect(melhoria).toHaveTextContent('—')
      }
    })
    expect(screen.queryByTestId('linha-governanca-sustentacao')).toBeNull()
    expect(screen.queryByText('vem do Acelerato')).toBeNull()
    const sust = screen.getByRole('rowheader', { name: 'Sustentação' }).closest('tr')!
    const [sMelhoria, sProjeto, , sTotal] = within(sust).getAllByRole('cell')
    expect(sMelhoria).toHaveTextContent('—')
    expect(sMelhoria).not.toHaveTextContent('sem dado ainda')
    expect(sProjeto).toHaveTextContent('—')
    expect(sTotal).toHaveTextContent(/\d+,\d h/)
  })

  it('P8: colunas na ordem do protótipo, projeto grande como Projeto (quadro 35) e Total sem dado ainda', () => {
    render(<Governanca governanca={gov()} />)
    const tabela = screen.getAllByRole('table')[0]!
    expect(
      within(tabela)
        .getAllByRole('columnheader')
        .map((h) => h.textContent),
    ).toEqual([
      'Categoria de investimento',
      'Melhoria ≤100 h (Unidesk)',
      'Projeto (quadro 35)',
      'Categoria própria',
      'Total',
    ])
    const total = screen.getByTestId('linha-governanca-total')
    expect(within(total).getByRole('rowheader', { name: 'Total' })).toBeInTheDocument()
    for (const c of within(total).getAllByRole('cell'))
      expect(c).toHaveTextContent('sem dado ainda')
    const primeira = screen.getAllByTestId('linha-governanca')[0]!
    const bolinha = primeira.querySelector('i[aria-hidden="true"]') as HTMLElement
    expect(bolinha).not.toBeNull()
    expect(bolinha.style.background).toBe('rgb(33, 36, 146)') // COR_CATEGORIA['evolucao-negocio'] #212492 (paleta da P2 final)
    const sust = screen.getByRole('rowheader', { name: 'Sustentação' })
    expect((sust.querySelector('i') as HTMLElement).style.background).toBe('rgb(192, 57, 43)')
  })

  it('E1.570: cada valor cai na coluna certa e a Sustentação é a 5ª linha, depois de Regulatório', () => {
    render(<Governanca governanca={gov()} />)
    const celulas = (nome: string) =>
      within(screen.getByRole('rowheader', { name: nome }).closest('tr')!)
        .getAllByRole('cell')
        .map((c) => c.textContent)
    // colunas: Melhoria, Projeto, Categoria própria, Total
    expect(celulas('Evolução de negócio')).toEqual(['sem dado ainda', '144,4 h', '—', '222,6 h'])
    expect(celulas('Regulatório')).toEqual(['sem dado ainda', '16,7 h', '—', '54,3 h'])
    expect(celulas('Sustentação')).toEqual(['—', '—', '30,6 h', '30,6 h'])
    expect(celulas('Consultoria')).toEqual(['—', '—', '18,9 h', '18,9 h'])
    expect(celulas('Administrativo')).toEqual(['—', '—', '29,4 h', '29,4 h'])
    expect(celulas('Não classificado')).toEqual(['—', '—', '—', '18,9 h'])
    const nomes = screen
      .getAllByRole('rowheader')
      .map((h) => h.textContent)
      .slice(0, 6)
    expect(nomes[3]).toBe('Regulatório')
    expect(nomes[4]).toBe('Sustentação')
    expect(nomes[5]).toBe('Consultoria')
  })

  it('QA A2: a bolinha de cada linha usa a cor da categoria (COR_CATEGORIA)', () => {
    render(<Governanca governanca={gov()} />)
    const cor = (nome: string) =>
      (screen.getByRole('rowheader', { name: nome }).querySelector('i') as HTMLElement).style
        .background
    const esperado = (hex: string) => {
      const el = document.createElement('i')
      el.style.background = hex
      return el.style.background
    }
    expect(cor('Evolução de negócio')).toBe(esperado(COR_CATEGORIA['evolucao-negocio']))
    expect(cor('Sustentação')).toBe(esperado(COR_CATEGORIA.sustentacao))
    expect(cor('Evolução de negócio')).not.toBe(cor('Sustentação'))
  })

  it('E1.591: sem a linha Regulatório, a Sustentação continua presente, logo depois das finalidades presentes', () => {
    const g = gov()!
    const sem = { ...g, linhas: g.linhas.filter((l) => l.categoria !== 'regulatorio') }
    render(<Governanca governanca={sem} />)
    const nomes = screen.getAllByRole('rowheader').map((h) => h.textContent)
    expect(nomes.slice(0, 5)).toEqual([
      'Evolução de negócio',
      'Saúde tecnológica',
      'Eficiência de engenharia',
      'Sustentação',
      'Consultoria',
    ])
  })

  it('mostra traço onde o dado é nulo e tem cabeçalhos de coluna e de linha', () => {
    render(<Governanca governanca={gov()} />)
    const tabela = screen.getAllByRole('table')[0]!
    expect(within(tabela).getAllByRole('columnheader')).toHaveLength(5)
    expect(screen.getAllByText('—').length).toBeGreaterThan(0)
    expect(screen.getAllByRole('rowheader').length).toBeGreaterThan(1)
  })

  it('A2: a tabela fica em região com rolagem lateral e foco por teclado', () => {
    render(<Governanca governanca={gov()} />)
    const regiao = screen.getByTestId('governanca-rolagem')
    expect(regiao).toHaveAttribute('role', 'region')
    expect(regiao).toHaveAttribute('tabindex', '0')
    expect(regiao.className).toContain('overflow-x-auto')
    expect(within(regiao).getAllByRole('table')).toHaveLength(1)
  })

  it('a frase aparece só com semProjetoSegundos maior que zero', () => {
    const g = gov()!
    const { rerender } = render(<Governanca governanca={{ ...g, semProjetoSegundos: 7200 }} />)
    expect(screen.getByTestId('governanca-sem-projeto')).toHaveTextContent(
      '2 h sem projeto no quadro 35',
    )
    rerender(<Governanca governanca={{ ...g, semProjetoSegundos: 0 }} />)
    expect(screen.queryByTestId('governanca-sem-projeto')).toBeNull()
  })

  it('GV-F2 (E1.351): a prova real aparece rotulada, com título, marca em texto e fora do Total', () => {
    const g = gov()!
    render(
      <Governanca
        governanca={{
          ...g,
          provaReal: {
            limiteSegundos: 360000,
            projetos: [
              {
                cardId: '1001',
                titulo: 'Projeto Aurora',
                segundosMes: 7200,
                segundosAcumulados: 288000,
                abaixoDoLimite: true,
              },
              {
                cardId: '1002',
                segundosMes: 3600,
                segundosAcumulados: 360000,
                abaixoDoLimite: false,
              },
            ],
          },
        }}
      />,
    )
    const prova = screen.getByTestId('prova-real')
    expect(within(prova).getByText('Prova, só comparação')).toBeInTheDocument()
    const linhas = within(prova).getAllByTestId('linha-prova-real')
    expect(linhas).toHaveLength(2)
    expect(
      within(linhas[0]!).getByRole('rowheader', { name: 'Projeto Aurora' }),
    ).toBeInTheDocument()
    expect(linhas[0]).toHaveTextContent('menos de 100 h acumuladas')
    expect(linhas[1]).toHaveTextContent('Projeto 1002')
    expect(linhas[1]).toHaveTextContent('100 h acumuladas ou mais')
    expect(linhas[1]).not.toHaveTextContent('menos de 100 h')
    for (const l of screen.getAllByTestId('linha-governanca')) {
      expect(l).not.toHaveTextContent('menos de 100 h')
    }
  })

  it('GV-F2 (A1): o limite da marca vem de limiteSegundos, não de um 100 h fixo', () => {
    const g = gov()!
    render(
      <Governanca
        governanca={{
          ...g,
          provaReal: {
            limiteSegundos: 72000,
            projetos: [
              { cardId: '1', segundosMes: 3600, segundosAcumulados: 3600, abaixoDoLimite: true },
              { cardId: '2', segundosMes: 3600, segundosAcumulados: 72000, abaixoDoLimite: false },
            ],
          },
        }}
      />,
    )
    const linhas = screen.getAllByTestId('linha-prova-real')
    expect(linhas[0]).toHaveTextContent('menos de 20 h acumuladas')
    expect(linhas[1]).toHaveTextContent('20 h acumuladas ou mais')
    expect(screen.getByTestId('prova-real')).not.toHaveTextContent('100 h')
  })

  it('GV-F2: sem provaReal, nenhuma prova aparece', () => {
    const { provaReal: _fora, ...semProva } = gov()!
    render(<Governanca governanca={semProva} />)
    expect(screen.queryByTestId('prova-real')).toBeNull()
  })

  it('GV-F2 (A2): com provaReal sem projetos, a seção da prova não aparece', () => {
    const g = gov()!
    render(
      <Governanca governanca={{ ...g, provaReal: { limiteSegundos: 360000, projetos: [] } }} />,
    )
    expect(screen.queryByTestId('prova-real')).toBeNull()
    expect(screen.queryByText('Prova, só comparação')).toBeNull()
    expect(screen.getAllByRole('table')).toHaveLength(1)
  })

  it('sem governanca, o bloco mostra sem dado ainda e nenhuma tabela', () => {
    const r = semOpcionaisV2(gerarCapacidadeMockV2({ hoje: HOJE }))
    render(<Governanca governanca={r.businessmap.investimento.governanca} />)
    expect(screen.getByTestId('governanca-sem-dado')).toHaveTextContent('sem dado ainda')
    expect(screen.queryByRole('table')).toBeNull()
  })
})
