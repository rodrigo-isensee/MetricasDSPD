import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { FILTROS_FLUXO, COMUM, FonteFixa, J, JANELA } from '@/features/painel/testes/fonteFixa'
import { FonteMetricasProvider } from '@/data'
import {
  ContextoPreferenciasPainel,
  type PreferenciasPainel,
} from '@/components/ui/PreferenciasPainel'
import { cartaoDaMetrica } from '@/features/painel/useMetricaDoCartao'
import { useRotuloProjeto } from './useRotuloProjeto'

// K-1011 (A2 da UX e A1 do QA): o hook lê T7 e T9 juntos; cartão desligado nas Preferências fica fora da conta.
const ok = <T,>(n: number, valor: T) => ({ status: 'ok' as const, n, valor, janela: J })
const t7 = (porProjeto: unknown[]) => ({
  ...COMUM,
  janelaPercentis: JANELA,
  kpis: { frentesEmAndamento: 1, projetosComFrentes: 1, limiteFrentes: null, acimaDoLimite: null },
  porProjeto,
  idades: [],
  referencia: ok(27, { p50: 10, p85: 30, p95: 50 }),
  histograma: ok(27, { faixas: [{ rotulo: '0-10', min: 0, max: 10, contagem: 27 }] }),
})
const proj9 = (projetoId: string, projeto: string, setores: string[]) => ({
  projetoId,
  projeto,
  setores,
  totalFrentes: 10,
  originais: 10,
  adicionadas: 0,
  concluidas: 5,
  emAndamento: 3,
  aFazer: 2,
  avancoPct: 50,
  crescimentoEscopoPct: 0,
})
const T9 = (projetos: unknown[]) => ({ ...COMUM, projetosComEscopoCrescido: 0, projetos })

function montar(fonte: FonteFixa, ocultos: string[] = []) {
  const prefs = {
    estaOculto: (id: string) => ocultos.includes(id),
  } as unknown as PreferenciasPainel
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={new QueryClient()}>
      <FonteMetricasProvider fonte={fonte}>
        <ContextoPreferenciasPainel.Provider value={prefs}>
          <MemoryRouter>{children}</MemoryRouter>
        </ContextoPreferenciasPainel.Provider>
      </FonteMetricasProvider>
    </QueryClientProvider>
  )
  return renderHook(() => useRotuloProjeto(FILTROS_FLUXO), { wrapper })
}

const portal = (id: string, setor: string) => ({
  projetoId: id,
  projeto: 'Portal',
  setores: [setor],
})
const fonte = () =>
  new FonteFixa({
    T7: t7([{ ...portal('P-1', 'Plataformas'), abertas: 1 }]),
    T9: T9([proj9('P-1', 'Portal', ['Plataformas']), proj9('P-2', 'Portal', ['Ciência de Dados'])]),
  })

describe('useRotuloProjeto', () => {
  it('conta T7 e T9 juntos: título repetido só no T9 ganha o setor também para o projeto do T7', async () => {
    const { result } = montar(fonte())
    await waitFor(() =>
      expect(result.current(portal('P-1', 'Plataformas'))).toBe('Portal (Plataformas)'),
    )
    expect(result.current(portal('P-2', 'Ciência de Dados'))).toBe('Portal (Ciência de Dados)')
  })

  it('cartão T9 desligado nas Preferências fica fora da conta: não pede o T9 e o título deixa de ser repetido', async () => {
    const f = fonte()
    const pedidos: string[] = []
    const obter = f.obter.bind(f)
    f.obter = (id: string, filtros: never) => {
      pedidos.push(id)
      return obter(id as never, filtros)
    }
    const { result } = montar(f, [cartaoDaMetrica('T9')])
    await waitFor(() => expect(pedidos).toContain('T7'))
    await new Promise((resolver) => setTimeout(resolver, 50))
    expect(pedidos).not.toContain('T9')
    expect(result.current(portal('P-1', 'Plataformas'))).toBe('Portal')
    expect(result.current(portal('P-2', 'Ciência de Dados'))).toBe('Portal')
  })
})
