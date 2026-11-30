import { createBrowserRouter, createMemoryRouter, type RouteObject } from 'react-router'
import { AppShell } from './AppShell'
import { RedirecionaEsperaInvisivel } from './RedirecionaEsperaInvisivel'
import { RedirecionaCatalogo } from './RedirecionaCatalogo'
import { RedirecionaSustentacao } from './RedirecionaSustentacao'
import { ErroDeRota, PaginaNaoEncontrada } from './Erros'

const lazy =
  (carregar: () => Promise<{ default: React.ComponentType; handle?: unknown }>) => async () => {
    const m = await carregar()
    return { Component: m.default, handle: m.handle }
  }

/** Rotas lazy por painel (chunks separados). */
export const ROTAS: RouteObject[] = [
  {
    path: '/',
    Component: AppShell,
    children: [
      {
        // Rota sem caminho só para o `errorElement`: o erro de um painel (falha ao carregar o chunk)
        // aparece no `Outlet` do shell, que mantém cabeçalho, selo, navegação e rodapé (A4).
        errorElement: <ErroDeRota />,
        children: [
          { index: true, lazy: lazy(() => import('@/features/visao-geral/VisaoGeralPage')) },
          {
            path: 'operacional',
            lazy: lazy(() => import('@/features/operacional/OperacionalPage')),
          },
          {
            path: 'operacional/apontamento',
            lazy: lazy(() => import('./ApontamentoRota')),
          },
          { path: 'tatico', lazy: lazy(() => import('@/features/tatico/TaticoPage')) },
          {
            path: 'tatico/capacidade',
            lazy: lazy(() => import('@/features/tatico/capacidade/CapacidadeRota')),
          },
          {
            path: 'estrategico',
            lazy: lazy(() => import('@/features/estrategico/EstrategicoPage')),
          },
          // Antiga página: só redireciona (síncrono, sem chunk de página).
          { path: 'sustentacao', Component: RedirecionaSustentacao },
          { path: 'espera-invisivel', Component: RedirecionaEsperaInvisivel },
          // Antigo catálogo: virou seção da Ajuda; o endereço salvo continua abrindo (síncrono, sem chunk).
          { path: 'metricas', Component: RedirecionaCatalogo },
          { path: 'dados', lazy: lazy(() => import('@/features/dados/DadosPage')) },
          {
            path: 'preferencias',
            lazy: lazy(() => import('@/features/preferencias/PreferenciasPage')),
          },
          { path: 'ajuda', lazy: lazy(() => import('@/features/ajuda/AjudaPage')) },
          {
            path: '*',
            Component: PaginaNaoEncontrada,
            handle: { titulo: 'Página não encontrada' },
          },
        ],
      },
    ],
  },
]

export const criarRoteador = () => createBrowserRouter(ROTAS)
export const criarRoteadorMemoria = (entradas: string[]) =>
  createMemoryRouter(ROTAS, { initialEntries: entradas })
