import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { gerarCapacidadeMockV2 } from '@metricas-dspd/mock'
import { semOpcionaisV2 } from '@/test/semOpcionaisV2'
import { Provedores } from '@/app/App'
import { fonteDeTeste } from '@/test/helpers'
import CapacidadePage from './CapacidadePage'
import { Cruzamentos } from './Cruzamentos'

const dto = gerarCapacidadeMockV2({ hoje: '2026-11-15T12:00:00-03:00' })

type Estado = 'presente' | 'nao-observado' | 'sem-base' | 'amostra-pequena' | 'sem-dado'
const comEstados = (estados: Record<string, Estado>) => ({
  ...dto,
  cruzamentos: dto.cruzamentos!.map((c) => ({ ...c, estado: estados[c.id] ?? c.estado })),
})
const cartao = (id: string) =>
  screen.getAllByTestId('cruzamento').find((c) => c.getAttribute('data-id') === id)!

describe('Cruzamentos (F3b)', () => {
  it('mostra os sete cartões na ordem do DTO, com selo em texto, Hipótese e Como investigar', () => {
    render(<Cruzamentos dados={dto} />)
    const cartoes = screen.getAllByTestId('cruzamento')
    expect(cartoes.map((c) => c.getAttribute('data-id'))).toEqual(dto.cruzamentos!.map((c) => c.id))
    expect(cartoes).toHaveLength(7)
    const c = cartao('consultoria-alta')
    expect(within(c).getByRole('heading', { name: 'Consultoria ↑' })).toBeInTheDocument()
    expect(within(c).getByText('Hipótese, não é fato')).toBeInTheDocument()
    expect(within(c).getByText('Como investigar')).toBeInTheDocument()
    // P10: cartão sem fonte mostra o nome do indicador com "sem dado ainda", nunca número.
    expect(within(c).getByTestId('indicador-cruzamento')).toHaveTextContent(
      'Iniciativas amadurecidassem dado ainda',
    )
  })

  it('o destaque do padrão presente tem o texto além da cor', () => {
    render(<Cruzamentos dados={comEstados({ 'consultoria-alta': 'presente' })} />)
    expect(within(cartao('consultoria-alta')).getByTestId('selo-cruzamento')).toHaveTextContent(
      'Padrão presente',
    )
    expect(within(cartao('discovery-alta')).getByTestId('selo-cruzamento')).toHaveTextContent(
      'Não observado',
    )
  })

  it('amostra-pequena nunca mostra "Padrão presente" (G7)', () => {
    render(<Cruzamentos dados={comEstados({ 'saude-incidentes-queda': 'amostra-pequena' })} />)
    const selo = within(cartao('saude-incidentes-queda')).getByTestId('selo-cruzamento')
    expect(selo).toHaveTextContent('Amostra pequena')
    expect(selo).not.toHaveTextContent('Padrão presente')
    // A1: só o estado presente recebe o destaque de padrão presente.
    expect(cartao('saude-incidentes-queda')).toHaveAttribute('data-destaque', 'nao')
  })

  it('só o estado presente recebe o destaque de padrão presente', () => {
    render(<Cruzamentos dados={comEstados({ 'consultoria-alta': 'presente' })} />)
    expect(cartao('consultoria-alta')).toHaveAttribute('data-destaque', 'sim')
    // O destaque é amarelo da casca, nunca o token de alerta (vermelho).
    expect(cartao('consultoria-alta').style.borderColor).toContain('var(--cap-amarelo)')
    expect(cartao('consultoria-alta').className).not.toMatch(/alerta/)
    expect(cartao('discovery-alta')).toHaveAttribute('data-destaque', 'nao')
    expect(cartao('discovery-alta').style.borderColor).toBe('')
  })

  it('C1 e C2 vêm com as horas da Sustentação e o estado vem da resposta (v2, K-919)', () => {
    render(
      <Cruzamentos
        dados={comEstados({
          'sustentacao-incidentes-alta': 'sem-dado',
          'sustentacao-incidentes-estaveis': 'presente',
        })}
      />,
    )
    const semDado = cartao('sustentacao-incidentes-alta')
    expect(within(semDado).getByTestId('selo-cruzamento')).toHaveTextContent('Sem dado')
    expect(within(semDado).getByTestId('sem-dado-cruzamento')).toHaveTextContent('sem dado ainda')
    const presente = cartao('sustentacao-incidentes-estaveis')
    expect(within(presente).getByTestId('selo-cruzamento')).toHaveTextContent('Padrão presente')
    for (const c of [semDado, presente]) {
      expect(within(c).getByTestId('horas-cruzamento')).not.toHaveTextContent('Sem horas')
      expect(within(c).getByTestId('horas-cruzamento')).toHaveTextContent('%')
    }
  })

  it('um sem-dado com horas mostra o texto "sem dado ainda"', () => {
    render(<Cruzamentos dados={comEstados({ 'consultoria-alta': 'sem-dado' })} />)
    expect(within(cartao('consultoria-alta')).getByTestId('sem-dado-cruzamento')).toHaveTextContent(
      'sem dado ainda',
    )
  })

  it('sem cruzamentos no DTO, a aba mostra o estado vazio uma vez só e ainda traz os seis passos', () => {
    render(
      <Cruzamentos
        dados={semOpcionaisV2(gerarCapacidadeMockV2({ hoje: '2026-11-15T12:00:00-03:00' }))}
      />,
    )
    expect(screen.queryAllByTestId('cruzamento')).toHaveLength(0)
    expect(screen.getByText('Cruzamentos ainda sem dado')).toBeInTheDocument()
    expect(screen.queryByText('sem dado ainda')).toBeNull()
    expect(screen.getByTestId('passos-analise')).toBeInTheDocument()
  })

  it('mostra o título e a frase do protótipo e as etiquetas Hipótese e Como investigar', () => {
    render(<Cruzamentos dados={dto} />)
    expect(
      screen.getByRole('heading', { name: 'Cruzamentos para tomada de decisão' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Destacados em amarelo: padrões presentes/)).toBeInTheDocument()
    expect(screen.getAllByText('Hipótese, não é fato')).toHaveLength(7)
    expect(screen.getAllByText('Como investigar')).toHaveLength(7)
  })

  it('o cartão Discovery sem fonte mostra o nome do indicador como sem dado ainda', () => {
    render(<Cruzamentos dados={dto} />)
    const ind = within(cartao('discovery-alta')).getByTestId('indicador-cruzamento')
    expect(ind).toHaveTextContent('Hipóteses testadas')
    expect(ind).toHaveTextContent('sem dado ainda')
  })

  it('a legenda explica os selos Amostra pequena e Sem base e o p.p.', () => {
    render(<Cruzamentos dados={dto} />)
    const legenda = screen.getByTestId('legenda-selos')
    expect(legenda).toHaveTextContent('Amostra pequena: poucos itens')
    expect(legenda).toHaveTextContent('Sem base: ainda não há meses de referência')
    expect(screen.getByText(/quer dizer pontos percentuais/)).toBeInTheDocument()
  })

  it('o C5 lê Prazos cumpridos da linha Evolução de negócio, mesmo com outro valor em linha anterior', () => {
    const linhas = dto.businessmap.placar.linhas
    const evolucao = linhas.find((l) => l.categoria === 'evolucao-negocio')!
    const regulatorio = linhas.find((l) => l.categoria === 'regulatorio')!
    const trocar = (l: typeof evolucao, valor: number) => ({
      ...l,
      indicadores: l.indicadores.map((i) =>
        i.id === 'prazos-cumpridos' ? ({ ...i, atual: valor } as typeof i) : i,
      ),
    })
    const dados = {
      ...dto,
      businessmap: {
        ...dto.businessmap,
        placar: {
          ...dto.businessmap.placar,
          linhas: [
            trocar(regulatorio, 11),
            trocar(evolucao, 77),
            ...linhas.filter((l) => l !== evolucao && l !== regulatorio),
          ],
        },
      },
    }
    render(<Cruzamentos dados={dados} />)
    const indicador = within(cartao('administrativo-sem-melhora')).getByTestId(
      'indicador-cruzamento',
    )
    expect(indicador).toHaveTextContent('77')
    expect(indicador).not.toHaveTextContent('11')
  })

  it('o C4 lê Avaliações com evolução da linha Capacitação, mesmo com outro valor em linha anterior', () => {
    const linhas = dto.businessmap.placar.linhas
    const capacitacao = linhas.find((l) => l.categoria === 'capacitacao')!
    const regulatorio = linhas.find((l) => l.categoria === 'regulatorio')!
    // No mock o indicador do C4 vem sem dado; parte-se de um indicador com dado, com o id do C4.
    const base = {
      ...linhas
        .find((l) => l.categoria === 'evolucao-negocio')!
        .indicadores.find((i) => i.id === 'prazos-cumpridos')!,
      id: 'avaliacoes-com-evolucao',
    }
    const comValor = (l: typeof capacitacao, valor: number) => ({
      ...l,
      indicadores: [
        ...l.indicadores.filter((i) => i.id !== 'avaliacoes-com-evolucao'),
        { ...base, atual: valor } as typeof base,
      ],
    })
    const dados = {
      ...dto,
      businessmap: {
        ...dto.businessmap,
        placar: {
          ...dto.businessmap.placar,
          linhas: [
            comValor(regulatorio, 11),
            comValor(capacitacao, 77),
            ...linhas.filter((l) => l !== capacitacao && l !== regulatorio),
          ],
        },
      },
    }
    render(<Cruzamentos dados={dados} />)
    const indicador = within(cartao('capacitacao-sem-evolucao')).getByTestId('indicador-cruzamento')
    expect(indicador).toHaveTextContent('77')
    expect(indicador).not.toHaveTextContent('11')
  })

  it('o MTTR vem explicado no cartão de sustentação', () => {
    render(<Cruzamentos dados={dto} />)
    expect(
      within(cartao('sustentacao-incidentes-alta')).getByText(
        /MTTR \(tempo médio para restaurar o serviço\)/,
      ),
    ).toBeInTheDocument()
  })

  it('os seis passos têm o texto do HTML (G8: "antes de definir metas" fica)', () => {
    render(<Cruzamentos dados={dto} />)
    const passos = within(screen.getByTestId('passos-analise')).getAllByRole('listitem')
    expect(passos).toHaveLength(6)
    expect(passos[1]).toHaveTextContent('antes de definir metas')
  })
})

describe('Cruzamentos na página (F3b, G8)', () => {
  const montar = (url: string) =>
    render(
      <Provedores fonte={fonteDeTeste}>
        <MemoryRouter initialEntries={[url]}>
          <CapacidadePage estado="vazio" dados={dto} />
        </MemoryRouter>
      </Provedores>,
    )

  it('os passos ficam na aba Cruzamentos e a tabela por pessoa só na Visão executiva', () => {
    const { unmount } = montar('/tatico/capacidade?visao=cruzamentos')
    expect(screen.getByTestId('cruzamentos-capacidade')).toBeInTheDocument()
    expect(screen.getByTestId('passos-analise')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Por pessoa' })).toBeNull()
    unmount()
    montar('/tatico/capacidade')
    expect(screen.queryByTestId('passos-analise')).toBeNull()
    expect(screen.getByRole('heading', { name: 'Por pessoa' })).toBeInTheDocument()
  })
})

describe('Cruzamentos: recomendados do lote FB (K-1010, K-1007)', () => {
  it('K-1010 review A1: indicador semDado mostra só o rótulo e "sem dado ainda", sem base nem situação', () => {
    render(<Cruzamentos dados={dto} />)
    const ind = within(cartao('capacitacao-sem-evolucao')).getByTestId('indicador-cruzamento')
    expect(ind).toHaveTextContent(/^Avaliações com evoluçãosem dado ainda$/)
    expect(ind.querySelector('strong')).toBeNull()
    expect(within(ind).queryByTestId('situacao-indicador')).toBeNull()
  })

  it('K-1010 UX A2: a fonte do Acelerato vem depois do número grande, para os dois números alinharem', () => {
    render(<Cruzamentos dados={dto} />)
    const ind = within(cartao('sustentacao-incidentes-alta')).getByTestId('indicador-cruzamento')
    const numero = ind.querySelector('strong')!
    const fonte = within(ind).getByTestId('fonte-indicador')
    expect(fonte).toHaveTextContent('Acelerato')
    expect(numero.compareDocumentPosition(fonte) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    // o número é o primeiro texto grande depois do rótulo: nada entre o rótulo e ele
    expect(numero.previousElementSibling).toHaveTextContent('Incidentes do mês (contexto)')
  })

  it('K-1010 UX A3: a borda do destaque é mais escura que o amarelo puro da casca', () => {
    render(<Cruzamentos dados={comEstados({ 'consultoria-alta': 'presente' })} />)
    const borda = cartao('consultoria-alta').style.borderColor
    expect(borda).toContain('#000')
    expect(borda).not.toBe('var(--cap-amarelo)')
  })

  it('K-958 UX A2: cada cartão separa o fato (o que os dados mostram) da hipótese, marcada como não confirmada', () => {
    render(<Cruzamentos dados={dto} />)
    const c = cartao('consultoria-alta')
    expect(within(c).getByTestId('rotulo-fato')).toHaveTextContent('O que os dados mostram')
    const hip = within(c).getByTestId('bloco-hipotese')
    expect(hip).toHaveTextContent('Hipótese, não é fato')
    expect(hip).toHaveTextContent('Uma explicação possível, ainda não confirmada.')
    expect(hip).not.toContainElement(within(c).getByTestId('horas-cruzamento'))
    expect(screen.getAllByTestId('rotulo-fato')).toHaveLength(7)
  })

  it('K-1010 UX A4: as etiquetas Hipótese e Como investigar têm 12 px, não 10 px', () => {
    render(<Cruzamentos dados={dto} />)
    for (const e of within(cartao('consultoria-alta')).getAllByText(
      /^(Hipótese, não é fato|Como investigar)$/,
    )) {
      expect(e).toHaveClass('text-xs')
      expect(e.className).not.toMatch(/text-\[10px\]/)
    }
  })

  it('K-1010 QA A1: os seis passos em 1, 2 e 3 colunas (441 e 851 px) com círculo amarelo numerado', () => {
    render(<Cruzamentos dados={dto} />)
    const lista = screen.getByTestId('passos-analise')
    expect(lista).toHaveClass('grid-cols-1', 'min-[441px]:grid-cols-2', 'min-[851px]:grid-cols-3')
    const circulos = lista.querySelectorAll('li > strong[aria-hidden="true"]')
    expect(circulos).toHaveLength(6)
    circulos.forEach((c, i) => {
      expect((c as HTMLElement).style.background).toBe('var(--cap-amarelo)')
      expect(c).toHaveTextContent(String(i + 1))
    })
  })

  it('K-1007 review A6: a página passa o teto de apontamento à legenda da cobertura transversal', () => {
    const dados = {
      ...dto,
      businessmap: {
        ...dto.businessmap,
        capacidade: { ...dto.businessmap.capacidade, tetoApontadasPorDiaSegundos: 28800 },
      },
    }
    render(
      <Provedores fonte={fonteDeTeste}>
        <MemoryRouter initialEntries={['/tatico/capacidade']}>
          <CapacidadePage estado="vazio" dados={dados} />
        </MemoryRouter>
      </Provedores>,
    )
    const transversais = screen.getByTestId('transversais')
    expect(transversais).toHaveTextContent('até 8 h 00 por dia útil')
    expect(transversais).not.toHaveTextContent('8 h 48')
  })
  describe('texto do valor e da base no cartão (K-1010 QA A1)', () => {
    const comIndicador = (parcial: Record<string, unknown>) => {
      const linhas = dto.businessmap.placar.linhas
      const modelo = linhas
        .find((l) => l.categoria === 'evolucao-negocio')!
        .indicadores.find((i) => i.id === 'prazos-cumpridos')!
      const novo = { ...modelo, id: 'avaliacoes-com-evolucao', semDado: false, ...parcial }
      const dados = {
        ...dto,
        businessmap: {
          ...dto.businessmap,
          placar: {
            ...dto.businessmap.placar,
            linhas: linhas.map((l) =>
              l.categoria === 'capacitacao'
                ? {
                    ...l,
                    indicadores: [
                      ...l.indicadores.filter((i) => i.id !== 'avaliacoes-com-evolucao'),
                      novo as typeof modelo,
                    ],
                  }
                : l,
            ),
          },
        },
      }
      render(<Cruzamentos dados={dados} />)
      return {
        ind: within(cartao('capacitacao-sem-evolucao')).getByTestId('indicador-cruzamento'),
        modelo,
      }
    }

    it('mostra "base: X" com a base formatada na unidade', () => {
      const { ind, modelo } = comIndicador({ atual: 40, base: 25 })
      expect(modelo.unidade).toBe('pct')
      expect(ind.querySelector('strong')).toHaveTextContent('40')
      expect(ind).toHaveTextContent(/base: 25/)
      expect(ind).not.toHaveTextContent('sem linha de base')
    })

    it('base nula mostra "base: sem linha de base" e mantém o valor atual', () => {
      const { ind } = comIndicador({ atual: 40, base: null })
      expect(ind).toHaveTextContent('base: sem linha de base')
      expect(ind.querySelector('strong')).toHaveTextContent('40')
    })

    it('atual nulo sem semDado mostra "sem dado ainda" no número grande e a base escrita', () => {
      const { ind } = comIndicador({ atual: null, base: 25 })
      expect(ind.querySelector('strong')).toHaveTextContent(/^sem dado ainda$/)
      expect(ind).toHaveTextContent(/base: 25/)
      expect(ind.textContent).not.toMatch(/NaN|null/)
    })
  })
})
