import { render, screen, within } from '@testing-library/react'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ModoTabelaContext } from '../ui'
import { definirFilaImediata } from './filaDeGraficos'
import { Barras, type CategoriaBarra } from '.'

beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

const sistemas = (n: number): CategoriaBarra[] =>
  Array.from({ length: n }, (_, i) => ({ rotulo: `Sistema ${i + 1}`, valores: { n: 100 - i } }))

/** Rótulos do eixo de categorias, na ordem desenhada (cada um leva o nome inteiro em `title`). */
const rotulos = () =>
  [...screen.getByRole('figure').querySelectorAll('text > title')].map((t) => t.textContent)

const SERIE = [{ chave: 'n', rotulo: 'Chamados' }]

function desenhar(categorias: CategoriaBarra[], tabela = false, props = {}) {
  return render(
    <ModoTabelaContext.Provider value={{ modo: tabela ? 'tabela' : 'grafico' }}>
      <Barras
        descricao="Chamados por sistema"
        orientacao="horizontal"
        unidade="chamados"
        semLegenda
        series={SERIE}
        agrupar={{ substantivo: 'sistemas', unidade: 'chamados' }}
        categorias={categorias}
        {...props}
      />
    </ModoTabelaContext.Provider>,
  )
}

describe('Barras com agrupar (10 maiores + Outros)', () => {
  it('com 12 categorias desenha todas, sem Outros e sem frase de corte (CA-1)', () => {
    desenhar(sistemas(12))
    const figura = screen.getByRole('figure')
    expect(within(figura).queryByText(/Outros/)).toBeNull()
    expect(screen.queryByTestId('barras-frase-outros')).toBeNull()
    expect(figura.querySelectorAll('text > title')).toHaveLength(12)
  })

  it('com 13 categorias mostra as 10 maiores e Outros (3 sistemas) por último, com a frase que fecha a conta (CA-2, CA-10)', () => {
    desenhar(sistemas(13))
    const nomes = rotulos()
    expect(nomes).toHaveLength(11)
    expect(nomes[10]).toBe('Outros (3 sistemas)')
    expect(nomes.slice(0, 10)).toEqual(Array.from({ length: 10 }, (_, i) => `Sistema ${i + 1}`))
    // 10 maiores: 100..91 = 955; demais 90+89+88 = 267; total 1.222.
    expect(screen.getByTestId('barras-frase-outros')).toHaveTextContent(
      'Os 10 maiores somam 955 de 1.222 chamados (78%). Outros: 3 sistemas, 267 chamados.',
    )
  })

  it('Outros fica por último mesmo quando soma mais que qualquer categoria (CA-3)', () => {
    const muitas: CategoriaBarra[] = Array.from({ length: 40 }, (_, i) => ({
      rotulo: `S${String(i).padStart(2, '0')}`,
      valores: { n: 10 },
    }))
    desenhar(muitas)
    const nomes = rotulos()
    expect(nomes.at(-1)).toBe('Outros (30 sistemas)')
    expect(screen.getByTestId('barras-frase-outros')).toHaveTextContent(
      'Outros: 30 sistemas, 300 chamados',
    )
  })

  it('ordena por valor e desempata em pt-BR, igual no gráfico e na tabela (CA-4)', () => {
    const cats: CategoriaBarra[] = [
      { rotulo: 'Zeta', valores: { n: 5 } },
      { rotulo: 'Érico', valores: { n: 5 } },
      { rotulo: 'Beta', valores: { n: 9 } },
    ]
    desenhar(cats)
    const nomes = rotulos()
    expect(nomes).toEqual(['Beta', 'Érico', 'Zeta'])
  })

  it('a tabela lista todas as categorias, sem Outros, com "No gráfico" e a linha Total que fecha (CA-8)', () => {
    desenhar(sistemas(13), true)
    const tabela = screen.getByRole('table')
    const linhas = within(tabela).getAllByRole('row')
    // cabeçalho + 13 categorias + Total
    expect(linhas).toHaveLength(15)
    expect(within(tabela).queryByText(/^Outros/)).toBeNull()
    expect(within(tabela).getByRole('columnheader', { name: 'No gráfico' })).toBeInTheDocument()
    expect(within(linhas[1]!).getByText('Barra própria')).toBeInTheDocument()
    expect(within(linhas[13]!).getByText('Dentro de Outros')).toBeInTheDocument()
    expect(within(linhas[14]!).getByText('Total')).toBeInTheDocument()
    expect(within(linhas[14]!).getByText('1.222')).toBeInTheDocument()
  })

  it('medida que não soma: 10 primeiras sem Outros e o aviso "Mostrando 10 de N" (CA-11)', () => {
    desenhar(sistemas(15), false, { agrupar: { substantivo: 'sistemas', somavel: false } })
    const nomes = rotulos()
    expect(nomes).toHaveLength(10)
    expect(screen.queryByTestId('barras-frase-outros')).toBeNull()
    expect(screen.getByTestId('barras-aviso-corte')).toHaveTextContent(
      'Mostrando 10 de 15. As demais estão em Ver como tabela.',
    )
  })

  it('percentual: Outros recalcula sobre a soma das contagens, nunca a média dos percentuais (CA-12)', () => {
    const cats: CategoriaBarra[] = [
      ...Array.from({ length: 10 }, (_, i) => ({
        rotulo: `G${i}`,
        total: 1000 - i,
        valores: { a: 50, b: 50 },
        contagens: { a: 500, b: 500 },
      })),
      // 100 itens com 100% em "a" e 20 itens com 0%: a média dos percentuais daria 50%; a soma dá 100/120.
      { rotulo: 'X1', total: 100, valores: { a: 100, b: 0 }, contagens: { a: 100, b: 0 } },
      { rotulo: 'X2', total: 10, valores: { a: 100, b: 0 }, contagens: { a: 10, b: 0 } },
      { rotulo: 'X3', total: 10, valores: { a: 0, b: 100 }, contagens: { a: 0, b: 10 } },
    ]
    desenhar(cats, false, {
      modo: 'percentual',
      series: [
        { chave: 'a', rotulo: 'A' },
        { chave: 'b', rotulo: 'B' },
      ],
      agrupar: { substantivo: 'sistemas', unidade: 'entregas' },
    })
    expect(screen.getByTestId('barras-frase-outros')).toHaveTextContent(
      'Outros: 3 sistemas, 120 entregas',
    )
  })

  it('categoria sem estatística publicada fica fora do gráfico e de Outros, só na tabela, e o aviso diz quantas (CA-13)', () => {
    const cats: CategoriaBarra[] = [
      ...sistemas(13),
      { rotulo: 'Pequeno 1', total: 3, valores: { n: null } },
      { rotulo: 'Pequeno 2', total: 2, valores: { n: null } },
    ]
    desenhar(cats)
    const nomes = rotulos()
    expect(nomes).not.toContain('Pequeno 1')
    expect(screen.getByTestId('barras-aviso-sem-estatistica')).toHaveTextContent(
      '2 sistemas com menos de 20 itens não publicam estatística',
    )
  })

  it('altura automática de 32 px por linha mais 56 (CA-5)', () => {
    const { container } = desenhar(sistemas(40))
    // 10 maiores + Outros = 11 linhas: 11 x 32 + 56 = 408 px.
    expect(container.querySelector<HTMLElement>('figure > div')!.style.height).toBe('408px')
  })

  it('altura explícita vence a automática (CA-17)', () => {
    const { container } = desenhar(sistemas(40), false, { altura: 700 })
    expect(container.querySelector<HTMLElement>('figure > div')!.style.height).toBe('700px')
  })

  describe('domínio fechado acima de 720 px rola por dentro (CA-9)', () => {
    const fechado = (n: number, props = {}) =>
      desenhar(sistemas(n), false, { agrupar: undefined, ...props })

    it('com 30 linhas a área visível fica em 720 px, é região rotulada e focável, e o desenho tem a altura inteira', () => {
      const { container } = fechado(30)
      const regiao = screen.getByRole('region', { name: /30 categorias, role para ver todas/ })
      expect(regiao).toBe(screen.getByTestId('grafico-rolagem'))
      expect(regiao).toHaveAttribute('tabindex', '0')
      expect(regiao.style.height).toBe('720px')
      expect(regiao.style.overflowY).toBe('auto')
      // 30 x 32 + 56 = 1.016 px de desenho dentro dos 720 px visíveis.
      const desenho = container.querySelector<HTMLElement>('[data-testid="grafico-rolagem"] > div')
      expect(desenho!.style.height).toBe('1016px')
    })

    it('com a altura inteira nenhum rótulo é pulado: as 30 categorias aparecem na ordem recebida', () => {
      fechado(30)
      expect(rotulos()).toEqual(Array.from({ length: 30 }, (_, i) => `Sistema ${i + 1}`))
    })

    it('no limite: 21 linhas (728 px) rolam; 20 linhas (696 px) não rolam e ficam na altura calculada', () => {
      const { unmount } = fechado(21)
      expect(screen.getByTestId('grafico-rolagem').style.height).toBe('720px')
      unmount()
      const sem = fechado(20)
      expect(screen.queryByTestId('grafico-rolagem')).toBeNull()
      expect(screen.queryByRole('region')).toBeNull()
      expect(sem.container.querySelector<HTMLElement>('figure > div')!.style.height).toBe('696px')
    })

    it('altura explícita manda e nunca rola, mesmo acima de 720 px (CA-17)', () => {
      const { container } = fechado(30, { altura: 900 })
      expect(screen.queryByTestId('grafico-rolagem')).toBeNull()
      expect(container.querySelector<HTMLElement>('figure > div')!.style.height).toBe('900px')
    })

    it('agrupado nunca rola: 10 maiores e Outros cabem nos 480 px', () => {
      desenhar(sistemas(60))
      expect(screen.queryByTestId('grafico-rolagem')).toBeNull()
    })
  })

  it('sem agrupar, barra horizontal de domínio fechado mantém todas as categorias na ordem recebida (CA-9)', () => {
    const cats: CategoriaBarra[] = [
      { rotulo: 'Fazendo', valores: { n: 1 } },
      { rotulo: 'Aguardando', valores: { n: 9 } },
    ]
    desenhar(cats, false, { agrupar: undefined })
    const nomes = rotulos()
    expect(nomes).toEqual(['Fazendo', 'Aguardando'])
  })

  it('nome longo: reticências no rótulo e o nome inteiro no title (CA-7)', () => {
    const longo = 'Sistema Integrado de Gestão de Relacionamento com o Cliente'
    desenhar([{ rotulo: longo, valores: { n: 3 } }], false, { larguraRotulos: 100 })
    const t = [...screen.getByRole('figure').querySelectorAll('text > title')].find(
      (x) => x.textContent === longo,
    )
    expect(t).toBeDefined()
    expect(t!.parentElement!.textContent).toContain('…')
  })
})
