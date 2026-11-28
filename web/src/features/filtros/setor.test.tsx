import { act, renderHook, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import type { Dominio, OpcoesFiltro } from '@metricas-dspd/contratos'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { Provedores } from '@/app/App'
import { filtrosParaQuery } from '@/data/http/filtrosParaQuery'
import { textoFiltros } from '@/features/exportar/modelo'
import { renderizarApp, renderizarBarra } from '@/test/helpers'
import { contarAtivos } from './contarAtivos'
import { colapsarTodos, escreverFluxo, lerFluxo, paramsDeFluxo } from './codec'
import { PAINEIS } from './paineis'
import { useFiltros } from './useFiltros'
import { limiteEspera } from '@/test/espera'

afterEach(() => window.localStorage.clear())

/** Os 7 setores do CA-40 (nome sem sobrenome), em ordem alfabética, como o L10a os entrega. */
const SETORES = [
  'Ciência de Dados',
  'Desenv Sistemas Plataformas Digitais - Gerencial',
  'Escritório de Processos e Projetos',
  'Marketing e Vendas',
  'Plataformas',
  'Sistemas Corporativos',
  'Sistemas de Vendas e Operações',
]
const slug = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
const OPCOES_SETOR = SETORES.map((nome) => ({ id: slug(nome), nome }))
/** Sobrenome que o nome do quadro no BusinessMap traria: o dado da API não o traz, e a tela não pode exibi-lo (CA-41). */
const SOBRENOME = 'Zanellatto'

/** Resposta de servidor antigo (Acelerato): sem `setores` e sem `setorId` nas equipes. */
function semSetoresAntigo(r: OpcoesFiltro): OpcoesFiltro {
  const antiga = {
    ...r,
    equipes: r.equipes.map((e) => {
      const { setorId: _s, ...resto } = e as typeof e & { setorId?: string }
      return resto
    }),
  } as unknown as { setores?: unknown }
  delete antiga.setores
  return antiga as OpcoesFiltro
}

class FonteSetor extends MockFonteMetricas {
  modo: 'ok' | 'vazio' | 'erro' | 'trava' = 'ok'
  acSemSetores = false
  constructor() {
    super({ latenciaMs: 0 })
  }
  override async opcoesFiltro<D extends Dominio>(
    dominio: D,
  ): Promise<Extract<OpcoesFiltro, { dominio: D }>> {
    if (this.modo === 'trava') return new Promise(() => undefined)
    if (this.modo === 'erro') throw new Error('falha')
    const r = await super.opcoesFiltro(dominio)
    if (r.dominio === 'acelerato' && this.acSemSetores) return semSetoresAntigo(r) as typeof r
    if (r.dominio !== 'businessmap') return r
    // `responsavel` é um campo que o contrato não tem: se a tela o lesse, o sobrenome apareceria.
    const setores =
      this.modo === 'vazio' ? [] : OPCOES_SETOR.map((o) => ({ ...o, responsavel: SOBRENOME }))
    return { ...r, setores }
  }
}

const botaoSetor = (nome: string | RegExp) =>
  screen.findByRole('button', { name: nome }, { timeout: limiteEspera(8000) })
const marcar = async (...nomes: string[]) => {
  await userEvent.click(await botaoSetor(/^Setor:/))
  const d = await screen.findByRole('dialog', { name: 'Setor' })
  for (const n of nomes) await userEvent.click(within(d).getByRole('checkbox', { name: n }))
  return d
}
const busca = (r: { roteador: { state: { location: { search: string } } } }) =>
  new URLSearchParams(r.roteador.state.location.search)

describe('filtro Setor na BarraFiltros (097 L11)', () => {
  it.each(['/operacional', '/tatico', '/estrategico'])(
    'CA-39: %s tem "Setor: Todos", antes de Equipe quando o painel tem Equipe',
    async (url) => {
      renderizarBarra(url, new FonteSetor())
      const setor = await botaoSetor('Setor: Todos')
      const equipe = screen.queryByRole('button', { name: /^Equipe:/ })
      if (url === '/estrategico') expect(equipe).toBeNull()
      else
        expect(
          setor.compareDocumentPosition(equipe as HTMLElement) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy()
    },
  )

  it('CA-39: no Estratégico, marcar um setor grava `setor` na URL e mostra o chip', async () => {
    const r = renderizarBarra('/estrategico', new FonteSetor())
    const d = await marcar('Plataformas')
    await waitFor(() => expect(busca(r).get('setor')).toBe('plataformas'))
    expect(await screen.findByTestId('chip-filtro-setor')).toHaveTextContent('Setor: Plataformas')
    await userEvent.click(within(d).getByRole('button', { name: 'Fechar' }))
  })

  it('o setor escolhido no Operacional volta ao abrir o Tático pelo menu (memória de sessão)', async () => {
    const r = renderizarApp('/operacional?setor=plataformas', new FonteSetor())
    // a memória só guarda o setor depois que as opções chegam e a URL é validada: o chip prova isso
    expect(
      await screen.findByTestId('chip-filtro-setor', undefined, { timeout: limiteEspera(8000) }),
    ).toBeInTheDocument()
    const nav = await screen.findByRole('navigation', { name: 'Navegação principal' })
    await waitFor(() =>
      expect(within(nav).getByRole('link', { name: 'Tático' })).toHaveAttribute(
        'href',
        expect.stringContaining('setor=plataformas'),
      ),
    )
    await userEvent.click(within(nav).getByRole('link', { name: 'Tático' }))
    await waitFor(() => expect(r.roteador.state.location.pathname).toBe('/tatico'))
    await waitFor(() => expect(busca(r).get('setor')).toBe('plataformas'))
    await userEvent.click(
      within(await screen.findByRole('navigation', { name: 'Navegação principal' })).getByRole(
        'link',
        { name: 'Operacional' },
      ),
    )
    await waitFor(() => expect(r.roteador.state.location.pathname).toBe('/operacional'))
    expect(busca(r).get('setor')).toBe('plataformas')
  })

  it('CA-40: lista os sete setores em ordem alfabética, com busca', async () => {
    renderizarBarra('/operacional', new FonteSetor())
    const d = await marcar()
    expect(
      within(d)
        .getAllByRole('checkbox')
        .map((c) => c.closest('label')?.textContent),
    ).toEqual(SETORES)
    expect(within(d).getByLabelText('Buscar em Setor')).toBeInTheDocument()
    await userEvent.type(within(d).getByLabelText('Buscar em Setor'), 'plataformas')
    expect(within(d).getAllByRole('checkbox')).toHaveLength(2)
    expect(within(d).queryByRole('checkbox', { name: 'AI Iniciatives' })).toBeNull()
  })

  it('marcar um setor grava `setor` na URL, mostra o chip e não mostra aviso consolidado', async () => {
    const r = renderizarBarra('/operacional', new FonteSetor())
    const d = await marcar('Plataformas')
    await waitFor(() => expect(busca(r).get('setor')).toBe('plataformas'))
    expect(await screen.findByTestId('chip-filtro-setor')).toHaveTextContent('Setor: Plataformas')
    expect(screen.queryByTestId('aviso-consolidado-setor')).toBeNull()
    await userEvent.click(within(d).getByRole('button', { name: 'Fechar' }))
  })

  it('CA-45: dois ou mais setores mostram o aviso consolidado e um único conjunto', async () => {
    const r = renderizarBarra('/tatico', new FonteSetor())
    await marcar('Plataformas', 'Marketing e Vendas')
    expect(await screen.findByTestId('aviso-consolidado-setor')).toHaveTextContent(
      'Resultado consolidado de 2 setores. O sistema não compara setores.',
    )
    expect(busca(r).get('setor')?.split(',').sort()).toEqual(['marketing-e-vendas', 'plataformas'])
    // o aviso de setores é o seu, separado do de equipes
    expect(screen.getByTestId('aviso-consolidado-setor')).not.toHaveTextContent('equipes')
  })

  it('o aviso consolidado de setores sai ao voltar a um setor só (chip removido)', async () => {
    renderizarBarra('/operacional?setor=plataformas,marketing-e-vendas', new FonteSetor())
    expect(await screen.findByTestId('aviso-consolidado-setor')).toBeInTheDocument()
    await userEvent.click(
      await screen.findByRole('button', { name: 'Remover filtro Setor: Marketing e Vendas' }),
    )
    await waitFor(() => expect(screen.queryByTestId('aviso-consolidado-setor')).toBeNull())
  })

  it('CA-41: nenhum sobrenome em botão, lista, chip, title, aria-label, anúncio nem URL', async () => {
    const r = renderizarBarra('/operacional', new FonteSetor())
    const d = await marcar('Plataformas', 'Ciência de Dados')
    await userEvent.click(within(d).getByRole('button', { name: 'Fechar' }))
    await waitFor(() =>
      expect(busca(r).get('setor')?.split(',').sort()).toEqual(['ciencia-de-dados', 'plataformas']),
    )
    await screen.findByTestId('aviso-consolidado-setor')
    const marca = new RegExp(SOBRENOME, 'i')
    expect(document.body.textContent).not.toMatch(marca)
    for (const el of document.body.querySelectorAll('[title],[aria-label]'))
      expect(`${el.getAttribute('title')} ${el.getAttribute('aria-label')}`).not.toMatch(marca)
    expect(r.roteador.state.location.search).not.toMatch(marca)
    expect(
      screen
        .getAllByRole('status')
        .map((s) => s.textContent)
        .join(' '),
    ).not.toMatch(marca)
  })

  it('link com setor inexistente: ignora, corrige a URL e avisa no aviso existente', async () => {
    const r = renderizarBarra('/operacional?setor=ai-iniciatives,plataformas', new FonteSetor())
    expect(await screen.findByTestId('aviso-filtros-invalidos')).toHaveTextContent(
      'Alguns filtros do link não existem e foram ignorados: setor "ai-iniciatives".',
    )
    await waitFor(() => expect(busca(r).get('setor')).toBe('plataformas'))
  })

  it('marcar todos os setores equivale a "Todos" (URL sem o parâmetro)', async () => {
    const r = renderizarBarra('/operacional', new FonteSetor())
    await marcar(...SETORES)
    await waitFor(() => expect(busca(r).has('setor')).toBe(false))
  })

  it('CA-19: enquanto as opções não chegam, diz "Carregando setores..." e a barra segue no lugar', async () => {
    const f = new FonteSetor()
    f.modo = 'trava'
    renderizarBarra('/operacional', f)
    await userEvent.click(await screen.findByTestId('filtro-setor'))
    expect(await screen.findByText('Carregando setores...')).toBeInTheDocument()
    expect(screen.queryByText(/disponível neste recorte/)).toBeNull()
  })

  it('CA-20: sem setores na base, o filtro segue na barra com a frase de vazio e sem aviso falso', async () => {
    const f = new FonteSetor()
    f.modo = 'vazio'
    renderizarBarra('/operacional', f)
    await userEvent.click(await screen.findByTestId('filtro-setor'))
    await waitFor(() =>
      expect(screen.getByTestId('setor-vazio')).toHaveTextContent(
        'Nenhum setor disponível neste recorte.',
      ),
    )
    expect(screen.queryByTestId('aviso-consolidado-setor')).toBeNull()
  })

  it('CA-21: falha nas opções mostra a mensagem do Setor e "Tentar de novo"', async () => {
    const f = new FonteSetor()
    f.modo = 'erro'
    renderizarBarra('/operacional', f)
    await userEvent.click(await screen.findByTestId('filtro-setor'))
    await waitFor(() =>
      expect(screen.getByTestId('setor-vazio')).toHaveTextContent(
        'Não foi possível carregar setores.',
      ),
    )
    expect(
      screen.getByRole('button', { name: 'Tentar carregar setores de novo' }),
    ).toBeInTheDocument()
  })

  it('CA-43 (116 F1): Sustentação com resposta sem `setores` (servidor antigo): sem filtro Setor, e `setor` na URL é ignorado', async () => {
    const fonte = new FonteSetor()
    fonte.acSemSetores = true
    const r = renderizarBarra('/sustentacao?setor=plataformas', fonte)
    expect(
      await screen.findByRole('button', { name: /^Equipe de sustentação:/ }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Setor:/ })).toBeNull()
    await waitFor(() => expect(busca(r).has('setor')).toBe(false))
    expect(screen.queryByText(/Valor inválido ignorado/)).toBeNull()
  })
})

describe('setor no codec e nos painéis (097 L11)', () => {
  const opcoes = {
    dominio: 'businessmap',
    equipes: [],
    tipos: [],
    sistemas: [],
    setores: OPCOES_SETOR,
    historico: { inicio: '2024-01-01', fim: '2026-11-01' },
  } as OpcoesFiltro

  it('sem setor, a leitura e a escrita são as de antes (mesma chave de cache, mesma URL)', () => {
    const l = lerFluxo(new URLSearchParams(''), opcoes, '12s')
    expect('setor' in l.filtros).toBe(false)
    expect(escreverFluxo(new URLSearchParams(''), l.filtros, '12s').toString()).toBe('')
  })

  it('lê, normaliza (minúsculas, sem repetição) e escreve o setor', () => {
    const l = lerFluxo(new URLSearchParams('setor=Plataformas,plataformas,xyz'), opcoes, '12s')
    expect(l.filtros.setor).toEqual(['plataformas'])
    expect(l.invalidos).toEqual(['setor "xyz"'])
    expect(escreverFluxo(new URLSearchParams(''), l.filtros, '12s').get('setor')).toBe(
      'plataformas',
    )
    expect(paramsDeFluxo(l.filtros).setor).toBe('plataformas')
  })

  it('resposta de opções sem `setores` (servidor antigo) vale como lista vazia: o valor é inválido', () => {
    const semSetores = { ...opcoes } as { setores?: unknown }
    delete semSetores.setores
    const l = lerFluxo(new URLSearchParams('setor=plataformas'), semSetores as OpcoesFiltro, '12s')
    expect(l.filtros.setor).toBeUndefined()
    expect(l.invalidos).toEqual(['setor "plataformas"'])
  })

  it('colapsarTodos: todos os setores marcados viram "Todos"', () => {
    const f = {
      ...lerFluxo(new URLSearchParams(''), opcoes, '12s').filtros,
      setor: OPCOES_SETOR.map((o) => o.id),
    }
    expect(colapsarTodos(f, opcoes, false).setor).toBeUndefined()
  })

  it('contarAtivos conta o setor no fluxo, e o Resumo não o conta como guardado', () => {
    const p = new URLSearchParams('setor=plataformas&equipe=a')
    expect(contarAtivos(p, 'fluxo')).toBe(2)
    expect(contarAtivos(p, 'fluxo', '', true)).toBe(0)
    const s = new URLSearchParams('sust_setor=plataformas')
    expect(contarAtivos(s, 'sustentacao', 'sust_')).toBe(1)
    expect(contarAtivos(s, 'sustentacao', 'sust_', true)).toBe(0)
  })

  it('FL1, FL2, FL3 e a Sustentação oferecem o setor, cada um com o seu', () => {
    expect(PAINEIS.operacional.filtros[0]).toBe('setor')
    expect(PAINEIS.tatico.filtros[0]).toBe('setor')
    expect(PAINEIS.estrategico.filtros[0]).toBe('setor')
    expect(PAINEIS.sustentacao.filtros[0]).toBe('setor')
    expect(PAINEIS.sustentacao.params).toContain('setor')
  })
})

describe('cascata Setor para Equipe (110, E2.270)', () => {
  class FonteCascata extends FonteSetor {
    override async opcoesFiltro<D extends Dominio>(
      dominio: D,
    ): Promise<Extract<OpcoesFiltro, { dominio: D }>> {
      const r = await super.opcoesFiltro(dominio)
      if (r.dominio !== 'businessmap') return r
      return {
        ...r,
        equipes: [
          { id: 'eq-plat', nome: 'Plataformas Web', setorId: slug('Plataformas') },
          {
            id: 'eq-corp',
            nome: 'Sistemas Corporativos ERP',
            setorId: slug('Sistemas Corporativos'),
          },
          { id: 'eq-mkt', nome: 'Marketing Digital', setorId: slug('Marketing e Vendas') },
        ],
      }
    }
  }

  it('com setor escolhido, a lista de Equipe mostra só as equipes dele', async () => {
    renderizarBarra('/operacional?setor=plataformas', new FonteCascata())
    await userEvent.click(await botaoSetor(/^Equipe:/))
    const d = await screen.findByRole('dialog', { name: 'Equipe' })
    expect(within(d).getByRole('checkbox', { name: 'Plataformas Web' })).toBeTruthy()
    expect(within(d).queryByRole('checkbox', { name: 'Sistemas Corporativos ERP' })).toBeNull()
  })

  it('ao trocar o setor, a equipe de outro setor sai da seleção e o anúncio acessível avisa', async () => {
    const r = renderizarBarra('/operacional?equipe=eq-plat', new FonteCascata())
    await marcar('Sistemas Corporativos')
    await waitFor(() => expect(busca(r).get('equipe')).toBeNull(), {
      timeout: limiteEspera(8000),
    })
    expect(busca(r).get('setor')).toBe('sistemas-corporativos')
    expect((await screen.findByTestId('aviso-equipe-saiu-da-selecao')).textContent).toMatch(
      /Plataformas Web saiu da seleção: não pertence ao setor escolhido\./,
    )
    const status = await screen.findAllByRole('status', undefined, {
      timeout: limiteEspera(8000),
    })
    expect(status.some((s) => /Plataformas Web saiu da seleção/.test(s.textContent))).toBe(true)
  })

  it('duas equipes que saem da seleção: o anúncio usa o plural', async () => {
    const r = renderizarBarra('/operacional?equipe=eq-plat,eq-mkt', new FonteCascata())
    await marcar('Sistemas Corporativos')
    await waitFor(() => expect(busca(r).get('equipe')).toBeNull(), {
      timeout: limiteEspera(8000),
    })
    const status = await screen.findAllByRole('status', undefined, {
      timeout: limiteEspera(8000),
    })
    const visivel = (await screen.findByTestId('aviso-equipe-saiu-da-selecao')).textContent
    expect(visivel).toMatch(/saíram da seleção: não pertencem ao setor escolhido\.$/)
    expect(visivel).not.toMatch(/ainda não/)
    expect(
      status.some((s) =>
        /Plataformas Web e Marketing Digital saíram da seleção: não pertencem ao setor escolhido/.test(
          s.textContent,
        ),
      ),
    ).toBe(true)
  })

  it('remover o chip de um de dois setores tira a equipe que era só dele', async () => {
    const r = renderizarBarra(
      '/operacional?setor=plataformas,sistemas-corporativos&equipe=eq-plat,eq-corp',
      new FonteCascata(),
    )
    await userEvent.click(
      await screen.findByRole('button', { name: 'Remover filtro Setor: Sistemas Corporativos' }),
    )
    await waitFor(() => expect(busca(r).get('setor')).toBe('plataformas'))
    expect(busca(r).get('equipe')).toBe('eq-plat')
  })

  it('link com setor e equipe de outro setor: a URL é corrigida e a equipe não vale', async () => {
    const r = renderizarBarra('/operacional?setor=plataformas&equipe=eq-corp', new FonteCascata())
    await waitFor(() => expect(busca(r).has('equipe')).toBe(false))
    expect(busca(r).get('setor')).toBe('plataformas')
    expect(screen.queryByTestId('chip-filtro-equipe')).toBeNull()
    // K-691 (N13): a URL corrigida não é silenciosa; o aviso diz quem saiu e por quê.
    expect(await screen.findByTestId('aviso-filtros-invalidos')).toHaveTextContent(
      'A equipe Sistemas Corporativos ERP saiu da seleção: não pertence ao setor escolhido.',
    )
  })

  it('K-761 A2: o Estratégico não tem filtro de equipe, então equipe de outro setor no link não vira aviso', async () => {
    // As opções precisam estar em cache antes do link: é o caso em que a cascata as lê na hora. O chip da equipe
    // só traz o nome quando elas chegaram, e esse é o sinal (sem tempo fixo).
    const r = renderizarBarra('/operacional?equipe=eq-corp', new FonteCascata())
    await waitFor(
      () =>
        expect(screen.getByTestId('chip-filtro-equipe')).toHaveTextContent(
          'Sistemas Corporativos ERP',
        ),
      { timeout: limiteEspera(8000) },
    )
    await r.roteador.navigate('/estrategico?setor=plataformas&equipe=eq-corp')
    await waitFor(() => expect(busca(r).has('equipe')).toBe(false))
    expect(busca(r).get('setor')).toBe('plataformas')
    // A normalização acabou quando o chip já mostra o nome do setor e o roteador está parado; o aviso, se viesse,
    // iria no estado da navegação que o efeito dispara logo após a URL corrigida.
    expect(await screen.findByTestId('chip-filtro-setor')).toHaveTextContent('Setor: Plataformas')
    await waitFor(() => expect(r.roteador.state.navigation.state).toBe('idle'))
    await act(() => Promise.resolve())
    expect(r.roteador.state.location.state).toBeNull()
    expect(screen.queryByTestId('aviso-filtros-invalidos')).toBeNull()
  })

  it('link com duas equipes de outro setor: o aviso usa o plural', async () => {
    renderizarBarra('/operacional?setor=plataformas&equipe=eq-corp,eq-mkt', new FonteCascata())
    expect(await screen.findByTestId('aviso-filtros-invalidos')).toHaveTextContent(
      'As equipes Sistemas Corporativos ERP e Marketing Digital saíram da seleção: não pertencem ao setor escolhido.',
    )
  })

  it('link com equipe que a lista não conhece: é ignorada como valor inexistente, não como fora do setor', async () => {
    renderizarBarra('/operacional?setor=plataformas&equipe=eq-fantasma', new FonteCascata())
    expect(await screen.findByTestId('aviso-filtros-invalidos')).toHaveTextContent(
      'equipe "eq-fantasma"',
    )
    expect(screen.getByTestId('aviso-filtros-invalidos')).not.toHaveTextContent(
      'não pertence ao setor',
    )
  })

  it('Sustentação (Acelerato): a equipe escolhida fica, mesmo que a opção traga setorId', async () => {
    class FonteSust extends MockFonteMetricas {
      constructor() {
        super({ latenciaMs: 0 })
      }
      override async opcoesFiltro<D extends Dominio>(
        dominio: D,
      ): Promise<Extract<OpcoesFiltro, { dominio: D }>> {
        const r = await super.opcoesFiltro(dominio)
        if (r.dominio !== 'acelerato') return r
        return {
          ...r,
          equipes: r.equipes.map((o) => ({ ...o, setorId: 'plataformas' })),
        }
      }
    }
    const r = renderizarBarra('/sustentacao?equipe=sssc-fluig&prioridade=p1', new FonteSust())
    await userEvent.click(
      await screen.findByRole('button', { name: /^Prioridade:/ }, { timeout: limiteEspera(8000) }),
    )
    const d = await screen.findByRole('dialog', { name: 'Prioridade' })
    await userEvent.click(within(d).getByRole('checkbox', { name: 'P2' }))
    await waitFor(() => expect(busca(r).get('prioridade')?.split(',').sort()).toEqual(['p1', 'p2']))
    expect(busca(r).get('equipe')).toBe('sssc-fluig')
    expect(screen.queryAllByRole('status').some((s) => /saiu da seleção/.test(s.textContent))).toBe(
      false,
    )
  })
})

describe('Setor e Equipe na Sustentação (116 F1)', () => {
  const SET_AC = [
    { id: 'ac-a', nome: 'Atendimento A' },
    { id: 'ac-b', nome: 'Atendimento B' },
    { id: 'ac-c', nome: 'Atendimento C' },
  ]
  /** Equipes do Acelerato: totvs no setor A, senior no B, fluig sem setor (P-116-3 = a). */
  class FonteAC extends MockFonteMetricas {
    antigo = false
    constructor() {
      super({ latenciaMs: 0 })
    }
    override async opcoesFiltro<D extends Dominio>(
      dominio: D,
    ): Promise<Extract<OpcoesFiltro, { dominio: D }>> {
      const r = await super.opcoesFiltro(dominio)
      if (r.dominio !== 'acelerato') return r
      if (this.antigo) return semSetoresAntigo(r) as typeof r
      const setorDe: Record<string, string> = { 'sssc-totvs': 'ac-a', 'sssc-senior': 'ac-b' }
      const equipes = r.equipes.map((e) => (setorDe[e.id] ? { ...e, setorId: setorDe[e.id] } : e))
      return { ...r, equipes, setores: SET_AC }
    }
  }
  const abrirEquipe = async () => {
    await userEvent.click(await botaoSetor(/^Equipe de sustentação:/))
    return screen.findByRole('dialog', { name: 'Equipe de sustentação' })
  }
  const hook = (painel: 'operacional' | 'sustentacao', url: string, prefixo?: string) =>
    renderHook(() => useFiltros(painel as 'operacional', prefixo ? { prefixo } : undefined), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <Provedores fonte={new FonteAC()}>
          <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
        </Provedores>
      ),
    })

  it('setor escolhido deixa só as equipes dele; a equipe sem setor só aparece com "Todos"', async () => {
    const r = renderizarBarra('/sustentacao', new FonteAC())
    let d = await abrirEquipe()
    expect(within(d).getAllByRole('checkbox')).toHaveLength(3)
    await userEvent.click(within(d).getByRole('button', { name: 'Fechar' }))
    await userEvent.click(await botaoSetor('Setor: Todos'))
    await userEvent.click(
      within(await screen.findByRole('dialog', { name: 'Setor' })).getByRole('checkbox', {
        name: 'Atendimento A',
      }),
    )
    await waitFor(() => expect(busca(r).get('setor')).toBe('ac-a'))
    d = await abrirEquipe()
    expect(within(d).getByRole('checkbox', { name: 'SSSC TOTVS' })).toBeTruthy()
    expect(within(d).queryByRole('checkbox', { name: 'SSSC SENIOR' })).toBeNull()
    expect(within(d).queryByRole('checkbox', { name: 'SSSC FLUIG' })).toBeNull()
  })

  it('equipe de outro setor sai da seleção e o anúncio a cita', async () => {
    const r = renderizarBarra('/sustentacao?equipe=sssc-senior', new FonteAC())
    await userEvent.click(await botaoSetor('Setor: Todos'))
    await userEvent.click(
      within(await screen.findByRole('dialog', { name: 'Setor' })).getByRole('checkbox', {
        name: 'Atendimento A',
      }),
    )
    await waitFor(() => expect(busca(r).has('equipe')).toBe(false))
    const status = await screen.findAllByRole('status')
    expect(status.some((x) => /SSSC SENIOR saiu da seleção/.test(x.textContent))).toBe(true)
  })

  it('K-886: Sustentação mostra o aviso visível com o texto da Sustentação, com ícone, e o anúncio o repete uma só vez', async () => {
    const r = renderizarBarra('/sustentacao?equipe=sssc-senior', new FonteAC())
    await userEvent.click(await botaoSetor('Setor: Todos'))
    await userEvent.click(
      within(await screen.findByRole('dialog', { name: 'Setor' })).getByRole('checkbox', {
        name: 'Atendimento A',
      }),
    )
    await waitFor(() => expect(busca(r).has('equipe')).toBe(false))
    const aviso = await screen.findByTestId('aviso-equipe-saiu-da-selecao')
    expect(aviso.textContent).toMatch(
      /SSSC SENIOR saiu da seleção: não pertence ao setor escolhido ou ainda não tem setor definido\.$/,
    )
    // Além da cor: o aviso leva ícone, escondido da leitura de tela (o texto já diz tudo).
    const icone = aviso.querySelector('svg')
    expect(icone).not.toBeNull()
    expect(icone?.getAttribute('aria-hidden')).toBe('true')
    // O aviso visível não é região viva: quem anuncia é só o `status` sr-only, uma vez.
    expect(aviso.closest('[role="status"],[aria-live]')).toBeNull()
    const anuncios = screen
      .getAllByRole('status')
      .filter((x) => /SSSC SENIOR saiu da seleção/.test(x.textContent))
    expect(anuncios).toHaveLength(1)
    const [anuncio] = anuncios
    expect(anuncio).toBeDefined()
    expect(anuncio?.className).toContain('sr-only')
    expect(anuncio?.textContent.match(/saiu da seleção/g)).toHaveLength(1)
  })

  it('K-886: duas equipes saem da Sustentação (uma de outro setor, uma sem setor): aviso no plural, e some na mudança seguinte', async () => {
    const r = renderizarBarra('/sustentacao?equipe=sssc-senior,sssc-fluig', new FonteAC())
    await userEvent.click(await botaoSetor('Setor: Todos'))
    await userEvent.click(
      within(await screen.findByRole('dialog', { name: 'Setor' })).getByRole('checkbox', {
        name: 'Atendimento A',
      }),
    )
    await waitFor(() => expect(busca(r).has('equipe')).toBe(false))
    const aviso = await screen.findByTestId('aviso-equipe-saiu-da-selecao')
    expect(aviso.textContent).toMatch(
      /SSSC SENIOR e SSSC FLUIG saíram da seleção: não pertencem ao setor escolhido ou ainda não têm setor definido\.$/,
    )
    // Mudança que não mexe no setor: o aviso antigo não fica parado na tela.
    await userEvent.click(await botaoSetor(/^Prioridade:/))
    await userEvent.click(
      within(await screen.findByRole('dialog', { name: 'Prioridade' })).getByRole('checkbox', {
        name: 'P1',
      }),
    )
    await waitFor(() => expect(busca(r).get('prioridade')).toBe('p1'))
    expect(screen.queryByTestId('aviso-equipe-saiu-da-selecao')).toBeNull()
  })

  it('dois setores mostram o aviso de consolidado', async () => {
    renderizarBarra('/sustentacao?setor=ac-a,ac-b', new FonteAC())
    expect(await screen.findByTestId('aviso-consolidado-setor')).toHaveTextContent(
      'Resultado consolidado de 2 setores.',
    )
  })

  it('resposta sem `setores` (servidor antigo): sem Setor e sem restrição das equipes', async () => {
    const fonte = new FonteAC()
    fonte.antigo = true
    renderizarBarra('/sustentacao?setor=ac-a', fonte)
    const d = await abrirEquipe()
    expect(within(d).getAllByRole('checkbox')).toHaveLength(3)
    expect(screen.queryByRole('button', { name: /^Setor:/ })).toBeNull()
  })

  it('o setor do fluxo não aparece na Sustentação, e o da Sustentação não aparece no fluxo', async () => {
    const url = '?setor=plataformas&sust_setor=ac-a'
    const sust = hook('sustentacao', `/operacional${url}`, 'sust_')
    const fluxo = hook('operacional', `/operacional${url}`)
    await waitFor(() => {
      expect(sust.result.current.opcoes).toBeDefined()
      expect(fluxo.result.current.opcoes).toBeDefined()
    })
    expect(sust.result.current.filtros.setor).toEqual(['ac-a'])
    expect(sust.result.current.chips.map((c) => c.valor)).toEqual(['Atendimento A'])
    expect(fluxo.result.current.filtros.setor).toEqual(['plataformas'])
  })

  it('a consulta leva `setor` e o arquivo exportado o nomeia', async () => {
    const r = hook('sustentacao', '/sustentacao?setor=ac-a')
    await waitFor(() => expect(r.result.current.opcoes).toBeDefined())
    expect(filtrosParaQuery(r.result.current.filtros)).toContain('setor=ac-a')
    expect(textoFiltros('S3', r.result.current.filtros, r.result.current.opcoes)).toContain(
      'Setor: Atendimento A',
    )
  })
})
