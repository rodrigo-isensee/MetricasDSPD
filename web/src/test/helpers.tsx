import { render } from '@testing-library/react'
import { afterEach, beforeAll } from 'vitest'
import { cartaoGrande } from '@/components/ui/alturasEsqueleto'
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router'
import { BarraFiltros, useFiltros, type PainelId } from '@/features/filtros'
import { Provedores } from '@/app/App'
import { criarRoteadorMemoria } from '@/app/router'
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
