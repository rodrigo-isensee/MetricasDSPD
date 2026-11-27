import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  CATALOGO_CARTOES,
  CHAVE_PREFERENCIAS,
  PREFERENCIAS_PADRAO,
  cartoesDoPainel,
  type CartaoCatalogo,
  type PainelComCartoes,
  type PreferenciasMetricas,
} from '@metricas-dspd/contratos'
import { destinoDoCartao } from '@/lib/destinoCartao'
import { fonteDeTeste, renderizarApp } from '@/test/helpers'
import { ErroVersaoMaisNova, type FontePreferencias } from './fonte'

/** Perfil pré-carregado no navegador (o que a pessoa já salvou em /preferencias). */
function guardar(paineis: Partial<Record<PainelComCartoes, string[]>>) {
  const p: PreferenciasMetricas = {
    versao: 1,
    paineis: Object.fromEntries(Object.entries(paineis).map(([k, v]) => [k, { ocultar: v }])),
    atualizadoEm: '2026-10-10T00:00:00.000Z',
  }
  window.localStorage.setItem(CHAVE_PREFERENCIAS, JSON.stringify(p))
}
const guardado = (): PreferenciasMetricas =>
  JSON.parse(window.localStorage.getItem(CHAVE_PREFERENCIAS) ?? 'null') as PreferenciasMetricas
const todos = (p: PainelComCartoes) => cartoesDoPainel(p).map((c) => c.id)

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

describe('perfil /preferencias', () => {
  it('lista um grupo por painel com todas as métricas, por seção, e começa com tudo visível', async () => {
    renderizarApp('/preferencias')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Preferências de métricas' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Suas escolhas ficam salvas neste navegador\. Ninguém as vê/),
    ).toBeInTheDocument()
    for (const nome of ['Operacional', 'Operacional · Sustentação', 'Tático', 'Estratégico'])
      expect(screen.getByRole('group', { name: nome })).toBeInTheDocument()
    // A visão Sustentação vem logo depois do Operacional (a chave gravada continua `sustentacao`).
    expect(screen.getAllByTestId(/^grupo-/).map((g) => g.getAttribute('data-testid'))).toEqual([
      'grupo-operacional',
      'grupo-sustentacao',
      'grupo-tatico',
      'grupo-estrategico',
    ])
    expect(screen.getAllByRole('checkbox')).toHaveLength(CATALOGO_CARTOES.length)
    for (const c of screen.getAllByRole('checkbox')) expect(c).toBeChecked()
    expect(screen.getByTestId('contador-operacional')).toHaveTextContent(
      '12 de 12 do núcleo e 15 de 15 complementares visíveis',
    )
    expect(screen.getByRole('button', { name: 'Restaurar padrão' })).toBeDisabled()
  })

  it('desmarcar aplica na hora, grava no navegador e anuncia "Salvo neste navegador"', async () => {
    const u = userEvent.setup()
    renderizarApp('/preferencias')
    const grupo = await screen.findByTestId('grupo-operacional')
    await u.click(
      within(grupo).getByRole('checkbox', { name: /Os três relógios do pedido \(O9\)/ }),
    )
    expect(await screen.findByText('Salvo neste navegador')).toBeInTheDocument()
    expect(screen.getByTestId('contador-operacional')).toHaveTextContent(
      '11 de 12 do núcleo e 15 de 15 complementares visíveis',
    )
    expect(guardado().paineis.operacional?.ocultar).toEqual(['o9'])
    await u.click(
      within(grupo).getByRole('checkbox', { name: /Os três relógios do pedido \(O9\)/ }),
    )
    expect(guardado().paineis.operacional?.ocultar).toEqual([])
  })

  it('K-074 F5 / U4: não há "Aplicar sugestão do meu papel"; todos veem tudo e o padrão é tudo visível', async () => {
    renderizarApp('/preferencias')
    await screen.findByTestId('grupo-operacional')
    expect(screen.queryByRole('button', { name: /sugestão|papel/i })).not.toBeInTheDocument()
    expect(screen.queryByText(/sugestão do meu papel/i)).not.toBeInTheDocument()
    for (const c of screen.getAllByRole('checkbox')) expect(c).toBeChecked()
    expect(guardado()).toBeNull()
  })

  it('K-074 F5 / U4: "Restaurar padrão" tem Desfazer persistente, sem prazo, que nomeia o que volta a ficar oculto', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const u = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    guardar({ operacional: ['o9'], tatico: ['t5'] })
    renderizarApp('/preferencias')
    await screen.findByTestId('grupo-operacional')
    expect(screen.queryByRole('button', { name: /Desfazer/ })).not.toBeInTheDocument()
    await u.click(screen.getByRole('button', { name: 'Restaurar padrão' }))
    expect(await screen.findByRole('dialog', { name: 'Restaurar o padrão?' })).toHaveTextContent(
      'Você pode desfazer logo depois, sem prazo',
    )
    await u.click(await screen.findByRole('button', { name: 'Restaurar' }))
    expect(guardado().paineis).toEqual({})
    const desfazer = await screen.findByRole('button', {
      name: 'Desfazer: voltar a ocultar Os três relógios do pedido (O9), Demanda de falha (T5)',
    })
    await waitFor(() => expect(desfazer).toHaveFocus())
    await act(() => vi.advanceTimersByTimeAsync(60_000))
    expect(desfazer).toBeInTheDocument()
    await u.click(desfazer)
    expect(guardado().paineis).toEqual({
      operacional: { ocultar: ['o9'] },
      tatico: { ocultar: ['t5'] },
    })
    expect(screen.getByTestId('contador-operacional')).toHaveTextContent(
      '11 de 12 do núcleo e 15 de 15 complementares visíveis',
    )
    expect(screen.queryByRole('button', { name: /Desfazer/ })).not.toBeInTheDocument()
  })

  it('K-074 F5 / U4: mudar uma caixa depois do "Restaurar padrão" tira o Desfazer (ele apagaria a mudança)', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o9'] })
    renderizarApp('/preferencias')
    await screen.findByTestId('grupo-operacional')
    await u.click(screen.getByRole('button', { name: 'Restaurar padrão' }))
    await u.click(await screen.findByRole('button', { name: 'Restaurar' }))
    await screen.findByRole('button', { name: /Desfazer/ })
    await u.click(await screen.findByRole('checkbox', { name: /Tempo de ciclo \(O3\)/ }))
    expect(screen.queryByRole('button', { name: /Desfazer/ })).not.toBeInTheDocument()
  })

  it('"Restaurar padrão" pede confirmação nomeando as métricas; cancelar não muda nada', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o9'], tatico: ['t5'] })
    renderizarApp('/preferencias')
    await screen.findByTestId('grupo-operacional')
    await u.click(screen.getByRole('button', { name: 'Restaurar padrão' }))
    const dlg = await screen.findByRole('dialog', { name: 'Restaurar o padrão?' })
    expect(dlg).toHaveTextContent(
      'As 2 métricas ocultas (Os três relógios do pedido (O9), Demanda de falha (T5)) voltam a aparecer em todos os painéis e a seção "Mais métricas deste painel" volta a abrir.',
    )
    await u.click(within(dlg).getByRole('button', { name: 'Cancelar' }))
    expect(screen.getByTestId('contador-operacional')).toHaveTextContent(
      '11 de 12 do núcleo e 15 de 15 complementares visíveis',
    )
    await u.click(screen.getByRole('button', { name: 'Restaurar padrão' }))
    await u.click(await screen.findByRole('button', { name: 'Restaurar' }))
    expect(screen.getByTestId('contador-operacional')).toHaveTextContent(
      '12 de 12 do núcleo e 15 de 15 complementares visíveis',
    )
    expect(guardado().paineis).toEqual({})
  })

  it('com uma só métrica oculta, a confirmação fala no singular', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o9'] })
    renderizarApp('/preferencias')
    await u.click(await screen.findByRole('button', { name: 'Restaurar padrão' }))
    expect(await screen.findByRole('dialog')).toHaveTextContent(
      'A métrica oculta (Os três relógios do pedido (O9)) volta a aparecer',
    )
  })

  it('falha ao salvar mantém a escolha na tela e avisa', async () => {
    const u = userEvent.setup()
    const f: FontePreferencias = {
      origem: 'navegador',
      obter: () => Promise.resolve(PREFERENCIAS_PADRAO),
      salvar: () => Promise.reject(new Error('cota')),
    }
    renderizarApp('/preferencias', fonteDeTeste, f)
    const caixa = await screen.findByRole('checkbox', { name: /Os três relógios do pedido \(O9\)/ })
    await u.click(caixa)
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível salvar suas preferências. Tente de novo.',
    )
    expect(caixa).not.toBeChecked()
  })

  it('perfil salvo por versão mais nova: avisa que não será alterado (A6)', async () => {
    const u = userEvent.setup()
    const f: FontePreferencias = {
      origem: 'navegador',
      obter: () => Promise.resolve(PREFERENCIAS_PADRAO),
      salvar: () => Promise.reject(new ErroVersaoMaisNova()),
    }
    renderizarApp('/preferencias', fonteDeTeste, f)
    await u.click(
      await screen.findByRole('checkbox', { name: /Os três relógios do pedido \(O9\)/ }),
    )
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Suas preferências foram salvas por uma versão mais nova do sistema e não serão alteradas aqui.',
    )
  })

  it('mostra um esqueleto enquanto lê as preferências', async () => {
    const f: FontePreferencias = {
      origem: 'navegador',
      obter: () => new Promise(() => undefined),
      salvar: () => Promise.resolve(),
    }
    renderizarApp('/preferencias', fonteDeTeste, f)
    expect(await screen.findByTestId('preferencias-carregando')).toBeInTheDocument()
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  })

  it('leitura que falha cai no padrão; ids inexistentes do perfil são ignorados em silêncio', async () => {
    const f: FontePreferencias = {
      origem: 'navegador',
      obter: () => Promise.reject(new Error('x')),
      salvar: () => Promise.resolve(),
    }
    renderizarApp('/preferencias', fonteDeTeste, f)
    expect(await screen.findByTestId('contador-operacional')).toHaveTextContent('12 de 12')
  })

  it('perfil com id que não existe mais não quebra e não conta', async () => {
    guardar({ operacional: ['o9', 'fantasma'] })
    renderizarApp('/preferencias')
    expect(await screen.findByTestId('contador-operacional')).toHaveTextContent('11 de 12')
  })

  it('o link "Preferências" fica no cabeçalho', async () => {
    renderizarApp('/preferencias')
    await screen.findByTestId('grupo-operacional')
    expect(screen.getAllByRole('link', { name: 'Preferências' }).length).toBeGreaterThan(0)
  })

  it('o menu do celular também leva às Preferências', async () => {
    const u = userEvent.setup()
    renderizarApp('/ajuda')
    await u.click(await screen.findByTestId('abrir-menu'))
    const menu = await screen.findByRole('dialog', { name: 'Menu' })
    await u.click(within(menu).getByRole('link', { name: 'Preferências' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Preferências de métricas' }),
    ).toBeInTheDocument()
  })
})

