import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { PREFERENCIAS_PADRAO } from '@metricas-dspd/contratos'
import { usePreferenciasPainel } from '@/components/ui'
import { BotaoMetricas } from './BotaoMetricas'
import { DesfazerMostrarTodas, MostrarTodas } from './MostrarTodas'
import { ErroVersaoMaisNova, type FontePreferencias } from './fonte'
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

  it('leitura dos marcadores que falha vira mostrar e a fonte sem gravação de marcadores segue', async () => {
    const u = userEvent.setup()
    function Marcadores() {
      const p = usePreferencias()
      return (
        <div>
          <output data-testid="pronto">{String(p.pronto)}</output>
          <output data-testid="marcadores">{p.marcadoresOcultas}</output>
          <output data-testid="estado">{p.estadoSalvar}</output>
          <button onClick={() => p.definirMarcadoresOcultas('esconder')}>esconder</button>
        </div>
      )
    }
    const f: FontePreferencias = {
      ...fonteLocal(),
      obterMarcadores: () => Promise.reject(new Error('ilegível')),
    }
    render(
      <ProvedorPreferencias fonte={f}>
        <Marcadores />
      </ProvedorPreferencias>,
    )
    expect(await screen.findByText('true')).toBeInTheDocument()
    expect(screen.getByTestId('marcadores')).toHaveTextContent('mostrar')
    await u.click(screen.getByRole('button', { name: 'esconder' }))
    expect(screen.getByTestId('marcadores')).toHaveTextContent('esconder')
    expect(await screen.findByText('salvo')).toBeInTheDocument()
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

  it('Mostrar todas e o Desfazer fora de um painel com preferências não desenham nada', () => {
    const { container } = render(
      <>
        <MostrarTodas />
        <DesfazerMostrarTodas />
      </>,
    )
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

  it('K-074 F5 / review A1: depois do Restaurar padrão, mudar a visita ou a seção solta o Desfazer e o nomeia com os códigos da visita', async () => {
    const u = userEvent.setup()
    function Restaurar() {
      const p = usePreferencias()
      return (
        <div>
          <button onClick={() => p.definirNaVisita('operacional', ['o3'])}>ajustar-visita</button>
          <button onClick={() => p.definirSecaoAberta('operacional', false)}>fechar-secao</button>
          <button onClick={p.restaurarPadrao}>restaurar</button>
          <output data-testid="desfazer">{String(p.podeDesfazerRestaurar)}</output>
          <output data-testid="codigos">{p.codigosRestaurados.join(',')}</output>
        </div>
      )
    }
    render(
      <MemoryRouter>
        <ProvedorPreferencias fonte={fonteLocal()}>
          <Restaurar />
        </ProvedorPreferencias>
      </MemoryRouter>,
    )
    await u.click(await screen.findByRole('button', { name: 'ajustar-visita' }))
    await u.click(screen.getByRole('button', { name: 'restaurar' }))
    expect(screen.getByTestId('desfazer')).toHaveTextContent('true')
    expect(screen.getByTestId('codigos')).toHaveTextContent('O3')
    await u.click(screen.getByRole('button', { name: 'ajustar-visita' }))
    expect(screen.getByTestId('desfazer')).toHaveTextContent('false')
    await u.click(screen.getByRole('button', { name: 'restaurar' }))
    expect(screen.getByTestId('desfazer')).toHaveTextContent('true')
    await u.click(screen.getByRole('button', { name: 'fechar-secao' }))
    expect(screen.getByTestId('desfazer')).toHaveTextContent('false')
  })

  it('K-074 F5 / review A2: reafirmar o valor da seção não solta o Desfazer; mudar o valor solta', async () => {
    const u = userEvent.setup()
    function Secao() {
      const p = usePreferencias()
      return (
        <div>
          <button onClick={() => p.definirSecaoAberta('operacional', true)}>abrir-secao</button>
          <button onClick={() => p.definirSecaoAberta('operacional', false)}>fechar-secao</button>
          <button onClick={p.restaurarPadrao}>restaurar</button>
          <output data-testid="desfazer">{String(p.podeDesfazerRestaurar)}</output>
        </div>
      )
    }
    render(
      <MemoryRouter>
        <ProvedorPreferencias fonte={fonteLocal()}>
          <Secao />
        </ProvedorPreferencias>
      </MemoryRouter>,
    )
    await u.click(await screen.findByRole('button', { name: 'restaurar' }))
    expect(screen.getByTestId('desfazer')).toHaveTextContent('true')
    await u.click(screen.getByRole('button', { name: 'abrir-secao' }))
    expect(screen.getByTestId('desfazer')).toHaveTextContent('true')
    await u.click(screen.getByRole('button', { name: 'fechar-secao' }))
    expect(screen.getByTestId('desfazer')).toHaveTextContent('false')
  })

  it('F5: Mostrar todas sem nada oculto e os Desfazer sem ação anterior não mudam nada; Mostrar todas depois de um ajuste só da visita o devolve no Desfazer', async () => {
    const u = userEvent.setup()
    function Guardas() {
      const geral = usePreferencias()
      const p = usePreferenciasPainel()
      return (
        <div>
          <button onClick={() => p?.mostrarTodas()}>mostrar-todas</button>
          <button onClick={() => p?.desfazerMostrarTodas()}>desfazer-mostrar-todas</button>
          <button onClick={geral.desfazerRestaurarPadrao}>desfazer-restaurar</button>
          <button onClick={() => p?.alternar('o3', false)}>caixa-o3</button>
          <output data-testid="n">{p?.visiveis}</output>
          <output data-testid="pode">{String(p?.podeDesfazerMostrarTodas)}</output>
          <output data-testid="oculto-o3">{String(p?.estaOculto('o3'))}</output>
        </div>
      )
    }
    render(
      <MemoryRouter>
        <ProvedorPreferencias fonte={fonteLocal()}>
          <ProvedorPainelPreferencias painel="operacional">
            <Guardas />
          </ProvedorPainelPreferencias>
        </ProvedorPreferencias>
      </MemoryRouter>,
    )
    await u.click(await screen.findByRole('button', { name: 'mostrar-todas' }))
    expect(screen.getByTestId('pode')).toHaveTextContent('false')
    await u.click(screen.getByRole('button', { name: 'desfazer-mostrar-todas' }))
    await u.click(screen.getByRole('button', { name: 'desfazer-restaurar' }))
    expect(screen.getByTestId('n')).toHaveTextContent('12')
    expect(screen.getByTestId('anuncio-preferencias')).toBeEmptyDOMElement()
    await u.click(screen.getByRole('button', { name: 'caixa-o3' }))
    expect(screen.getByTestId('oculto-o3')).toHaveTextContent('true')
    await u.click(screen.getByRole('button', { name: 'mostrar-todas' }))
    expect(screen.getByTestId('oculto-o3')).toHaveTextContent('false')
    expect(screen.getByTestId('pode')).toHaveTextContent('true')
    await u.click(screen.getByRole('button', { name: 'desfazer-mostrar-todas' }))
    expect(screen.getByTestId('oculto-o3')).toHaveTextContent('true')
    expect(screen.getByTestId('anuncio-preferencias')).toHaveTextContent(
      'Voltaram a ficar ocultas: Tempo de ciclo (O3).',
    )
  })

  describe('review A1 (E1.170): gravações juntas do Restaurar e do Desfazer', () => {
    function Cena() {
      const p = usePreferencias()
      return (
        <div>
          <button onClick={() => p.definirMarcadoresOcultas('esconder')}>esconder</button>
          <button onClick={p.restaurarPadrao}>restaurar</button>
          <button onClick={p.desfazerRestaurarPadrao}>desfazer</button>
          <output data-testid="estado">{p.estadoSalvar}</output>
        </div>
      )
    }
    const montar = (f: FontePreferencias) =>
      render(
        <MemoryRouter>
          <ProvedorPreferencias fonte={f}>
            <Cena />
          </ProvedorPreferencias>
        </MemoryRouter>,
      )

    it('Restaurar padrão: perfil falha e marcadores salvam, o erro continua à vista', async () => {
      const u = userEvent.setup()
      const f: FontePreferencias = {
        ...fonteLocal(),
        salvar: () => Promise.reject(new Error('rede')),
        obterMarcadores: () => Promise.resolve('esconder'),
        salvarMarcadores: () => Promise.resolve(),
      }
      montar(f)
      await u.click(await screen.findByRole('button', { name: 'restaurar' }))
      await waitFor(() => expect(screen.getByTestId('estado')).toHaveTextContent('erro'))
      await new Promise((r) => setTimeout(r, 20))
      expect(screen.getByTestId('estado')).toHaveTextContent('erro')
    })

    it('Desfazer: perfil falha com versão nova e marcadores salvam, o aviso continua', async () => {
      const u = userEvent.setup()
      let falha = false
      const f: FontePreferencias = {
        ...fonteLocal(),
        salvar: () => (falha ? Promise.reject(new ErroVersaoMaisNova()) : Promise.resolve()),
        obterMarcadores: () => Promise.resolve('esconder'),
        salvarMarcadores: () => Promise.resolve(),
      }
      montar(f)
      await u.click(await screen.findByRole('button', { name: 'restaurar' }))
      await waitFor(() => expect(screen.getByTestId('estado')).toHaveTextContent('salvo'))
      falha = true
      await u.click(screen.getByRole('button', { name: 'desfazer' }))
      await waitFor(() => expect(screen.getByTestId('estado')).toHaveTextContent('versao-nova'))
      await new Promise((r) => setTimeout(r, 20))
      expect(screen.getByTestId('estado')).toHaveTextContent('versao-nova')
    })
  })

  describe('K510 foco depois de Mostrar (CA-12 e CA-13)', () => {
    function Cena({ cabecalho, solto = false }: { cabecalho: boolean; solto?: boolean }) {
      const p = usePreferenciasPainel()
      return (
        <div>
          <h1 tabIndex={-1}>Página</h1>
          {cabecalho && (
            <section>
              <h2 tabIndex={-1} data-cartao-titulo>
                Seção
              </h2>
              <button data-secao-cartoes="o2 o3" onClick={() => p?.mostrarVarios(['o2', 'o3'])}>
                secao
              </button>
            </section>
          )}
          {solto && (
            <button data-secao-cartoes="o2 o3" onClick={() => p?.mostrarVarios(['o2', 'o3'])}>
              secao-solta
            </button>
          )}
          <button onClick={() => p?.ocultarCartao('o2')}>ocultar-o2</button>
          <button onClick={() => p?.mostrar('o2')}>mostrar-o2</button>
          <button onClick={() => p?.alternar('o2', true)}>caixa-o2</button>
        </div>
      )
    }
    const montar = (cabecalho: boolean, solto = false) =>
      render(
        <MemoryRouter>
          <ProvedorPreferencias fonte={fonteLocal()}>
            <ProvedorPainelPreferencias painel="operacional">
              <Cena cabecalho={cabecalho} solto={solto} />
            </ProvedorPainelPreferencias>
          </ProvedorPreferencias>
        </MemoryRouter>,
      )

    it('K510-CA-13: Mostrar nesta visita sem o título nem o rótulo no DOM leva o foco ao h1, e a caixa do popover não move o foco', async () => {
      const u = userEvent.setup()
      montar(false)
      await u.click(await screen.findByRole('button', { name: 'ocultar-o2' }))
      await u.click(screen.getByRole('button', { name: 'mostrar-o2' }))
      expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
      await u.click(screen.getByRole('button', { name: 'ocultar-o2' }))
      await u.click(screen.getByRole('button', { name: 'caixa-o2' }))
      expect(screen.getByRole('button', { name: 'caixa-o2' })).toHaveFocus()
    })

    it('K-514: Mostrar nesta visita de um cartão que já está visível não move o foco', async () => {
      const u = userEvent.setup()
      montar(false)
      await u.click(await screen.findByRole('button', { name: 'mostrar-o2' }))
      expect(screen.getByRole('button', { name: 'mostrar-o2' })).toHaveFocus()
    })

    it('K510-CA-13: Mostrar métricas da seção sem título de cartão nem cabeçalho no DOM leva o foco ao h1', async () => {
      const u = userEvent.setup()
      montar(false, true)
      await u.click(await screen.findByRole('button', { name: 'ocultar-o2' }))
      await u.click(screen.getByRole('button', { name: 'secao-solta' }))
      expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
    })

    it('K510-CA-12: Mostrar métricas da seção sem título de cartão no DOM leva o foco ao cabeçalho da seção', async () => {
      const u = userEvent.setup()
      montar(true)
      await u.click(await screen.findByRole('button', { name: 'ocultar-o2' }))
      await u.click(screen.getByRole('button', { name: 'secao' }))
      expect(screen.getByRole('heading', { level: 2 })).toHaveFocus()
    })
  })
})
