import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { RESPOSTA_FICTICIA, respostaFicticia } from './fixture'
import { criarFetchFalso } from './rota-falsa'
import type { ConsultaApontamento, RespostaApontamento } from './types'

/**
 * Continuidade da equipe entre Resumo, Diária, Semanal, Tático e Apontamento (110, E8 A1; CA-110-E8-17 a 24).
 * O Apontamento aqui tem equipes `fluig`, `erp-protheus` (também do fluxo) e `sem-time` (só dele).
 */
const BASE: RespostaApontamento = {
  ...RESPOSTA_FICTICIA,
  opcoes: {
    ...RESPOSTA_FICTICIA.opcoes,
    equipes: [
      { id: 'erp-protheus', rotulo: 'ERP Protheus' },
      { id: 'fluig', rotulo: 'Fluig' },
      { id: 'sem-time', rotulo: 'Sem time' },
      { id: 'fluig-antigo', rotulo: 'Fluig (nome antigo)' },
    ],
  },
}

/** Opções de equipe de um período recortado: sem `fluig` (as opções seguem o período; review A1 do E2.371). */
const BASE_DO_PERIODO: RespostaApontamento = {
  ...BASE,
  opcoes: { ...BASE.opcoes, equipes: BASE.opcoes.equipes?.filter((e) => e.id !== 'fluig') },
}

function fetchDaAba() {
  return criarFetchFalso({
    resposta: (url) => {
      const lista = (k: string) => url.searchParams.get(k)?.split(',')
      const equipe = lista('equipe')
      const projeto = lista('projeto')
      const consulta: ConsultaApontamento = {
        nivelMatriz: 'tipo',
        anomalos: 'incluir',
        ...(equipe && { equipe }),
        ...(projeto && { projeto }),
      }
      return respostaFicticia(consulta, url.searchParams.has('de') ? BASE_DO_PERIODO : BASE)
    },
  })
}

afterEach(() => vi.unstubAllGlobals())

const busca = (r: { state: { location: { search: string } } }) =>
  new URLSearchParams(r.state.location.search)

async function abrirAba(url: string) {
  const falso = fetchDaAba()
  vi.stubGlobal('fetch', falso.fetchFalso)
  const r = renderizarApp(url)
  await screen.findByTestId('metrica-AP-KPIS')
  await waitFor(
    () => expect(screen.getByTestId('metrica-AP-KPIS')).toHaveAttribute('data-estado'),
    {
      timeout: limiteEspera(8000),
    },
  )
  return Object.assign(r, { chamadas: falso.chamadas })
}

/** Busca de cada navegação do roteador (para provar o que a ponte levou no instante, antes de o fluxo limpar a URL). */
function gravarBuscas(r: {
  roteador: {
    subscribe: (f: (s: { location: { pathname: string; search: string } }) => void) => () => void
  }
}) {
  const buscas: string[] = []
  r.roteador.subscribe((st) => buscas.push(`${st.location.pathname}${st.location.search}`))
  return buscas
}

/** O link do Tático na navegação global lê a memória de sessão do fluxo, não a URL (CA-110-E8-20). */
const hrefDoTatico = () =>
  within(screen.getByRole('navigation', { name: 'Navegação principal' }))
    .getByRole('link', { name: 'Tático' })
    .getAttribute('href')

/** Do Operacional com a equipe na URL até a aba: espera a equipe chegar à memória (chip no Resumo) e escolhe a visão. */
async function irDoResumoParaAba(url: string) {
  vi.stubGlobal('fetch', fetchDaAba().fetchFalso)
  const r = renderizarApp(url)
  await screen.findByRole(
    'heading',
    { level: 1, name: /Operacional/ },
    { timeout: limiteEspera(8000) },
  )
  await waitFor(() => expect(screen.getAllByText(/Fluig|Dados/).length).toBeGreaterThan(0), {
    timeout: limiteEspera(8000),
  })
  await userEvent.click(screen.getByRole('radio', { name: 'Apontamento' }))
  await screen.findByTestId('aba-apontamento', undefined, { timeout: limiteEspera(8000) })
  return r
}

