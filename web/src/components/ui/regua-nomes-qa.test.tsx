import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { NIVEIS_PERCENTIL, rotuloDoNivel } from '@/content/termos-base'
import { TERMOS } from '@/content/termos'
import { ReguaPercentis } from './ReguaPercentis'
import { fmtHU } from '@/features/sustentacao/formatar'

/**
 * K-605 L0, decisão 26a: o nome em palavras é o mesmo na Ajuda (termos.ts), na régua e na legenda, porque nascem da fonte
 * única; e o traço de cada nível é o segundo canal além da cor (sólido, tracejado, pontilhado).
 */
describe('nomes dos três níveis iguais na Ajuda e na régua (26a)', () => {
  it.each(['p50', 'p85', 'p95'] as const)('o rótulo do termo %s da Ajuda é o da régua', (p) => {
    const termo = TERMOS.find((t) => t.id === p)
    expect(termo?.rotulo).toBe(rotuloDoNivel(p))
    expect(NIVEIS_PERCENTIL[p].nome.length).toBeGreaterThan(0)
  })
})

describe('traço da régua: o segundo canal além da cor', () => {
  it('P50 sólido, P85 tracejado, P95 pontilhado', () => {
    const { container } = render(
      <ReguaPercentis
        unidade="dias"
        valores={[
          { nivel: 'p50', valor: 1 },
          { nivel: 'p85', valor: 2 },
          { nivel: 'p95', valor: 3 },
        ]}
      />,
    )
    const tracos = [...container.querySelectorAll('li line')].map((l) =>
      l.getAttribute('stroke-dasharray'),
    )
    expect(tracos).toEqual([null, '6 3', '1.5 3'])
  })
})

describe('nome acessível da régua sem palavra técnica (critério 8)', () => {
  it('a lista se anuncia pelos três nomes, sem "percentil" nem sigla', () => {
    const { getByRole } = render(
      <ReguaPercentis unidade="dias" valores={[{ nivel: 'p50', valor: 1 }]} />,
    )
    const nome = getByRole('list').getAttribute('aria-label') ?? ''
    expect(nome).toMatch(/tempo típico/i)
    expect(nome).not.toMatch(/percentil|P\d\d/i)
  })
})

describe('régua com unidade escrita pelo formatador (E1.34 A2)', () => {
  it('valor 1 fica no singular e sem unidade repetida', () => {
    const { getByTestId } = render(
      <ReguaPercentis
        unidade=""
        formatar={fmtHU}
        valores={[
          { nivel: 'p50', valor: 1 },
          { nivel: 'p85', valor: 2 },
        ]}
      />,
    )
    const texto = getByTestId('regua-niveis').textContent
    expect(texto).toContain('1 hora útil')
    expect(texto).not.toContain('1 horas')
    expect(texto).toContain('2 horas úteis')
  })
})
