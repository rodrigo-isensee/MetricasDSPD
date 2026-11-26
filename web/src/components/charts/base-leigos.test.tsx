import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { ReguaPercentis } from '../ui/ReguaPercentis'
import { SeloAmostraPequena } from '../ui/SeloAmostraPequena'
import { textoTotalDica } from './dica'
import { fraseDeCada100, rotuloDoNivel } from '@/content/termos-base'
import { SerieLinhas } from './SerieLinhas'
import { PontoLinha } from './PontoLinha'
import { rotuloEixoY } from './tema'
import { TooltipTema } from './TooltipTema'
import { unidadeEmPalavras } from './unidades'

describe('unidade em palavras (h vira horas)', () => {
  it.each([
    ['h', 'horas'],
    ['h úteis', 'horas úteis'],
    ['min', 'minutos'],
    ['dias úteis', 'dias úteis'],
    ['itens', 'itens'],
  ])('%s -> %s', (de, para) => expect(unidadeEmPalavras(de)).toBe(para))

  it('o eixo Y escreve a unidade em palavras', () => {
    expect(rotuloEixoY('h').value).toBe('horas')
  })

  it('a dica escreve a unidade em palavras após o valor', () => {
    render(
      <TooltipTema
        active
        label="Mar"
        payload={[{ name: 'Projeto A', value: 8, dataKey: 'a' }]}
        total={() => textoTotalDica('Mar', '8', 'h')}
        unidade="h"
        cores={{ a: '#000' }}
      />,
    )
    expect(screen.getByTestId('tooltip-total')).toHaveTextContent('Mar: 8 horas')
    expect(screen.getByText(/Projeto A: 8 horas/)).toBeInTheDocument()
  })
})

describe('textoTotalDica (B1)', () => {
  it('rótulo e total com unidade; marca o mês em andamento', () => {
    expect(textoTotalDica('Março/2026', '42', 'itens')).toBe('Março/2026: 42 itens')
    expect(textoTotalDica('Abril/2026', '7', 'itens', true)).toBe(
      'Abril/2026: 7 itens (em andamento, ainda pode mudar)',
    )
  })
})

