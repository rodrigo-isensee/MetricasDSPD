import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { TabelaDados, celula } from '.'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const colunas = [
  { chave: 'n', titulo: 'Nome', ordenar: 'texto' as const },
  { chave: 'h', titulo: 'Horas', ordenar: 'numero' as const, alinhar: 'direita' as const },
  { chave: 'o', titulo: 'Observação' },
]
const dados = [
  { n: 'Carla Souza', h: celula('1.200,0 h', 1200), o: 'Revisão' },
  { n: 'Álvaro Lima', h: celula('9,0 h', 9), o: 'Sustentação' },
  { n: 'Bruno Souza', h: celula('50,0 h', 50), o: <em>Revisão</em> },
  { n: 'Diana', h: celula('3,0 h', 3), o: 'Projeto' },
]
const nomes = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((r) => within(r).queryAllByRole('rowheader')[0]?.textContent)
const digitarDireto = (valor: string) =>
  act(() => {
    const input = screen.getByRole<HTMLInputElement>('searchbox')
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, valor)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
const campo = () => screen.getByRole('searchbox', { name: /Buscar nesta tabela/ })

describe('E1.733 P0: busca nas tabelas', () => {
  it('desligada por padrão: nenhuma tabela atual muda', () => {
    render(<TabelaDados legenda="Horas" colunas={colunas} linhas={dados} />)
    expect(screen.queryByRole('searchbox')).toBeNull()
  })

  it('CA-1: filtra a cada tecla, em todas as colunas, sem maiúsculas nem acentos, com todas as palavras', async () => {
    const u = userEvent.setup()
    render(
      <TabelaDados busca buscaMinimoLinhas={1} legenda="Horas" colunas={colunas} linhas={dados} />,
    )
    await u.type(campo(), 'souza')
    expect(nomes()).toEqual(['Carla Souza', 'Bruno Souza'])
    await u.clear(campo())
    await u.type(campo(), 'SUSTENTACAO')
    expect(nomes()).toEqual(['Álvaro Lima'])
    await u.clear(campo())
    await u.type(campo(), 'revisao  souza')
    expect(nomes()).toEqual(['Carla Souza', 'Bruno Souza'])
    await u.clear(campo())
    await u.type(campo(), '50,0')
    expect(nomes()).toEqual(['Bruno Souza'])
  })

  it('CA-1 (dono, P1 = a): olha o texto exibido, não o valor de ordenação escondido', async () => {
    const u = userEvent.setup()
    render(
      <TabelaDados busca buscaMinimoLinhas={1} legenda="Horas" colunas={colunas} linhas={dados} />,
    )
    await u.type(campo(), '1200')
    expect(screen.getByText("Nenhuma linha encontrada para '1200'.")).toBeInTheDocument()
  })

  it('CA-3: sem resultado mantém o cabeçalho e orienta a limpar', async () => {
    const u = userEvent.setup()
    render(
      <TabelaDados busca buscaMinimoLinhas={1} legenda="Horas" colunas={colunas} linhas={dados} />,
    )
    await u.type(campo(), 'xyz')
    expect(screen.getByRole('columnheader', { name: /Nome/ })).toBeInTheDocument()
    expect(screen.getByText("Nenhuma linha encontrada para 'xyz'.")).toBeInTheDocument()
    expect(screen.getByText(/use Limpar busca para ver as 4 linhas/)).toBeInTheDocument()
  })

  it('CA-4: Limpar busca e Esc devolvem as linhas e mantêm o foco no campo', async () => {
    const u = userEvent.setup()
    render(
      <TabelaDados busca buscaMinimoLinhas={1} legenda="Horas" colunas={colunas} linhas={dados} />,
    )
    expect(screen.queryByRole('button', { name: 'Limpar busca' })).toBeNull()
    await u.type(campo(), 'diana')
    expect(nomes()).toEqual(['Diana'])
    await u.click(screen.getByRole('button', { name: 'Limpar busca' }))
    expect(nomes()).toHaveLength(4)
    expect(campo()).toHaveFocus()
    expect(campo()).toHaveValue('')
    await u.type(campo(), 'diana{Escape}')
    expect(nomes()).toHaveLength(4)
    expect(campo()).toHaveFocus()
    expect(campo()).toHaveValue('')
  })

  it('CA-5: anuncia "N de M linhas" uma vez por pausa de 500 ms, e a limpeza na hora', () => {
    vi.useFakeTimers()
    render(
      <TabelaDados busca buscaMinimoLinhas={1} legenda="Horas" colunas={colunas} linhas={dados} />,
    )
    const status = () => screen.getByTestId('busca-anuncio')
    const digitar = (valor: string) =>
      act(() => {
        const input = campo() as HTMLInputElement
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
        set?.call(input, valor)
        input.dispatchEvent(new Event('input', { bubbles: true }))
      })
    digitar('s')
    act(() => {
      vi.advanceTimersByTime(300)
    })
    digitar('so')
    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(status()).toHaveTextContent('')
    act(() => {
      vi.advanceTimersByTime(250)
    })
    expect(status()).toHaveTextContent('2 de 4 linhas')
    act(() => screen.getByRole('button', { name: 'Limpar busca' }).click())
    expect(status()).toHaveTextContent('Busca limpa, 4 linhas')
  })

  it('CA-6: o Expandir vale sobre as linhas filtradas, com o rodapé igual ao resultado', async () => {
    const u = userEvent.setup()
    const muitas = Array.from({ length: 12 }, (_, i) => ({
      n: `${i % 2 === 0 ? 'Alfa' : 'Beta'} ${i + 1}`,
      h: celula(`${i} h`, i),
      o: 'x',
    }))
    render(
      <TabelaDados
        busca
        buscaMinimoLinhas={1}
        legenda="Horas"
        colunas={colunas}
        linhas={muitas}
        limite={3}
      />,
    )
    await u.type(campo(), 'beta')
    expect(screen.getByText('Mostrando 3 de 6 itens')).toBeInTheDocument()
    await u.click(screen.getByRole('button', { name: /Expandir \(mais 3 itens\)/ }))
    expect(nomes()).toHaveLength(6)
    expect(screen.getByText('Mostrando todos os 6 itens')).toBeInTheDocument()
    await u.clear(campo())
    await u.type(campo(), 'beta 4')
    expect(nomes()).toEqual(['Beta 4'])
    expect(screen.queryByRole('button', { name: /Expandir|Recolher/ })).toBeNull()
  })

  it('CA-7: busca e ordem se compõem; Voltar à ordem padrão não limpa a busca', async () => {
    const u = userEvent.setup()
    render(
      <TabelaDados busca buscaMinimoLinhas={1} legenda="Horas" colunas={colunas} linhas={dados} />,
    )
    await u.click(screen.getByRole('button', { name: 'Ordenar por Horas' }))
    await u.type(campo(), 'souza')
    expect(nomes()).toEqual(['Bruno Souza', 'Carla Souza'])
    await u.click(screen.getByRole('button', { name: 'Voltar à ordem padrão' }))
    expect(campo()).toHaveValue('souza')
    expect(nomes()).toEqual(['Carla Souza', 'Bruno Souza'])
    await u.click(screen.getByRole('button', { name: 'Ordenar por Horas' }))
    await u.click(screen.getByRole('button', { name: 'Limpar busca' }))
    expect(nomes()).toEqual(['Diana', 'Álvaro Lima', 'Bruno Souza', 'Carla Souza'])
  })

  it('CA-9: tabela de pessoa busca por nome sem criar posição nem destaque', async () => {
    const u = userEvent.setup()
    render(
      <TabelaDados
        busca
        buscaMinimoLinhas={1}
        comPessoa
        legenda="Horas"
        colunas={colunas}
        linhas={dados}
      />,
    )
    await u.type(campo(), 'diana')
    expect(nomes()).toEqual(['Diana'])
    expect(screen.queryByText(/ordem escolhida/i)).toBeNull()
  })

  it('CA-10: sem linhas de origem não mostra o campo', () => {
    render(<TabelaDados busca legenda="Horas" colunas={colunas} linhas={[]} />)
    expect(screen.queryByRole('searchbox')).toBeNull()
    expect(screen.getByText('Sem dados neste recorte.')).toBeInTheDocument()
  })

  it('P2 (dono): até 5 linhas sem campo, 6 com; série e matriz sem campo', () => {
    const cinco = [...dados, { n: 'Eva', h: celula('1,0 h', 1), o: 'a' }]
    const seis = [...cinco, { n: 'Fabio', h: celula('2,0 h', 2), o: 'b' }]
    const { rerender } = render(<TabelaDados busca legenda="H" colunas={colunas} linhas={cinco} />)
    expect(screen.queryByRole('searchbox')).toBeNull()
    rerender(<TabelaDados busca legenda="H" colunas={colunas} linhas={seis} />)
    expect(campo()).toBeInTheDocument()
    rerender(<TabelaDados busca ordemFixa legenda="H" colunas={colunas} linhas={seis} />)
    expect(screen.queryByRole('searchbox')).toBeNull()
    rerender(
      <TabelaDados busca ordemFixa buscaEmOrdemFixa legenda="H" colunas={colunas} linhas={seis} />,
    )
    expect(campo()).toBeInTheDocument()
  })

  it('buscaMinimoLinhas 0 com 0 linhas: continua sem campo (CA-10)', () => {
    render(<TabelaDados busca buscaMinimoLinhas={0} legenda="H" colunas={colunas} linhas={[]} />)
    expect(screen.queryByRole('searchbox')).toBeNull()
  })

  it('CA-2: duas tabelas têm campos independentes e a URL não muda', async () => {
    const u = userEvent.setup()
    const antes = window.location.href
    render(
      <>
        <TabelaDados
          busca
          buscaMinimoLinhas={1}
          legenda="Primeira"
          colunas={colunas}
          linhas={dados}
        />
        <TabelaDados
          busca
          buscaMinimoLinhas={1}
          legenda="Segunda"
          colunas={colunas}
          linhas={dados}
        />
      </>,
    )
    const [c1, c2] = screen.getAllByRole('searchbox')
    await u.type(c1 as HTMLElement, 'diana')
    expect(c2).toHaveValue('')
    const tabelas = screen.getAllByRole('table')
    expect(within(tabelas[0] as HTMLElement).getAllByRole('row')).toHaveLength(2)
    expect(within(tabelas[1] as HTMLElement).getAllByRole('row')).toHaveLength(5)
    expect(window.location.href).toBe(antes)
  })

  it('CA-11 (P5): ao remontar a tabela a busca volta limpa', async () => {
    const u = userEvent.setup()
    const { unmount } = render(
      <TabelaDados busca buscaMinimoLinhas={1} legenda="H" colunas={colunas} linhas={dados} />,
    )
    await u.type(campo(), 'diana')
    unmount()
    render(<TabelaDados busca buscaMinimoLinhas={1} legenda="H" colunas={colunas} linhas={dados} />)
    expect(campo()).toHaveValue('')
    expect(nomes()).toHaveLength(4)
  })

  it('CA-5: anuncia também o caso de zero resultados', () => {
    vi.useFakeTimers()
    render(<TabelaDados busca buscaMinimoLinhas={1} legenda="H" colunas={colunas} linhas={dados} />)
    digitarDireto('xyz')
    act(() => {
      vi.advanceTimersByTime(550)
    })
    expect(screen.getByTestId('busca-anuncio')).toHaveTextContent(
      "Nenhuma linha encontrada para 'xyz'",
    )
  })

  it('Esc com o campo vazio não limpa nem anuncia, e deixa o Esc seguir', async () => {
    const u = userEvent.setup()
    const aoTeclar = vi.fn()
    render(<TabelaDados busca buscaMinimoLinhas={1} legenda="H" colunas={colunas} linhas={dados} />)
    document.addEventListener('keydown', aoTeclar)
    await u.click(campo())
    await u.keyboard('{Escape}')
    document.removeEventListener('keydown', aoTeclar)
    expect(screen.getByTestId('busca-anuncio')).toHaveTextContent('')
    expect(aoTeclar).toHaveBeenCalled()
    expect(aoTeclar.mock.calls[0]?.[0].defaultPrevented).toBe(false)
  })

  it('sem termo, "Busca limpa" não é trocado por "N de M linhas" depois de 500 ms', () => {
    vi.useFakeTimers()
    render(<TabelaDados busca buscaMinimoLinhas={1} legenda="H" colunas={colunas} linhas={dados} />)
    digitarDireto('so')
    act(() => screen.getByRole('button', { name: 'Limpar busca' }).click())
    act(() => {
      vi.advanceTimersByTime(800)
    })
    expect(screen.getByTestId('busca-anuncio')).toHaveTextContent('Busca limpa, 4 linhas')
  })

  it('com 0 resultados o seletor de linhas some; com resultado ele volta', async () => {
    const u = userEvent.setup()
    const oito = Array.from({ length: 8 }, (_, i) => ({ n: `Pessoa ${i}`, h: i, o: 'x' }))
    render(<TabelaDados busca legenda="H" colunas={colunas} linhas={oito} />)
    expect(screen.getByText(/Mostrando/)).toBeInTheDocument()
    await u.type(campo(), 'xyz')
    expect(screen.queryByText(/Mostrando/)).toBeNull()
    await u.clear(campo())
    expect(screen.getByText(/Mostrando/)).toBeInTheDocument()
  })

  it('o campo usa a lupa e mostra o aviso de apoio ao lado da contagem (P3)', async () => {
    const u = userEvent.setup()
    const { container } = render(
      <TabelaDados
        busca
        buscaMinimoLinhas={1}
        avisoBusca="buscando nas 4 linhas carregadas de 90"
        legenda="H"
        colunas={colunas}
        linhas={dados}
      />,
    )
    expect(container.querySelector('svg path[d^="M11 18"]')).not.toBeNull()
    await u.type(campo(), 'diana')
    expect(screen.getByText('buscando nas 4 linhas carregadas de 90')).toBeInTheDocument()
  })

  it('Enter no campo não envia formulário externo; o campo é ligado à tabela', async () => {
    const u = userEvent.setup()
    const enviar = vi.fn((e: { preventDefault: () => void }) => e.preventDefault())
    render(
      <form onSubmit={enviar}>
        <TabelaDados busca buscaMinimoLinhas={1} legenda="Horas" colunas={colunas} linhas={dados} />
      </form>,
    )
    await u.type(campo(), 'diana{Enter}')
    expect(enviar).not.toHaveBeenCalled()
    expect(campo()).toHaveAttribute('aria-controls', screen.getByRole('table').id)
  })
})
