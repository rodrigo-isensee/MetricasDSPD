import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MarcadorOculto } from './MarcadorOculto'
import { ContextoPreferenciasPainel, type PreferenciasPainel } from './PreferenciasPainel'

function comPrefs(noPadrao: boolean, mostrarNoLugar = vi.fn()) {
  const prefs = {
    ocultoNoPadrao: () => noPadrao,
    mostrarNoLugar,
  } as unknown as PreferenciasPainel
  return render(
    <ContextoPreferenciasPainel.Provider value={prefs}>
      <MarcadorOculto codigo="PV1" titulo="Fluxo" />
    </ContextoPreferenciasPainel.Provider>,
  )
}

describe('MarcadorOculto', () => {
  it('oculta no padrão da pessoa: diz que fica assim nas próximas visitas', () => {
    comPrefs(true)
    expect(
      screen.getByRole('heading', {
        name: /Fluxo \(PV1\) · oculta · fica assim nas próximas visitas/,
      }),
    ).toBeInTheDocument()
  })

  it('oculta só nesta visita: diz "só nesta visita"', () => {
    comPrefs(false)
    expect(
      screen.getByRole('heading', { name: /Fluxo \(PV1\) · oculta só nesta visita/ }),
    ).toBeInTheDocument()
  })

  it('sem painel com preferências: trata como só nesta visita e o Mostrar não quebra', async () => {
    render(<MarcadorOculto codigo="PV1" titulo="Fluxo" />)
    expect(
      screen.getByRole('heading', { name: /Fluxo \(PV1\) · oculta só nesta visita/ }),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Mostrar PV1: Fluxo' }))
  })

  it('"Mostrar" devolve o cartão pelo id em minúsculas', async () => {
    const mostrarNoLugar = vi.fn()
    comPrefs(false, mostrarNoLugar)
    await userEvent.click(screen.getByRole('button', { name: 'Mostrar PV1: Fluxo' }))
    expect(mostrarNoLugar).toHaveBeenCalledWith('pv1')
  })

  it('o "Mostrar" tem alvo de 44 px com ponteiro grosseiro (CA-9)', () => {
    comPrefs(false)
    expect(screen.getByRole('button', { name: 'Mostrar PV1: Fluxo' })).toHaveClass(
      '[@media(any-pointer:coarse)]:min-h-11',
      '[@media(any-pointer:coarse)]:min-w-11',
    )
  })
})
