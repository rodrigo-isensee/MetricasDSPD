import { renderHook, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { CATALOGO_CARTOES, type MetricaId } from '@metricas-dspd/contratos'
import { Provedores } from '@/app/App'
import {
  ContextoPreferenciasPainel,
  type PreferenciasPainel,
} from '@/components/ui/PreferenciasPainel'
import { fonteDeTeste } from '@/test/helpers'
import { cartaoDaMetrica, useMetricaDoCartao } from './useMetricaDoCartao'

// Pedido 122, E1.9: o cartão é achado pelo catálogo de cartões (os 4 EI são ei-fl1, ei-fl2, ei-fl3 e ei-sust, não EI).

/** Os cartões do núcleo (32) e o da percepção (PV1): todos os que usam `useMetricaDoCartao`. */
const CARTOES = CATALOGO_CARTOES.filter((c) => c.grupo !== 'complementar')

function fonteContada() {
  const chamadas: string[] = []
  const fonte = Object.create(fonteDeTeste, {
    obter: {
      value: (id: string, ...r: unknown[]) => {
        chamadas.push(id)
        return (fonteDeTeste.obter as (...a: unknown[]) => Promise<unknown>).call(
          fonteDeTeste,
          id,
          ...r,
        )
      },
    },
  }) as typeof fonteDeTeste
  return { fonte, chamadas }
}

describe('useMetricaDoCartao: o catálogo tem os 33 cartões e o hook os acha todos', () => {
  it('são 33 cartões, com os 4 EI e o PV1, e o id do cartão sai do catálogo de cartões', () => {
    expect(CARTOES).toHaveLength(33)
    const ids = CARTOES.map((c) => c.id)
    for (const esperado of ['ei-fl1', 'ei-fl2', 'ei-fl3', 'ei-sust', 'pv1']) {
      expect(ids).toContain(esperado)
    }
    expect(cartaoDaMetrica('EI_FL1')).toBe('ei-fl1')
    expect(cartaoDaMetrica('EI_SUST')).toBe('ei-sust')
  })

  for (const cartao of CARTOES) {
    const metrica = cartao.metricas[0] as MetricaId
    it(`${cartao.codigo}: desmarcado não pede dados; marcado de novo pede`, async () => {
      const { fonte, chamadas } = fonteContada()
      // Mesma sessão: o wrapper lê o conjunto de ocultos a cada render, e `rerender` troca o conjunto.
      let ocultos: ReadonlySet<string> = new Set([cartao.id])
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <Provedores fonte={fonte}>
          <MemoryRouter>
            <ContextoPreferenciasPainel.Provider
              value={{ estaOculto: (id: string) => ocultos.has(id) } as PreferenciasPainel}
            >
              {children}
            </ContextoPreferenciasPainel.Provider>
          </MemoryRouter>
        </Provedores>
      )
      // Desmarcado: o hook fica sem consulta (carregando, sem dados), mesmo depois de a página assentar.
      const h = renderHook(() => useMetricaDoCartao(metrica, {}), { wrapper })
      await new Promise((r) => setTimeout(r, 30))
      expect(chamadas).not.toContain(metrica)
      expect(h.result.current.estado).toBe('carregando')

      // Marcado de novo: pede.
      ocultos = new Set()
      h.rerender()
      await waitFor(() => expect(chamadas).toContain(metrica))
    })
  }
})
