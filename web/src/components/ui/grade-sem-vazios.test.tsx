import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { CartaoMetrica, LINHAS_TABELA_LONGA, ProvedorRecolhidos, TabelaDados } from '.'

afterEach(cleanup)

const colunas = [
  { chave: 'r', titulo: 'Subgrupo' },
  { chave: 'h', titulo: 'Horas', alinhar: 'direita' as const },
]
const linhas = (n: number) => Array.from({ length: n }, (_, i) => ({ r: `Item ${i}`, h: `${i} h` }))
const nota = { oQueE: 'a', comoSeCalcula: 'b', comoLer: 'c', meta: 'd', cuidados: 'e' }

describe('K-625: tabela longa rola por dentro', () => {
  it('com poucas linhas a região só rola para os lados', () => {
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={linhas(LINHAS_TABELA_LONGA)} />)
    const regiao = screen.getByRole('region', { name: 'Tabela de Horas, role para os lados' })
    expect(regiao).toHaveAttribute('tabindex', '0')
    expect(regiao).not.toHaveAttribute('data-vertical')
  })

  it('com muitas linhas a região ganha altura máxima, foco por teclado, rótulo que avisa e todas as linhas', () => {
    render(
      <TabelaDados legenda="Horas" colunas={colunas} linhas={linhas(LINHAS_TABELA_LONGA + 1)} />,
    )
    const regiao = screen.getByRole('region', {
      name: 'Tabela de Horas, role para os lados e para baixo',
    })
    expect(regiao).toHaveAttribute('tabindex', '0')
    expect(regiao.className).toMatch(/max-h-\[min\(28rem,70vh\)\]/)
    expect(regiao.className).toMatch(/overflow-y-auto/)
    // nenhum dado some: cabeçalho + todas as linhas continuam no DOM
    expect(screen.getAllByRole('row')).toHaveLength(LINHAS_TABELA_LONGA + 2)
    expect(screen.getByRole('columnheader', { name: 'Horas' }).className).toMatch(/sticky top-0/)
  })
})

describe('K-651: tabela com número de linhas visíveis', () => {
  it('com mais linhas que o limite: altura de 10 linhas, rolagem interna, foco, rótulo e cabeçalho fixo', () => {
    render(
      <TabelaDados legenda="Horas" colunas={colunas} linhas={linhas(25)} linhasVisiveis={10} />,
    )
    const regiao = screen.getByRole('region', {
      name: 'Tabela de Horas, role para os lados e para baixo',
    })
    expect(regiao).toHaveAttribute('tabindex', '0')
    expect(regiao).toHaveAttribute('data-linhas-visiveis', '10')
    // o jsdom simplifica o calc: 4,25 rem + 10 * 2,25 rem = 26,75 rem, mais 10 px de borda
    expect(regiao.style.maxHeight).toBe('calc(10px + 26.75rem)')
    expect(regiao.className).toMatch(/overflow-y-auto/)
    expect(regiao.className).not.toMatch(/max-h-/)
    expect(screen.getAllByRole('row')).toHaveLength(26)
    expect(screen.getByRole('columnheader', { name: 'Horas' }).className).toMatch(/sticky top-0/)
  })

  it('com 5 linhas visíveis: rola com 6 linhas e não rola com 5 (o limite vem da propriedade, não de 10)', () => {
    const { unmount } = render(
      <TabelaDados legenda="Horas" colunas={colunas} linhas={linhas(6)} linhasVisiveis={5} />,
    )
    const rola = screen.getByRole('region', {
      name: 'Tabela de Horas, role para os lados e para baixo',
    })
    expect(rola).toHaveAttribute('data-vertical', 'true')
    expect(rola.style.maxHeight).toBe('calc(5px + 15.5rem)')
    unmount()
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={linhas(5)} linhasVisiveis={5} />)
    const quieta = screen.getByRole('region', { name: 'Tabela de Horas, role para os lados' })
    expect(quieta).not.toHaveAttribute('data-vertical')
  })

  it('com 10 linhas ou menos: sem rolagem vertical', () => {
    render(
      <TabelaDados legenda="Horas" colunas={colunas} linhas={linhas(10)} linhasVisiveis={10} />,
    )
    const regiao = screen.getByRole('region', { name: 'Tabela de Horas, role para os lados' })
    expect(regiao).not.toHaveAttribute('data-vertical')
    expect(regiao.style.maxHeight).toBe('')
  })
})