describe('equipe do fluxo segue para o Apontamento', () => {
  it('CA-110-E8-17 e 18: leva só a equipe; a aba mostra a seleção, o chip e "Limpar filtros"', async () => {
    const r = await irDoResumoParaAba('/operacional?equipe=fluig&periodo=4s')
    await waitFor(() => expect(r.roteador.state.location.pathname).toBe('/operacional/apontamento'))
    expect(busca(r.roteador).get('equipe')).toBe('fluig')
    expect([...busca(r.roteador).keys()]).toEqual(['equipe'])
    const barra = await screen.findByTestId('barra-filtros-apontamento')
    expect(await within(barra).findByRole('button', { name: /^Equipe: Fluig/ })).toBeInTheDocument()
    expect(within(barra).getByText('Equipe: Fluig')).toBeInTheDocument()
    expect(within(barra).getByRole('button', { name: 'Limpar filtros' })).toBeInTheDocument()
  })

  it('CA-110-E8-19: equipe que a aba não tem abre sem equipe, com o aviso e sem erro de página', async () => {
    const r = await irDoResumoParaAba('/operacional?equipe=dados')
    const aviso = await screen.findByTestId('filtros-invalidos', undefined, {
      timeout: limiteEspera(8000),
    })
    expect(aviso).toHaveTextContent('Valor inválido ignorado em: Equipe.')
    expect(within(aviso).queryByText(/equipe, Equipe|Equipe, equipe/)).not.toBeInTheDocument()
    // O leitor de tela recebe o aviso como estado (`role="status"`).
    expect(aviso).toHaveAttribute('role', 'status')
    expect(screen.getAllByRole('status')).toContain(aviso)
    expect(busca(r.roteador).has('equipe')).toBe(false)
    expect(screen.getByTestId('aba-apontamento')).toBeInTheDocument()
    expect(screen.queryByText('Equipe: Dados')).not.toBeInTheDocument()
  })

  it('CA-110-E8-24: sem equipe na memória a aba abre como hoje, sem equipe', async () => {
    vi.stubGlobal('fetch', fetchDaAba().fetchFalso)
    const r = renderizarApp('/operacional')
    await screen.findByRole(
      'heading',
      { level: 1, name: /Operacional/ },
      { timeout: limiteEspera(8000) },
    )
    await userEvent.click(screen.getByRole('radio', { name: 'Apontamento' }))
    await screen.findByTestId('aba-apontamento', undefined, { timeout: limiteEspera(8000) })
    expect(r.roteador.state.location.search).toBe('')
    expect(screen.queryByRole('button', { name: 'Limpar filtros' })).not.toBeInTheDocument()
  })
})

