import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { gerarCapacidadeMockV2 } from '@metricas-dspd/mock'
import { describe, expect, it } from 'vitest'
import { Provedores } from '@/app/App'
import { fonteDeTeste } from '@/test/helpers'
import CapacidadePage from './CapacidadePage'

const HOJE = '2026-11-15T12:00:00-03:00'

function montar(comDados: boolean) {
  return render(
    <Provedores fonte={fonteDeTeste}>
      <MemoryRouter initialEntries={['/tatico/capacidade']}>
        {comDados ? (
          <CapacidadePage estado="vazio" dados={gerarCapacidadeMockV2({ hoje: HOJE })} />
        ) : (
          <CapacidadePage estado="vazio" />
        )}
      </MemoryRouter>
    </Provedores>,
  )
}

/** Posição de cada bloco no documento (menor = mais acima). */
const ordem = (ids: string[]) => {
  const nos = ids.map((id) => screen.getByTestId(id))
  return nos.every((no, i) => {
    const anterior = nos[i - 1]
    return !anterior || (anterior.compareDocumentPosition(no) & 4) !== 0
  })
}

describe('119 F2: Visão executiva montada (E1.156)', () => {
  it('com dados, mostra os blocos na ordem do protótipo, a tabela por pessoa por último', () => {
    montar(true)
    expect(
      ordem([
        'filtros-capacidade',
        'nota-linha-de-base',
        'cartoes-topo',
        'distribuicao-capacidade',
        'bloco-capacidade',
        'governanca',
        'evolucao-historica',
        'transversais',
        'tabela-pessoas',
      ]),
    ).toBe(true)
  })

  it('sem dados, segue o vazio de antes e nenhum bloco aparece', () => {
    montar(false)
    expect(screen.getByTestId('filtros-capacidade')).toBeInTheDocument()
    for (const id of [
      'nota-linha-de-base',
      'cartoes-topo',
      'bloco-capacidade',
      'distribuicao-capacidade',
      'transversais',
      'tabela-pessoas',
    ])
      expect(screen.queryByTestId(id)).toBeNull()
  })
})