describe('painel: botão "Métricas: N de M", ocultar e mostrar', () => {
  it('o botão mostra N de M e abre o popover com as caixas do painel; Esc fecha e devolve o foco', async () => {
    const u = userEvent.setup()
    renderizarApp('/operacional?cadencia=diaria')
    const botao = await screen.findByRole('button', {
      name: 'Métricas: 12 de 12 (+15 complementares)',
    })
    expect(screen.queryByTestId('faixa-ocultas')).not.toBeInTheDocument()
    await u.click(botao)
    const dlg = await screen.findByRole('dialog', { name: 'Métricas desta visão' })
    expect(within(dlg).getAllByRole('checkbox')).toHaveLength(27)
    // K-444: "se edita em Preferências" é link dentro de frase: isento dos 44 px, marcado para o A11Y-13
    expect(within(dlg).getByRole('link', { name: 'Preferências' })).toHaveAttribute(
      'data-link-em-frase',
    )
    await u.click(within(dlg).getByRole('checkbox', { name: /Tempo de ciclo \(O3\)/ }))
    expect(screen.getByTestId('botao-metricas')).toHaveTextContent(
      'Métricas: 11 de 12 (+15 complementares)',
    )
    await u.click(within(dlg).getByRole('checkbox', { name: /Tempo de ciclo \(O3\)/ }))
    expect(screen.getByTestId('botao-metricas')).toHaveTextContent(
      'Métricas: 12 de 12 (+15 complementares)',
    )
    await u.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(
      screen.getByRole('button', { name: 'Métricas: 12 de 12 (+15 complementares)' }),
    ).toHaveFocus()
  })

  it('mudança no popover vale só na visita: o perfil continua intacto', async () => {
    const u = userEvent.setup()
    renderizarApp('/operacional?cadencia=diaria')
    await u.click(
      await screen.findByRole('button', { name: 'Métricas: 12 de 12 (+15 complementares)' }),
    )
    await u.click(await screen.findByRole('checkbox', { name: /Tempo de ciclo \(O3\)/ }))
    expect(window.localStorage.getItem(CHAVE_PREFERENCIAS)).toBeNull()
  })

  it('popover: "Mostrar todas", "Usar minhas preferências" e "Fechar"', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o9'] })
    renderizarApp('/operacional?cadencia=diaria')
    await u.click(
      await screen.findByRole('button', { name: 'Métricas: 11 de 12 (+15 complementares)' }),
    )
    const dlg = await screen.findByRole('dialog')
    await u.click(within(dlg).getByRole('button', { name: 'Mostrar todas' }))
    const conf = await screen.findByRole('dialog', { name: 'Mostrar todas as métricas?' })
    expect(conf).toHaveTextContent(
      'A métrica oculta (Os três relógios do pedido (O9)) passa a aparecer nesta visita.',
    )
    await u.click(within(conf).getByRole('button', { name: 'Mostrar' }))
    expect(screen.getByTestId('botao-metricas')).toHaveTextContent(
      'Métricas: 12 de 12 (+15 complementares)',
    )
    const desfazer = within(dlg).getByRole('button', {
      name: 'Desfazer: voltar a ocultar Os três relógios do pedido (O9)',
    })
    await waitFor(() => expect(desfazer).toHaveFocus())
    await u.click(desfazer)
    expect(screen.getByTestId('botao-metricas')).toHaveTextContent(
      'Métricas: 11 de 12 (+15 complementares)',
    )
    await u.click(within(dlg).getByRole('button', { name: 'Mostrar todas' }))
    await u.click(await screen.findByRole('button', { name: 'Mostrar' }))
    await u.click(within(dlg).getByRole('button', { name: 'Usar minhas preferências' }))
    expect(screen.getByTestId('botao-metricas')).toHaveTextContent(
      'Métricas: 11 de 12 (+15 complementares)',
    )
    await u.click(within(dlg).getByRole('button', { name: 'Fechar' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('"Ocultar esta métrica" troca o cartão por um marcador no lugar, anuncia, mostra a faixa e leva o foco ao "Mostrar"', async () => {
    const u = userEvent.setup()
    renderizarApp('/operacional?cadencia=semanal')
    await screen.findByTestId('metrica-O3')
    await u.click(screen.getByRole('button', { name: 'Ocultar esta métrica O3' }))
    expect(screen.queryByTestId('metrica-O3')).not.toBeInTheDocument()
    const marcador = screen.getByTestId('marcador-oculta-O3')
    expect(marcador).toHaveTextContent(/\(O3\) · oculta/)
    expect(within(marcador).getByRole('button', { name: /Mostrar O3/ })).toHaveFocus()
    expect(screen.getByTestId('anuncio-preferencias')).toHaveTextContent(
      'Tempo de ciclo (O3) oculta. 11 de 12 métricas visíveis. Fica assim nas próximas visitas. Use Mostrar no lugar do cartão para voltar.',
    )
    expect(screen.getByTestId('faixa-ocultas')).toHaveTextContent(
      '1 métrica oculta: Tempo de ciclo (O3)',
    )
    expect(
      screen.getByRole('button', { name: 'Métricas: 11 de 12 (+15 complementares)' }),
    ).toBeInTheDocument()
    // F2 (U1): o Ocultar fica gravado no padrão da pessoa, e o marcador não diz mais "nesta visita"
    expect(marcador).toHaveTextContent('oculta · fica assim nas próximas visitas')
    expect(marcador).not.toHaveTextContent('nesta visita')
    expect(JSON.parse(window.localStorage.getItem(CHAVE_PREFERENCIAS) ?? '{}')).toMatchObject({
      paineis: { operacional: { ocultar: ['o3'] } },
    })
  })

  it('o marcador fica na mesma posição do cartão oculto', async () => {
    const u = userEvent.setup()
    renderizarApp('/operacional?cadencia=semanal')
    const cartao = await screen.findByTestId('metrica-O3')
    const irmao = cartao.nextElementSibling
    const pai = cartao.parentElement
    await u.click(screen.getByRole('button', { name: 'Ocultar esta métrica O3' }))
    const marcador = screen.getByTestId('marcador-oculta-O3')
    expect(marcador.parentElement).toBe(pai)
    expect(marcador.nextElementSibling).toBe(irmao)
  })

  it('"Mostrar" no marcador devolve o cartão e o foco ao título dele', async () => {
    const u = userEvent.setup()
    renderizarApp('/operacional?cadencia=semanal')
    await screen.findByTestId('metrica-O3')
    await u.click(screen.getByRole('button', { name: 'Ocultar esta métrica O3' }))
    await u.click(
      within(screen.getByTestId('marcador-oculta-O3')).getByRole('button', {
        name: /Mostrar O3/,
      }),
    )
    const cartao = await screen.findByTestId('metrica-O3')
    expect(within(cartao).getByRole('heading', { level: 3 })).toHaveFocus()
    expect(screen.queryByTestId('marcador-oculta-O3')).not.toBeInTheDocument()
    expect(screen.queryByTestId('faixa-ocultas')).not.toBeInTheDocument()
  })

  it('perfil guardado já mostra o marcador no lugar do cartão, sem roubar o foco', async () => {
    guardar({ operacional: ['o2'] })
    renderizarApp('/operacional?cadencia=diaria')
    expect(await screen.findByTestId('marcador-oculta-O2')).toBeInTheDocument()
    expect(document.body).toHaveFocus()
  })

  it('K-446 CA-1, CA-2, CA-3 e CA-4: ocultar não abre aviso Desfazer, anuncia o texto exato, foca o Mostrar do marcador, e o Mostrar devolve o cartão e o foco ao título', async () => {
    const u = userEvent.setup()
    renderizarApp('/operacional?cadencia=semanal')
    await screen.findByTestId('metrica-O3')
    await u.click(screen.getByRole('button', { name: 'Ocultar esta métrica O3' }))
    expect(screen.queryByTestId('aviso-desfazer')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Desfazer' })).not.toBeInTheDocument()
    expect(screen.getByTestId('anuncio-preferencias')).toHaveTextContent(
      'Tempo de ciclo (O3) oculta. 11 de 12 métricas visíveis. Fica assim nas próximas visitas. Use Mostrar no lugar do cartão para voltar.',
    )
    const marcador = screen.getByTestId('marcador-oculta-O3')
    const mostrar = within(marcador).getByRole('button', { name: /Mostrar O3/ })
    expect(mostrar).toHaveFocus()
    // CA-9: o Mostrar do marcador também leva 44 px com ponteiro grosseiro, pela classe `alvo` (K-477: as classes
    // soltas de min-h-11 e min-w-11 não tinham efeito, o `.alvo` sem camada já vencia).
    expect(mostrar).toHaveClass('alvo')
    await u.click(mostrar)
    const cartao = await screen.findByTestId('metrica-O3')
    expect(within(cartao).getByRole('heading', { level: 3 })).toHaveFocus()
    expect(screen.queryByTestId('marcador-oculta-O3')).not.toBeInTheDocument()
    expect(screen.queryByTestId('faixa-ocultas')).not.toBeInTheDocument()
    expect(guardado().paineis.operacional?.ocultar ?? []).toEqual([])
  })

  it('ocultar o último cartão também leva o foco ao "Mostrar" do marcador', async () => {
    const u = userEvent.setup()
    renderizarApp('/operacional?cadencia=semanal')
    await screen.findByTestId('metrica-O18')
    await u.click(screen.getByRole('button', { name: 'Ocultar esta métrica O18' }))
    expect(
      within(screen.getByTestId('marcador-oculta-O18')).getByRole('button', {
        name: /Mostrar O18/,
      }),
    ).toHaveFocus()
  })

  it('o marcador herda a classe de posição do cartão (mesmo espaço na grade) e é alvo de link com título', async () => {
    const u = userEvent.setup()
    renderizarApp('/operacional?cadencia=semanal')
    const cartao = await screen.findByTestId('metrica-O3')
    const colunas = [...cartao.classList].filter((c) => c.startsWith('lg:col-span-'))
    expect(colunas.length).toBeGreaterThan(0)
    await u.click(screen.getByRole('button', { name: 'Ocultar esta métrica O3' }))
    const marcador = screen.getByTestId('marcador-oculta-O3')
    for (const c of colunas) expect(marcador).toHaveClass(c)
    expect(marcador).toHaveAttribute('tabindex', '-1')
    expect(within(marcador).getByRole('heading', { level: 3 })).toHaveTextContent(/\(O3\) · oculta/)
  })

  it('ocultar o último cartão visível de uma seção leva o foco ao "Mostrar métricas da seção"', async () => {
    const u = userEvent.setup()
    renderizarApp('/sustentacao')
    await screen.findByTestId('metrica-PV1')
    await u.click(screen.getByRole('button', { name: 'Ocultar esta métrica PV1' }))
    expect(screen.queryByTestId('metrica-PV1')).not.toBeInTheDocument()
    expect(
      within(screen.getByTestId('secao-oculta')).getByRole('button', {
        name: 'Mostrar métricas da seção Percepção de valor · pesquisa trimestral',
      }),
    ).toHaveFocus()
    expect(screen.getByTestId('anuncio-preferencias')).toHaveTextContent(
      'Percepção de valor do serviço (PV1) oculta. Fica assim nas próximas visitas. Use Mostrar métricas da seção para voltar.',
    )
  })

  it('K-446 CA-5: 60 s depois de ocultar, o marcador e o Mostrar seguem na tela, sem Desfazer', async () => {
    renderizarApp('/operacional?cadencia=semanal')
    await screen.findByTestId('metrica-O3')
    vi.useFakeTimers()
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar esta métrica O3' }))
    act(() => void vi.advanceTimersByTime(60_000))
    const marcador = screen.getByTestId('marcador-oculta-O3')
    expect(within(marcador).getByRole('button', { name: /Mostrar O3/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Desfazer' })).not.toBeInTheDocument()
    expect(screen.queryByTestId('aviso-desfazer')).not.toBeInTheDocument()
  })

  it('a faixa de ocultas tem "Mostrar todas" e "Usar minhas preferências"', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o9', 'o3'] })
    renderizarApp('/operacional?cadencia=semanal')
    const faixa = await screen.findByTestId('faixa-ocultas')
    expect(faixa).toHaveTextContent(
      '2 métricas ocultas: Tempo de ciclo (O3), Os três relógios do pedido (O9)',
    )
    await u.click(within(faixa).getByRole('button', { name: 'Mostrar todas' }))
    const conf = await screen.findByRole('dialog', { name: 'Mostrar todas as métricas?' })
    expect(conf).toHaveTextContent(
      'As 2 métricas ocultas (Tempo de ciclo (O3), Os três relógios do pedido (O9)) passam a aparecer nesta visita.',
    )
    expect(conf).toHaveTextContent('Seu padrão salvo não muda')
    // Cancelar não muda nada.
    await u.click(within(conf).getByRole('button', { name: 'Cancelar' }))
    expect(screen.getByTestId('faixa-ocultas')).toBeInTheDocument()
    await u.click(within(faixa).getByRole('button', { name: 'Mostrar todas' }))
    await u.click(await screen.findByRole('button', { name: 'Mostrar' }))
    expect(screen.queryByTestId('faixa-ocultas')).not.toBeInTheDocument()
    expect(await screen.findByTestId('metrica-O9')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Métricas: 12 de 12 (+15 complementares)' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Usar minhas preferências' }))
    expect(await screen.findByTestId('faixa-ocultas')).toHaveTextContent('2 métricas ocultas')
    expect(screen.queryByTestId('metrica-O9')).not.toBeInTheDocument()
  })

  it('perfil guardado esconde os cartões já na primeira tela, sem piscar', async () => {
    guardar({ operacional: ['o2'] })
    renderizarApp('/operacional?cadencia=diaria')
    expect(await screen.findByTestId('metrica-O1')).toBeInTheDocument()
    expect(screen.queryByTestId('metrica-O2')).not.toBeInTheDocument()
  })

  it('o link da tela leva só filtros: nenhum parâmetro de seleção de métricas na URL', async () => {
    const u = userEvent.setup()
    const { roteador } = renderizarApp('/operacional?cadencia=semanal')
    await screen.findByTestId('metrica-O3')
    await u.click(screen.getByRole('button', { name: 'Ocultar esta métrica O3' }))
    expect(roteador.state.location.search).not.toMatch(/ocultar/i)
  })
})

describe('painel: o que nunca é recortado', () => {
  it('"Pede atenção" mantém o alerta de métrica oculta, com selo e "Mostrar nesta visita"', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o1', 'o2', 'bloqueados'] })
    renderizarApp('/operacional?cadencia=diaria')
    const faixa = await screen.findByTestId('faixa-atencao')
    await waitFor(() =>
      expect(within(faixa).queryByTestId('faixa-atencao-carregando')).not.toBeInTheDocument(),
    )
    const ocultos = within(faixa).queryAllByText('métrica oculta')
    expect(ocultos.length).toBeGreaterThan(0)
    const botao = within(faixa).getAllByRole('button', { name: /^Mostrar .+ nesta visita$/ })[0]
    expect(botao).toBeDefined()
    const rotulo = (botao as HTMLElement).textContent
    const codigo = /Mostrar .+ \((\S+)\) nesta visita/.exec(rotulo)?.[1] ?? ''
    await u.click(botao as HTMLElement)
    expect(await screen.findByTestId(`metrica-${codigo}`)).toBeInTheDocument()
  })

  it('o alerta que sobra no mesmo painel mantém o link "Ver" quando a métrica está visível', async () => {
    renderizarApp('/operacional?cadencia=diaria')
    const faixa = await screen.findByTestId('faixa-atencao')
    await waitFor(() =>
      expect(within(faixa).queryByTestId('faixa-atencao-carregando')).not.toBeInTheDocument(),
    )
    expect(within(faixa).queryByText('métrica oculta')).not.toBeInTheDocument()
  })

  it('K-446 CA-6, CA-7 e CA-9: a nota oferece "Mostrar {codigo} nesta visita" (alvo de toque de 44 px), vale só na visita e a recarga volta ao padrão, com a chave ligada', async () => {
    vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada')
    const u = userEvent.setup()
    const versoes = await fonteDeTeste.criterios()
    const alvo = CATALOGO_CARTOES.find((c) =>
      versoes.some((v) => v.afeta.some((m) => c.metricas.includes(m))),
    )
    expect(alvo).toBeDefined()
    const painel = alvo?.painel as PainelComCartoes
    guardar({ [painel]: [alvo?.id as string] })
    const url = destinoDoCartao(alvo as CartaoCatalogo).split('#')[0] as string
    const primeira = renderizarApp(url)
    const avisos = await screen.findByTestId('avisos-criterio-ocultas')
    expect(avisos).toHaveTextContent(
      `Critério alterado em ${alvo?.rotulo} (${alvo?.codigo}) (oculta) em`,
    )
    const botao = within(avisos).getAllByRole('button', {
      name: `Mostrar ${alvo?.rotulo} (${alvo?.codigo}) nesta visita`,
    })[0] as HTMLElement
    expect(botao).toHaveClass(
      '[@media(any-pointer:coarse)]:min-h-11',
      '[@media(any-pointer:coarse)]:min-w-11',
    )
    const antes = window.localStorage.getItem(CHAVE_PREFERENCIAS)
    await u.click(botao)
    await waitFor(() =>
      expect(screen.queryByTestId('avisos-criterio-ocultas')).not.toBeInTheDocument(),
    )
    expect(screen.queryByTestId(`marcador-oculta-${alvo?.codigo}`)).not.toBeInTheDocument()
    expect(window.localStorage.getItem(CHAVE_PREFERENCIAS)).toBe(antes)
    // Recarregar: o ajuste da visita vive na memória da página e some; vale o padrão da pessoa.
    primeira.unmount()
    renderizarApp(url)
    expect(await screen.findByTestId('avisos-criterio-ocultas')).toBeInTheDocument()
    expect(await screen.findByTestId(`marcador-oculta-${alvo?.codigo}`)).toHaveTextContent(
      'oculta · fica assim nas próximas visitas',
    )
  })

  it('avisos do cartão visível (base, nota) não são controláveis: ficam mesmo com outras ocultas', async () => {
    guardar({ operacional: ['o9'] })
    renderizarApp('/operacional?cadencia=semanal')
    const o3 = await screen.findByTestId('metrica-O3')
    expect(within(o3).getByRole('button', { name: /Como ler/i })).toBeInTheDocument()
    expect(await screen.findByTestId('base-O3')).toBeInTheDocument()
  })

  it('seção com todos os cartões ocultos mostra a orientação, e o "Ir para" dela some', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o10', 'o7'] })
    renderizarApp('/operacional?cadencia=semanal')
    const secao = await screen.findByRole('region', { name: 'Backlog' })
    expect(
      within(secao).getByText('Todas as métricas desta seção estão ocultas.'),
    ).toBeInTheDocument()
    const ir = screen.getByRole('navigation', { name: 'Ir para' })
    expect(within(ir).queryByRole('link', { name: 'Backlog' })).not.toBeInTheDocument()
    expect(within(ir).getByRole('link', { name: /^Tempo/ })).toBeInTheDocument()
    await u.click(within(secao).getByRole('button', { name: 'Mostrar métricas da seção Backlog' }))
    expect(await screen.findByTestId('metrica-O10')).toBeInTheDocument()
    expect(await screen.findByTestId('metrica-O7')).toBeInTheDocument()
  })

  it('na visão diária, os três cartões ocultos mostram a orientação sem título de seção', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o1', 'o2', 'bloqueados'] })
    renderizarApp('/operacional?cadencia=diaria')
    const msg = await screen.findByTestId('secao-oculta')
    await u.click(within(msg).getByRole('button', { name: 'Mostrar métricas' }))
    expect(await screen.findByTestId('metrica-O2')).toBeInTheDocument()
  })

  it('painel todo oculto: estado vazio com "Mostrar todas", faixa "Pede atenção" e filtros continuam', async () => {
    const u = userEvent.setup()
    guardar({ operacional: todos('operacional') })
    renderizarApp('/operacional?cadencia=semanal')
    const vazio = await screen.findByTestId('painel-oculto-vazio')
    expect(vazio).toHaveTextContent('Você ocultou todas as métricas deste painel.')
    expect(vazio).toHaveTextContent('A faixa Pede atenção e os avisos continuam.')
    expect(screen.getByTestId('faixa-atencao')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Métricas: 0 de 12 (+0 complementares)' }),
    ).toBeInTheDocument()
    expect(screen.queryByTestId('secao-oculta')).not.toBeInTheDocument()
    await u.click(within(vazio).getByRole('button', { name: 'Mostrar todas' }))
    await u.click(await screen.findByRole('button', { name: 'Mostrar' }))
    expect(await screen.findByTestId('metrica-O3')).toBeInTheDocument()
  })

  it('pares "leia junto": o link some quando o par está oculto', async () => {
    guardar({ operacional: ['o4'], tatico: ['t4'] })
    const { unmount } = renderizarApp('/operacional?cadencia=semanal')
    const o18 = await screen.findByTestId('metrica-O18')
    await waitFor(() => expect(within(o18).getByTestId('base-O18')).toBeInTheDocument())
    expect(within(o18).queryByRole('link', { name: /Ver vazão/ })).not.toBeInTheDocument()
    unmount()
    renderizarApp('/tatico')
    const t1 = await screen.findByTestId('metrica-T1')
    await waitFor(() => expect(within(t1).getByTestId('base-T1')).toBeInTheDocument())
    expect(within(t1).queryByRole('link', { name: /Leia junto/ })).not.toBeInTheDocument()
  })

  it('pares "leia junto" visíveis mantêm o link', async () => {
    renderizarApp('/tatico')
    const t1 = await screen.findByTestId('metrica-T1')
    expect(
      await within(t1).findByRole('link', { name: /Leia junto com Demanda/ }),
    ).toBeInTheDocument()
  })
})

describe('outras telas', () => {
  it('a Visão geral nunca é recortada e informa que as preferências valem para os painéis', async () => {
    guardar({ operacional: todos('operacional'), tatico: todos('tatico') })
    renderizarApp('/')
    expect(await screen.findByTestId('preferencias-valem')).toHaveTextContent(
      'As preferências de métricas valem para os painéis',
    )
    expect(screen.queryByRole('button', { name: /Ocultar esta métrica/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Métricas:/ })).not.toBeInTheDocument()
    // K-444: o link vem depois de frase terminada em ponto: está sozinho, 44 px no toque
    expect(
      within(screen.getByTestId('preferencias-valem')).getByRole('link', { name: 'Preferências' }),
    ).toHaveClass('alvo', 'inline-flex', 'items-center')
  })

  it('ocultos salvos antes da mudança (ids ei-*) continuam valendo, a seção sai do "Ir para" e a chave solta `espera-invisivel` é ignorada', async () => {
    guardar({ operacional: ['ei-fl1'], 'espera-invisivel': ['ei-fl2'] } as never)
    renderizarApp('/operacional?cadencia=semanal')
    expect(await screen.findByTestId('metrica-O3')).toBeInTheDocument()
    expect(screen.queryByTestId('metrica-EI-FL1')).not.toBeInTheDocument()
    const irPara = screen.getByRole('navigation', { name: 'Ir para' })
    expect(within(irPara).queryByRole('link', { name: 'Espera invisível' })).toBeNull()
    expect(within(irPara).getByRole('link', { name: 'Qualidade' })).toBeInTheDocument()
  })

  it('oculta o EI-FL2 gravando só o id no painel Tático (formato do 007) e o marcador da P1 aparece', async () => {
    guardar({ tatico: ['ei-fl2'] })
    renderizarApp('/tatico')
    expect(await screen.findByTestId('metrica-T2')).toBeInTheDocument()
    expect(screen.queryByTestId('metrica-EI-FL2')).not.toBeInTheDocument()
    expect(screen.getByTestId('secao-oculta')).toBeInTheDocument()
  })

  it('desmarcar a Espera invisível do Tático grava só `{ tatico: [ei-fl2] }` e o painel respeita', async () => {
    const u = userEvent.setup()
    const r = renderizarApp('/preferencias')
    const grupo = await screen.findByTestId('grupo-tatico')
    await u.click(within(grupo).getByRole('checkbox', { name: /EI-FL2/ }))
    expect(await screen.findByText('Salvo neste navegador')).toBeInTheDocument()
    expect(guardado().paineis.tatico?.ocultar).toEqual(['ei-fl2'])
    r.unmount()
    renderizarApp('/tatico')
    expect(await screen.findByTestId('metrica-T2')).toBeInTheDocument()
    expect(screen.queryByTestId('metrica-EI-FL2')).not.toBeInTheDocument()
  })

  it('a Espera invisível pode ser ocultada no painel do nível', async () => {
    guardar({ tatico: ['ei-fl2'] })
    renderizarApp('/tatico')
    expect(await screen.findByTestId('metrica-T2')).toBeInTheDocument()
    expect(screen.queryByTestId('metrica-EI-FL2')).not.toBeInTheDocument()
  })

  it('Sustentação, Estratégico e Tático têm o botão com o total do catálogo', async () => {
    const { unmount } = renderizarApp('/sustentacao')
    expect(
      await screen.findByRole('button', { name: 'Métricas: 8 de 8 (+6 complementares)' }),
    ).toBeInTheDocument()
    unmount()
    const e = renderizarApp('/estrategico')
    expect(
      await screen.findByRole('button', { name: 'Métricas: 4 de 4 (+6 complementares)' }),
    ).toBeInTheDocument()
    e.unmount()
    renderizarApp('/tatico')
    expect(
      await screen.findByRole('button', { name: 'Métricas: 8 de 8 (+8 complementares)' }),
    ).toBeInTheDocument()
  })

  it('o catálogo cobre todo cartão que os painéis desenham (nenhum cartão fora do catálogo)', async () => {
    const ids = new Set(CATALOGO_CARTOES.map((c) => c.codigo))
    renderizarApp('/operacional?cadencia=semanal')
    await screen.findByTestId('metrica-O3')
    for (const el of document.querySelectorAll('[data-testid^="metrica-"]'))
      expect(ids.has((el.getAttribute('data-testid') ?? '').replace('metrica-', ''))).toBe(true)
  })

  it('a Ajuda diz o dia útil do fluxo (8 h) e o da Sustentação (8 h 48 min) (CA-4)', async () => {
    renderizarApp('/ajuda')
    const dias = (await screen.findByText('Dias úteis', { selector: 'dt' })).parentElement
    const horas = screen.getByText('Horas úteis', { selector: 'dt' }).parentElement
    expect(dias).toHaveTextContent('1 dia útil = 8 h')
    expect(horas).toHaveTextContent('1 dia útil = 8 h 48 min')
  })
})

describe('K-074 F5 / U4: "Mostrar todas" com Desfazer sem prazo', () => {
  it('na faixa: confirma, o foco vai ao Desfazer persistente (60 s depois segue lá) e ele devolve o recorte de antes', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const u = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    guardar({ operacional: ['o9', 'o3'] })
    renderizarApp('/operacional?cadencia=semanal')
    const faixa = await screen.findByTestId('faixa-ocultas')
    await u.click(within(faixa).getByRole('button', { name: 'Mostrar todas' }))
    await u.click(await screen.findByRole('button', { name: 'Mostrar' }))
    const desfazer = await screen.findByRole('button', {
      name: 'Desfazer: voltar a ocultar Tempo de ciclo (O3), Os três relógios do pedido (O9)',
    })
    await waitFor(() => expect(desfazer).toHaveFocus())
    await act(() => vi.advanceTimersByTimeAsync(60_000))
    expect(desfazer).toBeInTheDocument()
    expect(guardado().paineis.operacional?.ocultar).toEqual(['o9', 'o3'])
    await u.click(desfazer)
    expect(await screen.findByTestId('faixa-ocultas')).toHaveTextContent('2 métricas ocultas')
    expect(screen.queryByRole('button', { name: /Desfazer/ })).not.toBeInTheDocument()
  })

  it('o Desfazer some quando outro caminho muda o recorte', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o9'] })
    renderizarApp('/operacional?cadencia=semanal')
    const faixa = await screen.findByTestId('faixa-ocultas')
    await u.click(within(faixa).getByRole('button', { name: 'Mostrar todas' }))
    await u.click(await screen.findByRole('button', { name: 'Mostrar' }))
    await screen.findByRole('button', { name: /Desfazer/ })
    await u.click(await screen.findByRole('button', { name: 'Ocultar esta métrica O3' }))
    expect(screen.queryByRole('button', { name: /Desfazer/ })).not.toBeInTheDocument()
  })
})

