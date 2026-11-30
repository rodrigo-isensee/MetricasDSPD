import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { cartoesDoPainel, type MarcacaoExibicao } from '@metricas-dspd/contratos'
import { Provedores } from '@/app/App'
import { criarRoteadorMemoria } from '@/app/router'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { ProvedorExibicao } from '@/features/exibicao'
import { MockFonteExibicao } from '@/features/exibicao/MockFonteExibicao'
import { fmtData } from '@/lib/formatar'

/** F7b do 122: faixa do topo "desabilitadas para todos" (P3, P-122-S1), contadores e hash pelo lugar e pela habilitada. */
const CHAVE_MARCADORES = 'metricas-dspd:marcadores-ocultas:v1'
const DESDE = '2026-11-28T10:00:00.000Z'

const nucleo = cartoesDoPainel('tatico').filter((c) => c.grupo === 'nucleo').length
const complementares = cartoesDoPainel('tatico').filter((c) => c.grupo === 'complementar').length

const marcacao = (
  tatico: { lugar?: Record<string, 'painel' | 'complementares'>; desabilitar?: string[] },
  atualizadoEm: string | null = DESDE,
): MarcacaoExibicao => ({
  versao: 2,
  revisao: 1,
  atualizadoEm,
  paineis: { tatico: { lugar: tatico.lugar ?? {}, desabilitar: tatico.desabilitar ?? [] } },
})

function montar(exibicao: MarcacaoExibicao, url = '/tatico') {
  const roteador = criarRoteadorMemoria([url])
  return render(
    <Provedores fonte={new MockFonteMetricas({ latenciaMs: 0 })}>
      <ProvedorExibicao
        fonte={new MockFonteExibicao(exibicao)}
        armazenamento={{ getItem: () => null, setItem: () => undefined }}
      >
        <RouterProvider router={roteador} />
      </ProvedorExibicao>
    </Provedores>,
  )
}

afterEach(() => window.localStorage.clear())

describe('Faixa do topo "desabilitadas para todos" (P3 = 3a, P-122-S1 = a)', () => {
  it('diz quantas estão desabilitadas, quais, desde quando e quantas são do núcleo', async () => {
    montar(marcacao({ desabilitar: ['t2', 't10'] }))
    const faixa = await screen.findByTestId('faixa-desabilitadas')
    expect(faixa).toHaveTextContent(`Desabilitadas para todos desde ${fmtData(DESDE)}: 2 métricas.`)
    // UX A1 a A4: região nomeada, nomes em lista, frase de que não é falha.
    expect(screen.getByRole('region', { name: 'Desabilitadas para todos' })).toBe(faixa)
    const itens = within(within(faixa).getByRole('list')).getAllByRole('listitem')
    expect(itens).toHaveLength(2)
    expect(itens[0]).toHaveTextContent(/T2/)
    expect(itens[1]).toHaveTextContent(/T10/)
    expect(faixa).toHaveTextContent('Quem administra o painel as desligou; não é uma falha.')
    expect(within(faixa).getByTestId('faixa-desabilitadas-nucleo')).toHaveTextContent(
      `1 de ${nucleo} métricas principais desabilitadas`,
    )
  })

  it('uma só métrica fica no singular; sem registro de data não inventa "desde"', async () => {
    montar(marcacao({ desabilitar: ['t10'] }, null))
    const faixa = await screen.findByTestId('faixa-desabilitadas')
    expect(faixa).toHaveTextContent('Desabilitadas para todos: 1 métrica.')
    expect(faixa).not.toHaveTextContent('desde')
    expect(screen.queryByTestId('faixa-desabilitadas-nucleo')).toBeNull()
  })

  it('o núcleo inteiro desabilitado não trava: a faixa diz "N de N métricas principais"', async () => {
    const ids = cartoesDoPainel('tatico')
      .filter((c) => c.grupo === 'nucleo')
      .map((c) => c.id)
    montar(marcacao({ desabilitar: ids }))
    const faixa = await screen.findByTestId('faixa-desabilitadas')
    expect(within(faixa).getByTestId('faixa-desabilitadas-nucleo')).toHaveTextContent(
      `${nucleo} de ${nucleo} métricas principais desabilitadas`,
    )
  })

  it('com os marcadores escondidos a faixa continua na tela', async () => {
    window.localStorage.setItem(CHAVE_MARCADORES, 'esconder')
    montar(marcacao({ desabilitar: ['t2'] }))
    expect(await screen.findByTestId('faixa-desabilitadas')).toBeVisible()
  })

  it('sem nada desabilitado não há faixa', async () => {
    montar(marcacao({}))
    await screen.findByTestId('metrica-T2')
    expect(screen.queryByTestId('faixa-desabilitadas')).toBeNull()
  })
})

