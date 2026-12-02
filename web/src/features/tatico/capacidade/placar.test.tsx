import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { gerarCapacidadeMockV2 } from '@metricas-dspd/mock'
import { Provedores } from '@/app/App'
import { fonteDeTeste } from '@/test/helpers'
import CapacidadePage from './CapacidadePage'
import { formatarValor } from './formatarUnidade'
import { IndicadorPlacar } from './IndicadorPlacar'
import { Placar } from './Placar'

const dto = gerarCapacidadeMockV2({ hoje: '2026-11-15T12:00:00-03:00' })

const linhaDe = (rotulo: string) =>
  screen
    .getAllByTestId('linha-placar')
    .find((l) => within(l).getByRole('rowheader').textContent.includes(rotulo))!

describe('Placar (F3)', () => {
  it('mostra uma linha por categoria do DTO, com esforço em % e p.p., e a frase da Leitura vinda do DTO', () => {
    render(<Placar dados={dto} />)
    const linhas = screen.getAllByTestId('linha-placar')
    expect(linhas).toHaveLength(dto.businessmap.placar.linhas.length)
    const evolucao = linhaDe('Evolução de negócio')
    expect(within(evolucao).getByTestId('esforco-placar')).toHaveTextContent(/34,9%.*-5,9 p\.p\./)
    // O movimento não aparece escrito, só para leitor de tela (sr-only).
    const movimento = within(evolucao).getByText(/^(em alta|em queda|estável)/)
    expect(movimento).toHaveClass('sr-only')
    expect(within(evolucao).getByTestId('leitura-placar')).toHaveTextContent(
      'Eficiência: menos horas, resultado melhor',
    )
    expect(
      screen.getByRole('table', { name: /placar esforço × resultado por categoria/i }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('columnheader').map((c) => c.textContent)).toEqual([
      'Categoria',
      'Esforço · % horas',
      'Resultados · valor atual, linha de base e situação',
      'Leitura (hipótese)',
    ])
  })

  it('indicador semDado mostra "sem dado ainda" e nenhum número nem etiqueta', () => {
    render(<Placar dados={dto} />)
    const item = within(linhaDe('Consultoria')).getByText('Hipóteses testadas').closest('li')!
    expect(item).toHaveTextContent('sem dado ainda')
    expect(item).not.toHaveTextContent(/\d/)
    expect(within(item).queryByTestId('situacao-indicador')).toBeNull()
    expect(within(linhaDe('Consultoria')).getByTestId('leitura-placar')).toHaveTextContent(
      'sem leitura automática',
    )
  })

  it('o ciclo mostra um valor (a mediana) e escreve a janela de 12 semanas, sem P85 nem P95', () => {
    render(<Placar dados={dto} />)
    const ciclo = within(linhaDe('Evolução de negócio'))
      .getAllByTestId('indicador-placar')
      .find((i) => i.dataset.id === 'ciclo-mediana')!
    expect(ciclo).toHaveTextContent('5 dias úteis')
    expect(ciclo).toHaveTextContent('janela de 12 semanas')
    expect(ciclo).toHaveTextContent('Melhor')
    expect(screen.queryByText(/p85|p95/i)).toBeNull()
  })

  it('amostra pequena mostra o aviso do DTO com a quantidade, e a situação em texto', () => {
    render(<Placar dados={dto} />)
    const reg = within(linhaDe('Regulatório'))
    expect(reg.getByText('Amostra pequena: 5 itens (menos de 20)')).toBeInTheDocument()
    expect(reg.getByTestId('situacao-indicador')).toHaveTextContent('Pior')
  })

  it('a linha Sustentação vem com o % das horas do DTO (v2), nunca traço fixo nem o texto da fonte do Acelerato', () => {
    render(<Placar dados={dto} />)
    const linha = dto.businessmap.placar.linhas.find((l) => l.categoria === 'sustentacao')!
    expect(linha.pct).not.toBeNull()
    const esforco = within(linhaDe('Sustentação')).getByTestId('esforco-placar')
    expect(esforco).toHaveTextContent('%')
    expect(esforco).not.toHaveTextContent('Sem horas')
  })

  it('pct nulo na linha mostra só o traço, nunca 0%', () => {
    const alterado = {
      ...dto,
      businessmap: {
        ...dto.businessmap,
        placar: {
          ...dto.businessmap.placar,
          linhas: dto.businessmap.placar.linhas.map((l) =>
            l.categoria === 'sustentacao' ? { ...l, pct: null, variacaoPp: null } : l,
          ),
        },
      },
    }
    render(<Placar dados={alterado} />)
    const esforco = within(linhaDe('Sustentação')).getByTestId('esforco-placar')
    expect(esforco).toHaveTextContent('—')
    expect(esforco).not.toHaveTextContent('%')
  })

  it('mostra as notas de rodapé do método', () => {
    render(<Placar dados={dto} />)
    const notas = screen.getByTestId('notas-placar')
    expect(notas).toHaveTextContent('Indicadores sugeridos, a validar')
    expect(notas).toHaveTextContent('Contexto = volume sem julgamento')
  })
})

describe('Placar na página (F3)', () => {
  const montar = (url: string, dados?: typeof dto) =>
    render(
      <Provedores fonte={fonteDeTeste}>
        <MemoryRouter initialEntries={[url]}>
          <CapacidadePage estado="vazio" {...(dados ? { dados } : {})} />
        </MemoryRouter>
      </Provedores>,
    )

  it('?visao=placar com dados mostra o Placar; sem dados mantém o vazio', () => {
    const { unmount } = montar('/tatico/capacidade?visao=placar', dto)
    expect(screen.getByTestId('placar-capacidade')).toBeInTheDocument()
    unmount()
    montar('/tatico/capacidade?visao=placar')
    expect(screen.queryByTestId('placar-capacidade')).toBeNull()
    expect(screen.getByTestId('estado-vazio-CAP-placar')).toBeInTheDocument()
  })
})

describe('formatarValor (F3)', () => {
  it('formata cada unidade do contrato sem fazer conta', () => {
    expect(formatarValor('pct', 12)).toBe('12%')
    expect(formatarValor('pct', 12.5)).toBe('12,5%')
    expect(formatarValor('numero', 14)).toBe('14')
    expect(formatarValor('reais', 4200)).toMatch(/^R\S*\s4\.200$/)
    expect(formatarValor('dias', 1)).toBe('1 dia útil')
    expect(formatarValor('dias', 5)).toBe('5 dias úteis')
    expect(formatarValor('horas', 3.5)).toBe('3,5 h')
  })
})

describe('Indicadores do Acelerato no Placar (F3ac)', () => {
  const doAcelerato = (linha: HTMLElement) => within(linha).queryByTestId('indicadores-acelerato')

  it('põe cada indicador do bloco acelerato na linha de linhaPlacar, com o rótulo da fonte', () => {
    render(<Placar dados={dto} />)
    const sust = doAcelerato(linhaDe('Sustentação'))!
    const ids = within(sust)
      .getAllByTestId('indicador-placar')
      .map((i) => i.dataset.id)
    expect(ids).toEqual(
      dto.acelerato.indicadores.filter((i) => i.linhaPlacar === 'sustentacao').map((i) => i.id),
    )
    const saude = doAcelerato(linhaDe('Saúde tecnológica'))!
    expect(within(saude).getByText('Incidentes do mês')).toBeInTheDocument()
    expect(doAcelerato(linhaDe('Evolução de negócio'))).toBeNull()
    const todos = screen
      .getAllByTestId('indicador-placar')
      .filter((i) => i.dataset.origem === 'acelerato')
    expect(todos).toHaveLength(dto.acelerato.indicadores.length)
    for (const i of todos)
      expect(within(i).getByTestId('fonte-indicador')).toHaveTextContent(
        'Acelerato · todas as equipes',
      )
  })

  it('o indicador do BusinessMap não leva o rótulo do Acelerato e as listas ficam separadas', () => {
    render(<Placar dados={dto} />)
    const bm = screen
      .getAllByTestId('indicador-placar')
      .filter((i) => i.dataset.origem === 'businessmap')
    expect(bm.length).toBeGreaterThan(0)
    for (const i of bm) expect(within(i).queryByTestId('fonte-indicador')).toBeNull()
    expect(within(doAcelerato(linhaDe('Sustentação'))!).queryAllByText(/hipóteses/i)).toHaveLength(
      0,
    )
  })

  it('mostra o valor, a situação em texto e o aviso de amostra pequena do DTO; o MTTR vem por prioridade, nunca agregado', () => {
    render(<Placar dados={dto} />)
    const sust = doAcelerato(linhaDe('Sustentação'))!
    const p1 = within(sust).getByText('MTTR P1 (horas)').closest('li')!
    expect(p1).toHaveTextContent('3,5 h')
    expect(p1).toHaveTextContent('Melhor')
    const p2 = within(sust).getByText('MTTR P2 (horas)').closest('li')!
    expect(p2).toHaveTextContent('Amostra pequena: 9 itens (menos de 20)')
    const mttr = within(sust)
      .getAllByTestId('indicador-placar')
      .filter((i) => i.dataset.id?.startsWith('mttr'))
    expect(mttr.map((i) => i.dataset.id)).toEqual(['mttr-p1', 'mttr-p2'])
  })

  it('indicador do Acelerato sem dado mostra "sem dado ainda", sem número, e ainda leva o rótulo da fonte', () => {
    const alterado = {
      ...dto,
      acelerato: {
        ...dto.acelerato,
        indicadores: dto.acelerato.indicadores.map((i) =>
          i.id === 'reincidencia'
            ? {
                ...i,
                semDado: true as const,
                atual: null,
                base: null,
                situacao: null,
                amostraPequena: false as const,
                aviso: null,
              }
            : i,
        ),
      },
    }
    render(<Placar dados={alterado} />)
    const item = within(doAcelerato(linhaDe('Sustentação'))!)
      .getByText('Reincidência')
      .closest('li')!
    expect(item).toHaveTextContent('sem dado ainda')
    expect(item).not.toHaveTextContent(/\d/)
    expect(within(item).getByTestId('fonte-indicador')).toBeInTheDocument()
  })

  it('sem indicadores do Acelerato, nenhuma lista do Acelerato aparece', () => {
    render(<Placar dados={{ ...dto, acelerato: { ...dto.acelerato, indicadores: [] } }} />)
    expect(screen.queryByTestId('indicadores-acelerato')).toBeNull()
  })

  it('P9: a tabela tem a barrinha da categoria, a Leitura em negrito e a situação como pílula com símbolo e texto', () => {
    render(<Placar dados={dto} />)
    const linha = linhaDe('Evolução de negócio')
    const barra = within(linha).getByRole('rowheader').querySelector('span[aria-hidden="true"]')!
    expect(barra).toHaveClass('w-1.5', 'h-7')
    expect(within(linha).getByTestId('leitura-placar')).toHaveClass('font-semibold')
    const pilula = within(linha).getAllByTestId('situacao-indicador')[0]!
    expect(pilula).toHaveClass('rounded-xl')
    expect(pilula.textContent).toMatch(/^[▲▼▬●○] \S+/)
  })

  it('P9: cada situação tem a sua cor (Melhor verde, Pior vermelho, Estável cinza, Contexto índigo)', () => {
    const base = dto.businessmap.placar.linhas
      .flatMap((l) => l.indicadores)
      .find((i) => !i.semDado)!
    const esperado: Record<string, [string, string]> = {
      melhor: ['bg-ok-fundo', 'text-ok'],
      pior: ['bg-alerta-fundo', 'text-alerta'],
      estavel: ['bg-borda', 'text-texto'],
      contexto: ['bg-acento-fundo', 'text-acento'],
    }
    for (const [situacao, [fundo, texto]] of Object.entries(esperado)) {
      const { unmount } = render(
        <ul>
          <IndicadorPlacar indicador={{ ...base, situacao } as typeof base} />
        </ul>,
      )
      expect(screen.getByTestId('situacao-indicador')).toHaveClass(fundo, texto)
      unmount()
    }
  })

  it('P9: a zebra não usa o fundo das pílulas Estável e Sem base', () => {
    render(<Placar dados={dto} />)
    expect(screen.getAllByTestId('linha-placar')[1]).toHaveClass('even:bg-superficie-2')
    const neutras = screen
      .getAllByTestId('situacao-indicador')
      .filter((p) => /Estável|Sem base/.test(p.textContent))
    for (const p of neutras) expect(p).not.toHaveClass('bg-superficie-2')
  })

  it('P9: o indicador do Acelerato leva a etiqueta ao lado do nome, na mesma grade', () => {
    render(<Placar dados={dto} />)
    const item = screen
      .getAllByTestId('indicador-placar')
      .find((l) => l.dataset.origem === 'acelerato')!
    expect(item).toHaveClass('grid')
    expect(within(item).getByTestId('fonte-indicador')).toHaveTextContent(
      'Acelerato · todas as equipes',
    )
  })

  it('P9: uma borda só em volta da tabela: nenhum cartão aninhado dentro do cartão da seção', () => {
    render(
      <div className="cap-secao-cartao" data-testid="cartao-secao">
        <Placar dados={dto} />
      </div>,
    )
    const secao = screen.getByTestId('cartao-secao')
    const tabela = screen.getByRole('table')
    const regiao = within(secao).getByRole('region', { name: /role para os lados/ })
    expect(regiao).toBe(screen.getByTestId('regiao-placar'))
    expect(regiao).toHaveAttribute('tabindex', '0')
    // Entre o cartão da seção e a tabela não pode haver outro cartão (cap-cartao) nem borda própria.
    let no: HTMLElement | null = tabela
    while (no && no !== secao) {
      expect(no).not.toHaveClass('cap-cartao')
      no = no.parentElement
    }
    expect(secao.querySelectorAll('.cap-cartao')).toHaveLength(0)
    const cartao = screen.getByTestId('cartao-placar')
    expect(cartao.className).toContain('[&>[data-testid=regiao-placar]]:border-0')
    expect(cartao.className).toContain('[&>[data-testid=regiao-placar]]:rounded-none')
  })
  describe('texto do valor e da base (K-1010 QA A1)', () => {
    const comDado = dto.businessmap.placar.linhas
      .flatMap((l) => l.indicadores)
      .find((i) => !i.semDado && i.atual !== null && i.base !== null)!
    const montar = (parcial: Record<string, unknown>) => {
      render(
        <ul>
          <IndicadorPlacar indicador={{ ...comDado, ...parcial }} />
        </ul>,
      )
      return screen.getByTestId('indicador-placar')
    }

    it('mostra "base: X" com o valor da base formatado na unidade do indicador', () => {
      const item = montar({ atual: comDado.atual, base: comDado.base })
      expect(item).toHaveTextContent(`base: ${formatarValor(comDado.unidade, comDado.base!)}`)
      expect(item.querySelector('strong')).toHaveTextContent(
        formatarValor(comDado.unidade, comDado.atual!),
      )
      expect(item).not.toHaveTextContent('sem linha de base')
    })

    it('base nula mostra "base: sem linha de base" e mantém o valor atual', () => {
      const item = montar({ base: null })
      expect(item).toHaveTextContent('base: sem linha de base')
      expect(item.querySelector('strong')).toHaveTextContent(
        formatarValor(comDado.unidade, comDado.atual!),
      )
    })

    it('atual nulo sem semDado mostra "sem dado ainda" no valor e mantém a base escrita', () => {
      const item = montar({ atual: null, semDado: false })
      expect(item.querySelector('strong')).toHaveTextContent(/^sem dado ainda$/)
      expect(item).toHaveTextContent(`base: ${formatarValor(comDado.unidade, comDado.base!)}`)
      expect(item.textContent).not.toMatch(/NaN|null/)
    })
  })
})
