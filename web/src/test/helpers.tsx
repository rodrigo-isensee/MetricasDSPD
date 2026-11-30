import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { cartaoPorId, type PainelComCartoes } from '@metricas-dspd/contratos'
import { afterEach, beforeAll, expect } from 'vitest'
import { cartaoGrande } from '@/components/ui/alturasEsqueleto'
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router'
import { BarraFiltros, useFiltros, type PainelId } from '@/features/filtros'
import { Provedores } from '@/app/App'
import { criarRoteadorMemoria } from '@/app/router'
import { destinoDoCartao } from '@/lib/destinoCartao'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import type { FontePreferencias } from '@/features/preferencias'

/** Uma fonte para todos os testes: a base fictícia é gerada uma única vez; latência 0 (D7 se testa à parte). */
export const fonteDeTeste = new MockFonteMetricas({ latenciaMs: 0 })

let observador: MutationObserver | null = null
afterEach(() => {
  observador?.disconnect()
  observador = null
})

/**
 * Cartões grandes abrem recolhidos ao carregar (P-110-41, E2.289). Os testes que olham o corpo desses cartões
 * usam este atalho: ele clica no "Expandir cartão" de cada cartão grande assim que aparece. Quem testa o
 * recolhimento passa `grandesRecolhidos: true` a `renderizarApp`.
 */
function expandirGrandesAoMontar() {
  // Uma vez por cartão: quem recolhe um cartão grande à mão no teste não o vê reabrir (A3 da revisão).
  const jaAbertos = new Set<string>()
  const abrir = () =>
    document
      .querySelectorAll<HTMLButtonElement>(
        'button[data-testid^="recolher-"][aria-expanded="false"]',
      )
      .forEach((b) => {
        const codigo = b.dataset.testid!.replace('recolher-', '')
        if (!cartaoGrande(codigo) || jaAbertos.has(codigo)) return
        jaAbertos.add(codigo)
        b.click()
      })
  observador?.disconnect()
  observador = new MutationObserver(abrir)
  observador.observe(document.body, { childList: true, subtree: true })
  abrir()
}

export function renderizarApp(
  url: string,
  fonte: MockFonteMetricas = fonteDeTeste,
  fontePreferencias?: FontePreferencias,
  opcoes: { grandesRecolhidos?: boolean } = {},
) {
  if (!opcoes.grandesRecolhidos) expandirGrandesAoMontar()
  const roteador = criarRoteadorMemoria([url])
  const r = render(
    <Provedores fonte={fonte} {...(fontePreferencias ? { fontePreferencias } : {})}>
      <RouterProvider router={roteador} />
    </Provedores>,
  )
  return { ...r, roteador }
}

/**
 * Aquecimento (K-054): a primeira renderização de cada arquivo paga a geração da base e o import
 * dos painéis lazy. Isso sai do relógio dos testes e vai para o `beforeAll`, que roda uma vez.
 */
beforeAll(async () => {
  await Promise.all([
    fonteDeTeste.opcoesFiltro('businessmap'),
    import('@/features/visao-geral/VisaoGeralPage'),
    import('@/features/operacional/OperacionalPage'),
    import('@/features/tatico/TaticoPage'),
    import('@/features/estrategico/EstrategicoPage'),
    import('@/features/sustentacao/VisaoSustentacao'),
    import('@/features/dados/DadosPage'),
    import('@/features/preferencias/PreferenciasPage'),
  ])
}, 60000)

function BarraIsolada() {
  const { pathname } = useLocation()
  const painel = pathname.slice(1) as PainelId
  const uso = useFiltros(painel as 'operacional')
  return <BarraFiltros uso={uso} estrategico={painel === 'estrategico'} />
}

/** Só a barra de filtros do painel indicado pela URL (sem cabeçalho nem cartões): leve para testar filtros e URL. */
export function renderizarBarra(url: string, fonte: MockFonteMetricas = fonteDeTeste) {
  const roteador = createMemoryRouter([{ path: '*', element: <BarraIsolada /> }], {
    initialEntries: [url],
  })
  const r = render(
    <Provedores fonte={fonte}>
      <RouterProvider router={roteador} />
    </Provedores>,
  )
  return { ...r, roteador }
}

/** Um cartão isolado (sem o painel): só a fonte, a URL e os provedores. Muito mais leve que `renderizarApp`. */
export function renderizarCartao(
  cartao: React.ReactElement,
  { url = '/', fonte = fonteDeTeste }: { url?: string; fonte?: MockFonteMetricas } = {},
) {
  const roteador = createMemoryRouter([{ path: '*', element: cartao }], { initialEntries: [url] })
  const r = render(
    <Provedores fonte={fonte}>
      <RouterProvider router={roteador} />
    </Provedores>,
  )
  return { ...r, roteador }
}

/**
 * Prepara, na sessão, métricas ocultas pela própria tela (pedido 122, F1b): a escolha antiga do navegador não vale
 * mais, então o único jeito de chegar a um cartão oculto é clicar em Ocultar no mesmo render. Chame depois de
 * `renderizarApp`. Na tela de Preferências desmarca a caixa da métrica; nos painéis clica em "Ocultar esta métrica".
 * Complementar em seção fechada: abre a seção, oculta e devolve a seção ao estado em que estava.
 * Devolve o foco ao corpo da página, como numa tela recém-aberta.
 */
