import { describe, expect, it, vi } from 'vitest'
import { MockFonteMetricas } from '../mock/MockFonteMetricas'
import { HttpFonteMetricas } from './HttpFonteMetricas'

describe('E4.6: /filtros/acelerato na forma do back 0.4.0', () => {
  it('as opções da Sustentação com `recorte` carregam', async () => {
    const base = await new MockFonteMetricas().opcoesFiltro('acelerato')
    const resposta04 = {
      ...base,
      recorte: { organizacoes: ['Org A'], tipos: ['Incidente'], equipes: ['Time 1'] },
    }
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(resposta04), {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'X-Request-Id': 'req-12345678' },
      }),
    )
    const r = await new HttpFonteMetricas({ fetchImpl }).opcoesFiltro('acelerato')
    expect(r.equipes).toStrictEqual(base.equipes)
  })
})
