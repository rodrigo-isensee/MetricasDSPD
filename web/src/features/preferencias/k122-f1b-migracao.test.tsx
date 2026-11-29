import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { CHAVE_PREFERENCIAS } from '@metricas-dspd/contratos'
import { fonteDeTeste, renderizarApp } from '@/test/helpers'
import { CHAVE_AVISO_MIGRACAO } from './fonte'

// Pedido 122, F1b (P-122-F, decisão do dono P5 = 5a): a v1 do navegador não decide mais o que fica habilitado.

const V1_COM_OCULTA = JSON.stringify({
  versao: 1,
  paineis: { operacional: { ocultar: ['o3'] } },
  atualizadoEm: '2026-10-10T00:00:00.000Z',
})
const ROTA = '/operacional?cadencia=semanal'
const AVISO = 'aviso-migracao-v1'

afterEach(() => window.localStorage.clear())

describe('F1b: migração da preferência v1 com aviso uma vez', () => {
  it('v1 que ocultava: a métrica aparece, o aviso fala uma vez e a v1 continua guardada', async () => {
    window.localStorage.setItem(CHAVE_PREFERENCIAS, V1_COM_OCULTA)
    renderizarApp(ROTA)
    expect(await screen.findByTestId('metrica-O3')).toBeVisible()
    expect(screen.queryByTestId('marcador-oculta-O3')).toBeNull()
    expect(await screen.findByTestId(AVISO)).toHaveTextContent(
      'Suas escolhas antigas não valem mais. Agora a escolha vale para todos e é feita com o código de edição',
    )
    expect(window.localStorage.getItem(CHAVE_PREFERENCIAS)).toBe(V1_COM_OCULTA)
  })

  it('v1 que ocultava uma métrica do núcleo: o cartão fica visível e pede os seus dados ao servidor', async () => {
    window.localStorage.setItem(CHAVE_PREFERENCIAS, V1_COM_OCULTA)
    const chamadas: string[] = []
    const fonte = Object.create(fonteDeTeste, {
      obter: {
        value: (id: string, ...r: unknown[]) => {
          chamadas.push(id)
          return (fonteDeTeste.obter as (...a: unknown[]) => Promise<unknown>).call(
            fonteDeTeste,
            id,
            ...r,
          )
        },
      },
    }) as typeof fonteDeTeste
    renderizarApp(ROTA, fonte)
    expect(await screen.findByTestId('metrica-O3')).toBeVisible()
    await waitFor(() => expect(chamadas).toContain('O3'))
    expect(screen.queryByTestId('marcador-oculta-O3')).toBeNull()
  })

  it('fechado o aviso, não volta na próxima carga e a v1 segue intacta', async () => {
    window.localStorage.setItem(CHAVE_PREFERENCIAS, V1_COM_OCULTA)
    const a = renderizarApp(ROTA)
    await userEvent.setup().click(await screen.findByRole('button', { name: 'Entendi' }))
    expect(screen.queryByTestId(AVISO)).toBeNull()
    expect(window.localStorage.getItem(CHAVE_AVISO_MIGRACAO)).not.toBeNull()
    a.unmount()

    renderizarApp(ROTA)
    expect(await screen.findByTestId('metrica-O3')).toBeVisible()
    await waitFor(() => expect(screen.queryByTestId(AVISO)).toBeNull())
    expect(window.localStorage.getItem(CHAVE_PREFERENCIAS)).toBe(V1_COM_OCULTA)
  })

  it('sem v1, ou com v1 que não ocultava nada: nenhum aviso', async () => {
    const a = renderizarApp(ROTA)
    await screen.findByTestId('metrica-O3')
    expect(screen.queryByTestId(AVISO)).toBeNull()
    a.unmount()

    window.localStorage.setItem(
      CHAVE_PREFERENCIAS,
      JSON.stringify({ versao: 1, paineis: { operacional: { ocultar: [] } }, atualizadoEm: 'x' }),
    )
    renderizarApp(ROTA)
    await screen.findByTestId('metrica-O3')
    expect(screen.queryByTestId(AVISO)).toBeNull()
  })

  it('a pessoa que ajusta na tela não regrava a v1 guardada', async () => {
    window.localStorage.setItem(CHAVE_PREFERENCIAS, V1_COM_OCULTA)
    renderizarApp(ROTA)
    const u = userEvent.setup()
    await screen.findByTestId('metrica-O3')
    await u.click(screen.getAllByRole('button', { name: /Ocultar/ })[0]!)
    expect(window.localStorage.getItem(CHAVE_PREFERENCIAS)).toBe(V1_COM_OCULTA)
  })
})
