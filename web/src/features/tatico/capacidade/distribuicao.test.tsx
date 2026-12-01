import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { gerarCapacidadeMock } from '@metricas-dspd/mock'
import { Distribuicao } from './Distribuicao'
import { Transversais } from './Transversais'
import {
  COMO_LER,
  COR_CATEGORIA,
  LEGENDA_ADMINISTRATIVO,
  ROTULO_CATEGORIA,
  TIPOS_ADMINISTRATIVO,
} from './textos'

// Lista fechada de capacidade-categorias.json (develop do back, versão 2026-11-29-v3): regras com categoria administrativo.
const TIPOS_DA_BK1B = ['Gestão', 'Status report', 'Sprint']

const dto = gerarCapacidadeMock({ hoje: '2026-11-15T12:00:00-03:00' })
const inv = dto.businessmap.investimento
const totais = dto.businessmap.capacidade.total

describe('Distribuicao (F2c)', () => {
  const verComoTabela = () =>
    userEvent.click(screen.getByRole('button', { name: 'Ver como tabela' }))

  it('abre no visual (barra de 22 px, uma linha por categoria com trilho de 9 px), sem a tabela', () => {
    render(<Distribuicao investimento={inv} />)
    expect(
      screen.getByRole('heading', { name: 'Distribuição nas 9 categorias de investimento' }),
    ).toBeInTheDocument()
    const faixas = screen.getAllByTestId('faixa-categoria')
    expect(faixas).toHaveLength(inv.categorias.length)
    expect(screen.getAllByTestId('linha-barra')).toHaveLength(inv.categorias.length)
    expect(screen.getByRole('img', { name: /distribuição proporcional/i })).toHaveClass('h-[22px]')
    expect(document.querySelector('.h-\\[9px\\]')).not.toBeNull()
    expect(screen.queryByRole('table')).toBeNull()
    expect(screen.getByRole('button', { name: 'Ver como tabela' })).toBeInTheDocument()
  })

  it('paleta única: faixa e trilho usam COR_CATEGORIA, a mesma do Placar', () => {
    render(<Distribuicao investimento={inv} />)
    const ordem = inv.categorias.map((c) => c.categoria)
    const cores = screen.getAllByTestId('faixa-categoria').map((f) => f.style.background)
    const esperadas = [
      ...ordem.filter((id) => id !== 'nao-classificado' && id !== 'sustentacao'),
      ...ordem.filter((id) => id === 'nao-classificado'),
    ].map((id) => COR_CATEGORIA[id])
    const hexParaRgb = (h: string) =>
      `rgb(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(', ')})`
    expect(cores).toEqual(esperadas.map(hexParaRgb))
    // Os 10 hex do protótipo, na ordem dos nomes (Evolução ... Não classificado).
    expect(Object.values(COR_CATEGORIA)).toEqual([
      '#212492',
      '#127a70',
      '#6a4c93',
      '#8c564b',
      '#c0392b',
      '#2b8cc4',
      '#4f7a16',
      '#b7791f',
      '#6b7280',
      '#c8ccd2',
    ])
    const trilhos = screen.getAllByTestId('trilho-preenchimento').map((f) => f.style.background)
    const ordemLinhas = [
      ...ordem.filter((id) => id !== 'nao-classificado' && id !== 'sustentacao'),
      ...ordem.filter((id) => id === 'nao-classificado'),
    ]
    expect(trilhos).toEqual(ordemLinhas.map((id) => hexParaRgb(COR_CATEGORIA[id])))
  })

  it('cada linha traz "x h · seta p.p. vs. base" com a seta do sinal', () => {
    const alterado = {
      ...inv,
      categorias: inv.categorias.map((c, i) => ({
        ...c,
        variacaoPp: i === 0 ? 1.5 : i === 1 ? -2 : i === 2 ? 0.3 : i === 3 ? -0.4 : 0,
      })),
    }
    render(<Distribuicao investimento={alterado} />)
    const linhas = screen.getAllByTestId('linha-barra')
    const por = (id: string) =>
      linhas.find((l) =>
        l.textContent.includes(ROTULO_CATEGORIA[id as keyof typeof ROTULO_CATEGORIA]),
      )!
    expect(por(alterado.categorias[0]!.categoria)).toHaveTextContent(
      /\d+,\d h · ▲ \+1,5 p\.p\. vs\. base/,
    )
    expect(por(alterado.categorias[1]!.categoria)).toHaveTextContent(/h · ▼ -2 p\.p\. vs\. base/)
    expect(por(alterado.categorias[2]!.categoria)).toHaveTextContent(/h · ═ 0,3 p\.p\. vs\. base/)
    expect(por(alterado.categorias[3]!.categoria)).toHaveTextContent(/h · ═ -0,4 p\.p\. vs\. base/)
    expect(por(alterado.categorias[4]!.categoria)).toHaveTextContent(/h · ═ 0 p\.p\. vs\. base/)
  })

  it('o limiar de 0,5 p.p. é fechado nas duas pontas: +0,5 vira ▲ com sinal e -0,5 vira ▼ (K-1004 A3)', () => {
    const alterado = {
      ...inv,
      categorias: inv.categorias.map((c, i) => ({
        ...c,
        variacaoPp: i === 0 ? 0.5 : i === 1 ? -0.5 : i === 2 ? 0.49 : 0,
      })),
    }
    render(<Distribuicao investimento={alterado} />)
    const linhas = screen.getAllByTestId('linha-barra')
    const por = (i: number) =>
      linhas.find((l) =>
        l.textContent.includes(ROTULO_CATEGORIA[alterado.categorias[i]!.categoria]),
      )!
    expect(por(0)).toHaveTextContent(/h · ▲ \+0,5 p\.p\. vs\. base/)
    expect(por(1)).toHaveTextContent(/h · ▼ -0,5 p\.p\. vs\. base/)
    expect(por(2)).toHaveTextContent(/h · ═ 0,5 p\.p\. vs\. base/)
  })

  it('a nota da Sustentação vem logo depois do Regulatório pelo id, mesmo com a ordem do DTO mudada (K-1004 A4)', () => {
    const [reg] = inv.categorias.filter((c) => c.categoria === 'regulatorio')
    const resto = inv.categorias.filter((c) => c.categoria !== 'regulatorio')
    const alterado = { ...inv, categorias: [reg!, ...resto] }
    render(<Distribuicao investimento={alterado} />)
    const itens = [...screen.getByTestId('nota-sem-horas').parentElement!.children]
    expect(itens.indexOf(screen.getByTestId('nota-sem-horas'))).toBe(1)
    expect(itens[0]).toHaveTextContent('Regulatório')
  })

  it('trilho na escala do protótipo (50% enche) e nota da Sustentação na 5ª posição', () => {
    const alterado = {
      ...inv,
      categorias: inv.categorias.map((c, i) =>
        i === 0 ? { ...c, pct: 20 } : i === 1 ? { ...c, pct: 60 } : c,
      ),
    }
    render(<Distribuicao investimento={alterado} />)
    const trilhos = screen.getAllByTestId('trilho-preenchimento')
    expect(trilhos[0]!.style.width).toBe('40%')
    expect(trilhos[1]!.style.width).toBe('100%')
    const itens = [...screen.getByTestId('nota-sem-horas').parentElement!.children]
    expect(itens.indexOf(screen.getByTestId('nota-sem-horas'))).toBe(4)
  })

  it('tabela equivalente fica recolhida e, em Ver como tabela, tem uma linha por categoria com Não classificado por último', async () => {
    render(<Distribuicao investimento={inv} />)
    await verComoTabela()
    const linhas = screen.getAllByTestId('linha-categoria')
    expect(linhas).toHaveLength(inv.categorias.length)
    expect(screen.queryAllByTestId('faixa-categoria')).toHaveLength(0)
    expect(within(linhas[linhas.length - 1]!).getByRole('rowheader')).toHaveTextContent(
      'Não classificado',
    )
    expect(within(linhas[0]!).getAllByRole('cell')[1]).toHaveTextContent(/\d+,\d h/)
    await userEvent.click(screen.getByRole('button', { name: 'Ver como gráfico' }))
    expect(screen.getAllByTestId('faixa-categoria')).toHaveLength(inv.categorias.length)
  })

  it('Sustentação sempre presente, sem barra, sem % e com o texto da fonte (FK1, E1.177)', async () => {
    render(<Distribuicao investimento={inv} />)
    expect(screen.getByTestId('nota-sem-horas')).toHaveTextContent(
      'Sem horas: Sustentação vem do Acelerato',
    )
    await verComoTabela()
    const linha = screen.getByTestId('linha-sem-horas')
    expect(within(linha).getByRole('rowheader')).toHaveTextContent('Sustentação')
    expect(linha).toHaveTextContent('Sem horas: Sustentação vem do Acelerato')
    expect(linha).not.toHaveTextContent('%')
    expect(linha.querySelector('[data-testid="barra-celula"], [role="img"]')).toBeNull()
  })

  it('mesmo se a categoria sustentacao vier no DTO, a linha não ganha faixa nem %', () => {
    const base = inv.categorias[0]!
    const alterado = {
      ...inv,
      categorias: [...inv.categorias, { ...base, categoria: 'sustentacao' as const, pct: 0 }],
    }
    render(<Distribuicao investimento={alterado} />)
    expect(screen.getAllByTestId('nota-sem-horas')).toHaveLength(1)
    expect(screen.getAllByTestId('faixa-categoria')).toHaveLength(inv.categorias.length)
    expect(screen.getAllByTestId('linha-barra')).toHaveLength(inv.categorias.length)
  })

  it('legenda do Administrativo e Como ler dizem a regra da BK1b, com tipos da lista e sem pessoa nem meta (FK2)', () => {
    render(<Distribuicao investimento={inv} />)
    const linha = screen
      .getAllByTestId('linha-barra')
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
    render(<Transversais totais={totais} tetoSegundos={31680} />)
    const custo = screen.getByText('Custo por entrega').closest('div')!
    expect(custo).toHaveTextContent('sem dado ainda')
    expect(custo).not.toHaveTextContent(/\d/)
    expect(screen.getByText('Cobertura do apontamento')).toBeInTheDocument()
    expect(screen.getByText('Indisponibilidade')).toBeInTheDocument()
  })
})
