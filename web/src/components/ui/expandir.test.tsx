import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import {
  CartaoMetrica,
  LIMITE_LINHAS,
  ProvedorContextoPainel,
  RodapeExpandir,
  TabelaDados,
  useContextoPainel,
} from '.'

const nota = {
  oQueE: 'Nota',
  comoSeCalcula: 'Nota',
  comoLer: 'Nota',
  meta: 'Nota',
  cuidados: 'Nota',
}

const L = LIMITE_LINHAS
const colunas = [{ chave: 'card', titulo: 'Card' }]
const gerar = (n: number) => Array.from({ length: n }, (_, i) => ({ card: `Card ${i + 1}` }))

function Cartao({ n, estado = 'ok' }: { n: number; estado?: 'ok' | 'erro' | 'vazio' }) {
  return (
    <CartaoMetrica
      codigo="O2"
      titulo="Cards mais antigos em andamento"
      pergunta="Quais?"
      estado={estado}
      nota={nota}
      fonte="BusinessMap"
      granularidade="demanda"
    >
      <TabelaDados legenda="Cards" colunas={colunas} linhas={gerar(n)} limite={L} unidade="cards" />
    </CartaoMetrica>
  )
}

const linhasDoCorpo = () => screen.getAllByRole('row').length - 1

afterEach(cleanup)