describe('equipe do Apontamento volta para o fluxo', () => {
  it('CA-110-E8-21: Resumo, Diária e Semanal recebem só a equipe, sem filtro próprio da aba', async () => {
    for (const [rotulo, cadencia] of [
      ['Resumo', null],
      ['Diária', 'diaria'],
      ['Semanal', 'semanal'],
    ] as const) {
      const r = await abrirAba(
        '/operacional/apontamento?equipe=fluig&projeto=1042&anomalos=ocultar',
      )
      await userEvent.click(screen.getByRole('radio', { name: rotulo }))
      await waitFor(() => expect(r.roteador.state.location.pathname).toBe('/operacional'))
      const p = busca(r.roteador)
      expect(p.get('equipe')).toBe('fluig')
      expect(p.get('cadencia')).toBe(cadencia)
      for (const k of ['projeto', 'anomalos', 'tipo', 'subgrupo', 'de', 'ate', 'ordem'])
        expect(p.has(k)).toBe(false)
      document.body.innerHTML = ''
    }
  })

  it('CA-110-E8-20: mudar a equipe na aba vale na volta; limpar também (e CA-23)', async () => {
    const r = await abrirAba('/operacional/apontamento?equipe=fluig')
    await userEvent.click(screen.getByRole('button', { name: /^Equipe: / }))
    await userEvent.click(await screen.findByLabelText('ERP Protheus'))
    await userEvent.click(await screen.findByLabelText('Fluig'))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(busca(r.roteador).get('equipe')).toBe('erp-protheus'))
    await userEvent.click(screen.getByRole('radio', { name: 'Resumo' }))
    await waitFor(() => expect(r.roteador.state.location.pathname).toBe('/operacional'))
    expect(busca(r.roteador).get('equipe')).toBe('erp-protheus')
  })

  it('CA-110-E8-20 e 23: "Limpar filtros" limpa a equipe da memória; o Tático abre sem equipe', async () => {
    const r = await abrirAba('/operacional/apontamento?equipe=fluig&projeto=1042')
    await userEvent.click(screen.getByRole('button', { name: /^Equipe: / }))
    await userEvent.click(await screen.findByLabelText('ERP Protheus'))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(hrefDoTatico()).toBe('/tatico?equipe=fluig,erp-protheus'))
    await userEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    await waitFor(() => expect(r.roteador.state.location.search).toBe('?modo=equipe'))
    expect(hrefDoTatico()).toBe('/tatico')
  })

  it('CA-110-E8-19 e 20: a equipe se escolhe só pelo teclado, e a memória do fluxo a recebe', async () => {
    const r = await abrirAba('/operacional/apontamento?modo=equipe')
    const botao = screen.getByRole('button', { name: /^Equipe: / })
    botao.focus()
    await userEvent.keyboard('{Enter}')
    const caixa = await screen.findByLabelText('ERP Protheus')
    for (let i = 0; i < 12 && document.activeElement !== caixa; i++) await userEvent.tab()
    expect(caixa).toHaveFocus()
    await userEvent.keyboard(' ')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(busca(r.roteador).get('equipe')).toBe('erp-protheus'))
    expect(hrefDoTatico()).toBe('/tatico?equipe=erp-protheus')
  })

  it('CA-110-E8-20: o Tático (pela memória, não pela URL) recebe a equipe escolhida na aba', async () => {
    const r = await abrirAba('/operacional/apontamento?equipe=fluig')
    await userEvent.click(screen.getByRole('button', { name: /^Equipe: / }))
    await userEvent.click(await screen.findByLabelText('ERP Protheus'))
    await userEvent.click(await screen.findByLabelText('Fluig'))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(hrefDoTatico()).toBe('/tatico?equipe=erp-protheus'))
    await userEvent.click(
      within(screen.getByRole('navigation', { name: 'Navegação principal' })).getByRole('link', {
        name: 'Tático',
      }),
    )
    await waitFor(() => expect(r.roteador.state.location.pathname).toBe('/tatico'))
    expect(busca(r.roteador).get('equipe')).toBe('erp-protheus')
  })

  it('Q-E8-1: "Sem time" e nome antigo ficam só no Apontamento: não vão à memória do fluxo, sem aviso', async () => {
    const r = await abrirAba('/operacional/apontamento?equipe=fluig')
    await userEvent.click(screen.getByRole('button', { name: /^Equipe: / }))
    await userEvent.click(await screen.findByLabelText('Sem equipe'))
    await userEvent.click(await screen.findByLabelText('Fluig (nome antigo)'))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(busca(r.roteador).get('equipe')).toBe('fluig,sem-time,fluig-antigo'))
    expect(hrefDoTatico()).toBe('/tatico?equipe=fluig')
    await userEvent.click(screen.getByRole('button', { name: /^Equipe: / }))
    await userEvent.click(await screen.findByLabelText('Fluig'))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(busca(r.roteador).get('equipe')).toBe('sem-time,fluig-antigo'))
    expect(hrefDoTatico()).toBe('/tatico')
    expect(screen.queryByText(/Valor inválido ignorado/)).not.toBeInTheDocument()
  })

  it('Q-E8-1: a ponte não leva "Sem time" nem nome antigo, em nenhum instante da navegação', async () => {
    const r = await abrirAba('/operacional/apontamento?equipe=sem-time,fluig-antigo,fluig')
    const buscas = gravarBuscas(r)
    await userEvent.click(screen.getByRole('radio', { name: 'Resumo' }))
    await waitFor(() => expect(r.roteador.state.location.pathname).toBe('/operacional'))
    await waitFor(() => expect(busca(r.roteador).get('equipe')).toBe('fluig'))
    expect(buscas.length).toBeGreaterThan(0)
    expect(buscas).toContain('/operacional?equipe=fluig')
    expect(
      buscas.filter(
        (b) => !b.startsWith('/operacional/apontamento') && /sem-time|fluig-antigo/.test(b),
      ),
    ).toEqual([])
    expect(screen.queryByText(/Valor inválido ignorado/)).not.toBeInTheDocument()
  })

  it('review A1: trocar o período não apaga a equipe escolhida, nem a leva embora da memória (CA-110-E8-20)', async () => {
    const r = await abrirAba('/operacional/apontamento?equipe=fluig')
    await userEvent.click(screen.getByRole('button', { name: /^Equipe: / }))
    await userEvent.click(await screen.findByLabelText('ERP Protheus'))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(hrefDoTatico()).toBe('/tatico?equipe=fluig,erp-protheus'))
    fireEvent.change(screen.getByLabelText('De'), { target: { value: '2026-09-01' } })
    await waitFor(() => expect(r.chamadas.some((c) => c.includes('de=2026-09-01'))).toBe(true))
    await waitFor(() => expect(busca(r.roteador).get('de')).toBe('2026-09-01'))
    await new Promise((ok) => setTimeout(ok, 50))
    expect(busca(r.roteador).get('equipe')).toBe('fluig,erp-protheus')
    expect(screen.queryByText(/Valor inválido ignorado/)).not.toBeInTheDocument()
    expect(hrefDoTatico()).toBe('/tatico?equipe=fluig,erp-protheus')
  })

  it('CA-110-E8-22: para a Sustentação nenhuma equipe segue', async () => {
    const r = await abrirAba('/operacional/apontamento?equipe=fluig')
    await userEvent.click(screen.getByRole('radio', { name: 'Sustentação' }))
    await waitFor(() => expect(busca(r.roteador).get('cadencia')).toBe('sustentacao'))
    expect(busca(r.roteador).has('equipe')).toBe(false)
  })
})
