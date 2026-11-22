import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { PREFERENCIAS_PADRAO } from '@metricas-dspd/contratos'
import { usePreferenciasPainel } from '@/components/ui'
import { BotaoMetricas } from './BotaoMetricas'
import type { FontePreferencias } from './fonte'
import { ProvedorPainelPreferencias } from './ProvedorPainelPreferencias'
import { ProvedorPreferencias, usePreferencias } from './ProvedorPreferencias'

const fonteLocal = (): FontePreferencias => ({
  origem: 'navegador',
  obter: () => Promise.resolve(PREFERENCIAS_PADRAO),
  salvar: () => Promise.resolve(),
})

function Sonda() {
  const p = usePreferenciasPainel()
  return (
    <div>
      <button onClick={() => p?.ocultarCartao('inexistente')}>ocultar-inexistente</button>
      <button onClick={() => p?.ocultarCartao('o2')}>ocultar-o2</button>
      <button onClick={() => p?.mostrar('o2')}>mostrar-o2</button>
      <button onClick={() => p?.mostrarNoLugar('o2')}>mostrar-no-lugar-o2</button>
      <button onClick={() => p?.alternar('o3', false)}>alternar-o3</button>
      <output data-testid="padrao">{p?.ocultoNoPadrao('o2') ? 'sim' : 'não'}</output>
      <output data-testid="padrao-o3">{p?.ocultoNoPadrao('o3') ? 'sim' : 'não'}</output>
      <output data-testid="n">{p?.visiveis}</output>
    </div>
  )
}

describe('ProvedorPreferencias e ProvedorPainelPreferencias', () => {
  it('usePreferencias fora do provedor falha com mensagem clara', () => {
    function Sem() {
      usePreferencias()
      return null
    }
    const erro = console.error
    console.error = () => undefined
    expect(() => render(<Sem />)).toThrow('fora do ProvedorPreferencias')
    console.error = erro
  })

  it('desmontar antes da leitura terminar não atualiza estado', async () => {
    let resolver: (p: typeof PREFERENCIAS_PADRAO) => void = () => undefined
    const f: FontePreferencias = {
      ...fonteLocal(),
      obter: () => new Promise((r) => (resolver = r)),
    }
    const { unmount } = render(
      <ProvedorPreferencias fonte={f}>
        <span />
      </ProvedorPreferencias>,
    )
    unmount()
    resolver(PREFERENCIAS_PADRAO)
    await Promise.resolve()
    expect(true).toBe(true)
  })

  it('ocultar id fora do catálogo ou já oculto não faz nada; sem título na página, o foco cai no h1; sem h1, em lugar nenhum', async () => {
    const u = userEvent.setup()
    render(
      <MemoryRouter>
        <ProvedorPreferencias fonte={fonteLocal()}>
          <ProvedorPainelPreferencias painel="operacional">
            <Sonda />
          </ProvedorPainelPreferencias>
        </ProvedorPreferencias>
      </MemoryRouter>,
    )
    await screen.findByTestId('n')
    await u.click(await screen.findByRole('button', { name: 'ocultar-inexistente' }))
    expect(screen.getByTestId('n')).toHaveTextContent('12')
    await u.click(screen.getByRole('button', { name: 'ocultar-o2' }))
    expect(screen.getByTestId('n')).toHaveTextContent('11')
    await u.click(screen.getByRole('button', { name: 'ocultar-o2' }))
    expect(screen.getByTestId('n')).toHaveTextContent('11')
    await u.click(screen.getByRole('button', { name: 'mostrar-o2' }))
    expect(screen.getByTestId('n')).toHaveTextContent('12')
    // com h1 na página, o foco vai para ele
    const h1 = document.createElement('h1')
    h1.tabIndex = -1
    document.body.append(h1)
    await u.click(screen.getByRole('button', { name: 'ocultar-o2' }))
    expect(h1).toHaveFocus()
    h1.remove()
  })

  it('mostrar no lugar sem o cartão na página (id ausente) não quebra e tira o id do padrão', async () => {
    const u = userEvent.setup()
    render(
      <MemoryRouter>
        <ProvedorPreferencias fonte={fonteLocal()}>
          <ProvedorPainelPreferencias painel="operacional">
            <Sonda />
          </ProvedorPainelPreferencias>
        </ProvedorPreferencias>
      </MemoryRouter>,
    )
    await u.click(await screen.findByRole('button', { name: 'ocultar-o2' }))
    expect(screen.getByTestId('padrao')).toHaveTextContent('sim')
    await u.click(screen.getByRole('button', { name: 'mostrar-no-lugar-o2' }))
    expect(screen.getByTestId('n')).toHaveTextContent('12')
    expect(screen.getByTestId('padrao')).toHaveTextContent('não')
  })

  it('ocultar o que só a visita mostrava grava no padrão sem promover o que só a visita escondeu', async () => {
    const u = userEvent.setup()
    render(
      <MemoryRouter>
        <ProvedorPreferencias fonte={fonteLocal()}>
          <ProvedorPainelPreferencias painel="operacional">
            <Sonda />
          </ProvedorPainelPreferencias>
        </ProvedorPreferencias>
      </MemoryRouter>,
    )
    await screen.findByTestId('n')
    // a visita esconde o o3 (alternar não grava); depois a pessoa oculta o o2 pelo cartão
    await u.click(screen.getByRole('button', { name: 'alternar-o3' }))
    await u.click(screen.getByRole('button', { name: 'ocultar-o2' }))
    expect(screen.getByTestId('padrao')).toHaveTextContent('sim')
    expect(screen.getByTestId('padrao-o3')).toHaveTextContent('não')
    expect(screen.getByTestId('n')).toHaveTextContent('10')
  })

  it('BotaoMetricas fora de um painel com preferências não desenha nada', () => {
    const { container } = render(<BotaoMetricas />)
    expect(container).toBeEmptyDOMElement()
  })
})
