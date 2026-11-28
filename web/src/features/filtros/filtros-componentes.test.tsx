import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Dica } from '@/components/ui'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import type { Dominio, OpcoesFiltro } from '@metricas-dspd/contratos'
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router'
import { Provedores } from '@/app/App'
import { NavegacaoGlobal } from '@/app/NavegacaoGlobal'
import { fonteDeTeste, renderizarBarra } from '@/test/helpers'
import { BarraFiltros } from './BarraFiltros'
import { useMemoriaAtual } from './memoria'
import type { PainelId } from './paineis'
import { useFiltros } from './useFiltros'
import { informarRenderizada } from './buscaPendente'
import { FiltroMulti } from './FiltroMulti'
import { FiltroPeriodo } from './FiltroPeriodo'

/** A barra do painel da URL, a navegação global (links com a memória) e uma sonda com o período guardado. */
function PainelComSonda() {
  const { pathname } = useLocation()
  const painel = pathname.slice(1) as PainelId
  const uso = useFiltros(painel as 'operacional')
  const memoria = useMemoriaAtual()
  return (
    <>
      <NavegacaoGlobal />
      <BarraFiltros uso={uso} estrategico={painel === 'estrategico'} />
      <span data-testid="memoria-periodo">{memoria.periodo ?? ''}</span>
    </>
  )
}

function renderizarComMemoria(url: string) {
  const roteador = createMemoryRouter([{ path: '*', element: <PainelComSonda /> }], {
    initialEntries: [url],
  })
  render(
    <Provedores fonte={fonteDeTeste}>
      <RouterProvider router={roteador} />
    </Provedores>,
  )
  return roteador
}

/** Espera por condição: a memória gravou o período (o efeito depende das opções carregadas). */
const aguardarMemoria = (periodo: string) =>
  waitFor(() => expect(screen.getByTestId('memoria-periodo')).toHaveTextContent(periodo))

const opcoes = [
  { id: 'a', nome: 'Alfa' },
  { id: 'b', nome: 'Beta' },
  { id: 'c', nome: 'Gama' },
]

