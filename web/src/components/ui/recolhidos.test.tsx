import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CATALOGO_CARTOES } from '@metricas-dspd/contratos'
import {
  CHAVE_RECOLHIDOS,
  CODIGO_CARTAO,
  CartaoMetrica,
  ProvedorCalibracao,
  ProvedorOrigemCartoes,
  ProvedorRecolhidos,
  RestaurarRecolhidos,
  TETO_RECOLHIDOS,
} from '.'

const nota = {
  oQueE: 'Nota',
  comoSeCalcula: 'Nota',
  comoLer: 'Nota',
  meta: 'Nota',
  cuidados: 'Nota',
}

const Cartao = (p: Partial<React.ComponentProps<typeof CartaoMetrica>> = {}) => (
  <CartaoMetrica
    codigo="O3"
    titulo="Tempo de ciclo"
    pergunta="Em quantos dias entregamos?"
    estado="ok"
    nota={nota}
    fonte="BusinessMap"
    granularidade="demanda"
    base={{
      n: 1312,
      unidade: 'itens concluídos',
      janela: { inicio: '2026-07-18', fim: '2026-10-09' },
    }}
    {...p}
  >
    <p>corpo do gráfico</p>
  </CartaoMetrica>
)

const Painel = ({
  painel = 'operacional',
  cartoes = [<Cartao key="o3" />],
}: {
  painel?: string
  cartoes?: React.ReactNode[]
}) => (
  <MemoryRouter>
    <ProvedorRecolhidos painel={painel}>
      <RestaurarRecolhidos />
      <main>{cartoes}</main>
    </ProvedorRecolhidos>
  </MemoryRouter>
)

const memoria = () => localStorage.getItem(CHAVE_RECOLHIDOS)
const guardar = (v: unknown) => localStorage.setItem(CHAVE_RECOLHIDOS, JSON.stringify(v))

