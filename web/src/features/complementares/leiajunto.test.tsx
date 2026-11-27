import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CATALOGO_CARTOES, cartaoPorIdGlobal } from '@metricas-dspd/contratos'
import { ContextoPreferenciasPainel, type PreferenciasPainel } from '@/components/ui'
import { renderizarApp, renderizarCartao } from '@/test/helpers'
import { LeiaJunto } from './LeiaJunto'

vi.setConfig({ testTimeout: 60000 })

const URL_DO_PAINEL = {
  operacional: '/operacional?cadencia=semanal',
  tatico: '/tatico',
  estrategico: '/estrategico',
  sustentacao: '/operacional?cadencia=sustentacao',
} as const

const comPares = CATALOGO_CARTOES.filter(
  (c) =>
    c.grupo === 'nucleo' &&
    (c.leiaJunto ?? []).some((x) => cartaoPorIdGlobal(x)?.grupo === 'complementar'),
)

describe('Leia junto em todos os cartões do núcleo que têm complementares', () => {
  it.each(['operacional', 'tatico', 'estrategico', 'sustentacao'] as const)(
    '%s: cada cartão mostra os links para os seus complementares',
    async (painel) => {
      renderizarApp(URL_DO_PAINEL[painel])
      const doPainel = comPares.filter((c) => c.painel === painel && c.secao !== 'diaria')
      expect(doPainel.length).toBeGreaterThan(0)
      for (const c of doPainel) {
        const leia = await screen.findByTestId(`leia-junto-${c.id}`)
        const esperado = (c.leiaJunto ?? [])
          .map((x) => cartaoPorIdGlobal(x))
          .filter((x) => x?.grupo === 'complementar' || x?.grupo === 'percepcao')
          .map(
            (x) =>
              `${x?.codigo} ${x?.rotulo}${
                painel === 'operacional' && x?.painel === 'sustentacao'
                  ? ' · visão Sustentação, fonte Acelerato'
                  : ''
              }`,
          )
        expect(
          within(leia)
            .getAllByRole('link')
            .map((a) => a.textContent),
        ).toEqual(esperado)
      }
    },
  )

  it('operacional, visão diária: Bloqueados agora leva ao T10 do Tático e ao O19; O1 leva ao O20', async () => {
    renderizarApp('/operacional?cadencia=diaria')
    const leia = await screen.findByTestId('leia-junto-bloqueados')
    expect(
      within(leia)
        .getAllByRole('link')
        .map((a) => a.textContent),
    ).toEqual(['T10 Tempo de terceiros', 'O19 Bloqueios por causa'])
    const leiaO1 = await screen.findByTestId('leia-junto-o1')
    expect(
      within(leiaO1)
        .getAllByRole('link')
        .map((a) => a.textContent),
    ).toEqual(['O20 Fluxo cumulativo'])
  })

  it('operacional, visão diária: O19 e O20 só existem na semanal, então o link navega para lá e foca o cartão', async () => {
    const u = userEvent.setup()
    const r = renderizarApp('/operacional?cadencia=diaria')
    const leia = await screen.findByTestId('leia-junto-bloqueados')
    await u.click(within(leia).getByRole('link', { name: /O19/ }))
    expect(r.roteador.state.location.search).toContain('cadencia=semanal')
    expect(r.roteador.state.location.hash).toBe('#o19')
    const cartao = await screen.findByTestId('metrica-O19')
    expect(screen.getByTestId<HTMLDetailsElement>('mais-metricas').open).toBe(true)
    await waitFor(() => expect(within(cartao).getByRole('heading', { level: 3 })).toHaveFocus())
  })

  it('operacional, visão diária: o O1 leva ao O20 na semanal', async () => {
    const u = userEvent.setup()
    const r = renderizarApp('/operacional?cadencia=diaria')
    const leia = await screen.findByTestId('leia-junto-o1')
    await u.click(within(leia).getByRole('link', { name: /O20/ }))
    expect(r.roteador.state.location.search).toContain('cadencia=semanal')
    expect(r.roteador.state.location.hash).toBe('#o20')
    expect(await screen.findByTestId('metrica-O20')).toBeInTheDocument()
  })

  it('os links do núcleo alcançam as 35 complementares (em cadeia)', () => {
    const alcancadas = new Set<string>()
    const fila = comPares.flatMap((c) => c.leiaJunto ?? [])
    for (let id = fila.pop(); id; id = fila.pop()) {
      if (alcancadas.has(id)) continue
      alcancadas.add(id)
      fila.push(...(cartaoPorIdGlobal(id)?.leiaJunto ?? []))
    }
    const compl = CATALOGO_CARTOES.filter((c) => c.grupo === 'complementar').map((c) => c.id)
    expect(compl).toHaveLength(35)
    // O21 não tem origem na especificação de UX (CA-15 o liga pela página Métricas).
    expect(compl.filter((id) => !alcancadas.has(id))).toEqual(['o21'])
  })

  it('T5 leva ao O14 no painel Operacional: abre a seção, foca o cartão e mantém o hash na URL', async () => {
    const u = userEvent.setup()
    const { roteador } = renderizarApp('/tatico')
    const leia = await screen.findByTestId('leia-junto-t5')
    const link = within(leia).getByRole('link', { name: /O14 .*painel Operacional/ })
    expect(link).toHaveAttribute('href', '/operacional?cadencia=semanal#o14')
    await u.click(link)
    const cartao = await screen.findByTestId('metrica-O14')
    expect(roteador.state.location.pathname).toBe('/operacional')
    expect(roteador.state.location.hash).toBe('#o14')
    expect(screen.getByTestId<HTMLDetailsElement>('mais-metricas').open).toBe(true)
    await waitFor(() => expect(within(cartao).getByRole('heading', { level: 3 })).toHaveFocus())
  })

  it('O15 leva ao O27 no mesmo painel e T9 leva ao E5 no Estratégico', async () => {
    const u = userEvent.setup()
    const a = renderizarApp('/operacional?cadencia=semanal')
    const leia = await screen.findByTestId('leia-junto-o15')
    const link27 = within(leia).getByRole('link', { name: /O27 .*deste painel/ })
    expect(link27).toHaveTextContent('O27 Causa raiz dos bugs')
    expect(within(leia).queryByRole('link', { name: /O17/ })).not.toBeInTheDocument()
    expect(link27).toHaveAttribute('href', '/operacional?cadencia=semanal#o27')
    await u.click(link27)
    expect(await screen.findByTestId('metrica-O27')).toBeInTheDocument()
    expect(screen.getByTestId<HTMLDetailsElement>('mais-metricas').open).toBe(true)
    await waitFor(() =>
      expect(
        within(screen.getByTestId('metrica-O27')).getByRole('heading', {
          level: 3,
          name: /Causa raiz dos bugs/,
        }),
      ).toHaveFocus(),
    )
    a.unmount()
    const b = renderizarApp('/tatico')
    const leia9 = await screen.findByTestId('leia-junto-t9')
    await u.click(within(leia9).getByRole('link', { name: /E5 .*painel Estratégico/ }))
    expect(await screen.findByTestId('metrica-E5')).toBeInTheDocument()
    expect(b.roteador.state.location.pathname).toBe('/estrategico')
  })

  it('o link some quando o destino está oculto', async () => {
    window.localStorage.setItem(
      'metricas-dspd:preferencias:v1',
      JSON.stringify({
        versao: 1,
        paineis: { operacional: { ocultar: ['o27'] } },
        atualizadoEm: '2026-10-10T00:00:00.000Z',
      }),
    )
    renderizarApp('/operacional?cadencia=semanal')
    const leia = await screen.findByTestId('leia-junto-o15')
    expect(within(leia).queryByRole('link', { name: /O27/ })).not.toBeInTheDocument()
    expect(within(leia).getAllByRole('link')).toHaveLength(2)
  })

  it('um par de outra visão diz a visão e a fonte, e o link leva à Sustentação (nenhum cartão do núcleo aponta para lá hoje)', async () => {
    const u = userEvent.setup()
    const o15 = CATALOGO_CARTOES.find((c) => c.id === 'o15')
    const painel = {
      painel: 'operacional',
      cartoes: [{ ...o15, leiaJunto: ['o17'] }],
      estaOculto: () => false,
      irParaComplementar: () => undefined,
    } as unknown as PreferenciasPainel
    const a = renderizarCartao(
      <ContextoPreferenciasPainel.Provider value={painel}>
        <LeiaJunto id="o15" />
      </ContextoPreferenciasPainel.Provider>,
      { url: '/operacional?cadencia=semanal' },
    )
    const link = await screen.findByRole('link', {
      name: /O17 .*visão Sustentação, fonte Acelerato/,
    })
    expect(link).toHaveTextContent(
      'O17 Defeitos por causa raiz e sistema · visão Sustentação, fonte Acelerato',
    )
    expect(link).toHaveAccessibleName(
      /^O17 Defeitos por causa raiz e sistema · visão Sustentação, fonte Acelerato\. Abre Mais métricas da visão Sustentação\.$/,
    )
    expect(link).toHaveAttribute('href', '/operacional?cadencia=sustentacao#o17')
    await u.click(link)
    expect(a.roteador.state.location.search).toContain('cadencia=sustentacao')
    expect(a.roteador.state.location.hash).toBe('#o17')
  })
})

describe('K-687: o Leia junto leva o recorte de filtros atual', () => {
  it('Bloqueados agora (Diária, Plataformas): os links do O19 e do T10 mantêm o setor', async () => {
    renderizarApp('/operacional?cadencia=diaria&setor=plataformas')
    const leia = await screen.findByTestId('leia-junto-bloqueados')
    const o19 = within(leia).getByRole('link', { name: /O19/ })
    expect(o19.getAttribute('href')).toBe('/operacional?cadencia=semanal&setor=plataformas#o19')
    const t10 = within(leia).getByRole('link', { name: /T10/ })
    expect(t10.getAttribute('href')).toBe('/tatico?setor=plataformas#t10')
  })
})
