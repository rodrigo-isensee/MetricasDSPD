import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ContextoPreferenciasPainel, type PreferenciasPainel } from '@/components/ui'
import { IndiceDeSecoes, SECAO_MAIS_METRICAS, resumoDaSecao } from './IndiceDeSecoes'

describe('IndiceDeSecoes fora de um painel com preferências', () => {
  it('lista todas as seções, inclusive "Mais métricas", como âncoras', () => {
    render(
      <IndiceDeSecoes
        secoes={[
          ['prazos', 'Prazos', ['s2', 's1']],
          SECAO_MAIS_METRICAS,
          ['percepcao', 'Percepção de valor', ['pv1']],
        ]}
      />,
    )
    const links = screen.getAllByRole('link')
    expect(links.map((l) => [l.textContent, l.getAttribute('href')])).toEqual([
      ['Prazos', '#prazos'],
      ['Mais métricas', '#mais-metricas'],
      ['Percepção de valor', '#percepcao'],
    ])
    expect(screen.getByRole('navigation', { name: 'Ir para' })).toBeInTheDocument()
  })

  it('por padrão segue o fluxo da página: não é fixo nem publica --h-indice', () => {
    render(<IndiceDeSecoes secoes={[['prazos', 'Prazos', []]]} />)
    const nav = screen.getByRole('navigation', { name: 'Ir para' })
    expect(nav).not.toHaveClass('fixavel:sticky')
    expect(document.documentElement.style.getPropertyValue('--h-indice')).toBe('')
  })

  it('com fixo, fica logo abaixo do cabeçalho, pela variável CSS, sem --h-filtros (K-416, 048-03)', () => {
    render(<IndiceDeSecoes fixo secoes={[['prazos', 'Prazos', []], SECAO_MAIS_METRICAS]} />)
    const nav = screen.getByRole('navigation', { name: 'Ir para' })
    expect(nav).toHaveClass('fixavel:sticky', 'z-20', 'bg-fundo')
    expect(nav.className).toContain('fixavel:top-[var(--h-cabecalho)]')
    expect(nav.className).not.toContain('--h-filtros')
    for (const link of screen.getAllByRole('link')) expect(link).toHaveClass('alvo')
  })

  it('publica a própria altura em --h-indice e a retira ao desmontar (WCAG 2.4.11)', () => {
    const { unmount } = render(<IndiceDeSecoes fixo secoes={[['prazos', 'Prazos', []]]} />)
    expect(document.documentElement.style.getPropertyValue('--h-indice')).toMatch(/px$/)
    unmount()
    expect(document.documentElement.style.getPropertyValue('--h-indice')).toBe('')
  })
})