beforeEach(() => localStorage.clear())
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('recolher cartão (097 E5, CA-25 a CA-32)', () => {
  it('CA-25: o cabeçalho tem o botão "Recolher" aberto, com estado e nome acessível; fora do provedor não há botão', () => {
    const { unmount } = render(<Painel />)
    const b = screen.getByRole('button', { name: 'Recolher cartão: Tempo de ciclo' })
    expect(b).toHaveTextContent('Recolher')
    expect(b).toHaveAttribute('aria-expanded', 'true')
    expect(b).toHaveAttribute(
      'aria-controls',
      document.getElementById(b.getAttribute('aria-controls')!)!.id,
    )
    unmount()
    render(
      <MemoryRouter>
        <Cartao />
      </MemoryRouter>,
    )
    expect(screen.queryByRole('button', { name: /Recolher cartão/ })).toBeNull()
  })

  it('CA-26 e CA-27: recolher oculta o corpo e mostra o resumo; expandir devolve o corpo', async () => {
    render(<Painel />)
    const u = userEvent.setup()
    await u.click(screen.getByRole('button', { name: 'Recolher cartão: Tempo de ciclo' }))
    const b = screen.getByRole('button', { name: 'Expandir cartão: Tempo de ciclo' })
    expect(b).toHaveTextContent('Expandir')
    expect(b).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('corpo do gráfico')).toBeNull()
    expect(screen.queryByText('Em quantos dias entregamos?')).toBeNull()
    expect(screen.getByRole('heading', { name: 'Tempo de ciclo' })).toBeInTheDocument()
    expect(screen.getByTestId('resumo-recolhido-O3')).toHaveTextContent(
      'Recolhido. 1.312 itens concluídos.',
    )
    await u.click(b)
    expect(screen.getByText('corpo do gráfico')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Recolher cartão: Tempo de ciclo' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(screen.queryByTestId('resumo-recolhido-O3')).toBeNull()
  })

  it('K-436 (CA-18, CA-19): recolhido ou expandido, a fonte está na linha de selos do cabeçalho, uma só vez, e o rodapé não a desenha', async () => {
    const { container } = render(<Painel />)
    const u = userEvent.setup()
    const fonteNoCabecalho = () =>
      within(screen.getByTestId('selos-O3')).getByText('Fonte: BusinessMap')
    expect(fonteNoCabecalho()).toBeInTheDocument()
    expect(screen.getAllByText('Fonte: BusinessMap')).toHaveLength(1)
    await u.click(screen.getByRole('button', { name: 'Recolher cartão: Tempo de ciclo' }))
    expect(fonteNoCabecalho()).toBeInTheDocument()
    expect(screen.getAllByText('Fonte: BusinessMap')).toHaveLength(1)
    expect(container.querySelector('footer')).toBeNull()
    // A fonte é o primeiro item da linha de selos.
    expect(screen.getByTestId('selos-O3').firstElementChild).toHaveTextContent('Fonte: BusinessMap')
  })

  it.each(['carregando', 'erro', 'vazio', 'sem-dado-real'] as const)(
    'K-436 (CA-18): o cartão recolhido em %s também mostra a fonte, sem misturar',
    (estado) => {
      localStorage.setItem(
        CHAVE_RECOLHIDOS,
        JSON.stringify({ versao: 1, paineis: { operacional: ['O3'] } }),
      )
      render(<Painel cartoes={[<Cartao key="a" estado={estado} fonte="Acelerato" />]} />)
      expect(screen.getByTestId('recolher-O3')).toHaveAttribute('aria-expanded', 'false')
      expect(
        within(screen.getByTestId('selos-O3')).getByText('Fonte: Acelerato'),
      ).toBeInTheDocument()
      expect(screen.queryByText('Fonte: BusinessMap')).toBeNull()
    },
  )

  it('CA-28: o foco fica no mesmo botão ao recolher e ao expandir', async () => {
    render(<Painel />)
    const u = userEvent.setup()
    const b = screen.getByTestId('recolher-O3')
    await u.click(b)
    expect(screen.getByTestId('recolher-O3')).toBe(b)
    expect(b).toHaveFocus()
    await u.keyboard('{Enter}')
    expect(b).toHaveFocus()
    expect(b).toHaveAttribute('aria-expanded', 'true')
  })

  it('CA-29: a escolha é lembrada por cartão e por painel, sem URL e só com códigos', async () => {
    const u = userEvent.setup()
    const { unmount } = render(
      <Painel cartoes={[<Cartao key="a" />, <Cartao key="b" codigo="O5" titulo="Outro" />]} />,
    )
    await u.click(screen.getByTestId('recolher-O3'))
    expect(JSON.parse(memoria()!)).toEqual({ versao: 1, paineis: { operacional: ['O3'] } })
    unmount()
    render(<Painel cartoes={[<Cartao key="a" />, <Cartao key="b" codigo="O5" titulo="Outro" />]} />)
    expect(screen.getByTestId('recolher-O3')).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByTestId('recolher-O5')).toHaveAttribute('aria-expanded', 'true')
    cleanup()
    render(<Painel painel="tatico" />)
    expect(screen.getByTestId('recolher-O3')).toHaveAttribute('aria-expanded', 'true')
  })

  it('expandir apaga o painel da memória e preserva os outros painéis', async () => {
    guardar({ versao: 1, paineis: { operacional: ['O3'], tatico: ['T1'] } })
    render(<Painel />)
    await userEvent.click(screen.getByTestId('recolher-O3'))
    expect(JSON.parse(memoria()!)).toEqual({ versao: 1, paineis: { tatico: ['T1'] } })
  })

  it('CA-30: "Restaurar cartões recolhidos" só aparece com recolhido, expande tudo, apaga a memória e anuncia', async () => {
    render(<Painel cartoes={[<Cartao key="a" />, <Cartao key="b" codigo="O5" titulo="Outro" />]} />)
    const u = userEvent.setup()
    expect(screen.queryByRole('button', { name: 'Restaurar cartões recolhidos' })).toBeNull()
    await u.click(screen.getByTestId('recolher-O3'))
    await u.click(screen.getByTestId('recolher-O5'))
    await u.click(screen.getByRole('button', { name: 'Restaurar cartões recolhidos' }))
    expect(screen.getAllByText('corpo do gráfico')).toHaveLength(2)
    expect(screen.queryByRole('button', { name: 'Restaurar cartões recolhidos' })).toBeNull()
    expect(memoria()).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent('Cartões restaurados.')
    expect(screen.getByRole('heading', { name: 'Tempo de ciclo' })).toHaveFocus()
  })

  it('B2: código recolhido sem cartão na tela não faz o "Restaurar" aparecer; fora do provedor não mostra nada', () => {
    guardar({ versao: 1, paineis: { operacional: ['O3'] } })
    render(
      <ProvedorRecolhidos painel="operacional">
        <RestaurarRecolhidos />
      </ProvedorRecolhidos>,
    )
    expect(screen.queryByRole('button', { name: 'Restaurar cartões recolhidos' })).toBeNull()
    cleanup()
    render(<RestaurarRecolhidos />)
    expect(screen.queryByTestId('restaurar-recolhidos')).toBeNull()
  })

  it('B2: ao ocultar um cartão recolhido (some da tela), ele deixa de contar para o "Restaurar"', () => {
    guardar({ versao: 1, paineis: { operacional: ['O3'] } })
    const { rerender } = render(<Painel />)
    expect(screen.getByRole('button', { name: 'Restaurar cartões recolhidos' })).toBeInTheDocument()
    rerender(<Painel cartoes={[]} />)
    expect(screen.queryByRole('button', { name: 'Restaurar cartões recolhidos' })).toBeNull()
  })

  it('B1: o aviso "Cartões restaurados." some ao recolher de novo e é anunciado outra vez na segunda restauração', async () => {
    render(<Painel />)
    const u = userEvent.setup()
    await u.click(screen.getByTestId('recolher-O3'))
    await u.click(screen.getByRole('button', { name: 'Restaurar cartões recolhidos' }))
    expect(screen.getByRole('status')).toHaveTextContent('Cartões restaurados.')
    await u.click(screen.getByTestId('recolher-O3'))
    expect(screen.getByRole('status')).toHaveTextContent(/^$/)
    await u.click(screen.getByRole('button', { name: 'Restaurar cartões recolhidos' }))
    expect(screen.getByRole('status')).toHaveTextContent('Cartões restaurados.')
  })

  it('A2: o foco do "Restaurar" vai ao título dentro do main, não a um título de fora', async () => {
    render(
      <MemoryRouter>
        <ProvedorRecolhidos painel="operacional">
          <h3 data-cartao-titulo tabIndex={-1}>
            Fora do painel
          </h3>
          <RestaurarRecolhidos />
          <main>
            <Cartao />
          </main>
        </ProvedorRecolhidos>
      </MemoryRouter>,
    )
    await userEvent.click(screen.getByTestId('recolher-O3'))
    await userEvent.click(screen.getByRole('button', { name: 'Restaurar cartões recolhidos' }))
    expect(screen.getByRole('heading', { name: 'Tempo de ciclo' })).toHaveFocus()
  })

  it('CA-31: recolhido com erro mostra "Não foi possível carregar este cartão." no resumo', () => {
    guardar({ versao: 1, paineis: { operacional: ['O3'] } })
    render(<Painel cartoes={[<Cartao key="a" estado="erro" />]} />)
    expect(screen.getByTestId('resumo-recolhido-O3')).toHaveTextContent(
      'Não foi possível carregar este cartão.',
    )
  })

  it('M-1: só o resumo em erro é anunciado (status); os demais resumos ficam sem papel', () => {
    guardar({ versao: 1, paineis: { operacional: ['O3', 'O5'] } })
    render(
      <Painel
        cartoes={[<Cartao key="a" estado="erro" />, <Cartao key="b" codigo="O5" estado="ok" />]}
      />,
    )
    expect(screen.getByTestId('resumo-recolhido-O3')).toHaveAttribute('role', 'status')
    expect(screen.getByTestId('resumo-recolhido-O5')).not.toHaveAttribute('role')
  })

  it('CA-32: o resumo é neutro (sem base, só "Recolhido."), nunca a frase de leitura; aceita resumo próprio', () => {
    guardar({ versao: 1, paineis: { operacional: ['O3', 'O5'] } })
    render(
      <Painel
        cartoes={[
          <Cartao key="a" base={undefined as never} leitura="Ana fez 40 h" />,
          <Cartao key="b" codigo="O5" titulo="Outro" resumoRecolhido="Recolhido. 24 projetos." />,
        ]}
      />,
    )
    expect(screen.getByTestId('resumo-recolhido-O3')).toHaveTextContent(/^Recolhido\.$/)
    expect(screen.queryByText(/Ana/)).toBeNull()
    expect(screen.getByTestId('resumo-recolhido-O5')).toHaveTextContent('Recolhido. 24 projetos.')
  })

  it.each([
    ['sem-dado-real', 'Recolhido. Sem dado real nesta fonte.'],
    ['vazio', 'Recolhido. Sem dados no período.'],
  ] as const)(
    'M1: recolhido em %s, o resumo diz o estado e a origem continua visível',
    (estado, texto) => {
      guardar({ versao: 1, paineis: { operacional: ['O3'] } })
      render(
        <ProvedorOrigemCartoes origem={() => ({ ficticio: true, motivo: null })}>
          <Painel cartoes={[<Cartao key="a" estado={estado} />]} />
        </ProvedorOrigemCartoes>,
      )
      expect(screen.getByTestId('resumo-recolhido-O3')).toHaveTextContent(texto)
      expect(screen.getByTestId('selo-ficticio')).toBeInTheDocument()
    },
  )

  it('K-692: retrato de hoje sem item recolhido diz "hoje", não "no período"', () => {
    guardar({ versao: 1, paineis: { operacional: ['O3'] } })
    render(
      <Painel
        cartoes={[
          <Cartao
            key="a"
            estado="vazio"
            resumoRecolhidoVazio="Recolhido. Nenhum item em andamento hoje."
          />,
        ]}
      />,
    )
    expect(screen.getByTestId('resumo-recolhido-O3')).toHaveTextContent(
      'Recolhido. Nenhum item em andamento hoje.',
    )
    expect(screen.queryByText(/no período/)).toBeNull()
  })

  it('M2: recolhido durante o carregamento diz "Carregando..."; atualizando acrescenta "Atualizando..."', () => {
    guardar({ versao: 1, paineis: { operacional: ['O3'] } })
    const { rerender } = render(<Painel cartoes={[<Cartao key="a" estado="carregando" />]} />)
    expect(screen.getByTestId('resumo-recolhido-O3')).toHaveTextContent('Recolhido. Carregando...')
    rerender(<Painel cartoes={[<Cartao key="a" atualizando />]} />)
    expect(screen.getByTestId('resumo-recolhido-O3')).toHaveTextContent(
      'Recolhido. 1.312 itens concluídos. Atualizando...',
    )
  })

  it('recolhido esconde os selos extras do cartão; expandido, eles voltam', async () => {
    render(<Painel cartoes={[<Cartao key="a" selos={<span>selo extra</span>} />]} />)
    expect(screen.getByText('selo extra')).toBeInTheDocument()
    await userEvent.click(screen.getByTestId('recolher-O3'))
    expect(screen.queryByText('selo extra')).toBeNull()
    await userEvent.click(screen.getByTestId('recolher-O3'))
    expect(screen.getByText('selo extra')).toBeInTheDocument()
  })

  it('A1: todo código de cartão do catálogo e da aba Apontamento passa no formato que a memória aceita', () => {
    const codigos = [
      ...CATALOGO_CARTOES.map((c) => c.id.toUpperCase()),
      ...['AP-KPIS', 'AP-PROJETO', 'AP-TIPO', 'AP-SUBGRUPO', 'AP-QUALIDADE', 'AP-MATRIZ'],
      ...['AP-ACHADOS', 'AP-DIARIO', 'AP-CAPACIDADE-MENSAL', 'AP-CAPACIDADE-PESSOA'],
    ]
    expect(codigos.length).toBeGreaterThan(20)
    for (const c of codigos) expect(c).toMatch(CODIGO_CARTAO)
  })

  it('recolhivel={false} (KPI) não mostra o botão nem recolhe, mesmo com o código na memória', () => {
    guardar({ versao: 1, paineis: { operacional: ['O3'] } })
    render(<Painel cartoes={[<Cartao key="a" recolhivel={false} />]} />)
    expect(screen.queryByTestId('recolher-O3')).toBeNull()
    expect(screen.getByText('corpo do gráfico')).toBeInTheDocument()
  })
})