export async function ocultarNaSessao(
  paineis: Partial<Record<PainelComCartoes, readonly string[]>>,
): Promise<void> {
  const u = userEvent.setup()
  for (const [painel, ids] of Object.entries(paineis) as [PainelComCartoes, readonly string[]][]) {
    for (const id of ids) {
      const codigo = cartaoPorId(painel, id)?.codigo
      if (!codigo) throw new Error(`ocultarNaSessao: ${painel}/${id} não está no catálogo`)
      // Preferências (caixas por painel) ou painel (cartões): espera a tela escolher antes de olhar qual é.
      await screen.findAllByTestId(/^(grupo-|metrica-)/)
      const grupo = screen.queryByTestId(`grupo-${painel}`)
      if (grupo) {
        const caixa = await within(grupo).findByRole('checkbox', {
          name: new RegExp(`\\(${codigo}\\)`),
        })
        if ((caixa as HTMLInputElement).checked) await u.click(caixa)
        continue
      }
      const nome = `Ocultar esta métrica ${codigo}`
      let abriu: HTMLDetailsElement | null = null
      if (!screen.queryByRole('button', { name: nome })) {
        const mais = screen.queryByTestId<HTMLDetailsElement>('mais-metricas')
        if (mais && !mais.open) {
          await u.click(within(mais).getByText(/^Mais métricas/))
          abriu = mais
        }
      }
      await u.click(await screen.findByRole('button', { name: nome }))
      await waitFor(() => expect(screen.queryByRole('button', { name: nome })).toBeNull())
      if (abriu?.isConnected && abriu.open) {
        await u.click(within(abriu).getByText(/^Mais métricas/))
        await waitFor(() => expect(abriu?.open).toBe(false))
      }
    }
  }
  ;(document.activeElement as HTMLElement | null)?.blur()
}

/**
 * Oculta pelo painel (pedido 122, F8a-2a): vai à tela de cada cartão, clica em Ocultar e, no fim, vai a `voltarPara`
 * (padrão: Preferências) na mesma sessão. Substitui o uso das caixas pessoais antigas para chegar ao estado.
 * Agrupa os ids pela rota do cartão para navegar uma vez por tela; em cada tela oculta o núcleo por último (sem
 * núcleo visível o painel mostra só o estado vazio e a seção Mais métricas some). Passe `null` para ficar no último painel.
 */
export async function ocultarPeloPainel(
  roteador: { navigate: (para: string) => Promise<void> },
  paineis: Partial<Record<PainelComCartoes, readonly string[]>>,
  voltarPara: string | null = '/preferencias',
): Promise<void> {
  const porRota = new Map<string, Partial<Record<PainelComCartoes, string[]>>>()
  for (const [painel, ids] of Object.entries(paineis) as [PainelComCartoes, readonly string[]][]) {
    for (const id of ids) {
      const rota = destinoDoCartao({ painel, id }).split('#')[0] as string
      const grupo = porRota.get(rota) ?? {}
      grupo[painel] = [...(grupo[painel] ?? []), id]
      porRota.set(rota, grupo)
    }
  }
  const ordemNucleoPorUltimo = (painel: PainelComCartoes, ids: string[]) =>
    [...ids].sort(
      (a, b) =>
        Number(cartaoPorId(painel, a)?.grupo === 'nucleo') -
        Number(cartaoPorId(painel, b)?.grupo === 'nucleo'),
    )
  for (const [rota, grupoBruto] of porRota) {
    const grupo: Partial<Record<PainelComCartoes, string[]>> = {}
    for (const [painel, ids] of Object.entries(grupoBruto) as [PainelComCartoes, string[]][])
      grupo[painel] = ordemNucleoPorUltimo(painel, ids)
    await act(() => roteador.navigate(rota))
    await ocultarNaSessao(grupo)
  }
  if (voltarPara !== null) await act(() => roteador.navigate(voltarPara))
}

/**
 * Oculta tudo o que a tela do painel oferece, pelo popover "Métricas: N de M" (sem as caixas pessoais antigas,
 * pedido 122, F8a-2a): um clique por caixa, sem navegar entre telas. Fecha o popover e devolve o foco ao corpo.
 */
export async function ocultarTudoPeloPopover(
  roteador: { navigate: (para: string) => Promise<void> },
  rota: string,
): Promise<void> {
  const u = userEvent.setup()
  await act(() => roteador.navigate(rota))
  await u.click(await screen.findByRole('button', { name: /^Métricas: / }))
  const dlg = await screen.findByRole('dialog', { name: /^Métricas (desta visão|deste painel)$/ })
  for (const caixa of within(dlg).getAllByRole('checkbox'))
    if ((caixa as HTMLInputElement).checked) await u.click(caixa)
  await u.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  ;(document.activeElement as HTMLElement | null)?.blur()
}
