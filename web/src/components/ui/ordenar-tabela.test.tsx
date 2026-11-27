import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { TabelaDados, celula } from '.'

afterEach(cleanup)

const colunas = [
  { chave: 'n', titulo: 'Nome', ordenar: 'texto' as const },
  { chave: 'h', titulo: 'Horas', ordenar: 'numero' as const, alinhar: 'direita' as const },
  { chave: 'o', titulo: 'Observação' },
]
const dados = [
  { n: 'Carla', h: celula('1.200,0 h', 1200), o: 'a' },
  { n: 'Álvaro', h: celula('9,0 h', 9), o: 'b' },
  { n: 'Bruno', h: celula('—', null), o: 'c' },
]
const nomes = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((r) => within(r).getAllByRole('rowheader')[0]?.textContent)

describe('pedido 114, L2: ordenar pelo título', () => {
  it('CA-4 e CA-5: crescente, decrescente e padrão; aria-sort só nas ordenáveis', async () => {
    const u = userEvent.setup()
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={dados} />)
    const horas = screen.getByRole('columnheader', { name: /Horas/ })
    expect(horas).toHaveAttribute('aria-sort', 'none')
    expect(screen.getByRole('columnheader', { name: 'Observação' })).not.toHaveAttribute(
      'aria-sort',
    )
    expect(screen.queryByRole('button', { name: /Observação/ })).toBeNull()
    const botao = screen.getByRole('button', { name: 'Ordenar por Horas' })
    await u.click(botao)
    expect(horas).toHaveAttribute('aria-sort', 'ascending')
    expect(nomes()).toEqual(['Álvaro', 'Carla', 'Bruno'])
    await u.click(botao)
    expect(horas).toHaveAttribute('aria-sort', 'descending')
    expect(nomes()).toEqual(['Carla', 'Álvaro', 'Bruno'])
    await u.click(botao)
    expect(horas).toHaveAttribute('aria-sort', 'none')
    expect(nomes()).toEqual(['Carla', 'Álvaro', 'Bruno'])
  })

  it('CA-6 e CA-7: Enter e Espaço acionam, o foco fica no título e o anúncio muda', async () => {
    const u = userEvent.setup()
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={dados} />)
    const botao = screen.getByRole('button', { name: 'Ordenar por Nome' })
    botao.focus()
    await u.keyboard('{Enter}')
    expect(botao).toHaveFocus()
    expect(screen.getByRole('status')).toHaveTextContent('Ordenado por Nome, crescente')
    expect(nomes()).toEqual(['Álvaro', 'Bruno', 'Carla'])
    await u.keyboard(' ')
    expect(screen.getByRole('status')).toHaveTextContent('Ordenado por Nome, decrescente')
    await u.keyboard('{Enter}')
    expect(screen.getByRole('status')).toHaveTextContent('Ordem padrão restaurada')
    expect(botao).toHaveFocus()
  })

  it('CA-8: amostra insuficiente fica no fim em qualquer sentido', async () => {
    const u = userEvent.setup()
    render(
      <TabelaDados
        legenda="Horas"
        colunas={colunas}
        linhas={dados}
        amostraInsuficiente={(i) => i === 1}
      />,
    )
    const botao = screen.getByRole('button', { name: 'Ordenar por Nome' })
    await u.click(botao)
    expect(nomes()).toEqual(['Bruno', 'Carla', 'Álvaro'])
    await u.click(botao)
    expect(nomes()).toEqual(['Carla', 'Bruno', 'Álvaro'])
  })

  it('Voltar à ordem padrão devolve a ordem e o foco ao título', async () => {
    const u = userEvent.setup()
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={dados} />)
    expect(screen.queryByRole('button', { name: 'Voltar à ordem padrão' })).toBeNull()
    await u.click(screen.getByRole('button', { name: 'Ordenar por Nome' }))
    await u.click(screen.getByRole('button', { name: 'Voltar à ordem padrão' }))
    expect(nomes()).toEqual(['Carla', 'Álvaro', 'Bruno'])
    expect(screen.getByRole('button', { name: 'Ordenar por Nome' })).toHaveFocus()
  })

  it('CA-9: remontar volta à ordem padrão', async () => {
    const u = userEvent.setup()
    const { unmount } = render(<TabelaDados legenda="Horas" colunas={colunas} linhas={dados} />)
    await u.click(screen.getByRole('button', { name: 'Ordenar por Nome' }))
    unmount()
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={dados} />)
    expect(nomes()).toEqual(['Carla', 'Álvaro', 'Bruno'])
  })

  it('CA-16: com pessoa, o aviso só aparece com coluna numérica ordenada', async () => {
    const u = userEvent.setup()
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={dados} comPessoa />)
    const aviso = 'Ordem escolhida por você; ela não mede desempenho.'
    await u.click(screen.getByRole('button', { name: 'Ordenar por Nome' }))
    expect(screen.queryByText(aviso)).toBeNull()
    await u.click(screen.getByRole('button', { name: 'Ordenar por Horas' }))
    expect(screen.getByText(aviso)).toBeInTheDocument()
  })

  it('sem pessoa não há aviso', async () => {
    const u = userEvent.setup()
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={dados} />)
    await u.click(screen.getByRole('button', { name: 'Ordenar por Horas' }))
    expect(screen.queryByText(/não mede desempenho/)).toBeNull()
  })

  it('CA-13: ordemFixa não tem botão nem aria-sort', () => {
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={dados} ordemFixa />)
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByRole('columnheader', { name: 'Horas' })).not.toHaveAttribute('aria-sort')
  })

  it('ordena todas as linhas, não só as visíveis, e respeita o limite', async () => {
    const u = userEvent.setup()
    const muitas = Array.from({ length: 8 }, (_, i) => ({ n: `N${i}`, h: 8 - i, o: '' }))
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={muitas} limite={5} />)
    await u.click(screen.getByRole('button', { name: 'Ordenar por Horas' }))
    expect(nomes()).toEqual(['N7', 'N6', 'N5', 'N4', 'N3'])
  })
})

describe('pedido 114, L1: recomendados do review e da UX', () => {
  const doze = Array.from({ length: 12 }, (_, i) => ({ n: `N${i}`, h: i, o: '' }))

  it('review A1: a tabela aponta para o rodapé "Mostrando" por aria-describedby', () => {
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={doze} codigo="x" />)
    const id = screen.getByTestId('contagem-linhas-x').id
    expect(id).not.toBe('')
    expect(screen.getByRole('table').getAttribute('aria-describedby')).toContain(id)
  })

  it('review A2: escolher 25 com 12 linhas mostra "Mostrando 12 de 12"', async () => {
    const u = userEvent.setup()
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={doze} codigo="x" />)
    await u.selectOptions(screen.getByLabelText('Linhas visíveis'), '25')
    expect(screen.getByTestId('contagem-linhas-x')).toHaveTextContent('Mostrando 12 de 12')
  })

  it('UX A2 e A3: rodapé é região de status e o seletor controla a tabela', () => {
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={doze} codigo="x" />)
    expect(screen.getByTestId('contagem-linhas-x')).toHaveAttribute('role', 'status')
    expect(screen.getByLabelText('Linhas visíveis')).toHaveAttribute(
      'aria-controls',
      screen.getByRole('table').id,
    )
  })
})