describe('recolher cartão: K-324 parte C', () => {
  it('C1: cartão que não recolhe, mesmo com a memória do AP-KPIS, não faz o "Restaurar" aparecer', () => {
    guardar({ versao: 1, paineis: { operacional: ['AP-KPIS'] } })
    render(<Painel cartoes={[<Cartao key="a" codigo="AP-KPIS" recolhivel={false} />]} />)
    expect(screen.queryByRole('button', { name: 'Restaurar cartões recolhidos' })).toBeNull()
  })

  it('C1: cartão recolhível montado e recolhido faz o "Restaurar" aparecer', () => {
    guardar({ versao: 1, paineis: { operacional: ['O3'] } })
    render(<Painel />)
    expect(screen.getByRole('button', { name: 'Restaurar cartões recolhidos' })).toBeInTheDocument()
  })

  it('C2: recolhido em erro com callback mostra "Tentar de novo", que chama o callback e não expande', async () => {
    guardar({ versao: 1, paineis: { operacional: ['O3'] } })
    const onTentarDeNovo = vi.fn()
    render(<Painel cartoes={[<Cartao key="a" estado="erro" onTentarDeNovo={onTentarDeNovo} />]} />)
    expect(screen.getByTestId('resumo-recolhido-O3')).toHaveTextContent(
      'Não foi possível carregar este cartão.',
    )
    await userEvent.click(screen.getByRole('button', { name: /^Tentar de novo/ }))
    expect(onTentarDeNovo).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('recolher-O3')).toHaveAttribute('aria-expanded', 'false')
  })

  it('B-2: depois do Tentar de novo o foco está no Expandir do mesmo cartão', async () => {
    guardar({ versao: 1, paineis: { operacional: ['O3'] } })
    render(<Painel cartoes={[<Cartao key="a" estado="erro" onTentarDeNovo={vi.fn()} />]} />)
    await userEvent.click(screen.getByRole('button', { name: /^Tentar de novo/ }))
    expect(screen.getByTestId('recolher-O3')).toHaveFocus()
  })

  it('B-3: o Tentar de novo do recolhido leva o título do cartão no nome acessível', () => {
    guardar({ versao: 1, paineis: { operacional: ['O3'] } })
    render(<Painel cartoes={[<Cartao key="a" estado="erro" onTentarDeNovo={vi.fn()} />]} />)
    const btn = screen.getByRole('button', { name: /^Tentar de novo: / })
    const titulo = screen
      .getByTestId('recolher-O3')
      .getAttribute('aria-label')!
      .replace('Expandir cartão: ', '')
    expect(btn).toHaveAccessibleName(`Tentar de novo: ${titulo}`)
  })

  it('C2: recolhido em erro sem callback não mostra "Tentar de novo"', () => {
    guardar({ versao: 1, paineis: { operacional: ['O3'] } })
    render(<Painel cartoes={[<Cartao key="a" estado="erro" />]} />)
    expect(screen.getByTestId('resumo-recolhido-O3')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Tentar de novo/ })).toBeNull()
  })

  it('C2: recolhido em estado ok, mesmo com callback, não mostra "Tentar de novo"', () => {
    guardar({ versao: 1, paineis: { operacional: ['O3'] } })
    render(<Painel cartoes={[<Cartao key="a" estado="ok" onTentarDeNovo={vi.fn()} />]} />)
    expect(screen.getByTestId('resumo-recolhido-O3')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Tentar de novo/ })).toBeNull()
  })

  it('C3: a linha de selos só reserva altura (min-h-6) expandida e com base', async () => {
    render(<Painel />)
    expect(screen.getByTestId('selos-O3')).toHaveClass('min-h-6')
    await userEvent.click(screen.getByTestId('recolher-O3'))
    expect(screen.getByTestId('selos-O3')).not.toHaveClass('min-h-6')
  })

  it('C3: recolhido somem base, janela fixa, selos extras, Como ler e as notas; expandido, voltam', async () => {
    render(
      <Painel
        cartoes={[
          <Cartao
            key="a"
            selos={<span>selo extra</span>}
            janelaPercentis={{ unidade: 'meses', quantidade: 6 }}
            periodo={{ tipo: '12s' }}
            notasDoCartao={['sem-classe']}
          />,
        ]}
      />,
    )
    const visiveis = () => [
      screen.queryByTestId('base-O3'),
      screen.queryByText(/Janela fixa/),
      screen.queryByText('selo extra'),
      screen.queryByRole('button', { name: /Como ler/ }),
      screen.queryByTestId('nota-O3'),
      screen.queryByTestId('notas-cartao-O3'),
    ]
    expect(visiveis().every((e) => e !== null)).toBe(true)
    await userEvent.click(screen.getByTestId('recolher-O3'))
    expect(visiveis().every((e) => e === null)).toBe(true)
    await userEvent.click(screen.getByTestId('recolher-O3'))
    expect(visiveis().every((e) => e !== null)).toBe(true)
  })

  it('C3: em calibração, o selo segue visível recolhido; em sem-dado-real, some', () => {
    guardar({ versao: 1, paineis: { operacional: ['O3'] } })
    const emCalibracao = (estado: 'ok' | 'sem-dado-real') => (
      <ProvedorCalibracao metricas={new Set(['O3'])} pronta>
        <Painel cartoes={[<Cartao key="a" estado={estado} />]} />
      </ProvedorCalibracao>
    )
    const { unmount } = render(emCalibracao('ok'))
    expect(screen.getByTestId('selo-calibracao')).toBeInTheDocument()
    unmount()
    render(emCalibracao('sem-dado-real'))
    expect(screen.queryByTestId('selo-calibracao')).toBeNull()
  })
})

