import { render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { RouterProvider } from 'react-router'
import { cartoesDoPainel, type MarcacaoExibicao } from '@metricas-dspd/contratos'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { ProvedorExibicao } from '@/features/exibicao'
import { MockFonteExibicao } from '@/features/exibicao/MockFonteExibicao'
import { Provedores } from '@/app/App'
import { criarRoteadorMemoria } from '@/app/router'

/** F8a do 122: aba Preferências, os dois controles por métrica e o contador do núcleo (P3). A edição está em exibicao-edicao.test.tsx. */
const tatico = cartoesDoPainel('tatico').filter((c) => c.grupo !== 'percepcao')
const nucleo = tatico.filter((c) => c.grupo === 'nucleo')
const [a, b, c] = [nucleo[0]!, nucleo[1]!, nucleo[2]!]

const marcacao = (m: {
  lugar?: Record<string, 'painel' | 'complementares'>
  desabilitar?: string[]
}) =>
  ({
    versao: 2,
    revisao: 1,
    atualizadoEm: '2026-11-28T10:00:00.000Z',
    paineis: { tatico: { lugar: m.lugar ?? {}, desabilitar: m.desabilitar ?? [] } },
  }) as MarcacaoExibicao

function montar(exibicao: MarcacaoExibicao, prazoMs?: number) {
  return render(
    <Provedores fonte={new MockFonteMetricas({ latenciaMs: 0 })}>
      <ProvedorExibicao
        fonte={new MockFonteExibicao(exibicao)}
        armazenamento={{ getItem: () => null, setItem: () => undefined }}
        {...(prazoMs === undefined ? {} : { prazoMs })}
      >
        <RouterProvider router={criarRoteadorMemoria(['/preferencias'])} />
      </ProvedorExibicao>
    </Provedores>,
  )
}

const linha = (secao: HTMLElement, id: string) =>
  secao.querySelector(`[data-estado="${id}"]`)!.closest('li') as HTMLElement

afterEach(() => window.localStorage.clear())

describe('F8a: exibição para todos, estados e contadores', () => {
  it('mostra os 4 estados com a frase da UX e os controles de cada estado', async () => {
    montar(
      marcacao({
        lugar: { [b.id]: 'complementares', [c.id]: 'complementares' },
        desabilitar: [nucleo[2]!.id, nucleo[3]!.id],
      }),
    )
    const secao = await screen.findByTestId('exibicao-tatico')
    const frase = (id: string) => linha(secao, id).querySelector('p[id]')!.textContent
    expect(frase(a.id)).toBe('Aparece no painel.')
    expect(frase(b.id)).toBe('Aparece em Métricas complementares.')
    const base =
      'Desabilitada: não aparece no painel nem em Métricas complementares. Segue nas exportações, no Resumo e em Pede atenção.'
    expect(frase(c.id)).toBe(`${base} Ao habilitar, vai para Métricas complementares.`)
    expect(frase(nucleo[3]!.id)).toBe(base)
    const li = linha(secao, c.id)
    const hab = within(li).getByRole('checkbox', { name: 'Habilitada' })
    const comp = within(li).getByRole('checkbox', { name: 'Em Métricas complementares' })
    expect(hab).toBeEnabled()
    expect(hab).not.toBeChecked()
    expect(comp).toBeEnabled()
    expect(comp).toBeChecked()
    expect(comp).toHaveAccessibleDescription(/Desabilitada/)
  })

  it('o contador soma com a tela e diz quantas do núcleo estão desabilitadas', async () => {
    montar(marcacao({ lugar: { [b.id]: 'complementares' }, desabilitar: [a.id, c.id] }))
    const secao = await screen.findByTestId('exibicao-tatico')
    const n = tatico.length
    // Lugar do catálogo (complementares) mais a que subiu para "Métricas complementares" na marcação.
    const comp = tatico.filter((x) => x.grupo === 'complementar').length + 1
    expect(within(secao).getByTestId('exibicao-contador-tatico')).toHaveTextContent(
      `${n - 2} habilitadas de ${n} · ${n - 2 - comp} no painel · ${comp} em Métricas complementares · 2 desabilitadas`,
    )
    expect(within(secao).getByTestId('exibicao-nucleo-tatico')).toHaveTextContent(
      `2 de ${nucleo.length} métricas principais desabilitadas para todos.`,
    )
    const boxes = within(secao).getAllByRole('checkbox', { name: 'Habilitada' })
    expect(boxes.filter((x) => (x as HTMLInputElement).checked)).toHaveLength(n - 2)
  })

  it('o contador com uma desabilitada complementar e uma fora do núcleo', async () => {
    const compl = tatico.find((x) => x.grupo === 'complementar')!
    // Complementar do catálogo e fora do núcleo; a outra é do núcleo, movida para Métricas complementares.
    montar(marcacao({ lugar: { [b.id]: 'complementares' }, desabilitar: [compl.id, b.id] }))
    const secao = await screen.findByTestId('exibicao-tatico')
    const n = tatico.length
    const complCat = tatico.filter((x) => x.grupo === 'complementar').length
    // Habilitadas: n-2. Em complementares entre as habilitadas: as do catálogo menos a desabilitada.
    const emComp = complCat - 1
    expect(within(secao).getByTestId('exibicao-contador-tatico')).toHaveTextContent(
      `${n - 2} habilitadas de ${n} · ${n - 2 - emComp} no painel · ${emComp} em Métricas complementares · 2 desabilitadas`,
    )
    // Só a do núcleo conta no aviso: a complementar desabilitada não entra.
    expect(within(secao).getByTestId('exibicao-nucleo-tatico')).toHaveTextContent(
      `1 de ${nucleo.length} métricas principais desabilitada para todos.`,
    )
  })

  it('o painel no padrão fica recolhido', async () => {
    montar(marcacao({}))
    const secao = await screen.findByTestId('exibicao-tatico')
    expect(within(secao).getByTestId('exibicao-detalhes-tatico')).not.toHaveAttribute('open')
  })

  it('o painel com desabilitada abre os detalhes e o aviso leva ícone', async () => {
    montar(marcacao({ desabilitar: [a.id] }))
    const secao = await screen.findByTestId('exibicao-tatico')
    expect(within(secao).getByTestId('exibicao-detalhes-tatico')).toHaveAttribute('open')
    expect(
      within(secao).getByTestId('exibicao-nucleo-tatico').querySelector('svg, [aria-hidden]'),
    ).not.toBeNull()
  })

  it('sem desabilitadas não mostra o aviso do núcleo', async () => {
    montar(marcacao({}))
    await screen.findByTestId('exibicao-tatico')
    expect(screen.queryByTestId('exibicao-nucleo-tatico')).not.toBeInTheDocument()
    expect(screen.getByTestId('exibicao-contador-tatico')).toHaveTextContent('0 desabilitadas')
  })

  it('carregando: mostra o esqueleto até a marcação chegar', async () => {
    const pendente = () => new Promise<never>(() => undefined)
    const fonte = { tipo: 'mock', obter: pendente, gravar: pendente } as const
    render(
      <Provedores fonte={new MockFonteMetricas({ latenciaMs: 0 })}>
        <ProvedorExibicao
          fonte={fonte}
          armazenamento={{ getItem: () => null, setItem: () => undefined }}
          prazoMs={60_000}
        >
          <RouterProvider router={criarRoteadorMemoria(['/preferencias'])} />
        </ProvedorExibicao>
      </Provedores>,
    )
    expect(await screen.findByTestId('exibicao-carregando')).toBeInTheDocument()
    expect(screen.queryByTestId('exibicao-tatico')).not.toBeInTheDocument()
  })
})
