import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { BarraFiltrosApontamento } from './components/BarraFiltrosApontamento'
import { RESPOSTA_FICTICIA } from './fixture'
import type { UsoFiltrosApontamento } from './filtros'

// K-723: ramos dos limites do período na barra (janela antes do histórico e janela sem datas).
function montar(
  periodo: { de: string; ate: string },
  historico = { inicio: '2026-01-05', fim: '2026-10-29' },
) {
  const definirPeriodo = vi.fn()
  const uso = {
    consulta: { nivelMatriz: 'tipo', anomalos: 'incluir' },
    ordem: 'alfabetica',
    invalidos: [],
    definirPeriodo,
    definirLista: vi.fn(),
    definirAnomalos: vi.fn(),
    definirOrdem: vi.fn(),
    remover: vi.fn(),
    limpar: vi.fn(),
  } as unknown as UsoFiltrosApontamento
  render(
    <MemoryRouter>
      <BarraFiltrosApontamento
        opcoes={{ ...RESPOSTA_FICTICIA.opcoes, historico }}
        periodo={periodo}
        uso={uso}
        ativos={[]}
      />
    </MemoryRouter>,
  )
  return definirPeriodo
}

describe('K-723: limites dos campos De e Até', () => {
  it('janela que começa antes do histórico baixa o mínimo para o início da janela', () => {
    montar({ de: '2025-12-01', ate: '2026-03-01' })
    expect(screen.getByLabelText('De')).toHaveAttribute('min', '2025-12-01')
    expect(screen.getByLabelText('Até')).toHaveAttribute('min', '2025-12-01')
  })

  it('sem datas na janela, preencher De completa o Até com o fim do histórico', () => {
    const definirPeriodo = montar({ de: '', ate: '' })
    fireEvent.change(screen.getByLabelText('De'), { target: { value: '2026-03-01' } })
    expect(definirPeriodo).toHaveBeenCalledWith('2026-03-01', '2026-10-29')
  })

  it('sem datas na janela, preencher Até aplica o período com o Até escolhido', () => {
    const definirPeriodo = montar({ de: '', ate: '' })
    fireEvent.change(screen.getByLabelText('Até'), { target: { value: '2026-03-01' } })
    expect(definirPeriodo).toHaveBeenCalledTimes(1)
    expect(definirPeriodo.mock.calls[0]?.[1]).toBe('2026-03-01')
  })
})
