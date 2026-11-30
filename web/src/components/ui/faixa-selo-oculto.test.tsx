import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { FaixaAtencao } from './FaixaAtencao'
import { ContextoPreferenciasPainel, type PreferenciasPainel } from './PreferenciasPainel'

const prefs = (ocultos: string[]) =>
  ({
    painel: 'tatico',
    cartoes: [],
    estaOculto: (id: string) => ocultos.includes(id),
    desabilitadaParaTodos: () => false,
    mostrar: () => undefined,
  }) as unknown as PreferenciasPainel

const faixa = (ocultos: string[], amostraPequena = false) =>
  render(
    <MemoryRouter>
      <ContextoPreferenciasPainel.Provider value={prefs(ocultos)}>
        <FaixaAtencao
          titulo="Atenção"
          itens={[
            {
              id: 't2',
              texto: 'Aderência abaixo de 85%',
              para: '#t2',
              codigo: 'T2',
              amostraPequena,
            },
          ]}
        />
      </ContextoPreferenciasPainel.Provider>
    </MemoryRouter>,
  )

describe('K-850: selo de amostra pequena no alerta de métrica oculta', () => {
  it('o alerta oculto marcado pelo servidor mostra o selo com ícone, o rótulo "métrica oculta" e o botão', () => {
    faixa(['t2'], true)
    const oculto = within(screen.getByTestId('atencao-oculta-t2'))
    const selo = oculto.getByTestId('atencao-amostra-pequena-t2')
    expect(selo).toHaveTextContent('Amostra pequena. Use com cuidado.')
    expect(selo.querySelector('svg')).not.toBeNull()
    expect(oculto.getByText('métrica oculta')).toBeInTheDocument()
    expect(oculto.getByRole('button', { name: /^Mostrar .+ nesta visita$/ })).toBeInTheDocument()
  })

  it('o alerta oculto sem o marcador não mostra o selo', () => {
    faixa(['t2'])
    expect(screen.getByTestId('atencao-oculta-t2')).toBeInTheDocument()
    expect(screen.queryByTestId('atencao-amostra-pequena-t2')).toBeNull()
  })

  it('o alerta visível marcado mostra o selo com ícone, igual ao dos cartões', () => {
    faixa([], true)
    const selo = screen.getByTestId('atencao-amostra-pequena-t2')
    expect(selo.querySelector('svg')).not.toBeNull()
    expect(screen.queryByTestId('atencao-oculta-t2')).toBeNull()
  })
})