describe('K-074 F5 (volta): texto, foco e anúncio do Desfazer', () => {
  it('o texto do Desfazer nomeia até 3 códigos e resume o resto', async () => {
    const { rotuloDesfazer } = await import('./rotuloDesfazer')
    expect(rotuloDesfazer(['O1', 'O2', 'O3'])).toBe('Desfazer: voltar a ocultar O1, O2, O3')
    expect(rotuloDesfazer(['O1', 'O2', 'O3', 'O4', 'O5'])).toBe(
      'Desfazer: voltar a ocultar O1, O2, O3 e mais 2',
    )
  })

  it('"Restaurar padrão": desfazer devolve o foco ao gatilho e anuncia o que voltou a ficar oculto', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o9'], tatico: ['t5'] })
    renderizarApp('/preferencias')
    await screen.findByTestId('grupo-operacional')
    await u.click(screen.getByRole('button', { name: 'Restaurar padrão' }))
    await u.click(await screen.findByRole('button', { name: 'Restaurar' }))
    await u.click(await screen.findByRole('button', { name: /Desfazer/ }))
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Restaurar padrão' })).toHaveFocus(),
    )
    expect(
      screen.getByText(
        'Voltaram a ficar ocultas: Os três relógios do pedido (O9), Demanda de falha (T5).',
      ),
    ).toBeInTheDocument()
  })

  it('"Restaurar padrão": o novo Restaurar anuncia que o Desfazer segue na tela e o sumiço por edição é anunciado', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o9'] })
    renderizarApp('/preferencias')
    await screen.findByTestId('grupo-operacional')
    await u.click(screen.getByRole('button', { name: 'Restaurar padrão' }))
    await u.click(await screen.findByRole('button', { name: 'Restaurar' }))
    await u.click(await screen.findByRole('button', { name: /Desfazer/ }))
    expect(
      screen.getByText('Voltaram a ficar ocultas: Os três relógios do pedido (O9).'),
    ).toBeInTheDocument()
    // O Desfazer voltou o O9 a oculto; restaurar de novo troca o anúncio velho pelo do novo Restaurar.
    await u.click(screen.getByRole('button', { name: 'Restaurar padrão' }))
    await u.click(await screen.findByRole('button', { name: 'Restaurar' }))
    await screen.findByRole('button', { name: /Desfazer/ })
    expect(
      screen.getByText('Padrão restaurado. O botão Desfazer segue nesta tela.'),
    ).toBeInTheDocument()
    expect(
      screen.queryByText('Voltaram a ficar ocultas: Os três relógios do pedido (O9).'),
    ).not.toBeInTheDocument()
    // Edição solta o Desfazer: o sumiço é anunciado.
    await u.click(await screen.findByRole('checkbox', { name: /Tempo de ciclo \(O3\)/ }))
    expect(screen.queryByRole('button', { name: /Desfazer/ })).not.toBeInTheDocument()
    expect(
      screen.getByText('O botão Desfazer saiu porque você mudou suas preferências.'),
    ).toBeInTheDocument()
  })

  it('entrar em /preferencias, ou editar sem Desfazer na tela, não anuncia o sumiço do Desfazer', async () => {
    const u = userEvent.setup()
    renderizarApp('/preferencias')
    await screen.findByTestId('grupo-operacional')
    expect(screen.queryByText(/O botão Desfazer saiu/)).not.toBeInTheDocument()
    await u.click(await screen.findByRole('checkbox', { name: /Tempo de ciclo \(O3\)/ }))
    expect(screen.queryByText(/O botão Desfazer saiu/)).not.toBeInTheDocument()
  })

  it('"Restaurar padrão" desabilitado explica por quê', async () => {
    renderizarApp('/preferencias')
    await screen.findByTestId('grupo-operacional')
    expect(screen.getByRole('button', { name: 'Restaurar padrão' })).toHaveAccessibleDescription(
      'Nada oculto no seu padrão.',
    )
  })

  it('"Mostrar todas": desfazer devolve o foco ao "Mostrar todas" e anuncia; sair por outro caminho anuncia o sumiço e não volta', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o9'] })
    renderizarApp('/operacional?cadencia=semanal')
    const faixa = await screen.findByTestId('faixa-ocultas')
    await u.click(within(faixa).getByRole('button', { name: 'Mostrar todas' }))
    await u.click(await screen.findByRole('button', { name: 'Mostrar' }))
    await u.click(await screen.findByRole('button', { name: /Desfazer/ }))
    const anuncio = screen.getByTestId('anuncio-preferencias')
    expect(anuncio).toHaveTextContent('Voltaram a ficar ocultas: Os três relógios do pedido (O9).')
    await waitFor(() =>
      expect(
        within(screen.getByTestId('faixa-ocultas')).getByRole('button', { name: 'Mostrar todas' }),
      ).toHaveFocus(),
    )
    // Outro caminho (Mostrar no lugar do marcador não cabe aqui: usa a folha) solta o Desfazer.
    await u.click(
      within(screen.getByTestId('faixa-ocultas')).getByRole('button', { name: 'Mostrar todas' }),
    )
    await u.click(await screen.findByRole('button', { name: 'Mostrar' }))
    await screen.findByRole('button', { name: /Desfazer/ })
    await u.click(await screen.findByRole('button', { name: 'Ocultar esta métrica O3' }))
    expect(screen.queryByRole('button', { name: /Desfazer/ })).not.toBeInTheDocument()
  })

  it('o Desfazer do "Mostrar todas" sai com anúncio quando o recorte muda pela folha', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o9'] })
    renderizarApp('/operacional?cadencia=semanal')
    const faixa = await screen.findByTestId('faixa-ocultas')
    await u.click(within(faixa).getByRole('button', { name: 'Mostrar todas' }))
    await u.click(await screen.findByRole('button', { name: 'Mostrar' }))
    await screen.findByRole('button', { name: /Desfazer/ })
    await u.click(screen.getByRole('button', { name: /^Métricas: 12 de 12/ }))
    await u.click(await screen.findByRole('checkbox', { name: /Tempo de ciclo \(O3\)/ }))
    expect(screen.getByTestId('anuncio-preferencias')).toHaveTextContent(
      'O botão Desfazer saiu porque o recorte mudou.',
    )
    expect(screen.queryByRole('button', { name: /Desfazer/ })).not.toBeInTheDocument()
  })
})

