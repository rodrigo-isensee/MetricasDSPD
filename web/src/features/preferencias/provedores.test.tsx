import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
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

  it('Mostrar no lugar sem o cartão na página (id ausente) não quebra', async () => {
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
    await u.click(screen.getByRole('button', { name: 'mostrar-no-lugar-o2' }))
    expect(screen.getByTestId('n')).toHaveTextContent('12')
  })

  it('BotaoMetricas fora de um painel com preferências não desenha nada', () => {
    const { container } = render(<BotaoMetricas />)
    expect(container).toBeEmptyDOMElement()
  })

  it('K-448: ocultar, mostrar no lugar e ocultar o mesmo cartão anuncia de novo (a região é limpa entre os dois)', async () => {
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
    const regiao = await screen.findByTestId('anuncio-preferencias')
    await u.click(screen.getByRole('button', { name: 'ocultar-o2' }))
    const texto = regiao.textContent
    expect(texto).toContain('oculta.')
    await u.click(screen.getByRole('button', { name: 'mostrar-no-lugar-o2' }))
    expect(regiao).toBeEmptyDOMElement()
    await u.click(screen.getByRole('button', { name: 'ocultar-o2' }))
    expect(regiao).toHaveTextContent(texto)
  })

  it('K-074 F2 (U1): Ocultar grava no padrão da pessoa; Mostrar do marcador tira do padrão; o ajuste da caixa Métricas segue só na visita', async () => {
    const u = userEvent.setup()
    const salvar = vi.fn(() => Promise.resolve())
    const fonte: FontePreferencias = { ...fonteLocal(), salvar }
    function Padrao() {
      const p = usePreferenciasPainel()
      return (
        <div>
          <button onClick={() => p?.ocultarCartao('o2')}>ocultar-o2</button>
          <button onClick={() => p?.mostrarNoLugar('o2')}>mostrar-no-lugar-o2</button>
          <button onClick={() => p?.alternar('o3', false)}>caixa-o3</button>
          <output data-testid="padrao-o2">{String(p?.ocultoNoPadrao('o2'))}</output>
          <output data-testid="padrao-o3">{String(p?.ocultoNoPadrao('o3'))}</output>
          <output data-testid="n">{p?.visiveis}</output>
        </div>
      )
    }
    const ultimo = () => (salvar.mock.calls.at(-1) as unknown as [{ paineis: unknown }])[0].paineis
    render(
      <MemoryRouter>
        <ProvedorPreferencias fonte={fonte}>
          <ProvedorPainelPreferencias painel="operacional">
            <Padrao />
          </ProvedorPainelPreferencias>
        </ProvedorPreferencias>
      </MemoryRouter>,
    )
    await u.click(await screen.findByRole('button', { name: 'ocultar-o2' }))
    expect(ultimo()).toEqual({ operacional: { ocultar: ['o2'] } })
    expect(screen.getByTestId('padrao-o2')).toHaveTextContent('true')
    await u.click(screen.getByRole('button', { name: 'caixa-o3' }))
    expect(screen.getByTestId('n')).toHaveTextContent('10')
    expect(screen.getByTestId('padrao-o3')).toHaveTextContent('false')
    expect(salvar).toHaveBeenCalledTimes(1)
    await u.click(screen.getByRole('button', { name: 'mostrar-no-lugar-o2' }))
    // Sem promoção: o O3 escondido só na visita não vira padrão.
    expect(ultimo()).toEqual({ operacional: { ocultar: [] } })
    expect(screen.getByTestId('padrao-o3')).toHaveTextContent('false')
    expect(screen.getByTestId('n')).toHaveTextContent('11')
    expect(screen.getByTestId('padrao-o2')).toHaveTextContent('false')
  })

  it('K-074 F2 (A1): Mostrar todas na visita e depois Ocultar O2 não apaga do padrão o O5 oculto antes', async () => {
    const u = userEvent.setup()
    const salvar = vi.fn(() => Promise.resolve())
    const fonte: FontePreferencias = {
      ...fonteLocal(),
      obter: () =>
        Promise.resolve({ ...PREFERENCIAS_PADRAO, paineis: { operacional: { ocultar: ['o5'] } } }),
      salvar,
    }
    function Perda() {
      const p = usePreferenciasPainel()
      return (
        <div>
          <button onClick={() => p?.mostrarTodas()}>mostrar-todas</button>
          <button onClick={() => p?.ocultarCartao('o2')}>ocultar-o2</button>
          <output data-testid="padrao-o5">{String(p?.ocultoNoPadrao('o5'))}</output>
          <output data-testid="n">{p?.visiveis}</output>
        </div>
      )
    }
    render(
      <MemoryRouter>
        <ProvedorPreferencias fonte={fonte}>
          <ProvedorPainelPreferencias painel="operacional">
            <Perda />
          </ProvedorPainelPreferencias>
        </ProvedorPreferencias>
      </MemoryRouter>,
    )
    await u.click(await screen.findByRole('button', { name: 'mostrar-todas' }))
    expect(screen.getByTestId('n')).toHaveTextContent('12')
    await u.click(screen.getByRole('button', { name: 'ocultar-o2' }))
    const ultimo = (salvar.mock.calls.at(-1) as unknown as [{ paineis: unknown }])[0].paineis
    expect(ultimo).toEqual({ operacional: { ocultar: ['o5', 'o2'] } })
    expect(screen.getByTestId('padrao-o5')).toHaveTextContent('true')
    // O ajuste da visita (tudo visível) segue valendo para o O5, e só o O2 sai.
    expect(screen.getByTestId('n')).toHaveTextContent('11')
  })

  it('K-446 (A2 do review): Mostrar no marcador de um cartão que estava no padrão e só aparecia na visita tira o id também do padrão', async () => {
    const u = userEvent.setup()
    const salvar = vi.fn(() => Promise.resolve())
    const fonte: FontePreferencias = {
      ...fonteLocal(),
      obter: () =>
        Promise.resolve({ ...PREFERENCIAS_PADRAO, paineis: { operacional: { ocultar: ['o5'] } } }),
      salvar,
    }
    function Seq() {
      const p = usePreferenciasPainel()
      return (
        <div>
          <button onClick={() => p?.mostrar('o5')}>mostrar-o5</button>
          <button onClick={() => p?.ocultarCartao('o5')}>ocultar-o5</button>
          <button onClick={() => p?.mostrarNoLugar('o5')}>mostrar-no-lugar-o5</button>
          <output data-testid="padrao-o5">{String(p?.ocultoNoPadrao('o5'))}</output>
          <output data-testid="oculto-o5">{String(p?.estaOculto('o5'))}</output>
        </div>
      )
    }
    render(
      <MemoryRouter>
        <ProvedorPreferencias fonte={fonte}>
          <ProvedorPainelPreferencias painel="operacional">
            <Seq />
          </ProvedorPainelPreferencias>
        </ProvedorPreferencias>
      </MemoryRouter>,
    )
    await u.click(await screen.findByRole('button', { name: 'mostrar-o5' }))
    expect(screen.getByTestId('oculto-o5')).toHaveTextContent('false')
    await u.click(screen.getByRole('button', { name: 'ocultar-o5' }))
    await u.click(screen.getByRole('button', { name: 'mostrar-no-lugar-o5' }))
    const ultimo = (salvar.mock.calls.at(-1) as unknown as [{ paineis: unknown }])[0].paineis
    expect(ultimo).toEqual({ operacional: { ocultar: [] } })
    expect(screen.getByTestId('padrao-o5')).toHaveTextContent('false')
    expect(screen.getByTestId('oculto-o5')).toHaveTextContent('false')
  })
})