describe('memória corrompida ou fora do formato', () => {
  const nadaRecolhido = () => {
    render(<Painel />)
    expect(screen.getByTestId('recolher-O3')).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('corpo do gráfico')).toBeInTheDocument()
  }

  it.each([
    ['JSON quebrado', '{nao-e-json'],
    ['forma inválida', JSON.stringify({ versao: 1, paineis: [] })],
    ['versão desconhecida', JSON.stringify({ versao: 2, paineis: { operacional: ['O3'] } })],
    [
      'código fora do formato',
      JSON.stringify({ versao: 1, paineis: { operacional: ['o3', 12, 'A'.repeat(21)] } }),
    ],
    ['painel com id inválido', JSON.stringify({ versao: 1, paineis: { 'Painel Ruim!': ['O3'] } })],
  ])('%s: nada recolhido, sem erro', (_n, bruto) => {
    localStorage.setItem(CHAVE_RECOLHIDOS, bruto)
    nadaRecolhido()
  })

  it('acima do teto: o excedente é descartado em silêncio e os repetidos contam uma vez', () => {
    const codigos = Array.from({ length: TETO_RECOLHIDOS + 20 }, (_, i) => `C${i}`)
    guardar({ versao: 1, paineis: { operacional: ['O3', 'O3', ...codigos] } })
    render(<Painel />)
    expect(screen.getByTestId('recolher-O3')).toHaveAttribute('aria-expanded', 'false')
    // O3 mais 99 dos demais cabem no teto de 100; ao gravar de novo, a memória respeita o teto.
    return userEvent.click(screen.getByTestId('recolher-O3')).then(() => {
      expect(JSON.parse(memoria()!).paineis.operacional).toHaveLength(TETO_RECOLHIDOS - 1)
    })
  })

  it('armazenamento indisponível: lê como vazio e recolhe só nesta visita', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    render(<Painel />)
    await userEvent.click(screen.getByTestId('recolher-O3'))
    expect(screen.queryByText('corpo do gráfico')).toBeNull()
  })

  it('armazenamento indisponível ao apagar: restaurar ainda expande', async () => {
    guardar({ versao: 1, paineis: { operacional: ['O3'] } })
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    render(<Painel />)
    await userEvent.click(screen.getByRole('button', { name: 'Restaurar cartões recolhidos' }))
    expect(screen.getByText('corpo do gráfico')).toBeInTheDocument()
  })
})

