import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { FaixaAtencao } from './FaixaAtencao'
import { ContextoPreferenciasPainel, type PreferenciasPainel } from './PreferenciasPainel'

/** F7b do 122 (P2 = 2b): o alerta de métrica desabilitada para todos continua no "Pede atenção", com etiqueta. */
const prefs = (desabilitadas: string[], ocultos: string[] = []) =>
  ({
    painel: 'tatico',
    cartoes: [],
    estaOculto: (id: string) => ocultos.includes(id),
    desabilitadaParaTodos: (id: string) => desabilitadas.includes(id),
    mostrar: () => undefined,
  }) as unknown as PreferenciasPainel

const faixa = (p: PreferenciasPainel | null) =>
  render(
    <MemoryRouter>
      <ContextoPreferenciasPainel.Provider value={p}>
        <FaixaAtencao
          titulo="Atenção"
          itens={[{ id: 't2', texto: 'Aderência abaixo de 85%', para: '#t2', codigo: 'T2' }]}
        />
      </ContextoPreferenciasPainel.Provider>
    </MemoryRouter>,
  )

describe('Pede atenção com métrica desabilitada para todos', () => {
  it('o item continua, o link continua apontando para o cartão e a etiqueta avisa', () => {
    faixa(prefs(['t2']))
    const link = screen.getByRole('link', { name: /Aderência abaixo de 85%/ })
    expect(link).toHaveAttribute('href', '#t2')
    expect(screen.getByTestId('atencao-desabilitada-t2')).toHaveTextContent(
      'desabilitada para todos',
    )
  })

  it('desabilitada e oculta pela pessoa: o item oculto também leva a etiqueta', () => {
    faixa(prefs(['t2'], ['t2']))
    const oculto = within(screen.getByTestId('atencao-oculta-t2'))
    expect(oculto.getByText('métrica oculta')).toBeInTheDocument()
    expect(screen.getByTestId('atencao-desabilitada-t2')).toBeInTheDocument()
  })

  it('habilitada, sem painel de preferências ou com contexto antigo: sem etiqueta', () => {
    faixa(prefs([]))
    expect(screen.queryByTestId('atencao-desabilitada-t2')).toBeNull()
    faixa(null)
    expect(screen.queryByTestId('atencao-desabilitada-t2')).toBeNull()
  })
})
