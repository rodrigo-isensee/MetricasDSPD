import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { gerarCapacidadeMock } from '@metricas-dspd/mock'
import { Provedores } from '@/app/App'
import { fonteDeTeste } from '@/test/helpers'
import CapacidadePage from './CapacidadePage'
import { formatarValor } from './formatarUnidade'
import { Placar } from './Placar'

const dto = gerarCapacidadeMock({ hoje: '2026-11-15T12:00:00-03:00' })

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
    expect(within(evolucao).getByTestId('esforco-placar')).toHaveTextContent(
      /39,7%.*-2,7 p\.p\. \(em queda\)/,
    )
    expect(within(evolucao).getByTestId('leitura-placar')).toHaveTextContent(
      'Eficiência: menos horas, resultado melhor',
    )
    expect(screen.getByRole('table', { name: /placar esforço × resultado/i })).toBeInTheDocument()
    expect(screen.getAllByRole('columnheader').map((c) => c.textContent)).toEqual([
      'Categoria',
      'Esforço',
      'Resultados',
      'Leitura',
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

  it('a linha Sustentação nunca mostra 0%, barra nem horas: traço e o texto da fonte', () => {
    const alterado = {
      ...dto,
      businessmap: {
        ...dto.businessmap,
        placar: {
          ...dto.businessmap.placar,
          linhas: dto.businessmap.placar.linhas.map((l) =>
            l.categoria === 'sustentacao' ? { ...l, pct: 0, variacaoPp: 0 } : l,
          ),
        },
      },
    }
    render(<Placar dados={alterado} />)
    const esforco = within(linhaDe('Sustentação')).getByTestId('esforco-placar')
    expect(esforco).toHaveTextContent('Sem horas: Sustentação vem do Acelerato')
    expect(esforco).toHaveTextContent('—')
    expect(esforco).not.toHaveTextContent('%')
    expect(esforco.querySelector('[role="img"], [data-testid="barra-celula"]')).toBeNull()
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
})