describe('K-625: cartão com tabela longa ocupa a largura toda da grade', () => {
  const montar = (n: number, largo?: boolean) =>
    render(
      <MemoryRouter>
        <ProvedorRecolhidos painel="operacional">
          <CartaoMetrica
            codigo="Z9"
            titulo="Cartão"
            pergunta="Quanto?"
            estado="ok"
            nota={nota}
            fonte="BusinessMap"
            granularidade="demanda"
            {...(largo ? { largo } : {})}
            className="lg:col-span-6"
          >
            <TabelaDados legenda="Horas" colunas={colunas} linhas={linhas(n)} />
          </CartaoMetrica>
        </ProvedorRecolhidos>
      </MemoryRouter>,
    )

  it('tabela curta: o cartão fica na sua meia coluna', () => {
    montar(3)
    const c = screen.getByTestId('metrica-Z9')
    expect(c.style.gridColumn).toBe('')
    expect(c).not.toHaveAttribute('data-largo')
  })

  it('tabela longa: grid-column 1 / -1', () => {
    montar(LINHAS_TABELA_LONGA + 1)
    expect(screen.getByTestId('metrica-Z9').style.gridColumn).toBe('1 / -1')
  })

  it('marcado como largo, mesmo com tabela curta', () => {
    montar(2, true)
    expect(screen.getByTestId('metrica-Z9')).toHaveAttribute('data-largo', 'true')
  })
})

describe('pedido 114, L1: seletor Linhas visíveis', () => {
  const montar = (n: number, extra: Record<string, unknown> = {}) =>
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={linhas(n)} {...extra} />)

  it('CA-2: com 5 linhas o seletor some; com 6 aparece', () => {
    montar(5)
    expect(screen.queryByLabelText('Linhas visíveis')).toBeNull()
    cleanup()
    montar(6)
    expect(screen.getByLabelText('Linhas visíveis')).toBeInTheDocument()
  })

  it('CA-3: abre com 10 linhas e o rodapé conta', () => {
    montar(24)
    expect(screen.getByLabelText('Linhas visíveis')).toHaveValue('10')
    expect(screen.getByText('Mostrando 10 de 24 itens')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Todas (24)' })).toBeInTheDocument()
  })

  it('CA-1: escolher 5 rola o resto por dentro e atualiza o rodapé; Todas mostra tudo sem rolar', async () => {
    montar(24, { unidade: 'grupos' })
    await userEvent.selectOptions(screen.getByLabelText('Linhas visíveis'), '5')
    const regiao = screen.getByRole('region', { name: /Tabela de Horas/ })
    expect(regiao).toHaveAttribute('data-linhas-visiveis', '5')
    expect(screen.getByText('Mostrando 5 de 24 grupos')).toBeInTheDocument()
    expect(screen.getAllByRole('row')).toHaveLength(25)
    await userEvent.selectOptions(screen.getByLabelText('Linhas visíveis'), 'Todas (24)')
    expect(screen.getByText('Mostrando 24 de 24 grupos')).toBeInTheDocument()
    expect(regiao).not.toHaveAttribute('data-vertical')
  })

  it('não aparece com limite, ordemFixa nem linhasVisiveis fixado', () => {
    montar(12, { limite: 5 })
    expect(screen.queryByLabelText('Linhas visíveis')).toBeNull()
    cleanup()
    montar(12, { ordemFixa: true })
    expect(screen.queryByLabelText('Linhas visíveis')).toBeNull()
    cleanup()
    montar(12, { linhasVisiveis: 8 })
    expect(screen.queryByLabelText('Linhas visíveis')).toBeNull()
  })
})