describe('FiltroMulti', () => {
  it('resume a seleção: Todas, um nome, um id sem nome e a contagem', () => {
    const { rerender } = render(
      <FiltroMulti id="x" rotulo="Equipe" opcoes={opcoes} selecionados={[]} onChange={vi.fn()} />,
    )
    expect(screen.getByRole('button', { name: 'Equipe: Todas' })).toBeInTheDocument()
    rerender(
      <FiltroMulti
        id="x"
        rotulo="Equipe"
        opcoes={opcoes}
        selecionados={['a']}
        onChange={vi.fn()}
      />,
    )
    expect(screen.getByRole('button', { name: 'Equipe: Alfa' })).toBeInTheDocument()
    rerender(
      <FiltroMulti
        id="x"
        rotulo="Equipe"
        opcoes={opcoes}
        selecionados={['z']}
        onChange={vi.fn()}
      />,
    )
    expect(screen.getByRole('button', { name: 'Equipe: z' })).toBeInTheDocument()
    rerender(
      <FiltroMulti
        id="x"
        rotulo="Equipe"
        opcoes={opcoes}
        selecionados={['a', 'b']}
        onChange={vi.fn()}
      />,
    )
    expect(screen.getByRole('button', { name: 'Equipe: 2 selecionadas' })).toBeInTheDocument()
    rerender(
      <FiltroMulti
        id="x"
        rotulo="Sistema"
        genero="m"
        opcoes={opcoes}
        selecionados={['a', 'b']}
        onChange={vi.fn()}
      />,
    )
    expect(screen.getByRole('button', { name: 'Sistema: 2 selecionados' })).toBeInTheDocument()
    rerender(
      <FiltroMulti
        id="x"
        rotulo="Sistema"
        genero="m"
        opcoes={opcoes}
        selecionados={[]}
        onChange={vi.fn()}
      />,
    )
    expect(screen.getByRole('button', { name: 'Sistema: Todos' })).toBeInTheDocument()
  })

  it('cliques em sequência com props atrasadas (URL intermediária) acumulam todas as marcações', async () => {
    const tres = [...opcoes, { id: 'd', nome: 'Delta' }]
    const onChange = vi.fn()
    const el = (sel: string[]) => (
      <FiltroMulti id="x" rotulo="Equipe" opcoes={tres} selecionados={sel} onChange={onChange} />
    )
    const { rerender } = render(el([]))
    await userEvent.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    await userEvent.click(screen.getByLabelText('Alfa'))
    await userEvent.click(screen.getByLabelText('Beta'))
    // chega o render da URL do primeiro clique, depois do segundo clique
    rerender(el(['a']))
    await userEvent.click(screen.getByLabelText('Gama'))
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b', 'c'], true)
    // a URL alcança o que foi emitido: volta a mandar a prop
    rerender(el(['a', 'b', 'c']))
    rerender(el(['d']))
    await userEvent.click(screen.getByLabelText('Alfa'))
    expect(onChange).toHaveBeenLastCalledWith(['d', 'a'], true)
  })

  it('K-566: a URL atrasada mais de 3 s (máquina lenta) não desfaz a marcação; prop de fora ressincroniza', async () => {
    const onChange = vi.fn()
    const el = (sel: string[]) => (
      <FiltroMulti id="x" rotulo="Equipe" opcoes={opcoes} selecionados={sel} onChange={onChange} />
    )
    const { rerender } = render(el([]))
    await userEvent.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    await userEvent.click(screen.getByLabelText('Alfa'))
    await userEvent.click(screen.getByLabelText('Beta'))
    // relógio de parede 10 s adiante: o prazo antigo (3 s) já teria expirado
    const agora = Date.now()
    const relogio = vi.spyOn(Date, 'now').mockReturnValue(agora + 10_000)
    try {
      rerender(el(['a']))
      await userEvent.click(screen.getByLabelText('Gama'))
      expect(onChange).toHaveBeenLastCalledWith(['a', 'b', 'c'], true)
    } finally {
      relogio.mockRestore()
    }
  })

  it('K-566: uma prop que o filtro nunca emitiu (mudança de fora) ressincroniza mesmo com emissões pendentes', async () => {
    const onChange = vi.fn()
    const el = (sel: string[]) => (
      <FiltroMulti id="x" rotulo="Equipe" opcoes={opcoes} selecionados={sel} onChange={onChange} />
    )
    const { rerender } = render(el([]))
    await userEvent.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    await userEvent.click(screen.getByLabelText('Alfa'))
    await userEvent.click(screen.getByLabelText('Beta'))
    rerender(el(['c']))
    await userEvent.click(screen.getByLabelText('Alfa'))
    expect(onChange).toHaveBeenLastCalledWith(['c', 'a'], true)
  })

  describe('K-566: o limite de chegadas atrasadas conta emissões, não seleções distintas', () => {
    const quatro = [...opcoes, { id: 'd', nome: 'Delta' }]
    const montar = async () => {
      const onChange = vi.fn()
      const el = (sel: string[]) => (
        <FiltroMulti
          id="x"
          rotulo="Equipe"
          opcoes={quatro}
          selecionados={sel}
          onChange={onChange}
        />
      )
      const r = render(el([]))
      await userEvent.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
      // emite a, ab, a, ab, abc: 5 emissões, só 3 seleções distintas
      for (const n of ['Alfa', 'Beta', 'Beta', 'Beta', 'Gama'])
        await userEvent.click(screen.getByLabelText(n))
      return { onChange, el, rerender: r.rerender }
    }

    it('quatro chegadas atrasadas (menos que as 5 emissões) não desfazem a marcação', async () => {
      const { onChange, el, rerender } = await montar()
      for (const sel of [['a'], ['a', 'b'], ['a'], ['a', 'b']]) rerender(el(sel))
      await userEvent.click(screen.getByLabelText('Delta'))
      expect(onChange).toHaveBeenLastCalledWith(['a', 'b', 'c', 'd'], true)
    })

    it('passado o número de emissões, a prop é mudança de fora e ressincroniza', async () => {
      const { onChange, el, rerender } = await montar()
      for (const sel of [['a'], ['a', 'b'], ['a'], ['a', 'b'], ['a']]) rerender(el(sel))
      rerender(el(['a', 'b']))
      await userEvent.click(screen.getByLabelText('Delta'))
      expect(onChange).toHaveBeenLastCalledWith(['a', 'b', 'd'], true)
    })
  })

  it('K-565: Voltar (POP) sem a prop mudar devolve o botão e a ação seguinte à URL do Voltar', async () => {
    const onChange = vi.fn()
    render(
      <FiltroMulti id="x" rotulo="Equipe" opcoes={opcoes} selecionados={[]} onChange={onChange} />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    await userEvent.click(screen.getByLabelText('Alfa'))
    expect(screen.getByTestId('filtro-x')).toHaveAccessibleName('Equipe: Alfa')
    // o render da URL com Alfa nunca chegou; Voltar leva à URL sem Alfa (a prop segue vazia)
    act(() => informarRenderizada('/operacional', '', true))
    expect(screen.getByTestId('filtro-x')).toHaveAccessibleName('Equipe: Todas')
    await userEvent.click(screen.getByLabelText('Beta'))
    expect(onChange).toHaveBeenLastCalledWith(['b'], true)
  })

  it('o botão acompanha as caixas marcadas, mesmo antes de a URL chegar', async () => {
    const onChange = vi.fn()
    render(
      <FiltroMulti id="x" rotulo="Equipe" opcoes={opcoes} selecionados={[]} onChange={onChange} />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    await userEvent.click(screen.getByLabelText('Alfa'))
    const botao = screen.getByTestId('filtro-x')
    expect(botao).toHaveAccessibleName('Equipe: Alfa')
    expect(botao).toHaveTextContent('Equipe: Alfa')
  })

  it('marcar todas: a URL vira "Todas" (prop vazia), as caixas voltam a vazias e o clique seguinte parte do vazio', async () => {
    const onChange = vi.fn()
    const el = (sel: string[]) => (
      <FiltroMulti id="x" rotulo="Equipe" opcoes={opcoes} selecionados={sel} onChange={onChange} />
    )
    const { rerender } = render(el([]))
    await userEvent.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    await userEvent.click(screen.getByLabelText('Alfa'))
    rerender(el(['a']))
    await userEvent.click(screen.getByLabelText('Beta'))
    await userEvent.click(screen.getByLabelText('Gama'))
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b', 'c'], true)
    expect(screen.getByLabelText('Alfa')).not.toBeChecked()
    rerender(el([]))
    await userEvent.click(screen.getByLabelText('Alfa'))
    expect(onChange).toHaveBeenLastCalledWith(['a'], true)
  })

  it('popover: a primeira marcação empilha no histórico, as seguintes substituem; Limpar e Fechar', async () => {
    const onChange = vi.fn()
    render(
      <FiltroMulti
        id="x"
        rotulo="Equipe"
        opcoes={opcoes}
        selecionados={['a']}
        onChange={onChange}
        dica={<Dica texto="ajuda" rotulo="Sobre" />}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Equipe: Alfa' }))
    await userEvent.click(screen.getByLabelText('Beta'))
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b'], false)
    await userEvent.click(screen.getByLabelText('Alfa'))
    expect(onChange).toHaveBeenLastCalledWith(['b'], true)
    await userEvent.click(screen.getByRole('button', { name: 'Limpar seleção' }))
    expect(onChange).toHaveBeenLastCalledWith([], true)
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    // Ao reabrir, volta a empilhar.
    await userEvent.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    // (o botão já mostra "Todas": acompanha as caixas, não a prop antiga)
    await userEvent.click(screen.getByRole('button', { name: 'Limpar seleção' }))
    expect(onChange).toHaveBeenLastCalledWith([], false)
  })

  it('lista (folha mobile): rótulo, dica e marcações com histórico empilhando só na primeira', async () => {
    const onChange = vi.fn()
    render(
      <FiltroMulti
        id="x"
        rotulo="Equipe"
        variante="lista"
        opcoes={opcoes}
        selecionados={[]}
        onChange={onChange}
        dica={<Dica texto="ajuda" rotulo="Sobre" />}
      />,
    )
    const bloco = screen.getByTestId('filtro-x')
    expect(within(bloco).getByRole('button', { name: 'Sobre' })).toBeInTheDocument()
    await userEvent.click(within(bloco).getByLabelText('Alfa'))
    expect(onChange).toHaveBeenLastCalledWith(['a'], false)
    await userEvent.click(within(bloco).getByLabelText('Beta'))
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b'], true)
  })

  it('cliques em sequência acumulam mesmo que a prop selecionados ainda não tenha atualizado (bug 004)', async () => {
    const onChange = vi.fn()
    const { rerender } = render(
      <FiltroMulti
        id="x"
        rotulo="Equipe"
        variante="lista"
        opcoes={opcoes}
        selecionados={[]}
        onChange={onChange}
      />,
    )
    await userEvent.click(screen.getByLabelText('Alfa'))
    await userEvent.click(screen.getByLabelText('Beta'))
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b'], true)
    await userEvent.click(screen.getByLabelText('Alfa'))
    expect(onChange).toHaveBeenLastCalledWith(['b'], true)
    // Mudança externa (chip removido, Limpar) volta a mandar na seleção.
    rerender(
      <FiltroMulti
        id="x"
        rotulo="Equipe"
        variante="lista"
        opcoes={opcoes}
        selecionados={['b']}
        onChange={onChange}
      />,
    )
    await userEvent.click(screen.getByLabelText('Beta'))
    expect(onChange).toHaveBeenLastCalledWith([], true)
  })
})

describe('FiltroPeriodo', () => {
  const historico = { inicio: '2026-01-01', fim: '2026-10-09' }

  it('popover: escolher um período fixo já fecha o diálogo', async () => {
    const onChange = vi.fn()
    render(<FiltroPeriodo periodo={{ tipo: '12s' }} historico={historico} onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: /Período: Últimas 12 semanas/ }))
    await userEvent.click(screen.getByRole('radio', { name: 'Últimos 6 meses' }))
    expect(onChange).toHaveBeenCalledWith({ tipo: '6m' }, false)
    // K-689: escolher fecha o diálogo, sem precisar do botão Fechar.
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('mostra o intervalo personalizado no botão e já abre com as datas', async () => {
    render(
      <FiltroPeriodo
        periodo={{ tipo: 'custom', de: '2026-03-01', ate: '2026-04-01' }}
        historico={historico}
        onChange={vi.fn()}
      />,
    )
    const botao = screen.getByRole('button', { name: /01\/03\/2026 a 01\/04\/2026/ })
    await userEvent.click(botao)
    expect(screen.getByLabelText('De')).toHaveValue('2026-03-01')
    expect(screen.getByLabelText('Até')).toHaveValue('2026-04-01')
  })

  it('personalizado com erro volta a um período fixo e limpa o aviso; sem histórico aplica direto', async () => {
    const onChange = vi.fn()
    render(
      <FiltroPeriodo
        variante="lista"
        periodo={{ tipo: '12s' }}
        historico={undefined}
        onChange={onChange}
      />,
    )
    await userEvent.click(screen.getByRole('radio', { name: 'Personalizado' }))
    await userEvent.type(screen.getByLabelText('De'), '2026-03-01')
    await userEvent.type(screen.getByLabelText('Até'), '2026-04-01')
    await userEvent.click(screen.getByRole('button', { name: 'Aplicar período' }))
    expect(onChange).toHaveBeenCalledWith(
      { tipo: 'custom', de: '2026-03-01', ate: '2026-04-01' },
      false,
    )
  })

  it('exibe e limpa a mensagem de erro ao voltar para um período fixo', async () => {
    const onChange = vi.fn()
    render(
      <FiltroPeriodo
        variante="lista"
        periodo={{ tipo: '12s' }}
        historico={historico}
        onChange={onChange}
      />,
    )
    await userEvent.click(screen.getByRole('radio', { name: 'Personalizado' }))
    await userEvent.type(screen.getByLabelText('De'), '2025-01-01')
    await userEvent.type(screen.getByLabelText('Até'), '2026-04-01')
    await userEvent.click(screen.getByRole('button', { name: 'Aplicar período' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Há dados a partir de 01/01/2026')
    expect(screen.getByLabelText('De')).toBeInvalid()
    await userEvent.click(screen.getByRole('radio', { name: 'Últimas 4 semanas' }))
    expect(screen.queryByRole('alert')).toBeNull()
    expect(onChange).toHaveBeenCalledWith({ tipo: '4s' }, false)
  })

  it('painel sem personalizado (Estratégico) oferece só os períodos permitidos', () => {
    render(
      <FiltroPeriodo
        variante="lista"
        periodo={{ tipo: '12m' }}
        historico={historico}
        periodos={['6m', '12m']}
        personalizado={false}
        onChange={vi.fn()}
      />,
    )
    expect(screen.getAllByRole('radio')).toHaveLength(2)
    expect(screen.queryByRole('radio', { name: 'Personalizado' })).toBeNull()
  })
})

describe('BarraFiltros: folha em tela estreita e avisos', () => {
  it('a barra rola com o conteúdo em todas as larguras: sem classe de fixação (048-03)', async () => {
    renderizarBarra('/operacional')
    const barra = await screen.findByTestId('barra-filtros')
    expect(barra.className).not.toMatch(/sticky/)
  })

  it('a folha mostra a contagem, aplica filtros (uma entrada de histórico), limpa e fecha', async () => {
    const r = renderizarBarra('/operacional?tipo=melhoria')
    const abrir = await screen.findByTestId('abrir-filtros')
    expect(abrir).toHaveTextContent('Filtros (1)')
    await userEvent.click(abrir)
    const folha = await screen.findByRole('dialog', { name: 'Filtros' })
    await userEvent.click(within(folha).getByTestId('equipe-opcao-fluig'))
    await waitFor(() => expect(r.roteador.state.location.search).toContain('equipe=fluig'))
    await userEvent.click(within(folha).getByTestId('equipe-opcao-senior'))
    expect(r.roteador.state.location.search).toContain('equipe=fluig,senior')
    // a folha toda é UMA entrada no histórico: o Voltar sai da folha com as duas marcações desfeitas
    await userEvent.click(within(folha).getByTestId('limpar-filtros-folha'))
    expect(r.roteador.state.location.search).toBe('')
    await userEvent.click(within(folha).getByRole('button', { name: 'Ver resultados' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByTestId('abrir-filtros')).toHaveTextContent('Filtros (0)')
  })

  it('K-761 UX A4: o Voltar desfaz de uma vez tudo o que foi marcado na folha (a frase dita é verdadeira)', async () => {
    const r = renderizarBarra('/operacional')
    await userEvent.click(await screen.findByTestId('abrir-filtros'))
    const folha = await screen.findByRole('dialog', { name: 'Filtros' })
    await userEvent.click(within(folha).getByTestId('equipe-opcao-fluig'))
    await userEvent.click(within(folha).getByTestId('equipe-opcao-senior'))
    await userEvent.click(within(folha).getByTestId('tipo-opcao-melhoria'))
    await waitFor(() => expect(r.roteador.state.location.search).toContain('tipo=melhoria'))
    expect(r.roteador.state.location.search).toContain('equipe=fluig,senior')
    await r.roteador.navigate(-1)
    expect(r.roteador.state.location.search).toBe('')
  })

  it('CA-16/CA-14: na folha, Esc com texto só limpa o texto; sem texto fecha e devolve o foco', async () => {
    renderizarBarra('/operacional')
    const abrir = await screen.findByTestId('abrir-filtros')
    await userEvent.click(abrir)
    const folha = await screen.findByRole('dialog', { name: 'Filtros' })
    const campo = within(folha).getByTestId('equipe-busca')
    await userEvent.type(campo, 'zz')
    await userEvent.keyboard('{Escape}')
    expect(screen.getByRole('dialog', { name: 'Filtros' })).toBeInTheDocument()
    expect(within(folha).getByTestId('equipe-busca')).toHaveValue('')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(abrir).toHaveFocus()
  })

  it('S1: na folha, Esc com o foco na busca vazia de outro filtro fecha a folha, mesmo com texto em Equipe', async () => {
    renderizarBarra('/operacional')
    await userEvent.click(await screen.findByTestId('abrir-filtros'))
    const folha = await screen.findByRole('dialog', { name: 'Filtros' })
    await userEvent.type(within(folha).getByTestId('equipe-busca'), 'zz')
    await userEvent.click(within(folha).getByTestId('tipo-busca'))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('S2: na folha, Esc com o foco em "Ver resultados" fecha a folha, mesmo com texto em Equipe', async () => {
    renderizarBarra('/operacional')
    await userEvent.click(await screen.findByTestId('abrir-filtros'))
    const folha = await screen.findByRole('dialog', { name: 'Filtros' })
    await userEvent.type(within(folha).getByTestId('equipe-busca'), 'zz')
    within(folha).getByRole('button', { name: 'Ver resultados' }).focus()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('K-278 A1: ao abrir a folha o foco não vai para um campo de busca', async () => {
    renderizarBarra('/operacional')
    await userEvent.click(await screen.findByTestId('abrir-filtros'))
    const folha = await screen.findByRole('dialog', { name: 'Filtros' })
    await waitFor(() => expect(folha).toHaveFocus())
  })

  it('A4: na folha, cada campo de busca tem nome acessível próprio', async () => {
    renderizarBarra('/operacional')
    await userEvent.click(await screen.findByTestId('abrir-filtros'))
    const folha = await screen.findByRole('dialog', { name: 'Filtros' })
    expect(within(folha).getByRole('textbox', { name: 'Buscar em Equipe' })).toBeInTheDocument()
    expect(
      within(folha).getByRole('textbox', { name: 'Buscar em Tipo de demanda' }),
    ).toBeInTheDocument()
  })

  it('reabrir a folha volta a empilhar uma nova entrada', async () => {
    const r = renderizarBarra('/operacional')
    await userEvent.click(await screen.findByTestId('abrir-filtros'))
    let folha = await screen.findByRole('dialog', { name: 'Filtros' })
    await userEvent.click(within(folha).getByTestId('tipo-opcao-melhoria'))
    await userEvent.click(within(folha).getByRole('button', { name: 'Ver resultados' }))
    await userEvent.click(screen.getByTestId('abrir-filtros'))
    folha = await screen.findByRole('dialog', { name: 'Filtros' })
    await userEvent.click(within(folha).getByTestId('sistema-opcao-protheus'))
    expect(r.roteador.state.location.search).toContain('sistema=protheus')
  })

  it('no Estratégico, filtros guardados que não se aplicam avisam na barra e na folha', async () => {
    const r = renderizarBarra('/operacional?equipe=fluig&tipo=melhoria')
    await screen.findByRole('button', { name: 'Remover filtro Equipe: Fluig' })
    await r.roteador.navigate('/estrategico')
    const aviso = await screen.findByTestId('aviso-filtros-nao-aplicaveis')
    expect(aviso).toHaveTextContent(
      'Equipe e Tipo de demanda não se aplicam ao nível estratégico. Seus filtros foram guardados e voltam quando você abrir outro painel de fluxo.',
    )
    await userEvent.click(screen.getByTestId('abrir-filtros'))
    const folha = await screen.findByRole('dialog', { name: 'Filtros' })
    expect(within(folha).getByText(/Por isso não há filtro por equipe/)).toBeInTheDocument()
  })

  it('K-761 A2: período guardado que o Estratégico não oferece entra no aviso (só período)', async () => {
    const roteador = renderizarComMemoria('/operacional?periodo=4s')
    await aguardarMemoria('4s')
    await roteador.navigate('/estrategico')
    expect(await screen.findByTestId('aviso-filtros-nao-aplicaveis')).toHaveTextContent(
      'Período de 4 semanas não se aplica ao nível estratégico, que mostra 6 ou 12 meses. Seu filtro foi guardado e volta quando você abrir outro painel de fluxo.',
    )
  })

  it('K-761 A2: equipe, tipo e período juntos entram no mesmo aviso', async () => {
    const roteador = renderizarComMemoria('/operacional?equipe=fluig&tipo=melhoria&periodo=4s')
    await aguardarMemoria('4s')
    await roteador.navigate('/estrategico')
    expect(await screen.findByTestId('aviso-filtros-nao-aplicaveis')).toHaveTextContent(
      'Equipe, Tipo de demanda e Período de 4 semanas não se aplicam ao nível estratégico. Seus filtros foram guardados e voltam quando você abrir outro painel de fluxo.',
    )
  })

  it('K-761 A2: período 6 meses fica fora do aviso', async () => {
    const roteador = renderizarComMemoria('/operacional?periodo=6m')
    await aguardarMemoria('6m')
    await roteador.navigate('/estrategico')
    await screen.findByTestId('abrir-filtros')
    expect(screen.queryByTestId('aviso-filtros-nao-aplicaveis')).toBeNull()
  })

  it('K-761 A2 (CA-6): link do Estratégico com período que ele não oferece segue em silêncio e a memória não o guarda', async () => {
    // Opções já carregadas (veio de outro painel, sem período): é o caso em que o efeito da memória
    // enxerga o período da URL antes de a URL ser normalizada.
    const roteador = renderizarComMemoria('/operacional')
    await screen.findByRole('button', { name: 'Equipe: Todas' })
    await roteador.navigate('/estrategico?periodo=4s')
    await waitFor(() => expect(roteador.state.location.search).toBe(''))
    await waitFor(() => expect(roteador.state.location.pathname).toBe('/estrategico'))
    expect(screen.queryByTestId('aviso-filtros-nao-aplicaveis')).toBeNull()
    expect(screen.getByTestId('memoria-periodo')).toBeEmptyDOMElement()
    // Ir a um painel de fluxo não traz o período descartado de volta.
    await userEvent.click(screen.getByRole('link', { name: 'Operacional' }))
    await waitFor(() => expect(roteador.state.location.pathname).toBe('/operacional'))
    expect(roteador.state.location.search).toBe('')
    expect(screen.queryByTestId('aviso-filtros-nao-aplicaveis')).toBeNull()
  })

  it('K-761 A2 (CA-5): voltar a um painel de fluxo restaura o período guardado e remove o aviso', async () => {
    const roteador = renderizarComMemoria('/operacional?periodo=4s')
    await aguardarMemoria('4s')
    await userEvent.click(screen.getByRole('link', { name: 'Estratégico' }))
    await screen.findByTestId('aviso-filtros-nao-aplicaveis')
    await userEvent.click(screen.getByRole('link', { name: 'Tático' }))
    await waitFor(() => expect(roteador.state.location.pathname).toBe('/tatico'))
    expect(roteador.state.location.search).toBe('?periodo=4s')
    await screen.findByRole('button', { name: /Remover filtro Período/ })
    expect(screen.queryByTestId('aviso-filtros-nao-aplicaveis')).toBeNull()
  })

  it('K-852 (QA): escolher 6 meses no Estratégico e voltar pelo link do Tático restaura as 4 semanas', async () => {
    const roteador = renderizarComMemoria('/operacional?periodo=4s')
    await aguardarMemoria('4s')
    await userEvent.click(screen.getByRole('link', { name: 'Estratégico' }))
    await screen.findByTestId('aviso-filtros-nao-aplicaveis')
    await userEvent.click(screen.getByTestId('filtro-periodo'))
    await userEvent.click(await screen.findByRole('radio', { name: /6 meses/ }))
    await waitFor(() => expect(roteador.state.location.search).toContain('periodo=6m'))
    expect(screen.getByTestId('memoria-periodo')).toHaveTextContent('4s')
    await userEvent.click(screen.getByRole('link', { name: 'Tático' }))
    await waitFor(() => expect(roteador.state.location.pathname).toBe('/tatico'))
    expect(roteador.state.location.search).toBe('?periodo=4s')
  })

  it('K-761 A2: período personalizado guardado entra no aviso como "Período personalizado"', async () => {
    const roteador = renderizarComMemoria(
      '/operacional?periodo=custom&de=2026-03-01&ate=2026-04-01',
    )
    await aguardarMemoria('custom')
    await roteador.navigate('/estrategico')
    expect(await screen.findByTestId('aviso-filtros-nao-aplicaveis')).toHaveTextContent(
      'Período personalizado não se aplica ao nível estratégico, que mostra 6 ou 12 meses. Seu filtro foi guardado e volta quando você abrir outro painel de fluxo.',
    )
  })

  it('um filtro guardado só: singular', async () => {
    const r = renderizarBarra('/operacional?equipe=fluig')
    await screen.findByRole('button', { name: 'Remover filtro Equipe: Fluig' })
    await r.roteador.navigate('/estrategico')
    expect(await screen.findByTestId('aviso-filtros-nao-aplicaveis')).toHaveTextContent(
      'Equipe não se aplica ao nível estratégico. Seu filtro foi guardado e volta quando',
    )
  })

  it('Sustentação: marcar prioridade grava em maiúsculas na leitura e minúsculas na URL', async () => {
    const r = renderizarBarra('/sustentacao')
    await userEvent.click(await screen.findByTestId('filtro-prioridade'))
    await userEvent.click(await screen.findByLabelText('P2'))
    expect(r.roteador.state.location.search).toBe('?prioridade=p2')
    expect(
      await screen.findByRole('button', { name: 'Remover filtro Prioridade: P2' }),
    ).toBeVisible()
  })

  it('anuncia a mudança aos leitores de tela agrupando os valores por filtro', async () => {
    renderizarBarra('/operacional')
    await userEvent.click(await screen.findByTestId('filtro-equipe'))
    await userEvent.click(await screen.findByLabelText('Fluig'))
    await userEvent.click(screen.getByLabelText('Senior'))
    expect(
      await screen.findByText(/Filtros atualizados\. Equipe: Fluig e Senior\./),
    ).toBeInTheDocument()
  })
})

describe('FiltroMulti: caixa marcada e prop atrasada', () => {
  it('desmarcar logo depois de marcar, com a URL ainda sem alcançar, tira a marcação (não marca de novo)', async () => {
    const onChange = vi.fn()
    render(
      <FiltroMulti id="x" rotulo="Equipe" opcoes={opcoes} selecionados={[]} onChange={onChange} />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    await userEvent.click(screen.getByLabelText('Alfa'))
    expect(screen.getByLabelText('Alfa')).toBeChecked()
    await userEvent.click(screen.getByLabelText('Alfa'))
    expect(onChange).toHaveBeenLastCalledWith([], true)
  })
})

describe('FiltroMulti: busca digitando (097 L1, CA-10 a CA-16)', () => {
  const lista = [
    { id: 'a', nome: 'Avaliação' },
    { id: 'b', nome: 'Beta' },
    { id: 'c', nome: 'Gestão' },
  ]
  const montar = (
    sel: string[] = [],
    onChange = vi.fn(),
    variante: 'popover' | 'lista' = 'popover',
  ) =>
    render(
      <FiltroMulti
        id="x"
        rotulo="Equipe"
        opcoes={lista}
        selecionados={sel}
        onChange={onChange}
        variante={variante}
      />,
    )

  it('CA-10: abre com o campo Buscar focado, mesmo com lista curta', async () => {
    const u = userEvent.setup()
    montar()
    await u.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    expect(screen.getByLabelText(/^Buscar/)).toHaveFocus()
  })

  it('CA-11: ignora maiúsculas e acentos e anuncia a contagem', async () => {
    const u = userEvent.setup()
    montar()
    await u.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    await u.type(screen.getByLabelText(/^Buscar/), 'AVALIACAO')
    expect(screen.getByLabelText('Avaliação')).toBeInTheDocument()
    expect(screen.queryByLabelText('Beta')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('1 opção encontrada de 3.')
  })

  it('CA-12: sem resultado mostra a mensagem e anuncia', async () => {
    const u = userEvent.setup()
    montar()
    await u.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    await u.type(screen.getByLabelText(/^Buscar/), 'zzz')
    expect(screen.getByText('Nenhuma opção com “zzz”.')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Nenhuma opção encontrada.')
  })

  it('CA-13: a seleção fora da busca continua aplicada e é contada', async () => {
    const u = userEvent.setup()
    const onChange = vi.fn()
    montar(['a'], onChange)
    await u.click(screen.getByRole('button', { name: 'Equipe: Avaliação' }))
    await u.type(screen.getByLabelText(/^Buscar/), 'beta')
    expect(screen.getByTestId('x-fora-da-busca')).toHaveTextContent(
      /1 selecionada não aparece nesta lista, mas continua aplicada/,
    )
    await u.click(screen.getByLabelText('Beta'))
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b'], expect.any(Boolean))
  })

  it('CA-14: teclado: seta para baixo, setas, Enter com uma opção, Esc limpa e depois fecha', async () => {
    const u = userEvent.setup()
    const onChange = vi.fn()
    montar([], onChange)
    const botao = screen.getByRole('button', { name: 'Equipe: Todas' })
    await u.click(botao)
    await u.keyboard('{ArrowDown}')
    expect(screen.getByLabelText('Avaliação')).toHaveFocus()
    await u.keyboard('{ArrowDown}')
    expect(screen.getByLabelText('Beta')).toHaveFocus()
    await u.keyboard('{ArrowUp}{ArrowUp}')
    expect(screen.getByLabelText(/^Buscar/)).toHaveFocus()
    await u.type(screen.getByLabelText(/^Buscar/), 'beta{Enter}')
    expect(onChange).toHaveBeenLastCalledWith(['b'], expect.any(Boolean))
    await u.keyboard('{Escape}')
    expect(screen.getByLabelText(/^Buscar/)).toHaveValue('')
    expect(screen.getByLabelText(/^Buscar/)).toBeInTheDocument()
    await u.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByLabelText(/^Buscar/)).not.toBeInTheDocument())
    expect(screen.getByTestId('filtro-x')).toHaveFocus()
  })

  it('CA-14: Enter com várias opções ou nenhuma não marca nada; seta no fim e outras teclas não movem o foco', async () => {
    const u = userEvent.setup()
    const onChange = vi.fn()
    montar([], onChange)
    await u.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    await u.keyboard('{Enter}')
    await u.type(screen.getByLabelText(/^Buscar/), 'zzz{Enter}{ArrowDown}')
    expect(onChange).not.toHaveBeenCalled()
    await u.clear(screen.getByLabelText(/^Buscar/))
    await u.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}')
    expect(screen.getByLabelText('Gestão')).toHaveFocus()
    await u.keyboard('a')
    expect(screen.getByLabelText('Gestão')).toHaveFocus()
  })

  it('K-278 A2: o popover tem nome acessível próprio', async () => {
    const u = userEvent.setup()
    montar()
    await u.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    expect(screen.getByRole('dialog', { name: 'Equipe' })).toBeInTheDocument()
  })

  it('K-278 A3: a contagem traz o total e listas longas mostram "N opções"', async () => {
    const u = userEvent.setup()
    montar()
    await u.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    await u.type(screen.getByLabelText(/^Buscar/), 'beta')
    expect(screen.getByRole('status')).toHaveTextContent('1 opção encontrada de 3.')
    expect(screen.queryByText('3 opções')).not.toBeInTheDocument()
  })

  it('K-278 A3: com mais de 12 opções e sem busca aparece "N opções"', async () => {
    const u = userEvent.setup()
    const longa = Array.from({ length: 13 }, (_, i) => ({ id: `o${i}`, nome: `Opção ${i}` }))
    render(
      <FiltroMulti id="x" rotulo="Equipe" opcoes={longa} selecionados={[]} onChange={vi.fn()} />,
    )
    await u.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    // audível: sem aria-hidden (A5)
    expect(screen.getByText('13 opções')).toBeVisible()
    expect(screen.getByText('13 opções').closest('[aria-hidden="true"]')).toBeNull()
  })

  it('K-278 A4: a frase das marcações fora da busca é anunciada na região viva', async () => {
    const u = userEvent.setup()
    montar(['a'])
    await u.click(screen.getByRole('button', { name: 'Equipe: Avaliação' }))
    await u.type(screen.getByLabelText(/^Buscar/), 'beta')
    expect(screen.getByRole('status')).toHaveTextContent(
      '1 selecionada não aparece nesta lista, mas continua aplicada.',
    )
  })

  it('K-278 A5: Enter com uma opção anuncia "Marcada" e depois "Desmarcada"', async () => {
    const u = userEvent.setup()
    montar()
    await u.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    await u.type(screen.getByLabelText(/^Buscar/), 'beta{Enter}')
    expect(screen.getByRole('status')).toHaveTextContent('Marcada: Beta.')
    await u.keyboard('{Enter}')
    expect(screen.getByRole('status')).toHaveTextContent('Desmarcada: Beta.')
  })

  it('K-284: o clique na caixa apaga o aviso "Marcada" da região viva', async () => {
    const u = userEvent.setup()
    montar()
    await u.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    await u.type(screen.getByLabelText(/^Buscar/), 'beta{Enter}')
    expect(screen.getByRole('status')).toHaveTextContent('Marcada: Beta.')
    await u.click(screen.getByRole('checkbox', { name: 'Beta' }))
    expect(screen.getByRole('status')).not.toHaveTextContent('Marcada')
    expect(screen.getByRole('status')).not.toHaveTextContent('Desmarcada')
  })

  it('K-284: o Esc apaga o aviso "Marcada" da região viva', async () => {
    const u = userEvent.setup()
    montar()
    await u.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    await u.type(screen.getByLabelText(/^Buscar/), 'beta{Enter}')
    expect(screen.getByRole('status')).toHaveTextContent('Marcada: Beta.')
    await u.keyboard('{Escape}')
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('K-278 A6: no popover, Esc com o foco em "Fechar" fecha mesmo com texto na busca', async () => {
    const u = userEvent.setup()
    montar()
    await u.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    await u.type(screen.getByLabelText(/^Buscar/), 'zz')
    screen.getByRole('button', { name: 'Fechar' }).focus()
    await u.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByLabelText(/^Buscar/)).not.toBeInTheDocument())
  })

  it('K-278 A8: o campo traz o texto de ajuda "Digite para buscar"', async () => {
    const u = userEvent.setup()
    montar()
    await u.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    expect(screen.getByPlaceholderText('Digite para buscar')).toBeInTheDocument()
  })

  it('CA-15: fechar zera o texto', async () => {
    const u = userEvent.setup()
    montar()
    await u.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    await u.type(screen.getByLabelText(/^Buscar/), 'beta')
    await u.click(screen.getByRole('button', { name: 'Fechar' }))
    await u.click(screen.getByTestId('filtro-x'))
    expect(screen.getByLabelText(/^Buscar/)).toHaveValue('')
  })

  it('CA-16: a variante lista (folha mobile) tem o mesmo campo', async () => {
    const u = userEvent.setup()
    montar([], vi.fn(), 'lista')
    await u.type(screen.getByLabelText(/^Buscar/), 'gestao')
    expect(screen.getByLabelText('Gestão')).toBeInTheDocument()
    expect(screen.queryByLabelText('Beta')).not.toBeInTheDocument()
    await u.keyboard('{Escape}')
    expect(screen.getByLabelText(/^Buscar/)).toHaveValue('')
  })

  it('CA-16: Esc com o foco numa opção limpa a busca e mantém o popover aberto', async () => {
    const u = userEvent.setup()
    montar()
    await u.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    await u.type(screen.getByLabelText(/^Buscar/), 'beta')
    await u.keyboard('{ArrowDown}')
    expect(screen.getByLabelText('Beta')).toHaveFocus()
    await u.keyboard('{Escape}')
    expect(screen.getByLabelText(/^Buscar/)).toHaveValue('')
    expect(screen.getByLabelText('Avaliação')).toBeInTheDocument()
  })

  it('CA-16: na folha, Esc com o foco numa opção limpa a busca', async () => {
    const u = userEvent.setup()
    montar([], vi.fn(), 'lista')
    await u.type(screen.getByLabelText(/^Buscar/), 'gestao')
    await u.keyboard('{ArrowDown}')
    expect(screen.getByLabelText('Gestão')).toHaveFocus()
    await u.keyboard('{Escape}')
    expect(screen.getByLabelText(/^Buscar/)).toHaveValue('')
    expect(screen.getByLabelText('Beta')).toBeInTheDocument()
  })
})

/** Fonte cujas opções de Tipo, Sistema e Prioridade vêm vazias (recorte sem dado) ou nunca chegam (carregando). */
class FonteOpcoes extends MockFonteMetricas {
  private readonly modo: 'vazias' | 'carregando' | 'estranha' | 'erro' | 'semEquipes'
  private falhas: number
  /** Segura a próxima resposta de erro até ser resolvida (para ver o estado "Tentando de novo..."). */
  portao: Promise<void> | undefined
  chamadas = 0
  constructor(modo: 'vazias' | 'carregando' | 'estranha' | 'erro' | 'semEquipes', falhas = 0) {
    super({ latenciaMs: 0 })
    this.modo = modo
    this.falhas = falhas
  }
  override async opcoesFiltro<D extends Dominio>(
    dominio: D,
  ): Promise<Extract<OpcoesFiltro, { dominio: D }>> {
    this.chamadas++
    if (this.modo === 'carregando') return new Promise(() => {})
    if (this.modo === 'erro' && this.falhas > 0) {
      await this.portao
      this.falhas--
      throw new Error('falhou')
    }
    if (this.modo === 'erro') return super.opcoesFiltro(dominio)
    const real: OpcoesFiltro = await super.opcoesFiltro(dominio)
    let alterado: OpcoesFiltro
    if (this.modo === 'semEquipes') alterado = { ...real, equipes: [] }
    else if (real.dominio !== 'businessmap') alterado = { ...real, prioridades: [] }
    else if (this.modo === 'estranha')
      alterado = { ...real, tipos: [{ id: 'xyz', nome: 'Xyz' }, ...real.tipos] }
    else alterado = { ...real, tipos: [], sistemas: [] }
    return alterado as Extract<OpcoesFiltro, { dominio: D }>
  }
}

describe('Tipo, Sistema e Prioridade sem opções (097 K-295, A1 da UX do L6)', () => {
  it('Tipo e Sistema sem opções dizem que não há nada no recorte, sem campo de busca', async () => {
    renderizarBarra('/operacional', new FonteOpcoes('vazias'))
    await userEvent.click(await screen.findByTestId('filtro-tipo'))
    expect(await screen.findByText('Nenhum tipo disponível neste recorte.')).toBeInTheDocument()
    expect(screen.queryByTestId('tipo-busca')).toBeNull()
    await userEvent.keyboard('{Escape}')
    await userEvent.click(screen.getByTestId('filtro-sistema'))
    expect(await screen.findByText('Nenhum sistema disponível neste recorte.')).toBeInTheDocument()
    expect(screen.queryByTestId('sistema-busca')).toBeNull()
  })

  it('Prioridade sem opções (Sustentação) diz que não há nada no recorte', async () => {
    renderizarBarra('/sustentacao', new FonteOpcoes('vazias'))
    await userEvent.click(await screen.findByTestId('filtro-prioridade'))
    expect(
      await screen.findByText('Nenhuma prioridade disponível neste recorte.'),
    ).toBeInTheDocument()
    expect(screen.queryByTestId('prioridade-busca')).toBeNull()
  })

  it('enquanto as opções não chegam, diz que está carregando, não que está vazio', async () => {
    renderizarBarra('/operacional', new FonteOpcoes('carregando'))
    await userEvent.click(await screen.findByTestId('filtro-tipo'))
    expect(await screen.findByText('Carregando tipos...')).toBeInTheDocument()
    expect(screen.queryByText(/disponível neste recorte/)).toBeNull()
  })

  it('a lista vazia é uma região viva (role=status) que recebe o texto depois de montada', async () => {
    renderizarBarra('/operacional', new FonteOpcoes('vazias'))
    await userEvent.click(await screen.findByTestId('filtro-tipo'))
    const regiao = await screen.findByTestId('tipo-vazio')
    expect(regiao).toHaveAttribute('role', 'status')
    expect(regiao).toHaveTextContent('Nenhum tipo disponível neste recorte.')
  })

  it('o texto entra no <p> depois de ele estar no DOM (não como filho do JSX, N1 do K-295)', () => {
    const inseridos: string[] = []
    const observador = new MutationObserver((registros) => {
      for (const r of registros)
        if (r.target instanceof Element && r.target.getAttribute('data-testid') === 'tipo-vazio')
          inseridos.push(r.target.textContent)
    })
    observador.observe(document.body, { childList: true, subtree: true, characterData: true })
    render(
      <FiltroMulti
        id="tipo"
        rotulo="Tipo"
        opcoes={[]}
        selecionados={[]}
        onChange={vi.fn()}
        variante="lista"
        vazio="Nenhum tipo disponível neste recorte."
      />,
    )
    inseridos.push(...observador.takeRecords().map((r) => r.target.textContent ?? ''))
    observador.disconnect()
    // Se o texto fosse filho do JSX, o <p> entraria já preenchido e nenhuma mutação o teria como alvo.
    expect(inseridos).toContain('Nenhum tipo disponível neste recorte.')
  })

  it('lista que passa de com opções a sem opções, com o mesmo texto, monta o <p> preenchido (S1)', () => {
    const vazio = 'Nenhum tipo disponível neste recorte.'
    const props = { id: 'tipo', rotulo: 'Tipo', selecionados: [], onChange: vi.fn(), vazio }
    const { rerender } = render(
      <FiltroMulti {...props} variante="lista" opcoes={[{ id: 'a', nome: 'Alfa' }]} />,
    )
    expect(screen.queryByTestId('tipo-vazio')).toBeNull()
    rerender(<FiltroMulti {...props} variante="lista" opcoes={[]} />)
    expect(screen.getByTestId('tipo-vazio')).toHaveTextContent(vazio)
  })

  it('sem texto de vazio, a região da lista sem opções fica em branco', () => {
    render(
      <FiltroMulti
        id="x"
        rotulo="Tipo"
        opcoes={[]}
        selecionados={[]}
        onChange={vi.fn()}
        variante="lista"
      />,
    )
    expect(screen.queryByTestId('x-vazio')).toBeNull()
  })

  it('opções que falham: erro com texto claro em vez de Carregando', async () => {
    renderizarBarra('/operacional', new FonteOpcoes('erro', 10))
    await userEvent.click(await screen.findByTestId('filtro-tipo'))
    const regiao = await screen.findByTestId('tipo-vazio')
    expect(regiao).toHaveAttribute('role', 'status')
    expect(regiao).toHaveTextContent('Não foi possível carregar tipos.')
    expect(screen.queryByText(/Carregando/)).toBeNull()
    expect(screen.queryByTestId('tipo-busca')).toBeNull()
  })

  it('Tentar de novo refaz a consulta e a lista volta com as opções', async () => {
    renderizarBarra('/operacional', new FonteOpcoes('erro', 1))
    await userEvent.click(await screen.findByTestId('filtro-tipo'))
    await screen.findByText('Não foi possível carregar tipos.')
    await userEvent.click(screen.getByRole('button', { name: 'Tentar carregar tipos de novo' }))
    expect(await screen.findByTestId('tipo-opcao-melhoria')).toBeInTheDocument()
  })

  it('só com teclado: Enter abre o filtro com erro, o foco vai ao Tentar de novo e Enter o aciona (B1)', async () => {
    renderizarBarra('/operacional', new FonteOpcoes('erro', 1))
    // O erro já aparece quando as opções falham; espera a falha antes de abrir.
    const botao = await screen.findByTestId('filtro-tipo')
    botao.focus()
    await userEvent.keyboard('{Enter}')
    await screen.findByText('Não foi possível carregar tipos.')
    const tentar = screen.getByTestId('tipo-tentar')
    expect(tentar).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Limpar seleção' })).toHaveFocus()
    await userEvent.tab({ shift: true })
    expect(tentar).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    expect(await screen.findByTestId('tipo-opcao-melhoria')).toBeInTheDocument()
    // Com o botão fora, o foco vai ao campo de busca e não ao body (A5).
    await waitFor(() => expect(screen.getByTestId('tipo-busca')).toHaveFocus())
  })

  it('com campo de busca, o foco ao abrir continua nele', async () => {
    renderizarBarra('/operacional')
    await userEvent.click(await screen.findByTestId('filtro-tipo'))
    expect(await screen.findByTestId('tipo-busca')).toHaveFocus()
  })

  it('durante a nova tentativa o botão fica (aria-disabled, foco nele); falhou de novo, o texto muda (M1)', async () => {
    const fonte = new FonteOpcoes('erro', 10)
    renderizarBarra('/operacional', fonte)
    await userEvent.click(await screen.findByTestId('filtro-tipo'))
    await screen.findByText('Não foi possível carregar tipos.')
    let liberar = () => {}
    fonte.portao = new Promise<void>((r) => (liberar = r))
    const tentar = screen.getByTestId('tipo-tentar')
    tentar.focus()
    await userEvent.keyboard('{Enter}')
    const tentando = await screen.findByRole('button', { name: 'Tentar carregar tipos de novo' })
    expect(tentando).toBe(tentar)
    // dito uma vez só, pela região viva; o botão mantém o nome (A1)
    expect(await screen.findByTestId('tipo-tentando')).toHaveTextContent('Tentando de novo...')
    expect(tentando).not.toHaveTextContent('Tentando')
    expect(tentando).toHaveAttribute('aria-disabled', 'true')
    expect(tentando).toHaveFocus()
    // Clique durante a tentativa não dispara outra consulta (aria-disabled não bloqueia o clique).
    const antes = fonte.chamadas
    await userEvent.click(tentando)
    expect(fonte.chamadas).toBe(antes)
    liberar()
    expect(
      await screen.findByText('Ainda não foi possível carregar tipos. Tente de novo em instantes.'),
    ).toBeInTheDocument()
    const depois = screen.getByTestId('tipo-tentar')
    expect(depois).toHaveTextContent('Tentar carregar tipos de novo')
    expect(depois).not.toHaveAttribute('aria-disabled')
    await waitFor(() => expect(depois).toHaveFocus())
  })

  it('na folha, cada Tentar de novo diz o que tenta carregar (B2)', () => {
    render(
      <>
        <FiltroMulti
          id="tipo"
          rotulo="Tipo"
          opcoes={[]}
          selecionados={[]}
          onChange={vi.fn()}
          variante="lista"
          vazio="x"
          aoTentar={vi.fn()}
          tentarDe="tipos"
        />
        <FiltroMulti
          id="sistema"
          rotulo="Sistema"
          opcoes={[]}
          selecionados={[]}
          onChange={vi.fn()}
          variante="lista"
          vazio="y"
          aoTentar={vi.fn()}
        />
      </>,
    )
    expect(
      screen.getByRole('button', { name: 'Tentar carregar tipos de novo' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument()
  })

  describe('foco ao fim da nova tentativa na folha (K-338)', () => {
    function duas(tentando: boolean, comBotao = true, comOpcoes = false) {
      const props = {
        opcoes: comOpcoes ? [{ id: 'a', nome: 'Alfa' }] : [],
        selecionados: [],
        onChange: vi.fn(),
        variante: 'lista' as const,
        vazio: 'x',
        aoTentar: comBotao ? vi.fn() : undefined,
        tentando,
      }
      return (
        <>
          <button type="button">fora</button>
          <FiltroMulti id="tipo" rotulo="Tipo" {...props} />
          <FiltroMulti id="sistema" rotulo="Sistema" {...props} />
        </>
      )
    }

    it('só a lista que tinha o foco o recupera; as outras não o puxam (D1)', () => {
      const { rerender } = render(duas(false))
      screen.getByTestId('tipo-tentar').focus()
      rerender(duas(true))
      rerender(duas(false))
      expect(screen.getByTestId('tipo-tentar')).toHaveFocus()
      expect(screen.getByTestId('sistema-tentar')).not.toHaveFocus()
    })

    it('foco que saiu da lista durante a tentativa não volta (D1)', async () => {
      const { rerender } = render(duas(false))
      screen.getByTestId('tipo-tentar').focus()
      rerender(duas(true))
      await userEvent.click(screen.getByRole('button', { name: 'fora' }))
      rerender(duas(false))
      expect(screen.getByRole('button', { name: 'fora' })).toHaveFocus()
    })

    it('foco que foi ao vazio (sem destino) segue contado na lista (D1)', () => {
      const { rerender } = render(duas(false))
      screen.getByTestId('tipo-tentar').focus()
      rerender(duas(true))
      screen.getByTestId('tipo-tentar').blur()
      rerender(duas(false))
      expect(screen.getByTestId('tipo-tentar')).toHaveFocus()
    })

    it('Tentando de novo é anunciado na região viva (D2)', () => {
      const { rerender } = render(duas(false))
      expect(screen.getByTestId('tipo-tentando')).toBeEmptyDOMElement()
      expect(screen.getByTestId('tipo-tentando')).toHaveAttribute('role', 'status')
      rerender(duas(true))
      expect(screen.getByTestId('tipo-tentando')).toHaveTextContent('Tentando de novo...')
    })

    it('lista vazia sem botão depois da tentativa deixa o foco na região de vazio (D3, A7)', () => {
      const { rerender } = render(duas(false))
      screen.getByTestId('tipo-tentar').focus()
      rerender(duas(true))
      rerender(duas(true, false))
      rerender(duas(false, false))
      const regiao = screen.getByTestId('tipo-vazio')
      expect(regiao).toHaveAttribute('tabindex', '-1')
      expect(regiao).toHaveFocus()
    })

    it('com opções depois da tentativa, o foco vai ao campo de busca (A5)', () => {
      const { rerender } = render(duas(false))
      screen.getByTestId('tipo-tentar').focus()
      rerender(duas(true))
      rerender(duas(true, false, true))
      rerender(duas(false, false, true))
      expect(screen.getByTestId('tipo-busca')).toHaveFocus()
    })
  })

  it('Equipe usa o mesmo texto de vazio dos outros filtros: carregando e sem equipes (M2)', async () => {
    const { unmount } = renderizarBarra('/operacional', new FonteOpcoes('carregando'))
    await userEvent.click(await screen.findByTestId('filtro-equipe'))
    expect(await screen.findByText('Carregando equipes...')).toBeInTheDocument()
    expect(screen.queryByTestId('equipe-busca')).toBeNull()
    unmount()
    renderizarBarra('/operacional', new FonteOpcoes('semEquipes'))
    await userEvent.click(await screen.findByTestId('filtro-equipe'))
    expect(await screen.findByText('Nenhuma equipe disponível neste recorte.')).toBeInTheDocument()
    expect(screen.queryByTestId('equipe-busca')).toBeNull()
  })

  it('o erro também vale para Equipe, Sistema e Prioridade', async () => {
    renderizarBarra('/operacional', new FonteOpcoes('erro', 10))
    await userEvent.click(await screen.findByTestId('filtro-equipe'))
    expect(await screen.findByText('Não foi possível carregar equipes.')).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await userEvent.click(screen.getByTestId('filtro-sistema'))
    expect(await screen.findByText('Não foi possível carregar sistemas.')).toBeInTheDocument()
  })

  it('Prioridade com erro (Sustentação) diz que não carregou', async () => {
    renderizarBarra('/sustentacao', new FonteOpcoes('erro', 10))
    await userEvent.click(await screen.findByTestId('filtro-prioridade'))
    expect(await screen.findByText('Não foi possível carregar prioridades.')).toBeInTheDocument()
  })

  it('com opções, a lista aparece com a busca e sem a mensagem', async () => {
    renderizarBarra('/operacional')
    await userEvent.click(await screen.findByTestId('filtro-tipo'))
    expect(await screen.findByTestId('tipo-busca')).toBeInTheDocument()
    expect(screen.queryByTestId('tipo-vazio')).toBeNull()
  })

  it('opção com nome real (id fora dos tipos fixos) aparece na lista e, marcada, vira chip pelo nome (contrato 0.10.0)', async () => {
    const r = renderizarBarra('/operacional', new FonteOpcoes('estranha'))
    await userEvent.click(await screen.findByTestId('filtro-tipo'))
    expect(await screen.findByTestId('tipo-opcao-melhoria')).toBeInTheDocument()
    await userEvent.click(await screen.findByLabelText('Xyz'))
    expect(
      await screen.findByRole('button', { name: 'Remover filtro Tipo de demanda: Xyz' }),
    ).toBeInTheDocument()
    expect(new URLSearchParams(r.roteador.state.location.search).get('tipo')).toBe('Xyz')
    expect(await screen.findByLabelText('Xyz')).toBeChecked()
  })

  it('o mock não oferece Incidente (a API não devolve, A3), só os tipos do BusinessMap', async () => {
    renderizarBarra('/operacional')
    await userEvent.click(await screen.findByTestId('filtro-tipo'))
    expect(await screen.findByTestId('tipo-opcao-melhoria')).toBeInTheDocument()
    expect(screen.queryByTestId('tipo-opcao-incidente')).toBeNull()
  })
})

describe('K-689: diálogos de filtro (N11)', () => {
  const abrirPeriodo = async (onChange = vi.fn()) => {
    render(
      <FiltroPeriodo
        periodo={{ tipo: '12s' }}
        onChange={onChange}
        historico={{ inicio: '2025-01-01', fim: '2026-10-31' }}
      />,
    )
    await userEvent.click(screen.getByTestId('filtro-periodo'))
    return onChange
  }

  it('o Período fecha ao escolher uma opção pronta, e o foco volta ao botão', async () => {
    const onChange = await abrirPeriodo()
    await userEvent.click(await screen.findByRole('radio', { name: 'Últimas 4 semanas' }))
    expect(onChange).toHaveBeenCalledWith({ tipo: '4s' }, false)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(screen.getByTestId('filtro-periodo')).toHaveFocus()
  })

  it('o Personalizado continua aberto até as datas serem aplicadas e fecha ao aplicar', async () => {
    const onChange = await abrirPeriodo()
    await userEvent.click(await screen.findByRole('radio', { name: 'Personalizado' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('De'), '2026-09-01')
    await userEvent.type(screen.getByLabelText('Até'), '2026-09-30')
    await userEvent.click(screen.getByRole('button', { name: 'Aplicar período' }))
    expect(onChange).toHaveBeenCalledWith(
      { tipo: 'custom', de: '2026-09-01', ate: '2026-09-30' },
      false,
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('datas inválidas mantêm o diálogo aberto com o erro', async () => {
    const onChange = await abrirPeriodo()
    await userEvent.click(await screen.findByRole('radio', { name: 'Personalizado' }))
    await userEvent.click(screen.getByRole('button', { name: 'Aplicar período' }))
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('o diálogo de seleção múltipla diz que o conjunto marcado vale um único passo do Voltar', async () => {
    render(
      <FiltroMulti id="x" rotulo="Equipe" opcoes={opcoes} selecionados={[]} onChange={vi.fn()} />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Equipe: Todas' }))
    expect(await screen.findByTestId('x-regra-historico')).toHaveTextContent(
      'Tudo o que você marcar aqui vale um único passo do botão Voltar: ele desfaz o conjunto de uma vez.',
    )
  })
})
