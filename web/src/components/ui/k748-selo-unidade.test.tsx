import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AmostraInsuficiente, BadgeBase, CelulaInsuficiente } from '.'
import { contagemDaAmostra } from './BadgeBase'

const janela = { inicio: '2026-07-18', fim: '2026-10-09' }
const selo = (n: number, unidade: string, extra = {}) => ({ n, unidade, janela, ...extra })

describe('K-748: o selo de amostra pequena diz a unidade da base', () => {
  it('CA-1 e CA-7: 7 bugs, sem a palavra itens', () => {
    render(<BadgeBase base={selo(7, 'bugs')} variante="insuficiente" data-testid="s" />)
    const el = screen.getByTestId('s')
    expect(el).toHaveTextContent('Amostra pequena: 7 bugs')
    expect(el).toHaveTextContent('· 18/07 a 09/10/2026')
    expect(el.textContent).not.toMatch(/itens/)
  })

  it('CA-2: singular nas unidades conhecidas com n = 1', () => {
    const { rerender } = render(
      <BadgeBase base={selo(1, 'cards')} variante="insuficiente" data-testid="s" />,
    )
    expect(screen.getByTestId('s')).toHaveTextContent('Amostra pequena: 1 card')
    expect(screen.getByTestId('s').textContent).not.toMatch(/cards/)
    const pares: [string, string][] = [
      ['chamados', 'chamado'],
      ['apontamentos', 'apontamento'],
      ['bugs', 'bug'],
    ]
    for (const [plural, singular] of pares) {
      rerender(<BadgeBase base={selo(1, plural)} variante="insuficiente" data-testid="s" />)
      expect(screen.getByTestId('s')).toHaveTextContent(`Amostra pequena: 1 ${singular}`)
    }
  })

  it('CA-3 e D3 CA-16: frase fora da tabela com n = 1 vai entre parênteses', () => {
    render(<BadgeBase base={selo(1, 'bugs por card')} variante="insuficiente" data-testid="s" />)
    expect(screen.getByTestId('s')).toHaveTextContent('Amostra pequena: 1 (bugs por card)')
  })

  it('K-658 L2: dias úteis com n = 1 vai no singular (dia útil), não entre parênteses', () => {
    render(<BadgeBase base={selo(1, 'dias úteis')} variante="insuficiente" data-testid="s" />)
    expect(screen.getByTestId('s')).toHaveTextContent('Amostra pequena: 1 dia útil')
  })

  it('unidade ausente: só o número, sem palavra inventada', () => {
    render(
      <BadgeBase
        base={{ n: 3, janela } as unknown as Parameters<typeof BadgeBase>[0]['base']}
        variante="insuficiente"
        data-testid="s"
      />,
    )
    expect(screen.getByTestId('s')).toHaveTextContent(/^Amostra pequena: 3\s?· 18\/07/)
  })

  it('CA-4: insuficiente e ok do mesmo cartão mostram a mesma unidade', () => {
    render(
      <>
        <BadgeBase base={selo(12, 'chamados')} data-testid="ok" />
        <BadgeBase base={selo(12, 'chamados')} variante="insuficiente" data-testid="pq" />
      </>,
    )
    expect(screen.getByTestId('ok')).toHaveTextContent('12 chamados')
    expect(screen.getByTestId('pq')).toHaveTextContent('12 chamados')
  })

  it('CA-5: O15 e O18 lado a lado dizem bugs e cards', () => {
    render(
      <>
        <BadgeBase base={selo(7, 'bugs')} variante="insuficiente" data-testid="base-O15" />
        <BadgeBase base={selo(5, 'cards')} variante="insuficiente" data-testid="base-O18" />
      </>,
    )
    expect(screen.getByTestId('base-O15')).toHaveTextContent('7 bugs')
    expect(screen.getByTestId('base-O18')).toHaveTextContent('5 cards')
    expect(screen.getByTestId('base-O18').textContent).not.toMatch(/bugs|itens/)
  })

  it('CA-8: variante, ícone oculto do leitor de tela e sem aria-label', () => {
    render(<BadgeBase base={selo(9, 'apontamentos')} variante="insuficiente" data-testid="s" />)
    const el = screen.getByTestId('s')
    expect(el).toHaveAttribute('data-variante', 'insuficiente')
    expect(el).not.toHaveAttribute('aria-label')
    expect(el.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('CA-9: a linha quebra sem cortar (flex-wrap)', () => {
    render(
      <BadgeBase
        base={selo(4, 'demandas com time informado')}
        variante="insuficiente"
        data-testid="s"
      />,
    )
    expect(screen.getByTestId('s')).toHaveClass('flex-wrap')
  })

  it('CA-10: AmostraInsuficiente com unidade escreve-a; sem a prop mantém item(ns)', () => {
    const { rerender } = render(<AmostraInsuficiente n={7} unidade="bugs" codigo="O15" />)
    expect(screen.getByText(/Aqui há 7 bugs\./)).toBeInTheDocument()
    rerender(<AmostraInsuficiente n={1} unidade="cards" codigo="O18" />)
    expect(screen.getByText(/Aqui há 1 card\./)).toBeInTheDocument()
    rerender(<AmostraInsuficiente n={7} codigo="X" />)
    expect(screen.getByText(/Aqui há 7 itens\./)).toBeInTheDocument()
  })

  it('UX A1: o parágrafo do bloco usa a unidade, sem itens solto', () => {
    render(<AmostraInsuficiente n={7} unidade="bugs" codigo="O15" oQue="percentis" />)
    expect(screen.getByText(/com amostra tão pequena, mudaria/)).toBeInTheDocument()
    expect(screen.getByTestId('amostra-insuficiente-O15').textContent).not.toMatch(/itens/)
  })

  it('K-778: CelulaInsuficiente com valor usa a unidade da base, no singular e no plural', () => {
    const { rerender } = render(<CelulaInsuficiente valor="8 dias" n={1} unidade="bugs" />)
    expect(screen.getByTestId('celula-amostra-pequena')).toHaveTextContent(
      '8 dias amostra pequena: 1 bug',
    )
    rerender(<CelulaInsuficiente valor="8 dias" n={7} unidade="bugs" />)
    const el = screen.getByTestId('celula-amostra-pequena')
    expect(el).toHaveTextContent('8 dias amostra pequena: 7 bugs')
    expect(el.textContent).not.toMatch(/itens/)
  })

  it('variante lenta: projetos por padrão, frentes e ações extras; padrão sem oQue e sem filtros', () => {
    const { rerender } = render(<AmostraInsuficiente n={3} variante="lenta" codigo="E1" />)
    expect(screen.getByTestId('amostra-insuficiente-E1')).toHaveTextContent(
      'Foram concluídos 3 projetos',
    )
    rerender(
      <AmostraInsuficiente
        n={2}
        variante="lenta"
        entidade="frentes"
        janela={{ unidade: 'meses', quantidade: 3 }}
        acoes={<span>Outra ação</span>}
        codigo="E1"
      />,
    )
    const lenta = screen.getByTestId('amostra-insuficiente-E1')
    expect(lenta).toHaveTextContent('Foram concluídas 2 frentes')
    expect(lenta).toHaveTextContent('Cada frente concluída')
    expect(lenta).toHaveTextContent('Outra ação')
    rerender(<AmostraInsuficiente n={5} unidade="bugs" />)
    const padrao = screen.getByTestId('amostra-insuficiente')
    expect(padrao).toHaveTextContent('Esta estatística: ainda sem valor calculado')
    expect(padrao).toHaveTextContent('Mesmo sem filtros, a amostra desta classe é pequena.')
  })

  it('E6.669: unidade feminina e em frase não ganham adjetivo que discorda (sem "poucos")', () => {
    const { rerender } = render(<AmostraInsuficiente n={7} unidade="entregas" codigo="O21" />)
    const txt = () => screen.getByTestId('amostra-insuficiente-O21').textContent
    expect(txt()).toContain('com amostra tão pequena')
    expect(txt()).not.toMatch(/poucos/)
    rerender(<AmostraInsuficiente n={1} unidade="itens concluídos" codigo="O21" />)
    expect(txt()).toContain('Aqui há 1 item concluído.')
    expect(txt()).not.toMatch(/poucos/)
    rerender(<AmostraInsuficiente n={1} unidade="demandas com time informado" codigo="O21" />)
    expect(txt()).toContain('Aqui há 1 (demandas com time informado).')
    rerender(<AmostraInsuficiente n={4} unidade="demandas" codigo="O21" />)
    expect(screen.getByText(/Mesmo sem filtros, a amostra/)).toBeInTheDocument()
  })

  it('D3 CA-18: variante lenta com n = 1 diz "Foi concluído 1 projeto" e "Foi concluída 1 frente"', () => {
    const { rerender } = render(<AmostraInsuficiente n={1} variante="lenta" codigo="E1" />)
    expect(screen.getByTestId('amostra-insuficiente-E1')).toHaveTextContent(
      'Foi concluído 1 projeto nas últimas',
    )
    rerender(<AmostraInsuficiente n={1} variante="lenta" entidade="frentes" codigo="E1" />)
    expect(screen.getByTestId('amostra-insuficiente-E1')).toHaveTextContent(
      'Foi concluída 1 frente nas últimas',
    )
  })

  it.each([
    ['itens concluídos', '1 item concluído', '12 itens concluídos'],
    [
      'projetos iniciados e não concluídos',
      '1 projeto iniciado e não concluído',
      '12 projetos iniciados e não concluídos',
    ],
    [
      'bloqueios encerrados esperando fornecedor',
      '1 bloqueio encerrado esperando fornecedor',
      '12 bloqueios encerrados esperando fornecedor',
    ],
    ['bugs no estoque', '1 bug no estoque', '12 bugs no estoque'],
  ])('D3 CA-14/15/17: "%s" no singular, plural e na linha de base', (unidade, um, doze) => {
    expect(contagemDaAmostra(1, unidade)).toBe(um)
    expect(contagemDaAmostra(12, unidade)).toBe(doze)
    expect(contagemDaAmostra(0, unidade)).toBe(`0 ${unidade}`)
    const { rerender } = render(<BadgeBase base={{ n: 1, unidade, janela: null }} />)
    expect(screen.getByText(`Base: ${um}`)).toBeInTheDocument()
    rerender(<BadgeBase base={{ n: 12, unidade, janela: null }} />)
    expect(screen.getByText(`Base: ${doze}`)).toBeInTheDocument()
  })

  it('D3 CA-16: frase fora da tabela com n = 1 sai entre parênteses, nunca o plural colado', () => {
    expect(contagemDaAmostra(1, 'chamados P1')).toBe('1 (chamados P1)')
    expect(contagemDaAmostra(12, 'chamados P1')).toBe('12 chamados P1')
  })
})