describe('K-715: âncora na URL e cartão grande', () => {
  const comHash = (hash: string, codigo: string, titulo: string) => (
    <MemoryRouter initialEntries={[`/operacional${hash}`]}>
      <ProvedorRecolhidos painel="operacional">
        <main>
          <Cartao codigo={codigo} titulo={titulo} />
        </main>
      </ProvedorRecolhidos>
    </MemoryRouter>
  )

  it('âncora de cartão grande abre o cartão recolhido, sem gravar na memória', async () => {
    render(comHash('#t7', 'T7', 'Itens maiores'))
    expect(await screen.findByText('corpo do gráfico')).toBeInTheDocument()
    expect(memoria()).toBeNull()
  })

  it('âncora com o cartão já aberto não o fecha', async () => {
    render(
      <MemoryRouter initialEntries={['/operacional']}>
        <ProvedorRecolhidos painel="operacional">
          <Link to="#t7">Ir ao cartão</Link>
          <main>
            <Cartao codigo="T7" titulo="Itens maiores" />
          </main>
        </ProvedorRecolhidos>
      </MemoryRouter>,
    )
    const u = userEvent.setup()
    await u.click(screen.getByRole('button', { name: 'Expandir cartão: Itens maiores' }))
    expect(screen.getByText('corpo do gráfico')).toBeInTheDocument()
    await u.click(screen.getByRole('link', { name: 'Ir ao cartão' }))
    expect(screen.getByText('corpo do gráfico')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Recolher cartão: Itens maiores' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  const comLink = () => (
    <MemoryRouter initialEntries={['/operacional#t7']}>
      <ProvedorRecolhidos painel="operacional">
        <Link to="#t7">Ir ao cartão</Link>
        <main>
          <Cartao codigo="T7" titulo="Itens maiores" />
        </main>
      </ProvedorRecolhidos>
    </MemoryRouter>
  )

  it('K-749: clicar de novo na âncora do mesmo hash reabre o cartão que a pessoa recolheu', async () => {
    render(comLink())
    const u = userEvent.setup()
    expect(await screen.findByText('corpo do gráfico')).toBeInTheDocument()
    await u.click(screen.getByRole('button', { name: 'Recolher cartão: Itens maiores' }))
    expect(screen.queryByText('corpo do gráfico')).toBeNull()
    await u.click(screen.getByRole('link', { name: 'Ir ao cartão' }))
    expect(await screen.findByText('corpo do gráfico')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Recolher cartão: Itens maiores' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  it('K-749: o foco vai ao título do cartão aberto pela âncora (WCAG 2.4.3), na chegada e no clique repetido', async () => {
    render(comLink())
    const u = userEvent.setup()
    const titulo = await screen.findByRole('heading', { name: 'Itens maiores' })
    expect(titulo).toHaveFocus()
    await u.click(screen.getByRole('button', { name: 'Recolher cartão: Itens maiores' }))
    await u.click(screen.getByRole('link', { name: 'Ir ao cartão' }))
    expect(screen.getByRole('heading', { name: 'Itens maiores' })).toHaveFocus()
  })

  it('A1: trocar o search mantendo o hash não reabre o cartão recolhido, não rola e não tira o foco do controle', async () => {
    const rolar = vi.fn()
    Element.prototype.scrollIntoView = rolar
    render(
      <MemoryRouter initialEntries={['/operacional?f=a#t7']}>
        <ProvedorRecolhidos painel="operacional">
          <Link to="/operacional?f=b#t7">Trocar filtro</Link>
          <Link to="/operacional?f=b#t7" data-repetido>
            Clicar de novo
          </Link>
          <main>
            <Cartao codigo="T7" titulo="Itens maiores" />
          </main>
        </ProvedorRecolhidos>
      </MemoryRouter>,
    )
    const u = userEvent.setup()
    expect(await screen.findByText('corpo do gráfico')).toBeInTheDocument()
    const botao = screen.getByRole('button', { name: 'Recolher cartão: Itens maiores' })
    await u.click(botao)
    expect(screen.queryByText('corpo do gráfico')).toBeNull()
    const chamadas = rolar.mock.calls.length
    const recolher = screen.getByRole('button', { name: 'Expandir cartão: Itens maiores' })
    recolher.focus()
    await u.click(screen.getAllByRole('link', { name: 'Trocar filtro' })[0]!)
    recolher.focus()
    expect(screen.queryByText('corpo do gráfico')).toBeNull()
    expect(rolar.mock.calls.length).toBe(chamadas)
    expect(recolher).toHaveFocus()
    // Clique repetido no mesmo destino (search e hash iguais aos da entrada anterior) reabre.
    await u.click(screen.getByRole('link', { name: 'Clicar de novo' }))
    expect(await screen.findByText('corpo do gráfico')).toBeInTheDocument()
  })

  it('âncora de cartão que não é grande (#o3) não mexe em nada', () => {
    render(comHash('#o3', 'O3', 'Tempo de ciclo'))
    expect(screen.getByText('corpo do gráfico')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Recolher cartão: Tempo de ciclo' })).toBeVisible()
  })

  it('âncora que não é código de cartão (#xyz) deixa o grande recolhido', () => {
    render(comHash('#xyz', 'T7', 'Itens maiores'))
    expect(screen.queryByText('corpo do gráfico')).toBeNull()
  })
})

describe('P-110-41: cartão grande abre sempre recolhido (E2.289)', () => {
  const Grande = () => <Cartao codigo="T7" titulo="Itens maiores" />

  it('CA-6: cartão grande abre recolhido, mesmo sem memória, e o botão diz Expandir', () => {
    render(<Painel cartoes={[<Grande key="t7" />]} />)
    const b = screen.getByRole('button', { name: 'Expandir cartão: Itens maiores' })
    expect(b).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('corpo do gráfico')).toBeNull()
  })

  it('CA-7: memória do navegador com o cartão grande "aberto" (ausente) ou outro estado é ignorada ao carregar', () => {
    guardar({ versao: 1, paineis: { operacional: ['O3'] } })
    render(<Painel cartoes={[<Grande key="t7" />]} />)
    expect(screen.getByRole('button', { name: 'Expandir cartão: Itens maiores' })).toBeVisible()
    expect(screen.queryByText('corpo do gráfico')).toBeNull()
  })

  it('o cartão grande expande e recolhe de novo nesta visita, sem gravar na memória', async () => {
    render(<Painel cartoes={[<Grande key="t7" />]} />)
    const u = userEvent.setup()
    await u.click(screen.getByRole('button', { name: 'Expandir cartão: Itens maiores' }))
    expect(screen.getByText('corpo do gráfico')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Recolher cartão: Itens maiores' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(memoria()).toBeNull()
    await u.click(screen.getByRole('button', { name: 'Recolher cartão: Itens maiores' }))
    expect(screen.queryByText('corpo do gráfico')).toBeNull()
  })

  it('cartão pequeno continua aberto ao carregar', () => {
    render(<Painel />)
    expect(screen.getByText('corpo do gráfico')).toBeInTheDocument()
  })

  it('o botão do cartão inteiro e o das linhas têm nomes distintos', () => {
    render(
      <Painel
        cartoes={[
          <Cartao key="o3" codigo="O3" titulo="Tempo de ciclo" />,
          <Cartao key="t7" codigo="T7" titulo="Itens maiores" />,
        ]}
      />,
    )
    expect(screen.queryAllByRole('button', { name: /mais \d+ iten/ })).toHaveLength(0)
    expect(screen.getAllByRole('button', { name: /^(Expandir|Recolher) cartão: / })).toHaveLength(2)
  })
})