describe('régua de percentis (B2)', () => {
  it('usa os nomes da decisão 26a', () => {
    expect(rotuloDoNivel('p50')).toBe('Tempo típico (P50)')
    expect(rotuloDoNivel('p85')).toBe('Prazo seguro (P85)')
    expect(rotuloDoNivel('p95')).toBe('Limite do normal (P95)')
    expect(fraseDeCada100('p85', '9 dias úteis')).toBe(
      '85 de cada 100 itens terminaram em até 9 dias úteis',
    )
  })

  it('a frase recebe o substantivo e o verbo (A2 da UX)', () => {
    expect(fraseDeCada100('p50', '2 dias', { substantivo: 'chamados', verbo: 'ficaram' })).toBe(
      '50 de cada 100 chamados ficaram em até 2 dias',
    )
    render(
      <ReguaPercentis
        unidade="dias úteis"
        valores={[{ nivel: 'p85', valor: 3 }]}
        texto={{ substantivo: 'chamados' }}
      />,
    )
    expect(screen.getByTestId('regua-niveis')).toHaveTextContent(
      '85 de cada 100 chamados terminaram em até 3 dias úteis',
    )
  })

  it('mostra a frase com o número e uma cor fixa por nível, em ordem', () => {
    render(
      <ReguaPercentis
        unidade="h"
        valores={[
          { nivel: 'p95', valor: 20 },
          { nivel: 'p50', valor: 4 },
          { nivel: 'p85', valor: 9 },
        ]}
      />,
    )
    const itens = within(screen.getByTestId('regua-niveis')).getAllByRole('listitem')
    expect(itens.map((i) => i.getAttribute('data-nivel'))).toEqual(['p50', 'p85', 'p95'])
    expect(itens[0]).toHaveTextContent(
      'Tempo típico (P50): 50 de cada 100 itens terminaram em até 4 horas',
    )
    expect(itens[1]).toHaveTextContent('85 de cada 100 itens terminaram em até 9 horas')
    expect(itens[2]).toHaveTextContent('Limite do normal (P95): 95 de cada 100')
    const cores = screen
      .getAllByTestId('regua-amostra')
      .map((s) => s.querySelector('line')?.getAttribute('stroke'))
    expect(cores).toEqual(['var(--regua-p50)', 'var(--regua-p85)', 'var(--regua-p95)'])
  })

  it('só mostra os níveis presentes e não escreve mínimo de itens', () => {
    render(<ReguaPercentis unidade="dias úteis" valores={[{ nivel: 'p85', valor: 9 }]} />)
    expect(screen.queryByText(/Tempo típico/)).not.toBeInTheDocument()
    expect(screen.getByText(/Prazo seguro/)).toBeInTheDocument()
    expect(screen.queryByText(/mínimo/i)).not.toBeInTheDocument()
  })

  it('sem nenhum nível não renderiza nada', () => {
    const { container } = render(<ReguaPercentis unidade="dias" valores={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('selo de amostra pequena (critério 10)', () => {
  it('recebe n e escreve o aviso em texto', () => {
    render(<SeloAmostraPequena n={7} />)
    expect(screen.getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 7 itens. Use com cuidado.',
    )
  })

  it('singular para 1 item e sem mínimo de 20', () => {
    render(<SeloAmostraPequena n={1} />)
    const selo = screen.getByTestId('selo-amostra-pequena')
    expect(selo).toHaveTextContent('Amostra pequena: 1 item. Use com cuidado.')
    expect(selo).not.toHaveTextContent(/20|mínimo/)
  })

  it('diz a unidade certa, no singular e no plural', () => {
    const { rerender } = render(<SeloAmostraPequena n={8} unidade="sprint" />)
    expect(screen.getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 8 sprints.',
    )
    rerender(<SeloAmostraPequena n={1} unidade="frente" />)
    expect(screen.getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'Amostra pequena: 1 frente.',
    )
    rerender(<SeloAmostraPequena n={3} unidade="avaliacao" />)
    expect(screen.getByTestId('selo-amostra-pequena')).toHaveTextContent('3 avaliações')
    rerender(<SeloAmostraPequena n={2} unidade="chamado" />)
    expect(screen.getByTestId('selo-amostra-pequena')).toHaveTextContent('2 chamados')
  })
})

describe('mês em andamento nas linhas (B3)', () => {
  const pontos = [
    { x: '2026-01', valores: { a: 3 } },
    { x: '2026-02', valores: { a: 4 } },
    { x: '2026-03', emAndamento: true, valores: { a: 2 } },
  ]
  const props = {
    series: [{ chave: 'a', rotulo: 'Entregas' }],
    formatarX: (x: string) => x,
    unidade: 'itens',
    descricao: 'Entregas por mês',
  }

  it('desenha o legenda única quando há período em andamento', () => {
    render(
      <MemoryRouter>
        <SerieLinhas pontos={pontos} {...props} />
      </MemoryRouter>,
    )
    expect(screen.getByTestId('legenda-em-andamento')).toHaveTextContent(
      'mês em andamento (ainda pode mudar)',
    )
  })

  it('o ponto do período em andamento é vazado e o outro é cheio', () => {
    const { container } = render(
      <svg>
        <PontoLinha cx={1} cy={1} cor="red" vazado />
        <PontoLinha cx={2} cy={2} cor="red" />
      </svg>,
    )
    const vazado = container.querySelector('[data-testid="ponto-em-andamento"]')
    expect(vazado).toHaveAttribute('fill', 'var(--superficie)')
    expect(vazado).toHaveAttribute('stroke', 'red')
    expect(container.querySelector('[data-testid="ponto-cheio"]')).toHaveAttribute('fill', 'red')
  })

  it.each([
    ['semana', 'semana em andamento (ainda pode mudar)'],
    ['dia', 'dia em andamento (ainda pode mudar)'],
  ] as const)('a legenda nomeia o período: %s', (periodo, texto) => {
    render(
      <MemoryRouter>
        <SerieLinhas pontos={pontos} {...props} periodo={periodo} />
      </MemoryRouter>,
    )
    expect(screen.getByTestId('legenda-em-andamento')).toHaveTextContent(texto)
  })

  it('sem o período e com datas completas a legenda diz só "período"', () => {
    const datas = pontos.map((p, i) => ({ ...p, x: `2026-0${i + 1}-01` }))
    render(
      <MemoryRouter>
        <SerieLinhas pontos={datas} {...props} />
      </MemoryRouter>,
    )
    expect(screen.getByTestId('legenda-em-andamento')).toHaveTextContent(
      'período em andamento (ainda pode mudar)',
    )
  })

  it('valor nulo chega sem posição e o ponto não desenha nada (lacuna)', () => {
    const { container } = render(
      <svg>
        <PontoLinha cx={1} cy={undefined} cor="red" vazado />
        <PontoLinha cx={undefined} cy={2} cor="red" />
      </svg>,
    )
    expect(container.querySelectorAll('circle')).toHaveLength(0)
  })

  it('sem período em andamento não há item na legenda', () => {
    render(
      <MemoryRouter>
        <SerieLinhas pontos={pontos.slice(0, 2)} {...props} />
      </MemoryRouter>,
    )
    expect(screen.queryByTestId('legenda-em-andamento')).not.toBeInTheDocument()
  })
})