describe('K-445 marcadores de métricas ocultas (U2)', () => {
  it('padrão mostrar: sem nada salvo, a opção vem em Mostrar e o painel desenha o marcador', async () => {
    guardar({ operacional: ['o3'] })
    renderizarApp('/operacional?cadencia=semanal')
    expect(await screen.findByTestId('marcador-oculta-O3')).toBeInTheDocument()
    expect(screen.getByTestId('faixa-ocultas')).toHaveTextContent(
      '1 métrica oculta: Tempo de ciclo (O3)',
    )
  })

  it('esconder: a pessoa escolhe em Preferências, grava e os marcadores somem; a faixa segue contando', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o3'] })
    const { unmount } = renderizarApp('/preferencias')
    const mostrar = await screen.findByRole('radio', { name: 'Mostrar marcadores (padrão)' })
    expect(mostrar).toBeChecked()
    await u.click(screen.getByRole('radio', { name: 'Esconder marcadores' }))
    expect(screen.getByRole('radio', { name: 'Esconder marcadores' })).toBeChecked()
    expect(window.localStorage.getItem('metricas-dspd:marcadores-ocultas:v1')).toBe('esconder')
    // A escolha não mexe nas métricas ocultas do perfil.
    expect(guardado().paineis.operacional?.ocultar).toEqual(['o3'])
    unmount()

    renderizarApp('/operacional?cadencia=semanal')
    expect(await screen.findByTestId('faixa-ocultas')).toHaveTextContent(
      '1 métrica oculta: Tempo de ciclo (O3)',
    )
    expect(screen.queryByTestId('marcador-oculta-O3')).not.toBeInTheDocument()
    expect(screen.queryByTestId('metrica-O3')).not.toBeInTheDocument()
    // A faixa continua sendo o caminho de volta.
    await u.click(
      within(screen.getByTestId('faixa-ocultas')).getByRole('button', { name: 'Mostrar todas' }),
    )
    await u.click(await screen.findByRole('button', { name: 'Mostrar' }))
    expect(await screen.findByTestId('metrica-O3')).toBeInTheDocument()
  })

  it('esconder: ocultar no cartão não deixa marcador e o anúncio aponta a faixa', async () => {
    const u = userEvent.setup()
    window.localStorage.setItem('metricas-dspd:marcadores-ocultas:v1', 'esconder')
    renderizarApp('/operacional?cadencia=semanal')
    await u.click(await screen.findByRole('button', { name: 'Ocultar esta métrica O3' }))
    expect(screen.queryByTestId('marcador-oculta-O3')).not.toBeInTheDocument()
    expect(screen.getByTestId('anuncio-preferencias')).toHaveTextContent(
      'Use a faixa de métricas ocultas no topo do painel para voltar.',
    )
    expect(screen.getByTestId('faixa-ocultas')).toHaveTextContent(
      '1 métrica oculta: Tempo de ciclo (O3)',
    )
  })

  it('valor guardado desconhecido: a tela lê e mostra "Mostrar marcadores" marcado, com o marcador no painel', async () => {
    window.localStorage.setItem('metricas-dspd:marcadores-ocultas:v1', 'lixo')
    guardar({ operacional: ['o3'] })
    const { unmount } = renderizarApp('/preferencias')
    expect(await screen.findByRole('radio', { name: 'Mostrar marcadores (padrão)' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Esconder marcadores' })).not.toBeChecked()
    unmount()
    renderizarApp('/operacional?cadencia=semanal')
    expect(await screen.findByTestId('marcador-oculta-O3')).toBeInTheDocument()
  })

  it('falha de gravação: a escolha fica na tela e avisa', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o3'] })
    const f: FontePreferencias = {
      origem: 'navegador',
      obter: () => Promise.resolve(PREFERENCIAS_PADRAO),
      salvar: () => Promise.resolve(),
      obterMarcadores: () => Promise.resolve('mostrar'),
      salvarMarcadores: () => Promise.reject(new Error('cota')),
    }
    renderizarApp('/preferencias', fonteDeTeste, f)
    await u.click(await screen.findByRole('radio', { name: 'Esconder marcadores' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível salvar')
    expect(screen.getByRole('radio', { name: 'Esconder marcadores' })).toBeChecked()
  })

  it('A1 e A2 da UX: o item vem antes dos grupos de painel, com legend menor, e rotula o objeto nos radios', async () => {
    renderizarApp('/preferencias')
    const item = await screen.findByTestId('opcao-marcadores-ocultas')
    const primeiroGrupo = screen.getByTestId('grupo-operacional')
    expect(
      item.compareDocumentPosition(primeiroGrupo) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(within(item).getByText('Marcadores de métricas ocultas')).toHaveClass('text-base')
    expect(
      within(item)
        .getAllByRole('radio')
        .map((r) => r.closest('label')?.textContent),
    ).toEqual(['Mostrar marcadores (padrão)', 'Esconder marcadores'])
  })

  it('A3 da review: o texto de ajuda não diz que o lugar fica vazio (a grade se refaz)', async () => {
    renderizarApp('/preferencias')
    const item = await screen.findByTestId('opcao-marcadores-ocultas')
    expect(item).not.toHaveTextContent(/fica vazio/)
    expect(item).toHaveTextContent('as outras ocupam o lugar dela')
  })

  it('A4 da UX: com marcadores escondidos a faixa traz o nome de cada métrica e diz que os marcadores estão escondidos', async () => {
    window.localStorage.setItem('metricas-dspd:marcadores-ocultas:v1', 'esconder')
    guardar({ operacional: ['o3', 'o9'] })
    renderizarApp('/operacional?cadencia=semanal')
    const faixa = await screen.findByTestId('faixa-ocultas')
    expect(faixa).toHaveTextContent(
      '2 métricas ocultas: Tempo de ciclo (O3), Os três relógios do pedido (O9)',
    )
    expect(faixa).toHaveTextContent('Os marcadores estão escondidos nas Preferências.')
  })

  it('K-533 F3 / P4: com marcadores mostrados a faixa também traz o nome antes do código', async () => {
    guardar({ operacional: ['o3'] })
    renderizarApp('/operacional?cadencia=semanal')
    const faixa = await screen.findByTestId('faixa-ocultas')
    expect(faixa).toHaveTextContent('1 métrica oculta: Tempo de ciclo (O3)')
    expect(faixa).not.toHaveTextContent('escondidos')
  })

  it('A3 da UX: com marcadores escondidos, ocultar leva o foco ao "Mostrar todas" da faixa', async () => {
    const u = userEvent.setup()
    window.localStorage.setItem('metricas-dspd:marcadores-ocultas:v1', 'esconder')
    renderizarApp('/operacional?cadencia=semanal')
    await u.click(await screen.findByRole('button', { name: 'Ocultar esta métrica O3' }))
    const faixa = await screen.findByTestId('faixa-ocultas')
    await waitFor(() =>
      expect(within(faixa).getByRole('button', { name: 'Mostrar todas' })).toHaveFocus(),
    )
  })

  it('A5 da UX: com marcadores escondidos o link direto a uma métrica oculta ainda tem onde chegar (âncora fora da grade)', async () => {
    window.localStorage.setItem('metricas-dspd:marcadores-ocultas:v1', 'esconder')
    guardar({ operacional: ['o3'] })
    renderizarApp('/operacional?cadencia=semanal#o3')
    await screen.findByTestId('faixa-ocultas')
    const ancora = document.getElementById('o3')
    expect(ancora).not.toBeNull()
    expect(ancora?.tagName).toBe('SPAN')
    expect(ancora).toHaveAttribute('aria-hidden', 'true')
    expect(ancora).toHaveClass('sr-only')
    expect(screen.queryByTestId('metrica-O3')).not.toBeInTheDocument()
  })
})

describe('K-510 anúncio e foco do Mostrar (A1 e A5 da especificação 112-k508-k510)', () => {
  it('K510-CA-6 e CA-9: ocultar o último cartão da seção anuncia o nome exato do botão da seção, sem "no lugar do cartão"', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o10'] })
    renderizarApp('/operacional?cadencia=semanal')
    await screen.findByTestId('metrica-O7')
    await u.click(screen.getByRole('button', { name: 'Ocultar esta métrica O7' }))
    const botao = within(await screen.findByTestId('secao-oculta')).getByRole('button')
    const anuncio = screen.getByTestId('anuncio-preferencias')
    expect(anuncio).toHaveTextContent(
      'Entrada × saída por tipo (O7) oculta. 10 de 12 métricas visíveis. Fica assim nas próximas visitas. Use Mostrar métricas da seção para voltar.',
    )
    expect(anuncio).not.toHaveTextContent('Mostrar no lugar do cartão')
    expect(anuncio).toHaveTextContent(`Use ${botao.textContent} para voltar.`)
  })

  it('K510-CA-7: seção sem título que esvazia anuncia "Mostrar métricas"', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o1', 'o2'] })
    renderizarApp('/operacional?cadencia=diaria')
    const restantes = await screen.findAllByRole('button', { name: /^Ocultar esta métrica/ })
    expect(restantes).toHaveLength(1)
    await u.click(restantes[0] as HTMLElement)
    expect(
      within(await screen.findByTestId('secao-oculta')).getByRole('button'),
    ).toHaveAccessibleName('Mostrar métricas')
    expect(screen.getByTestId('anuncio-preferencias').textContent).toMatch(
      /Use Mostrar métricas para voltar\.$/,
    )
  })

  it('K510-CA-8: com cartão ainda visível na seção o marcador aparece e o texto segue "no lugar do cartão"', async () => {
    const u = userEvent.setup()
    renderizarApp('/operacional?cadencia=semanal')
    await screen.findByTestId('metrica-O7')
    await u.click(screen.getByRole('button', { name: 'Ocultar esta métrica O7' }))
    expect(screen.getByTestId('marcador-oculta-O7')).toBeInTheDocument()
    expect(screen.getByTestId('anuncio-preferencias').textContent).toMatch(
      /Use Mostrar no lugar do cartão para voltar\.$/,
    )
  })

  it('K510-CA-14 e CA-15: os dois botões da seção vazia têm alvo de 44 px com ponteiro grosseiro (só classe; o alvo fino vem de `alvo`)', async () => {
    guardar({ operacional: ['o10', 'o7'] })
    const { unmount } = renderizarApp('/operacional?cadencia=semanal')
    const daSecao = await screen.findByRole('button', { name: 'Mostrar métricas da seção Backlog' })
    const coarse = [
      '[@media(any-pointer:coarse)]:min-h-11',
      '[@media(any-pointer:coarse)]:min-w-11',
    ]
    expect(daSecao).toHaveClass(...coarse, 'alvo')
    unmount()
    guardar({ operacional: ['o1', 'o2', 'bloqueados'] })
    renderizarApp('/operacional?cadencia=diaria')
    expect(await screen.findByRole('button', { name: 'Mostrar métricas' })).toHaveClass(
      ...coarse,
      'alvo',
    )
  })

  it('K510-CA-1: o botão da seção com título anuncia o nome dela; o do grupo sem título segue "Mostrar métricas"', async () => {
    guardar({ operacional: ['o10', 'o7'] })
    renderizarApp('/operacional?cadencia=semanal')
    const secao = await screen.findByRole('region', { name: 'Backlog' })
    const botao = within(secao).getByRole('button', { name: 'Mostrar métricas da seção Backlog' })
    expect(botao).toHaveAccessibleName('Mostrar métricas da seção Backlog')
    expect(botao).toHaveTextContent('Mostrar métricas da seção')
  })

  it('K510-CA-12: "Mostrar métricas da seção" leva o foco ao título do primeiro cartão restaurado', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o10', 'o7'] })
    renderizarApp('/operacional?cadencia=semanal')
    const secao = await screen.findByRole('region', { name: 'Backlog' })
    await u.click(within(secao).getByRole('button', { name: 'Mostrar métricas da seção Backlog' }))
    const primeiro = await screen.findByTestId('metrica-O10')
    await waitFor(() => expect(within(primeiro).getByRole('heading', { level: 3 })).toHaveFocus())
  })

  it('sem a chave, a métrica oculta não gera aviso de critério (decisão 42a)', async () => {
    guardar({ operacional: ['o9'] })
    renderizarApp('/operacional?cadencia=semanal')
    await screen.findByRole('region', { name: 'Backlog' })
    expect(screen.queryByTestId('avisos-criterio-ocultas')).not.toBeInTheDocument()
    expect(screen.queryByText(/Critério alterado em/)).toBeNull()
  })

  it('K510-CA-11: "Mostrar {codigo} nesta visita" do aviso de critério leva o foco ao título do cartão', async () => {
    vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada')
    const u = userEvent.setup()
    guardar({ operacional: ['o9'] })
    renderizarApp('/operacional?cadencia=semanal')
    const avisos = await screen.findByTestId('avisos-criterio-ocultas')
    const botao = within(avisos).getAllByRole('button', { name: /^Mostrar .+ nesta visita$/ })[0]
    const codigo = /Mostrar .+ \((\S+)\) nesta visita/.exec(botao?.textContent ?? '')?.[1] ?? ''
    await u.click(botao as HTMLElement)
    const cartao = await screen.findByTestId(`metrica-${codigo}`)
    await waitFor(() => expect(within(cartao).getByRole('heading', { level: 3 })).toHaveFocus())
  })
})

describe('K-516 recomendados do K-514 (UX A1 a A4, QA A1)', () => {
  const coarse = ['[@media(any-pointer:coarse)]:min-h-11', '[@media(any-pointer:coarse)]:min-w-11']

  it('A1 e A2 da UX: o Mostrar nesta visita da faixa leva o foco ao link "Ver {código}" do mesmo item e tem alvo de 44 px com toque', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o1', 'o2', 'bloqueados'] })
    renderizarApp('/operacional?cadencia=diaria')
    const faixa = await screen.findByTestId('faixa-atencao')
    await waitFor(() =>
      expect(within(faixa).queryByTestId('faixa-atencao-carregando')).not.toBeInTheDocument(),
    )
    const botao = within(faixa).getAllByRole('button', { name: /^Mostrar .+ nesta visita$/ })[0]
    expect(botao).toHaveClass(...coarse, 'alvo')
    const codigo = /Mostrar .+ \((\S+)\) nesta visita/.exec(botao?.textContent ?? '')?.[1] ?? ''
    await u.click(botao as HTMLElement)
    const ver = await within(faixa).findByRole('link', {
      name: new RegExp(`Ver .+ \\(${codigo}\\)$`),
    })
    await waitFor(() => expect(ver).toHaveFocus())
    // O cartão voltou, mas o foco não saltou para o título dele.
    expect(
      within(screen.getByTestId(`metrica-${codigo}`)).getByRole('heading', { level: 3 }),
    ).not.toHaveFocus()
  })

  it('A3 da UX: Mostrar nesta visita limpa o anúncio, para o mesmo "ocultar" ser lido de novo', async () => {
    vi.stubEnv('VITE_MARCAS_CRITERIO', 'ligada')
    const u = userEvent.setup()
    guardar({ operacional: ['o9'] })
    renderizarApp('/operacional?cadencia=semanal')
    await u.click(await screen.findByRole('button', { name: 'Ocultar esta métrica O3' }))
    expect(screen.getByTestId('anuncio-preferencias')).toHaveTextContent(
      'Tempo de ciclo (O3) oculta.',
    )
    const avisos = await screen.findByTestId('avisos-criterio-ocultas')
    // A base de simulação tem duas versões de critério que afetam o O9: há um aviso por versão, cada um com seu botão.
    // Qualquer um dos dois mostra o O9 nesta visita; o teste usa o do primeiro aviso do O9.
    const [botaoO9] = within(avisos).getAllByRole('button', {
      name: 'Mostrar Os três relógios do pedido (O9) nesta visita',
    })
    await u.click(botaoO9 as HTMLElement)
    await screen.findByTestId('metrica-O9')
    expect(screen.getByTestId('anuncio-preferencias')).toBeEmptyDOMElement()
  })

  it('A4 da UX: com marcadores escondidos e a seção esvaziada, o anúncio nomeia o botão da seção; com cartão na seção, a faixa', async () => {
    const u = userEvent.setup()
    window.localStorage.setItem('metricas-dspd:marcadores-ocultas:v1', 'esconder')
    guardar({ operacional: ['o10'] })
    renderizarApp('/operacional?cadencia=semanal')
    await screen.findByTestId('metrica-O7')
    await u.click(screen.getByRole('button', { name: 'Ocultar esta métrica O3' }))
    expect(screen.getByTestId('anuncio-preferencias').textContent).toMatch(
      /Use a faixa de métricas ocultas no topo do painel para voltar\.$/,
    )
    await u.click(screen.getByRole('button', { name: 'Ocultar esta métrica O7' }))
    const botao = within(await screen.findByTestId('secao-oculta')).getByRole('button')
    expect(screen.getByTestId('anuncio-preferencias').textContent).toMatch(
      new RegExp(`Use ${botao.textContent} para voltar\\.$`),
    )
    expect(screen.getByTestId('anuncio-preferencias')).not.toHaveTextContent('faixa de métricas')
  })

  it('A1 da QA (CA-8 pela tela): a seção esvazia com cartão visível em outra seção e o anúncio nomeia o botão da seção, não o marcador', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o10'] })
    renderizarApp('/operacional?cadencia=semanal')
    await u.click(await screen.findByRole('button', { name: 'Ocultar esta métrica O7' }))
    expect(await screen.findByTestId('secao-oculta')).toBeInTheDocument()
    expect(screen.getByTestId('metrica-O3')).toBeInTheDocument()
    expect(screen.queryByTestId('marcador-oculta-O7')).not.toBeInTheDocument()
    expect(screen.getByTestId('anuncio-preferencias').textContent).toMatch(
      /Use Mostrar métricas da seção para voltar\.$/,
    )
    expect(screen.getByTestId('anuncio-preferencias')).not.toHaveTextContent('no lugar do cartão')
  })
})

