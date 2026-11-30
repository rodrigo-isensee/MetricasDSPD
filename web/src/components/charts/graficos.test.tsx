import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { ModoTabelaContext } from '../ui'
import { definirFilaImediata } from './filaDeGraficos'
import {
  AreaEmpilhada,
  GraficoMensal,
  Legenda,
  ORDEM_TIPOS,
  TooltipTema,
  corNaPosicao,
  idPadrao,
  marcaDoTipo,
  marcasDosTipos,
  preenchimento,
  rotuloEixoY,
  uidSvg,
} from '.'

// Estes testes olham o desenho do gráfico; a fila (filaDeGraficos.test.tsx) tem teste próprio.
beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

const pontos = [
  { x: '2026-09-01', valores: { a: 3, b: 5 } },
  { x: '2026-09-08', valores: { a: 4 } },
]
const series = [
  { chave: 'a', rotulo: 'Em andamento' },
  { chave: 'b', rotulo: 'Concluído', cor: 3 as const, padrao: 'pontos' as const },
]

// Marcas de critério: padrão desligado (decisão 42a); estes testes cobrem o desenho com a chave ligada.
beforeEach(() => vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada'))
afterEach(() => vi.unstubAllEnvs())

describe('AreaEmpilhada', () => {
  it('desenha o gráfico com legenda em texto e descrição para leitores de tela', () => {
    render(
      <AreaEmpilhada
        pontos={pontos}
        series={series}
        formatarX={(x) => x.slice(5)}
        unidade="itens"
        descricao="Fluxo acumulado por classe"
      />,
    )
    const figura = screen.getByRole('figure')
    expect(within(figura).getByText('Fluxo acumulado por classe')).toBeInTheDocument()
    const legenda = within(figura).getByRole('list', { name: 'Legenda' })
    expect(within(legenda).getByText('Em andamento')).toBeInTheDocument()
    expect(within(legenda).getByText('Concluído')).toBeInTheDocument()
  })

  it('traça a mudança de critério e ignora a que cai depois do último ponto', () => {
    const { container } = render(
      <AreaEmpilhada
        pontos={pontos}
        series={series}
        formatarX={(x) => x.slice(5)}
        unidade="itens"
        descricao="Fluxo acumulado"
        marcacoes={[
          { id: 'a', data: pontos[1]!.x, descricao: 'Novo critério' },
          { id: 'b', data: '2099-01-01', descricao: 'Futuro' },
        ]}
      />,
    )
    expect(container.querySelectorAll('.marca-criterio')).toHaveLength(1)
  })

  it('no modo tabela, mostra os valores formatados e "—" onde não há dado', () => {
    render(
      <ModoTabelaContext.Provider
        value={{ modo: 'tabela', idLeitura: 'l', legenda: 'x', codigo: 'E3' }}
      >
        <AreaEmpilhada
          pontos={pontos}
          series={series}
          formatarX={(x) => `d${x.slice(8)}`}
          formatar={(v) => `${v} it.`}
          unidade="itens"
          descricao="Fluxo acumulado"
          altura={300}
        />
      </ModoTabelaContext.Provider>,
    )
    const tabela = screen.getByRole('table')
    expect(
      within(tabela).getByRole('columnheader', { name: 'Em andamento (itens)' }),
    ).toBeInTheDocument()
    const linha2 = within(tabela).getByRole('row', { name: /d08/ })
    expect(
      within(linha2)
        .getAllByRole('cell')
        .map((c) => c.textContent),
    ).toEqual(['4 it.', '—'])
    expect(within(tabela).getByRole('row', { name: /d01/ })).toHaveTextContent('3 it.')
  })
})

describe('TooltipTema', () => {
  it('não aparece inativo, sem itens ou sem payload', () => {
    const { container, rerender } = render(
      <TooltipTema active={false} payload={[{ name: 'a', value: 1 }]} />,
    )
    expect(container).toBeEmptyDOMElement()
    rerender(<TooltipTema active />)
    expect(container).toBeEmptyDOMElement()
    rerender(<TooltipTema active payload={[]} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('repete os valores em texto: formatados, crus, textuais, sem nulos e sem séries internas', () => {
    render(
      <TooltipTema
        active
        label="2026-09-01"
        rotuloX={(x) => `Semana ${x}`}
        formatar={(v, chave) => `${v} un (${chave})`}
        payload={[
          { name: 'A', value: 3, dataKey: 'a' },
          { name: 'Texto', value: 'alto', dataKey: 't' },
          { name: 'Faixa', value: [1, 2], dataKey: 'f' },
          { name: 'Nulo', value: null, dataKey: 'n' },
          { name: 'Interno', value: 9, dataKey: '__x' },
        ]}
      />,
    )
    expect(screen.getByText('Semana 2026-09-01')).toBeInTheDocument()
    expect(screen.getByText('A: 3 un (a)')).toBeInTheDocument()
    expect(screen.getByText('Texto: alto')).toBeInTheDocument()
    expect(screen.getByText('Faixa:')).toBeInTheDocument()
    expect(screen.queryByText(/Nulo/)).toBeNull()
    expect(screen.queryByText(/Interno/)).toBeNull()
  })

  it('sem formatador mostra o número cru; sem rótulo não mostra título; rótulo sem conversor é o próprio texto', () => {
    const { rerender } = render(
      <TooltipTema active payload={[{ name: 'A', value: 3, dataKey: 'a' }]} />,
    )
    expect(screen.getByText('A: 3')).toBeInTheDocument()
    expect(document.querySelector('p')).toBeNull()
    rerender(<TooltipTema active label={7} payload={[{ name: 'A', value: 3, dataKey: 'a' }]} />)
    expect(screen.getByText('7')).toBeInTheDocument()
  })
})

describe('tema dos gráficos', () => {
  it('cor por posição usa 1 a 6 e 8 a 10, sem repetir antes da 10ª série; cada tipo de demanda tem cor sólida fixa', () => {
    expect(corNaPosicao(0)).toBe(1)
    expect(corNaPosicao(6)).toBe(8)
    expect(marcaDoTipo('Incidente')).toEqual({ cor: 1, padrao: 'liso' })
    expect(marcaDoTipo('Melhoria')).toEqual({ cor: 3, padrao: 'liso' })
    expect(marcaDoTipo('Tipo desconhecido').padrao).toBe('liso')
    expect(marcaDoTipo('Dívida técnica')).toEqual({ cor: 8, padrao: 'liso' })
  })

  it('corNaPosicao: nenhuma cor se repete até a 9ª posição e a 10ª repete a 1ª', () => {
    const nove = Array.from({ length: 9 }, (_, i) => corNaPosicao(i))
    expect(new Set(nove).size).toBe(9)
    expect(corNaPosicao(9)).toBe(corNaPosicao(0))
  })

  it('nenhum tipo repete a cor, sem textura em nenhum, inclusive Habilitador e Trabalho de produto (WCAG 1.4.1)', () => {
    expect(ORDEM_TIPOS).toContain('Habilitador')
    expect(ORDEM_TIPOS).toContain('Trabalho de produto')
    const marcas = ORDEM_TIPOS.map((t) => {
      const m = marcaDoTipo(t)
      expect(m.padrao).toBe('liso')
      return m.cor
    })
    expect(new Set(marcas).size).toBe(ORDEM_TIPOS.length)
  })

  it('preenchimento: liso, contorno ou referência ao padrão; ids sem caracteres inválidos', () => {
    expect(preenchimento('liso', 2)).toBe('var(--serie-2)')
    expect(preenchimento('contorno', 2)).toBe('transparent')
    expect(preenchimento('listras', 2, 'u1')).toBe('url(#pat-u1-listras-2)')
    expect(idPadrao('pontos', 4)).toBe('pat-pontos-4')
    expect(uidSvg(':r1:')).toBe('_r1_')
  })

  it('rótulo do eixo Y: à esquerda (padrão) ou à direita', () => {
    expect(rotuloEixoY('dias')).toMatchObject({ value: 'dias', angle: -90, position: 'insideLeft' })
    expect(rotuloEixoY('dias', 'dir')).toMatchObject({ angle: 90, position: 'insideRight' })
  })
})

describe('Legenda', () => {
  it('mostra um item por série, com traço ou padrão', () => {
    const { container } = render(
      <Legenda
        itens={[
          { rotulo: 'P50', cor: 1, traco: 'solido' },
          { rotulo: 'P85', cor: 2, traco: 'tracejado' },
          { rotulo: 'P95', cor: 3, traco: 'pontilhado' },
          { rotulo: 'Liso', cor: 4 },
          { rotulo: 'Listras', cor: 5, padrao: 'listras' },
          { rotulo: 'Pontos', cor: 6, padrao: 'pontos' },
          { rotulo: 'Cruzado', cor: 1, padrao: 'cruzado' },
          { rotulo: 'Contorno', cor: 2, padrao: 'contorno' },
        ]}
      />,
    )
    expect(screen.getAllByRole('listitem')).toHaveLength(8)
    expect(container.querySelectorAll('line')).toHaveLength(3)
    expect(container.querySelectorAll('pattern')).toHaveLength(2)
  })
})

describe('GraficoMensal', () => {
  const dados = [
    { mes: '2026-04', valor: 8 },
    { mes: '2026-05', valor: null },
    { mes: '2026-06', valor: 9 },
  ]
  it('linha: meses sem valor viram marcador vazado, com a legenda "poucos itens" no eixo', () => {
    const { container } = render(
      <div style={{ width: 640, height: 160 }}>
        <GraficoMensal dados={dados} forma="linha" unidade="dias úteis" marcas={[]} />
      </div>,
    )
    expect(container.querySelector('svg')).not.toBeNull()
    expect(container.querySelector('[data-testid="marcador-vazado"]')).not.toBeNull()
    expect(container.textContent).toContain('poucos itens')
  })
  it('linha: o mês de janela incompleta leva "janela incompleta" no eixo, não "poucos itens" (CA-4)', () => {
    const d = [{ mes: '2026-04', valor: null, janelaIncompleta: '2026-04-20' }]
    const { container } = render(
      <div style={{ width: 640, height: 160 }}>
        <GraficoMensal dados={d} forma="linha" unidade="dias úteis" marcas={[]} />
      </div>,
    )
    expect(container.textContent).toContain('janela incompleta')
    expect(container.textContent).not.toContain('poucos itens')
  })
  it('linha: o ponto sem prioridade avaliada leva o próprio motivo no eixo, não "poucos itens" (CA-14)', () => {
    const d = [{ mes: '2026-04', valor: null, motivo: 'sem prioridade avaliada' }]
    const { container } = render(
      <div style={{ width: 640, height: 160 }}>
        <GraficoMensal dados={d} forma="linha" unidade="chamados" marcas={[]} />
      </div>,
    )
    expect(container.textContent).toContain('sem prioridade avaliada')
    expect(container.textContent).not.toContain('poucos itens')
  })
  it('escreve o valor inteiro sobre cada ponto publicado e, na mudança de critério, fora do topo (CA-10)', () => {
    const { container } = render(
      <div style={{ width: 640, height: 160 }}>
        <GraficoMensal
          dados={dados}
          forma="barras"
          unidade="itens"
          marcas={[{ id: 'c', mes: '2026-06', data: '2026-06-10' }]}
        />
      </div>,
    )
    const rotulos = [...container.querySelectorAll('[data-testid="rotulo-valor"]')]
    expect(rotulos.map((r) => r.textContent)).toEqual(['8', '9'])
  })
  it('a dica diz mês, valor e unidade; o ponto sem valor diz o motivo (CA-9)', async () => {
    const d = [
      { mes: '2026-04', valor: 8 },
      { mes: '2026-05', valor: null, texto: 'Poucos itens (n=12)' },
    ]
    const { container } = render(
      <div style={{ width: 640, height: 160 }}>
        <GraficoMensal dados={d} forma="barras" unidade="itens" marcas={[]} />
      </div>,
    )
    const area = container.querySelector('.recharts-wrapper') as HTMLElement
    const caixa = vi
      .spyOn(area, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 640, 160))
    expect(caixa).toBeDefined()
    fireEvent.mouseMove(area, { clientX: 150, clientY: 80 })
    expect(await screen.findByTestId('dica-mensal')).toHaveTextContent('Abril de 2026: 8 itens')
    fireEvent.mouseMove(area, { clientX: 500, clientY: 80 })
    expect(await screen.findByText(/Maio de 2026: Poucos itens \(n=12\)/)).toBeInTheDocument()
  })
  it('linha com teto do eixo e linha de mudança de critério; barras sem marcador', () => {
    const a = render(
      <div style={{ width: 640, height: 160 }}>
        <GraficoMensal
          dados={dados}
          forma="linha"
          unidade="prioridades"
          eixoMax={5}
          marcas={[{ id: 'c', mes: '2026-05', data: '2026-05-10' }]}
        />
      </div>,
    )
    expect(a.container.querySelector('svg')).not.toBeNull()
    a.unmount()
    const b = render(
      <div style={{ width: 640, height: 160 }}>
        <GraficoMensal
          dados={dados.map((d) => ({ ...d, valor: d.valor ?? 0 }))}
          forma="barras"
          unidade="itens"
          marcas={[]}
        />
      </div>,
    )
    expect(b.container.querySelector('svg')).not.toBeNull()
  })
})

describe('AreaEmpilhada com etapas marcáveis (O20)', () => {
  const tres = [
    { chave: 'a', rotulo: 'Backlog' },
    { chave: 'b', rotulo: 'Em andamento' },
    { chave: 'c', rotulo: 'Em teste' },
  ]
  const pts = [
    { x: '2026-09-01', valores: { a: 100, b: 3, c: 1 } },
    { x: '2026-09-08', valores: { a: 110, b: 4, c: 2 } },
  ]
  const ARM = 'teste:etapas'
  const ui = () => (
    <AreaEmpilhada
      pontos={pts}
      series={tres}
      formatarX={(x) => x.slice(5)}
      unidade="itens"
      descricao="CFD"
      etapasMarcaveis={{ armazem: ARM }}
    />
  )
  const caixa = (n: string) => screen.getByRole('checkbox', { name: n })
  const faixas = (c: HTMLElement) => c.querySelectorAll('.recharts-area').length

  it('mostra o grupo com uma caixa por faixa, todas marcadas, e "Mostrar todas" desabilitado', () => {
    window.sessionStorage.clear()
    const { container } = render(ui())
    const g = screen.getByRole('group', { name: 'Etapas no gráfico' })
    expect(within(g).getAllByRole('checkbox')).toHaveLength(3)
    for (const c of within(g).getAllByRole('checkbox')) expect(c).toBeChecked()
    expect(screen.getByRole('button', { name: 'Mostrar todas' })).toBeDisabled()
    expect(screen.getByText('3 de 3 etapas visíveis')).toBeInTheDocument()
    expect(faixas(container)).toBe(3)
  })

  it('desmarca e marca de novo: some e volta a faixa, anuncia, ajusta o eixo e mantém a tabela inteira', async () => {
    window.sessionStorage.clear()
    const u = userEvent.setup()
    const { container } = render(ui())
    const topo = () =>
      Math.max(
        ...[...container.querySelectorAll('svg text')]
          .map((t) => Number(t.textContent))
          .filter((n) => Number.isFinite(n)),
      )
    const antes = topo()
    expect(antes).toBeGreaterThanOrEqual(110)
    await u.click(caixa('Backlog'))
    expect(topo()).toBeLessThan(20)
    expect(faixas(container)).toBe(2)
    expect(screen.getByRole('status')).toHaveTextContent('Mostrando 2 de 3 etapas.')
    expect(container.textContent).toContain('soma das etapas visíveis')
    expect(screen.getByTestId('nota-etapas-escondidas')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mostrar todas' })).toBeEnabled()
    await u.click(caixa('Backlog'))
    expect(faixas(container)).toBe(3)
    expect(topo()).toBe(antes)
    expect(screen.queryByTestId('nota-etapas-escondidas')).not.toBeInTheDocument()
  })

  it('a faixa que volta mantém a mesma cor e o mesmo padrão', async () => {
    window.sessionStorage.clear()
    const u = userEvent.setup()
    const { container } = render(ui())
    const cor = () =>
      [...container.querySelectorAll('.recharts-area-area')].map((e) => e.getAttribute('fill'))
    const antes = cor()
    await u.click(caixa('Backlog'))
    expect(cor()).toEqual(antes.slice(1))
    await u.click(caixa('Backlog'))
    expect(cor()).toEqual(antes)
  })

  it('a última caixa marcada fica desabilitada (focável) com a dica ligada', async () => {
    window.sessionStorage.clear()
    const u = userEvent.setup()
    const { container } = render(ui())
    await u.click(caixa('Backlog'))
    await u.click(caixa('Em teste'))
    const ultima = caixa('Em andamento')
    expect(ultima).toHaveAttribute('aria-disabled', 'true')
    expect(ultima).toHaveAccessibleDescription('Pelo menos uma etapa precisa ficar no gráfico.')
    await u.click(ultima)
    expect(ultima).toBeChecked()
    expect(faixas(container)).toBe(1)
  })

  it('"Mostrar todas" reexibe tudo e volta a desabilitar', async () => {
    window.sessionStorage.clear()
    const u = userEvent.setup()
    const { container } = render(ui())
    await u.click(caixa('Backlog'))
    await u.click(screen.getByRole('button', { name: 'Mostrar todas' }))
    expect(faixas(container)).toBe(3)
    expect(screen.getByRole('status')).toHaveTextContent('Mostrando 3 de 3 etapas.')
    expect(screen.getByRole('button', { name: 'Mostrar todas' })).toBeDisabled()
  })

  it('teclado: Tab alcança a caixa, Espaço alterna e o foco fica nela', async () => {
    window.sessionStorage.clear()
    const u = userEvent.setup()
    render(ui())
    await u.tab()
    await u.tab()
    expect(caixa('Backlog')).toHaveFocus()
    await u.keyboard(' ')
    expect(caixa('Backlog')).not.toBeChecked()
    expect(caixa('Backlog')).toHaveFocus()
  })

  it('lembra só na aba (sessionStorage): recarregar restaura; nada em localStorage; chave desconhecida é ignorada; etapa nova nasce visível', async () => {
    window.sessionStorage.clear()
    window.localStorage.clear()
    const u = userEvent.setup()
    const a = render(ui())
    await u.click(caixa('Backlog'))
    expect(JSON.parse(window.sessionStorage.getItem(ARM) as string)).toEqual(['a'])
    expect(window.localStorage.length).toBe(0)
    a.unmount()
    render(ui())
    expect(caixa('Backlog')).not.toBeChecked()
    expect(caixa('Em teste')).toBeChecked()
    cleanup()
    window.sessionStorage.setItem(ARM, JSON.stringify(['a', 'fantasma']))
    render(
      <AreaEmpilhada
        pontos={pts}
        series={[...tres, { chave: 'd', rotulo: 'Nova etapa' }]}
        formatarX={(x) => x}
        unidade="itens"
        descricao="CFD"
        etapasMarcaveis={{ armazem: ARM }}
      />,
    )
    expect(caixa('Nova etapa')).toBeChecked()
    expect(caixa('Backlog')).not.toBeChecked()
    expect(screen.getByText('3 de 4 etapas visíveis')).toBeInTheDocument()
  })

  it('no modo tabela, mostra todas as etapas independentemente da seleção', () => {
    window.sessionStorage.setItem(ARM, JSON.stringify(['a']))
    render(
      <ModoTabelaContext.Provider
        value={{ modo: 'tabela', idLeitura: 'l', legenda: 'x', codigo: 'E3' }}
      >
        {ui()}
      </ModoTabelaContext.Provider>,
    )
    expect(screen.getByRole('columnheader', { name: 'Backlog (itens)' })).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Etapas no gráfico' })).not.toBeInTheDocument()
  })
})

describe('K-630/K-636: tipos com nome real nos gráficos', () => {
  // "Tarefa" e "Spike" (e "Épico" e "Ação") caem na mesma cor pelo hash puro; o teste confere.
  const REAIS = ['Item de trabalho', 'História', 'Tarefa', 'Spike', 'Épico', 'Ação']

  it('o mesmo nome real tem sempre a mesma cor sólida, chamada a chamada', () => {
    for (const n of REAIS) {
      expect(marcaDoTipo(n)).toEqual(marcaDoTipo(n))
      expect(marcaDoTipo(n).padrao).toBe('liso')
    }
    // Nome real não cai todo na cor do primeiro tipo fixo.
    expect(new Set(REAIS.map((n) => marcaDoTipo(n).cor)).size).toBeGreaterThan(1)
  })

  it('dois nomes reais que colidem no hash ganham cores diferentes na mesma legenda', () => {
    const colidem = REAIS.flatMap((a, i) => REAIS.slice(i + 1).map((b) => [a, b] as const)).find(
      ([a, b]) => marcaDoTipo(a).cor === marcaDoTipo(b).cor,
    )
    expect(colidem).toBeDefined()
    const [a, b] = colidem as readonly [string, string]
    const marcas = marcasDosTipos([a, b])
    expect(marcas.map((m) => m.tipo).sort()).toEqual([a, b].sort())
    expect(new Set(marcas.map((m) => m.cor)).size).toBe(2)
  })

  it('tipos fixos mantêm a cor fixa; o nome real nunca toma a cor de um fixo presente', () => {
    const marcas = marcasDosTipos([...REAIS, 'Incidente', 'Melhoria'])
    expect(marcas.find((m) => m.tipo === 'Incidente')?.cor).toBe(1)
    expect(marcas.find((m) => m.tipo === 'Melhoria')?.cor).toBe(3)
    expect(new Set(marcas.map((m) => m.cor)).size).toBe(marcas.length)
    // Fixos primeiro, na ordem de ORDEM_TIPOS; reais depois, por nome.
    expect(marcas.map((m) => m.tipo).slice(0, 2)).toEqual(['Incidente', 'Melhoria'])
  })

  it('a ordem de chegada não muda as cores', () => {
    const a = marcasDosTipos(REAIS)
    const b = marcasDosTipos([...REAIS].reverse())
    expect(b).toEqual(a)
  })
})

describe('K-819: casos de limite das cores por tipo (QA do W3-12)', () => {
  const CORES_VALIDAS = [1, 2, 3, 4, 5, 6, 8, 9, 10]
  const nomes = (n: number) => Array.from({ length: n }, (_, i) => `Tipo real ${i + 1}`)
  // Pior caso: n nomes que caem todos na mesma cor de hash.
  const mesmaCor = (n: number) => {
    const alvo = marcaDoTipo('Tipo real 1').cor
    const grupo = nomes(300).filter((x) => marcaDoTipo(x).cor === alvo)
    expect(grupo.length).toBeGreaterThanOrEqual(n)
    return grupo.slice(0, n)
  }

  it('9 tipos reais esgotam as 9 cores, sem repetir nenhuma', () => {
    const marcas = marcasDosTipos(mesmaCor(9))
    expect(marcas).toHaveLength(9)
    expect(marcas.map((m) => m.cor).sort((a, b) => a - b)).toEqual(CORES_VALIDAS)
    expect(marcas.every((m) => m.padrao === 'liso')).toBe(true)
  })

  it('12 tipos reais: todos aparecem, a cor repete só depois de esgotar as 9 e é sempre válida', () => {
    const marcas = marcasDosTipos(mesmaCor(12))
    expect(marcas).toHaveLength(12)
    expect(new Set(marcas.map((m) => m.tipo)).size).toBe(12)
    expect(new Set(marcas.map((m) => m.cor))).toEqual(new Set(CORES_VALIDAS))
    expect(marcas.every((m) => CORES_VALIDAS.includes(m.cor))).toBe(true)
  })

  it('caixa e espaços nas pontas: mesmo hash, mas na mesma legenda saem cores diferentes', () => {
    expect(marcaDoTipo('tarefa').cor).toBe(marcaDoTipo('Tarefa').cor)
    expect(marcaDoTipo('  Tarefa ').cor).toBe(marcaDoTipo('Tarefa').cor)
    const marcas = marcasDosTipos(['Tarefa', 'tarefa', '  Tarefa '])
    expect(marcas).toHaveLength(3)
    expect(new Set(marcas.map((m) => m.cor)).size).toBe(3)
  })

  it('nome vazio ou só espaços tem cor válida e sólida; lista vazia não gera marca', () => {
    expect(marcasDosTipos([])).toEqual([])
    for (const n of ['', '   ']) {
      const m = marcaDoTipo(n)
      expect(CORES_VALIDAS).toContain(m.cor)
      expect(m.padrao).toBe('liso')
    }
    const marcas = marcasDosTipos(['', '   '])
    expect(marcas).toHaveLength(2)
    expect(new Set(marcas.map((m) => m.cor)).size).toBe(2)
  })

  it('colisão tripla: três nomes com a mesma cor de hash ganham três cores diferentes', () => {
    const porCor = new Map<number, string[]>()
    for (const n of nomes(200)) {
      const cor = marcaDoTipo(n).cor
      porCor.set(cor, [...(porCor.get(cor) ?? []), n])
    }
    const triplo = [...porCor.values()].find((l) => l.length >= 3)
    expect(triplo).toBeDefined()
    const tres = (triplo as string[]).slice(0, 3)
    expect(new Set(tres.map((n) => marcaDoTipo(n).cor)).size).toBe(1)
    const marcas = marcasDosTipos(tres)
    expect(new Set(marcas.map((m) => m.cor)).size).toBe(3)
  })

  it('entrada duplicada não gera marca repetida', () => {
    const marcas = marcasDosTipos(['Tarefa', 'Tarefa', 'Incidente', 'Incidente'])
    expect(marcas.map((m) => m.tipo)).toEqual(['Incidente', 'Tarefa'])
  })
})