describe('IndiceDeSecoes com resumo por seção (F8, U3)', () => {
  const SECOES = [
    ['tempo', 'Tempo', ['o3', 'o9']],
    ['backlog', 'Backlog', ['o10', 'o7']],
    ['fluxo', 'Fluxo', ['o4']],
    SECAO_MAIS_METRICAS,
  ] as const

  it('resumoDaSecao conta só os itens do "Pede atenção" nos cartões da seção e os ocultos', () => {
    expect(resumoDaSecao(['o3', 'o9'], [{ id: 'o3' }, { id: 'o10' }], 0)).toBe(
      '1 métrica pede atenção',
    )
    expect(resumoDaSecao(['o10', 'o7'], [{ id: 'o10' }, { id: 'o7' }], 1)).toBe(
      '2 métricas pedem atenção, 1 métrica oculta',
    )
    expect(resumoDaSecao(['o4'], [{ id: 'o3' }], 0)).toBe('')
    expect(resumoDaSecao(['o10', 'o7'], [], 2)).toBe('2 métricas ocultas')
  })

  it('mostra "Tempo (1 métrica pede atenção)" no link e não põe resumo onde nada pede atenção', () => {
    render(<IndiceDeSecoes secoes={SECOES} atencao={[{ id: 'o3' }]} />)
    expect(screen.getByRole('link', { name: 'Tempo (1 métrica pede atenção)' })).toHaveAttribute(
      'href',
      '#tempo',
    )
    expect(screen.getByRole('link', { name: 'Fluxo' })).toHaveAttribute('href', '#fluxo')
    expect(screen.getByRole('link', { name: 'Mais métricas' })).toBeInTheDocument()
  })

  it('sem itens de atenção o índice fica só com os nomes', () => {
    render(<IndiceDeSecoes secoes={SECOES} />)
    expect(screen.getAllByRole('link').map((l) => l.textContent)).toEqual([
      'Tempo',
      'Backlog',
      'Fluxo',
      'Mais métricas',
    ])
  })

  it('cada entrada é um item de uma lista dentro do nav (leitor de tela anuncia "1 de n")', () => {
    render(<IndiceDeSecoes secoes={SECOES} />)
    const nav = screen.getByRole('navigation', { name: 'Ir para' })
    expect(within(nav).getByRole('list')).toBeInTheDocument()
    expect(within(nav).getAllByRole('listitem')).toHaveLength(4)
  })

  it('atencao nulo (faixa ainda não sabe): nenhum resumo, nem de ocultas', () => {
    const prefs = {
      cartoes: [],
      lugar: () => 'painel',
      habilitada: () => true,
      estaOculto: (id: string) => id === 'o10',
    } as unknown as PreferenciasPainel
    render(
      <ContextoPreferenciasPainel.Provider value={prefs}>
        <IndiceDeSecoes secoes={SECOES} atencao={null} />
      </ContextoPreferenciasPainel.Provider>,
    )
    expect(screen.getAllByRole('link').map((l) => l.textContent)).toEqual([
      'Tempo',
      'Backlog',
      'Fluxo',
    ])
  })

  it('conta as métricas ocultas da seção parcialmente oculta; a toda oculta some do índice', () => {
    const ocultos = new Set(['o10', 'o4'])
    const prefs = {
      cartoes: [],
      lugar: () => 'painel',
      habilitada: () => true,
      estaOculto: (id: string) => ocultos.has(id),
    } as unknown as PreferenciasPainel
    render(
      <ContextoPreferenciasPainel.Provider value={prefs}>
        <IndiceDeSecoes secoes={SECOES} atencao={[{ id: 'o7' }]} />
      </ContextoPreferenciasPainel.Provider>,
    )
    expect(
      screen.getByRole('link', {
        name: 'Backlog (1 métrica pede atenção, 1 métrica oculta)',
      }),
    ).toBeInTheDocument()
    // Um cartão que pede atenção e está oculto: o resumo diz "métrica" nas duas partes (A5 da UX).
    expect(screen.queryByRole('link', { name: /Fluxo/ })).not.toBeInTheDocument()
  })
})

describe('F7b do 122: o índice segue o lugar efetivo e a habilitada, não o grupo do catálogo', () => {
  const SECOES = [
    ['tempo', 'Tempo', ['o3', 'o9']],
    ['fluxo', 'Fluxo', ['o4']],
    SECAO_MAIS_METRICAS,
  ] as const
  const comMarcacao = (
    desabilitadas: string[],
    noLugarComplementares: string[],
    marcadoresVisiveis = true,
  ) =>
    ({
      cartoes: [
        { id: 'o3', grupo: 'nucleo' },
        { id: 'o9', grupo: 'nucleo' },
        { id: 'o5', grupo: 'complementar' },
        { id: 'o4', grupo: 'nucleo' },
      ],
      marcadoresVisiveis,
      estaOculto: () => false,
      lugar: (id: string) => (noLugarComplementares.includes(id) ? 'complementares' : 'painel'),
      habilitada: (id: string) => !desabilitadas.includes(id),
    }) as unknown as PreferenciasPainel
  const nomes = (prefs: PreferenciasPainel) => {
    render(
      <ContextoPreferenciasPainel.Provider value={prefs}>
        <IndiceDeSecoes secoes={SECOES} atencao={null} />
      </ContextoPreferenciasPainel.Provider>,
    )
    return screen.getAllByRole('link').map((l) => l.textContent)
  }

  it('"Mais métricas" some quando nada está no lugar complementares, mesmo com complementar no catálogo', () => {
    // o5 é complementar no catálogo, mas foi posta no painel: não há nada em "Mais métricas".
    expect(nomes(comMarcacao([], []))).not.toContain('Mais métricas')
  })

  it('"Mais métricas" aparece quando um núcleo foi posto nos complementares', () => {
    expect(nomes(comMarcacao([], ['o4']))).toContain('Mais métricas')
  })

  it('a seção cujos cartões foram todos para os complementares sai do índice do painel', () => {
    expect(nomes(comMarcacao([], ['o4']))).not.toContain('Fluxo')
  })

  it('seção toda desabilitada: com marcadores o link fica (leva ao marcador); escondidos, sai', () => {
    expect(nomes(comMarcacao(['o4'], []))).toContain('Fluxo')
  })

  it('seção toda desabilitada com os marcadores escondidos não deixa link para o vazio', () => {
    expect(nomes(comMarcacao(['o4'], [], false))).not.toContain('Fluxo')
  })

  it('só desabilitada nos complementares e marcadores escondidos: sem âncora de "Mais métricas"', () => {
    expect(nomes(comMarcacao(['o5'], ['o5'], false))).not.toContain('Mais métricas')
  })
})