describe('Expandir 5 linhas (pedido 110, E2.284)', () => {
  it('CA-1 e CA-5: com mais de 5 linhas desenha só as 5 primeiras, na ordem, com o botão e a contagem', () => {
    render(<Cartao n={24} />)
    expect(linhasDoCorpo()).toBe(L)
    expect(screen.getByText(`Card ${L}`)).toBeInTheDocument()
    expect(screen.queryByText(`Card ${L + 1}`)).not.toBeInTheDocument()
    expect(screen.getByTestId('expandir-O2')).toHaveTextContent(`Expandir (mais ${24 - L} itens)`)
    expect(screen.getByText(`Mostrando ${L} de 24 cards`)).toBeVisible()
  })

  it('CA-2 e CA-3: Expandir mostra todas e vira Recolher; Recolher volta às 5 primeiras', async () => {
    const u = userEvent.setup()
    render(<Cartao n={24} />)
    const botao = screen.getByTestId('expandir-O2')
    await u.click(botao)
    expect(linhasDoCorpo()).toBe(24)
    expect(botao).toHaveAttribute('aria-expanded', 'true')
    expect(botao).toHaveTextContent('Recolher')
    expect(screen.getByText('Mostrando todos os 24 cards')).toBeVisible()
    await u.click(botao)
    expect(linhasDoCorpo()).toBe(L)
    expect(botao).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByText('Card 1')).toBeInTheDocument()
  })

  it('CA-4: com 5 linhas não há botão nem contagem; com 6 o botão diz "mais 1 item"', () => {
    const { unmount } = render(<Cartao n={L} />)
    expect(screen.queryByTestId('expandir-O2')).not.toBeInTheDocument()
    expect(screen.queryByText(/Mostrando/)).not.toBeInTheDocument()
    unmount()
    render(<Cartao n={L + 1} />)
    expect(screen.getByTestId('expandir-O2')).toHaveTextContent('Expandir (mais 1 item)')
  })

  it('CA-8: o nome acessível contém o texto visível e o título do cartão', async () => {
    const u = userEvent.setup()
    render(<Cartao n={24} />)
    const botao = screen.getByRole('button', {
      name: `Expandir (mais ${24 - L} itens): O2 Cards mais antigos em andamento`,
    })
    await u.click(botao)
    expect(
      screen.getByRole('button', {
        name: `Recolher, mostrar só os ${L} primeiros: O2 Cards mais antigos em andamento`,
      }),
    ).toBeInTheDocument()
  })

  it('CA-9: Enter, Espaço e clique mantêm o foco no mesmo botão', async () => {
    const u = userEvent.setup()
    render(<Cartao n={24} />)
    const botao = screen.getByTestId('expandir-O2')
    botao.focus()
    await u.keyboard('{Enter}')
    expect(document.activeElement).toBe(botao)
    await u.keyboard(' ')
    expect(document.activeElement).toBe(botao)
    await u.click(botao)
    expect(document.activeElement).toBe(botao)
    expect(botao.isConnected).toBe(true)
  })

  it('CA-10: dentro de um painel escreve na região viva; fora de painel não dá erro', async () => {
    const u = userEvent.setup()
    const { unmount } = render(
      <ProvedorContextoPainel
        filtrosAtivos={[]}
        removerFiltro={() => undefined}
        limparFiltros={() => undefined}
      >
        <Cartao n={24} />
      </ProvedorContextoPainel>,
    )
    const anuncio = screen.getByTestId('anuncio-painel')
    await u.click(screen.getByTestId('expandir-O2'))
    expect(anuncio).toHaveTextContent(
      'O2 Cards mais antigos em andamento: mostrando todos os 24 itens.',
    )
    await u.click(screen.getByTestId('expandir-O2'))
    expect(anuncio).toHaveTextContent(
      `O2 Cards mais antigos em andamento: mostrando os ${L} primeiros de 24.`,
    )
    unmount()
    render(<Cartao n={24} />)
    await u.click(screen.getByTestId('expandir-O2'))
    expect(linhasDoCorpo()).toBe(24)
  })

  it('CA-10: depois de uma atualização o anúncio é "Painel atualizado", não o aviso antigo do Expandir', async () => {
    const u = userEvent.setup()
    function Sonda() {
      const { reportarAtualizando } = useContextoPainel()
      return (
        <>
          <button onClick={() => reportarAtualizando('x', true)}>começar</button>
          <button onClick={() => reportarAtualizando('x', false)}>terminar</button>
        </>
      )
    }
    render(
      <ProvedorContextoPainel
        filtrosAtivos={[]}
        removerFiltro={() => undefined}
        limparFiltros={() => undefined}
      >
        <Sonda />
        <Cartao n={24} />
      </ProvedorContextoPainel>,
    )
    const anuncio = screen.getByTestId('anuncio-painel')
    await u.click(screen.getByTestId('expandir-O2'))
    expect(anuncio).toHaveTextContent('mostrando todos os 24 itens')
    await u.click(screen.getByRole('button', { name: 'começar' }))
    expect(anuncio).toHaveTextContent('Atualizando painel')
    await u.click(screen.getByRole('button', { name: 'terminar' }))
    expect(anuncio).toHaveTextContent('Painel atualizado')
  })

  it('CA-11: erro e vazio não mostram o botão', () => {
    const { unmount } = render(<Cartao n={24} estado="erro" />)
    expect(screen.queryByTestId('expandir-O2')).not.toBeInTheDocument()
    unmount()
    render(<Cartao n={24} estado="vazio" />)
    expect(screen.queryByTestId('expandir-O2')).not.toBeInTheDocument()
  })

  it('CA-12: o estado se mantém quando a lista muda e o botão some se ficar com 5 ou menos', async () => {
    const u = userEvent.setup()
    const { rerender } = render(<Cartao n={24} />)
    await u.click(screen.getByTestId('expandir-O2'))
    rerender(<Cartao n={15} />)
    expect(linhasDoCorpo()).toBe(15)
    expect(screen.getByTestId('expandir-O2')).toHaveAttribute('aria-expanded', 'true')
    rerender(<Cartao n={L - 1} />)
    expect(linhasDoCorpo()).toBe(L - 1)
    expect(screen.queryByTestId('expandir-O2')).not.toBeInTheDocument()
  })

  it('CA-14: tabela sem `limite` (série, matriz) mostra todas as linhas e nunca o botão', () => {
    render(<TabelaDados legenda="Série" colunas={colunas} linhas={gerar(30)} ordemFixa />)
    expect(linhasDoCorpo()).toBe(30)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    // sem `limite` não há texto de contagem, então a tabela não aponta para um id que não existe
    expect(screen.getByRole('table')).not.toHaveAttribute('aria-describedby')
    expect(screen.queryByText(/Mostrando/)).not.toBeInTheDocument()
  })

  it('CA-16 e CA-17: classe de alvo, sem animação e testid com a região quando há duas', () => {
    render(
      <>
        <TabelaDados
          legenda="A"
          colunas={colunas}
          linhas={gerar(L + 2)}
          limite={L}
          codigo="X"
          regiao="a"
        />
        <TabelaDados
          legenda="B"
          colunas={colunas}
          linhas={gerar(L + 2)}
          limite={L}
          codigo="X"
          regiao="b"
        />
      </>,
    )
    const a = screen.getByTestId('expandir-X-a')
    expect(a).toHaveClass('alvo')
    expect(a.className).not.toMatch(/transition|animate/)
    expect(screen.getByTestId('expandir-X-b')).toBeInTheDocument()
    expect(screen.getByTestId('contagem-X-a')).toBeInTheDocument()
    expect(screen.getByTestId('contagem-X-b')).toBeInTheDocument()
  })

  it('fora de cartão: o nome acessível leva o código e a legenda, não "regiao"', () => {
    render(
      <>
        <TabelaDados
          legenda="Falhas"
          colunas={colunas}
          linhas={gerar(L + 2)}
          limite={L}
          codigo="F-1"
        />
        <TabelaDados
          legenda="Critérios"
          colunas={colunas}
          linhas={gerar(L + 2)}
          limite={L}
          codigo="C-1"
        />
      </>,
    )
    expect(screen.getByTestId('expandir-F-1')).toHaveAccessibleName(
      'Expandir (mais 2 itens): F-1 Falhas',
    )
    expect(screen.getByTestId('expandir-C-1')).toHaveAccessibleName(
      'Expandir (mais 2 itens): C-1 Critérios',
    )
    expect(screen.queryByTestId('expandir-regiao')).not.toBeInTheDocument()
  })

  it('ao recolher, rola o botão para a vista depois da renderização (tabela já recolhida)', async () => {
    const u = userEvent.setup()
    const linhasNaChamada: number[] = []
    const original = HTMLElement.prototype.scrollIntoView as unknown
    HTMLElement.prototype.scrollIntoView = function () {
      linhasNaChamada.push(linhasDoCorpo())
    }
    try {
      render(<Cartao n={24} />)
      await u.click(screen.getByTestId('expandir-O2'))
      expect(linhasNaChamada).toEqual([])
      await u.click(screen.getByTestId('expandir-O2'))
      expect(linhasNaChamada).toEqual([L])
    } finally {
      delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
      if (original) HTMLElement.prototype.scrollIntoView = original as never
    }
  })

  it('a tabela cortada aponta para a contagem e o botão controla a tabela', () => {
    render(<Cartao n={24} />)
    const tabela = screen.getByRole('table')
    const botao = screen.getByTestId('expandir-O2')
    expect(botao).toHaveAttribute('aria-controls', tabela.id)
    const texto = screen.getByText(`Mostrando ${L} de 24 cards`)
    expect(tabela.getAttribute('aria-describedby')).toContain(texto.id)
    expect(within(tabela).queryByText(`Card ${L + 1}`)).not.toBeInTheDocument()
  })

  it('rodapé solto, sem código, título nem legenda: o nome acessível cai em "regiao"', () => {
    render(
      <RodapeExpandir
        total={L + 1}
        expandido={false}
        aoAlternar={() => {}}
        idRegiao="r"
        idTexto="t"
      />,
    )
    expect(screen.getByTestId('expandir-regiao')).toHaveAccessibleName(
      'Expandir (mais 1 item): regiao',
    )
  })
})