describe('K-539 A1 e A2 (decisão do dono de 22/11, P-112-RESTAURAR 10a)', () => {
  const CHAVE_MARC = 'metricas-dspd:marcadores-ocultas:v1'

  it('A1: o aviso dos marcadores escondidos leva às Preferências por um link', async () => {
    window.localStorage.setItem(CHAVE_MARC, 'esconder')
    guardar({ operacional: ['o3'] })
    renderizarApp('/operacional?cadencia=semanal')
    const faixa = await screen.findByTestId('faixa-ocultas')
    expect(within(faixa).getByRole('link', { name: 'Preferências' })).toHaveAttribute(
      'href',
      '/preferencias',
    )
  })

  it('A2: com só os marcadores escondidos e nenhuma métrica oculta, Restaurar padrão fica ativo e volta a mostrá-los', async () => {
    const u = userEvent.setup()
    window.localStorage.setItem(CHAVE_MARC, 'esconder')
    renderizarApp('/preferencias')
    const gatilho = await screen.findByRole('button', { name: 'Restaurar padrão' })
    expect(gatilho).toBeEnabled()
    await u.click(gatilho)
    expect(await screen.findByRole('dialog', { name: 'Restaurar o padrão?' })).toHaveTextContent(
      'Os marcadores das métricas ocultas voltam a ser mostrados.',
    )
    await u.click(await screen.findByRole('button', { name: 'Restaurar' }))
    expect(screen.getByRole('radio', { name: 'Mostrar marcadores (padrão)' })).toBeChecked()
    expect(window.localStorage.getItem(CHAVE_MARC)).toBe('mostrar')
    await u.click(
      await screen.findByRole('button', { name: 'Desfazer: voltar a esconder os marcadores' }),
    )
    expect(screen.getByRole('radio', { name: 'Esconder marcadores' })).toBeChecked()
    expect(window.localStorage.getItem(CHAVE_MARC)).toBe('esconder')
  })

  it('A3: o link direto a uma métrica oculta, com marcadores escondidos, leva o foco ao Mostrar todas da faixa', async () => {
    window.localStorage.setItem(CHAVE_MARC, 'esconder')
    guardar({ operacional: ['o3'] })
    renderizarApp('/operacional?cadencia=semanal#o3')
    const faixa = await screen.findByTestId('faixa-ocultas')
    await waitFor(() =>
      expect(within(faixa).getByRole('button', { name: 'Mostrar todas' })).toHaveFocus(),
    )
  })
})

