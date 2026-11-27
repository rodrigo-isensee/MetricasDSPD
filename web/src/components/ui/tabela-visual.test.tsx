import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { CelulaInsuficiente, TabelaDados, celula } from '.'

afterEach(cleanup)

const colunas = [
  { chave: 'n', titulo: 'Nome', ordenar: 'texto' as const },
  { chave: 'h', titulo: 'Horas', ordenar: 'numero' as const, alinhar: 'direita' as const },
]
const dados = [
  { n: 'Carla', h: celula('1.200 h', 1200) },
  { n: 'Álvaro', h: celula('600 h', 600) },
  { n: 'Bruno', h: celula('—', null) },
]
const AVISO = 'Ordem escolhida por você; ela não mede desempenho.'

describe('pedido 114, L3: barra na célula', () => {
  const comBarra = [colunas[0]!, { ...colunas[1]!, barra: true }]

  it('desenha a barra proporcional, escondida do leitor de tela, com o valor sempre escrito', () => {
    render(<TabelaDados legenda="Horas" colunas={comBarra} linhas={dados} />)
    const barras = screen.getAllByTestId('barra-celula')
    expect(barras).toHaveLength(2)
    expect(barras[0]).toHaveTextContent('1.200 h')
    expect(barras[1]).toHaveTextContent('600 h')
    const preenchimento = (b: HTMLElement) =>
      (b.querySelector('[aria-hidden="true"] > span') as HTMLElement).style.width
    expect(preenchimento(barras[0]!)).toBe('100%')
    expect(preenchimento(barras[1]!)).toBe('50%')
    expect(barras[0]!.querySelector('[aria-hidden="true"]')).not.toBeNull()
    expect(screen.getByText('1.200 h')).toBeVisible()
  })

  it('sem valor ou com amostra insuficiente, só o texto, sem barra', () => {
    render(
      <TabelaDados
        legenda="Horas"
        colunas={comBarra}
        linhas={dados}
        amostraInsuficiente={(i) => i === 1}
      />,
    )
    expect(screen.getAllByTestId('barra-celula')).toHaveLength(1)
    expect(screen.getByText('—')).toBeInTheDocument()
    expect(screen.getByText('600 h')).toBeInTheDocument()
  })

  it('QA A1: valor zero (e negativo) não ganha barra, só o texto', () => {
    const linhas = [
      { n: 'A', h: celula('10 h', 10) },
      { n: 'B', h: celula('0 h', 0) },
      { n: 'C', h: celula('-3 h', -3) },
    ]
    render(<TabelaDados legenda="Horas" colunas={comBarra} linhas={linhas} />)
    expect(screen.getAllByTestId('barra-celula')).toHaveLength(1)
    expect(screen.getByText('0 h')).toBeInTheDocument()
    expect(screen.getByText('-3 h')).toBeInTheDocument()
  })

  it('review A1: a amostra insuficiente com o maior valor não encurta as barras das outras', () => {
    const linhas = [
      { n: 'A', h: celula('100 h', 100) },
      { n: 'B', h: celula('50 h', 50) },
      { n: 'C', h: celula('1.000 h', 1000) },
    ]
    render(
      <TabelaDados
        legenda="Horas"
        colunas={comBarra}
        linhas={linhas}
        amostraInsuficiente={(i) => i === 2}
      />,
    )
    const barras = screen.getAllByTestId('barra-celula')
    expect(barras).toHaveLength(2)
    const largura = (b: HTMLElement) =>
      (b.querySelector('[aria-hidden="true"] > span') as HTMLElement).style.width
    expect(largura(barras[0]!)).toBe('100%')
    expect(largura(barras[1]!)).toBe('50%')
  })

  it('UX A1: o número tem largura mínima, para as barras alinharem', () => {
    render(<TabelaDados legenda="Horas" colunas={comBarra} linhas={dados} />)
    expect(screen.getByText('600 h').className).toMatch(/min-w-\[5ch\]/)
  })

  it('CA-15: com pessoa não há barra, posição nem destaque de primeira ou última linha, em qualquer ordem', async () => {
    const u = userEvent.setup()
    render(<TabelaDados legenda="Horas" colunas={comBarra} linhas={dados} comPessoa />)
    const verificar = () => {
      expect(screen.queryAllByTestId('barra-celula')).toHaveLength(0)
      const linhas = screen.getAllByRole('row').slice(1)
      const rotulo = (r: HTMLElement) => within(r).getByRole('rowheader').className
      expect(rotulo(linhas[0]!)).toBe(rotulo(linhas[linhas.length - 1]!))
      expect(screen.queryByText(/^\d+º$|^#\d+$/)).toBeNull()
      for (const r of linhas)
        expect(r.className).not.toMatch(/font-(bold|semibold)|text-(atencao|acento)/)
    }
    verificar()
    const botao = screen.getByRole('button', { name: 'Ordenar por Horas' })
    await u.click(botao)
    verificar()
    await u.click(botao)
    verificar()
  })

  it('CA-14: com pessoa, a tabela abre sem ordem por valor e só ordena por acionamento da pessoa', async () => {
    const u = userEvent.setup()
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={dados} comPessoa />)
    expect(screen.getByRole('columnheader', { name: 'Horas' })).toHaveAttribute('aria-sort', 'none')
    expect(screen.queryByRole('button', { name: 'Voltar à ordem padrão' })).toBeNull()
    expect(screen.queryByText(AVISO)).toBeNull()
    const nomes = () =>
      screen
        .getAllByRole('row')
        .slice(1)
        .map((r) => within(r).getByRole('rowheader').textContent)
    expect(nomes()).toEqual(['Carla', 'Álvaro', 'Bruno'])
    await u.click(screen.getByRole('button', { name: 'Ordenar por Horas' }))
    expect(nomes()).toEqual(['Álvaro', 'Carla', 'Bruno'])
  })
})

describe('pedido 114, L3: chip e estado vazio', () => {
  it('a nota de amostra pequena traz o chip "Menos de 20 itens" escrito', async () => {
    render(
      <TabelaDados
        legenda="T"
        colunas={colunas}
        linhas={[{ n: 'A', h: <CelulaInsuficiente /> }]}
      />,
    )
    expect(await screen.findByTestId('nota-amostra-insuficiente')).toHaveTextContent(
      'Menos de 20 itens',
    )
  })

  it('CA-10: sem linhas, orienta o próximo passo', () => {
    render(<TabelaDados legenda="T" colunas={colunas} linhas={[]} />)
    // UX A2: duas linhas, o diagnóstico e o próximo passo.
    expect(screen.getByText('Sem dados neste recorte.')).toBeInTheDocument()
    expect(screen.getByText('Amplie o período ou retire um filtro.')).toBeInTheDocument()
  })

  it('UX A2: onde não há período nem filtro, o texto próprio vale no lugar das duas linhas', () => {
    render(<TabelaDados legenda="T" colunas={colunas} linhas={[]} vazio="Nenhuma coleta." />)
    expect(screen.getByText('Nenhuma coleta.')).toBeInTheDocument()
    expect(screen.queryByText('Sem dados neste recorte.')).toBeNull()
  })
})

describe('pedido 114, L3: recomendados do L2', () => {
  it('review A1: célula vazia em coluna numérica vai ao fim nos dois sentidos', async () => {
    const u = userEvent.setup()
    const linhas = [
      { n: 'A', h: 5 },
      { n: 'B', h: '' },
      { n: 'C', h: 2 },
      { n: 'D', h: ' ' },
    ]
    render(<TabelaDados legenda="T" colunas={colunas} linhas={linhas} />)
    const nomes = () =>
      screen
        .getAllByRole('row')
        .slice(1)
        .map((r) => within(r).getByRole('rowheader').textContent)
    const botao = screen.getByRole('button', { name: 'Ordenar por Horas' })
    await u.click(botao)
    expect(nomes()).toEqual(['C', 'A', 'B', 'D'])
    await u.click(botao)
    expect(nomes()).toEqual(['A', 'C', 'B', 'D'])
  })

  it('review A3: o rodapé diz "ordem padrão" e "ordenada por X"', async () => {
    const u = userEvent.setup()
    const doze = Array.from({ length: 12 }, (_, i) => ({ n: `N${i}`, h: i }))
    render(<TabelaDados legenda="T" colunas={colunas} linhas={doze} codigo="x" />)
    const rodape = screen.getByTestId('contagem-linhas-x')
    expect(rodape).toHaveTextContent('Mostrando 10 de 12 itens · ordem padrão')
    await u.click(screen.getByRole('button', { name: 'Ordenar por Horas' }))
    expect(rodape).toHaveTextContent('Mostrando 10 de 12 itens · ordenada por Horas')
  })

  it('UX A1: com pessoa, o anúncio de coluna numérica inclui o aviso; coluna de texto não', async () => {
    const u = userEvent.setup()
    render(<TabelaDados legenda="T" colunas={colunas} linhas={dados} comPessoa />)
    await u.click(screen.getByRole('button', { name: 'Ordenar por Nome' }))
    expect(screen.getByRole('status')).not.toHaveTextContent('desempenho')
    await u.click(screen.getByRole('button', { name: 'Ordenar por Horas' }))
    expect(screen.getByRole('status')).toHaveTextContent(`Ordenado por Horas, crescente. ${AVISO}`)
  })

  it('UX A2: o botão chama-se "Ordenar por X" e o cabeçalho segue chamando-se X', () => {
    render(<TabelaDados legenda="T" colunas={colunas} linhas={dados} />)
    expect(screen.getByRole('columnheader', { name: 'Horas' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ordenar por Horas' })).toBeInTheDocument()
  })

  it('UX A4: se a coluna ordenada sai, a ordem volta ao padrão', async () => {
    const u = userEvent.setup()
    const { rerender } = render(<TabelaDados legenda="T" colunas={colunas} linhas={dados} />)
    await u.click(screen.getByRole('button', { name: 'Ordenar por Horas' }))
    expect(screen.getByRole('button', { name: 'Voltar à ordem padrão' })).toBeInTheDocument()
    rerender(<TabelaDados legenda="T" colunas={[colunas[0]!]} linhas={dados} />)
    expect(screen.queryByRole('button', { name: 'Voltar à ordem padrão' })).toBeNull()
    expect(
      screen
        .getAllByRole('row')
        .slice(1)
        .map((r) => within(r).getByRole('rowheader').textContent),
    ).toEqual(['Carla', 'Álvaro', 'Bruno'])
  })
})