describe('Contadores pelo lugar e pela habilitada', () => {
  it('a faixa da pessoa conta o painel e "Mais métricas" pelo lugar efetivo, sem a desabilitada', async () => {
    // t7 (núcleo) posta nos complementares; t2 e t10 desabilitadas; t3 oculta pela pessoa.
    montar(marcacao({ lugar: { t7: 'complementares' }, desabilitar: ['t2', 't10'] }))
    // F1b (P5 = 5a): a v1 do navegador não vale mais; a pessoa oculta pelo botão, nesta visita.
    await userEvent.click(await screen.findByRole('button', { name: /Ocultar esta métrica T3/ }))
    const faixa = await screen.findByTestId('faixa-ocultas')
    expect(within(faixa).getByTestId('faixa-visiveis')).toHaveTextContent(
      `${nucleo - 1 - 2} de ${nucleo - 1} no painel e ${complementares + 1 - 1} de ${complementares + 1} em Mais métricas visíveis`,
    )
  })

  it('o botão Métricas segue o lugar: o núcleo posto nos complementares sai do primeiro número', async () => {
    montar(marcacao({ lugar: { t7: 'complementares' } }))
    const botao = await screen.findByTestId('botao-metricas')
    await waitFor(() =>
      expect(botao).toHaveTextContent(
        `Métricas: ${nucleo - 1} de ${nucleo - 1} (+${complementares + 1} complementares)`,
      ),
    )
  })

  it('a aba Preferências conta pela marcação e diz quantas estão desabilitadas para todos', async () => {
    montar(
      marcacao({ lugar: { t7: 'complementares' }, desabilitar: ['t2', 't10'] }),
      '/preferencias',
    )
    const contador = await screen.findByTestId('contador-tatico')
    await waitFor(() =>
      expect(contador).toHaveTextContent(
        `${nucleo - 1 - 1} de ${nucleo - 1} no painel e ${complementares + 1 - 1} de ${complementares + 1} em Mais métricas visíveis`,
      ),
    )
    expect(contador).toHaveTextContent(
      `2 desabilitadas para todos (1 de ${nucleo} métricas principais)`,
    )
    expect(screen.getByTestId('ajuda-oculta-x-desabilitada')).toHaveTextContent(
      'Oculta por você: só você deixou de ver',
    )
  })
})

describe('Mensagem ao ocultar conta pelo lugar (review A1)', () => {
  it('um núcleo posto em Mais métricas diz "em Mais métricas", não "complementares"', async () => {
    montar(marcacao({ lugar: { t7: 'complementares' } }), '/tatico#t7')
    const mais = await screen.findByTestId('mais-metricas')
    await waitFor(() => expect(mais).toHaveAttribute('open'))
    await userEvent.click(
      await within(mais).findByRole('button', { name: /Ocultar esta métrica T7/ }),
    )
    expect(screen.getByTestId('anuncio-preferencias')).toHaveTextContent(
      `(T7) oculta. ${complementares + 1 - 1} de ${complementares + 1} em Mais métricas visíveis.`,
    )
    expect(screen.getByTestId('anuncio-preferencias')).not.toHaveTextContent('complementares')
  })
})

describe('Hash pelo lugar (link do Pede atenção e do catálogo)', () => {
  it('#id de um núcleo posto nos complementares abre "Mais métricas" e leva ao cartão', async () => {
    montar(marcacao({ lugar: { t7: 'complementares' } }), '/tatico#t7')
    const mais = await screen.findByTestId('mais-metricas')
    await waitFor(() => expect(mais).toHaveAttribute('open'))
    expect(await within(mais).findByTestId('metrica-T7')).toBeInTheDocument()
  })

  it('#id de uma complementar posta no painel não abre "Mais métricas"', async () => {
    montar(marcacao({ lugar: { t11: 'painel' } }), '/tatico#t11')
    expect(await screen.findByTestId('metrica-T11')).toBeInTheDocument()
    expect(screen.getByTestId('mais-metricas')).not.toHaveAttribute('open')
  })

  it('#o2 com o O2 posto em Mais métricas leva à Semanal e abre a seção (review A3)', async () => {
    const m: MarcacaoExibicao = {
      versao: 2,
      revisao: 1,
      atualizadoEm: DESDE,
      paineis: { operacional: { lugar: { o2: 'complementares' }, desabilitar: [] } },
    }
    montar(m, '/operacional#o2')
    const mais = await screen.findByTestId('mais-metricas')
    await waitFor(() => expect(mais).toHaveAttribute('open'))
    expect(await within(mais).findByTestId('metrica-O2')).toBeInTheDocument()
  })

  it('#compl-secao de um núcleo posto nos complementares abre a seção', async () => {
    const t7 = cartoesDoPainel('tatico').find((c) => c.id === 't7')
    montar(marcacao({ lugar: { t7: 'complementares' } }), `/tatico#compl-${t7?.secao}`)
    const mais = await screen.findByTestId('mais-metricas')
    await waitFor(() => expect(mais).toHaveAttribute('open'))
  })
})

describe('Link para uma métrica desabilitada (nota da UX do F7a)', () => {
  it('o destino avisa mesmo com os marcadores escondidos, e "Mostrar nesta visita" monta o cartão', async () => {
    window.localStorage.setItem(CHAVE_MARCADORES, 'esconder')
    montar(marcacao({ desabilitar: ['t2'] }), '/tatico#t2')
    const aviso = await screen.findByTestId('aviso-destino-desabilitada')
    expect(aviso).toHaveTextContent(
      new RegExp(
        `T2.*está desabilitada para todos desde ${fmtData(DESDE)} e não aparece no painel\\. Isso não é um erro\\.`,
      ),
    )
    expect(screen.queryByTestId('metrica-T2')).toBeNull()
    await userEvent.click(
      within(aviso).getByRole('button', { name: /^Mostrar nesta visita: .*T2/ }),
    )
    expect(await screen.findByTestId('metrica-T2')).toBeInTheDocument()
    expect(screen.queryByTestId('aviso-destino-desabilitada')).toBeNull()
  })

  it('um link para métrica habilitada não mostra aviso', async () => {
    montar(marcacao({ desabilitar: ['t2'] }), '/tatico#t1')
    await screen.findByTestId('metrica-T1')
    expect(screen.queryByTestId('aviso-destino-desabilitada')).toBeNull()
  })
})