describe('K-518 Restaurar padrão também volta a mostrar os marcadores (decisão do dono de 21/11)', () => {
  const CHAVE_MARC = 'metricas-dspd:marcadores-ocultas:v1'

  it('com marcadores escondidos: a confirmação avisa, o padrão volta a Mostrar, grava e o painel desenha o marcador', async () => {
    const u = userEvent.setup()
    window.localStorage.setItem(CHAVE_MARC, 'esconder')
    guardar({ operacional: ['o9'] })
    const { unmount } = renderizarApp('/preferencias')
    await u.click(await screen.findByRole('button', { name: 'Restaurar padrão' }))
    expect(await screen.findByRole('dialog', { name: 'Restaurar o padrão?' })).toHaveTextContent(
      'Os marcadores das métricas ocultas também voltam a ser mostrados.',
    )
    await u.click(await screen.findByRole('button', { name: 'Restaurar' }))
    expect(screen.getByRole('radio', { name: 'Mostrar marcadores (padrão)' })).toBeChecked()
    expect(window.localStorage.getItem(CHAVE_MARC)).toBe('mostrar')
    unmount()
    guardar({ operacional: ['o3'] })
    renderizarApp('/operacional?cadencia=semanal')
    expect(await screen.findByTestId('marcador-oculta-O3')).toBeInTheDocument()
  })

  it('o Desfazer devolve também a escolha Esconder de antes', async () => {
    const u = userEvent.setup()
    window.localStorage.setItem(CHAVE_MARC, 'esconder')
    guardar({ operacional: ['o9'] })
    renderizarApp('/preferencias')
    await u.click(await screen.findByRole('button', { name: 'Restaurar padrão' }))
    await u.click(await screen.findByRole('button', { name: 'Restaurar' }))
    await u.click(await screen.findByRole('button', { name: /^Desfazer/ }))
    expect(screen.getByRole('radio', { name: 'Esconder marcadores' })).toBeChecked()
    expect(window.localStorage.getItem(CHAVE_MARC)).toBe('esconder')
    expect(guardado().paineis.operacional?.ocultar).toEqual(['o9'])
  })

  it('com marcadores já mostrados: a confirmação não fala deles e nada é gravado para eles', async () => {
    const u = userEvent.setup()
    guardar({ operacional: ['o9'] })
    renderizarApp('/preferencias')
    await u.click(await screen.findByRole('button', { name: 'Restaurar padrão' }))
    expect(await screen.findByRole('dialog')).not.toHaveTextContent('marcadores')
    await u.click(await screen.findByRole('button', { name: 'Restaurar' }))
    expect(screen.getByRole('radio', { name: 'Mostrar marcadores (padrão)' })).toBeChecked()
    expect(window.localStorage.getItem(CHAVE_MARC)).toBeNull()
    await u.click(await screen.findByRole('button', { name: /^Desfazer/ }))
    expect(window.localStorage.getItem(CHAVE_MARC)).toBeNull()
  })
})