describe('F11: o Ir para leva o foco ao título da seção (CA-F11-1 e 2)', () => {
  function montar() {
    window.location.hash = ''
    Element.prototype.scrollIntoView = () => {}
    render(
      <>
        <IndiceDeSecoes
          secoes={[
            ['prazos', 'Prazos', []],
            ['fluxo', 'Fluxo', []],
          ]}
        />
        <section id="prazos">
          <h2 id="prazos-titulo" tabIndex={-1} data-cartao-titulo>
            Prazos
          </h2>
        </section>
        <section id="fluxo">
          <h2 id="fluxo-titulo" tabIndex={-1} data-cartao-titulo>
            Fluxo
          </h2>
        </section>
      </>,
    )
  }

  it('tocar uma seção foca o h2 dela e atualiza o hash', async () => {
    montar()
    await userEvent.click(screen.getByRole('link', { name: 'Fluxo' }))
    expect(screen.getByRole('heading', { name: 'Fluxo' })).toHaveFocus()
    expect(window.location.hash).toBe('#fluxo')
  })

  it('tocar de novo a seção do hash atual também move o foco', async () => {
    montar()
    const link = screen.getByRole('link', { name: 'Prazos' })
    await userEvent.click(link)
    expect(screen.getByRole('heading', { name: 'Prazos' })).toHaveFocus()
    ;(document.activeElement as HTMLElement).blur()
    await userEvent.click(link)
    expect(window.location.hash).toBe('#prazos')
    expect(screen.getByRole('heading', { name: 'Prazos' })).toHaveFocus()
  })

  it('"Mais métricas" recolhido ou aberto: o foco vai à summary, não à primeira subseção', async () => {
    window.location.hash = ''
    Element.prototype.scrollIntoView = () => {}
    render(
      <>
        <IndiceDeSecoes secoes={[SECAO_MAIS_METRICAS]} />
        <details id="mais-metricas">
          <summary>Mais métricas deste painel</summary>
          <h2 id="compl-x-titulo" tabIndex={-1} data-cartao-titulo>
            Subseção
          </h2>
        </details>
      </>,
    )
    const resumo = screen.getByText('Mais métricas deste painel')
    await userEvent.click(screen.getByRole('link', { name: 'Mais métricas' }))
    expect(resumo).toHaveFocus()
    expect(window.location.hash).toBe('#mais-metricas')
    ;(document.activeElement as HTMLElement).blur()
    document.querySelector('details')!.open = true
    await userEvent.click(screen.getByRole('link', { name: 'Mais métricas' }))
    expect(resumo).toHaveFocus()
  })

  it('seção sem alvo na página: deixa o clique nativo, sem foco movido nem preventDefault', () => {
    window.location.hash = ''
    Element.prototype.scrollIntoView = () => {}
    render(<IndiceDeSecoes secoes={[['ausente', 'Ausente', []]]} />)
    const link = screen.getByRole('link', { name: 'Ausente' })
    const antes = document.activeElement
    const clique = new MouseEvent('click', { bubbles: true, cancelable: true })
    link.dispatchEvent(clique)
    expect(clique.defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(antes)
  })
})
