import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { corpoSemDadoReal, type MetricaId } from '@metricas-dspd/contratos'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CHAVE_EXIBICAO, PRAZO_EXIBICAO_MS } from '@/features/exibicao'
import { limiteEspera } from '@/test/espera'
import { App } from './App'

/** F7c do 122: o App monta o ProvedorExibicao com a fonte HTTP real (ADR 0030); `fetch` falso, nível do App. */
const DE_HOJE = ['T2', 'T1', 'T5', 'T4', 'T3', 'T9', 'T7', 'EI-FL2']

const marcacao = (desabilitar: string[]) => ({
  versao: 2,
  revisao: 1,
  atualizadoEm: '2026-11-28T10:00:00.000Z',
  paineis: { tatico: { lugar: {}, desabilitar } },
})

const idsNaTela = () =>
  Array.from(document.querySelectorAll('[data-testid^="metrica-"]')).map((e) =>
    e.getAttribute('data-testid')!.replace('metrica-', ''),
  )

const urlDe = (e: RequestInfo | URL) =>
  typeof e === 'string' ? e : e instanceof URL ? e.href : e.url

/** `exibicao` decide a resposta de `GET /exibicao`; as métricas voltam sem dado real (cartão presente, sem número). */
function falsoFetch(exibicao: (url: string) => Promise<Response>) {
  const chamadas: string[] = []
  const f = vi.spyOn(globalThis, 'fetch').mockImplementation((e: RequestInfo | URL) => {
    const url = urlDe(e)
    chamadas.push(url)
    if (url.endsWith('/exibicao')) return exibicao(url)
    const m = /\/metricas\/([A-Za-z0-9-]+)/.exec(url)
    if (!m) return Promise.resolve(new Response('[]'))
    return Promise.resolve(
      new Response(JSON.stringify(corpoSemDadoReal(m[1] as MetricaId)), {
        headers: { 'content-type': 'application/json' },
      }),
    )
  })
  return { chamadas, f }
}

const json = (corpo: unknown) =>
  Promise.resolve(
    new Response(JSON.stringify(corpo), { headers: { 'content-type': 'application/json' } }),
  )

let observador: MutationObserver | null = null
beforeEach(() => {
  vi.stubEnv('VITE_FONTE', 'api')
  window.localStorage.clear()
  window.history.pushState({}, '', '/tatico')
})
afterEach(() => {
  observador?.disconnect()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  vi.useRealTimers()
  window.localStorage.clear()
})

describe('App monta o ProvedorExibicao (F7c do 122)', () => {
  it('O1 e O2: sem cópia local, nada pisca antes da resposta; a desabilitada não é consultada e segue na faixa', async () => {
    let responder: (r: Response) => void = () => undefined
    const { chamadas } = falsoFetch(() => new Promise<Response>((resolve) => (responder = resolve)))
    const vistos = new Set<string>()
    observador = new MutationObserver(() => idsNaTela().forEach((id) => vistos.add(id)))
    observador.observe(document.body, { childList: true, subtree: true })
    render(<App />)
    await waitFor(() => expect(chamadas.some((u) => u.endsWith('/api/v1/exibicao'))).toBe(true))
    await new Promise((r) => setTimeout(r, 100))
    expect(idsNaTela()).toEqual([])
    expect(vistos.size).toBe(0)

    act(() => {
      responder(
        new Response(JSON.stringify(marcacao(['t1'])), {
          headers: { 'content-type': 'application/json' },
        }),
      )
    })
    await screen.findByTestId('metrica-EI-FL2', {}, { timeout: limiteEspera(5000) })
    expect(idsNaTela()).toEqual(DE_HOJE.filter((id) => id !== 'T1'))
    expect(vistos.has('T1')).toBe(false)
    expect(chamadas.some((u) => /\/metricas\/T1\b/.test(u))).toBe(false)
    expect(await screen.findByTestId('faixa-desabilitadas')).toHaveTextContent(/T1/)
    // P2 = 2b: o Pede atenção segue montado e a exportação segue listando a T1 (a catalogada), mesmo sem o cartão na tela.
    expect(screen.getByTestId('faixa-atencao')).toBeInTheDocument()
    fireEvent.click(screen.getByTestId('botao-exportar'))
    const dialogo = await screen.findByTestId('dialogo-exportar')
    expect(
      within(dialogo)
        .getAllByRole('checkbox')
        .map((c) => c.closest('label')?.textContent),
    ).toEqual(expect.arrayContaining([expect.stringMatching(/T1/)]))
  })

  it.each([
    ['404', () => Promise.resolve(new Response('{}', { status: 404 }))],
    ['erro de rede', () => Promise.reject(new TypeError('Failed to fetch'))],
    [
      'HTML do fallback da SPA',
      () =>
        Promise.resolve(
          new Response('<!doctype html><html></html>', {
            headers: { 'content-type': 'text/html' },
          }),
        ),
    ],
  ])('O3: rota fora (%s) cai no padrão sem esperar o prazo', async (_nome, resposta) => {
    falsoFetch(resposta)
    render(<App />)
    await screen.findByTestId('metrica-EI-FL2', {}, { timeout: 1000 })
    expect(idsNaTela()).toEqual(DE_HOJE)
    expect(screen.queryByTestId('faixa-desabilitadas')).toBeNull()
  })

  it('O3: com a rota pendurada, resolve no padrão em até 1,5 s', async () => {
    falsoFetch(() => new Promise<Response>(() => undefined))
    // O prazo é de 1,5 s: o relógio é adiantado só para esse temporizador, o resto corre normal.
    const prazos: unknown[] = []
    const real = globalThis.setTimeout
    vi.spyOn(globalThis, 'setTimeout').mockImplementation(((fn: () => void, ms?: number) => {
      if (ms === PRAZO_EXIBICAO_MS) prazos.push(ms)
      return real(fn, ms === PRAZO_EXIBICAO_MS ? 0 : ms)
    }) as typeof setTimeout)
    render(<App />)
    await screen.findByTestId('metrica-EI-FL2', {}, { timeout: limiteEspera(5000) })
    expect(idsNaTela()).toEqual(DE_HOJE)
    expect(prazos).toHaveLength(1)
  })

  it('com cópia local, desenha na hora e a marcação nova só vale na próxima carga', async () => {
    window.localStorage.setItem(CHAVE_EXIBICAO, JSON.stringify(marcacao(['t1'])))
    falsoFetch(() => json(marcacao([])))
    render(<App />)
    await screen.findByTestId('metrica-EI-FL2', {}, { timeout: limiteEspera(5000) })
    expect(idsNaTela()).not.toContain('T1')
    await waitFor(() => expect(window.localStorage.getItem(CHAVE_EXIBICAO)).not.toContain('t1'))
    expect(idsNaTela()).not.toContain('T1')
  })
})
