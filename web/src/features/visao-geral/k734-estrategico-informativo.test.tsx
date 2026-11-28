import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarApp } from '@/test/helpers'

type Ind = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
type Vg = { niveis: { nivel: string; indicadores: Ind[] }[]; alertas: Ind[] }

const periodo = { inicio: '2026-07-18', fim: '2026-10-09' }
const info = (codigo: string, valor: number | null, unidade: string, extra: Ind = {}): Ind => ({
  metrica: codigo,
  codigo,
  valor,
  de: null,
  base: { n: 30, unidade },
  status: 'sem-meta',
  informativo: true,
  amostra: null,
  periodo,
  ...extra,
})
const QUATRO = () => [
  info('E4', 12, 'projetos concluídos'),
  info('E9', 3, 'projetos aguardando início'),
  info('E5', 4, 'frentes concluídas'),
  info('E1', 40, 'projetos concluídos'),
]

async function abrir(ajuste: (r: Vg) => void) {
  renderizarApp('/', new FonteAjustada({ VISAO_GERAL: ajuste }))
  const c = await screen.findByTestId('nivel-estrategico')
  await waitFor(() => expect(within(c).getAllByRole('listitem').length).toBeGreaterThan(0))
  return c
}
const estrategico = (r: Vg) =>
  r.niveis.find((n) => n.nivel === 'estrategico') as Vg['niveis'][number]

// K-734 (decisão do dono de 27/11, a): o Estratégico mostra os quatro com dado real só como informação.
describe('Visão geral: Estratégico informativo (K-734)', () => {
  it('CA-8, CA-9, CA-18: lista os quatro, cada um com "Informativo" e o período por extenso', async () => {
    const c = await abrir((r) => {
      estrategico(r).indicadores = QUATRO()
    })
    for (const cod of ['E4', 'E9', 'E5', 'E1']) {
      const li = within(c).getByTestId(`indicador-${cod}`)
      expect(li).toHaveTextContent('Informativo')
      expect(li).toHaveTextContent('18/07/2026 a 09/10/2026')
      expect(li.querySelector('svg')).not.toBeNull()
    }
    expect(within(c).getAllByRole('listitem')).toHaveLength(4)
  })

  it('CA-10: sem Dentro, Fora, Atenção, seta nem cor de status nos informativos', async () => {
    const c = await abrir((r) => {
      estrategico(r).indicadores = QUATRO()
    })
    expect(c).not.toHaveTextContent(/Dentro da meta|Fora da meta|Atenção|Sem meta numérica/)
    expect(c.querySelectorAll('[data-status="dentro"],[data-status="fora"]')).toHaveLength(0)
    expect(c).not.toHaveTextContent(/[↑↓▲▼]/)
  })

  it('CA-11: o selo do nível diz "Só informação, sem meta"', async () => {
    const c = await abrir((r) => {
      estrategico(r).indicadores = QUATRO()
    })
    expect(c).toHaveTextContent('Só informação, sem meta')
  })

  it('CA-16: mostra a nota de que não há meta e que não compara equipes nem pessoas', async () => {
    const c = await abrir((r) => {
      estrategico(r).indicadores = QUATRO()
    })
    expect(c).toHaveTextContent(
      'Estes números são só informação: ainda não há meta combinada para eles. Não comparam equipes nem pessoas.',
    )
    expect(within(c).getByRole('link', { name: 'Abrir Estratégico' })).toBeInTheDocument()
  })

  it('CA-12: alerta que chegue de indicador informativo não entra em "O que pede atenção agora"', async () => {
    renderizarApp(
      '/',
      new FonteAjustada({
        VISAO_GERAL: (r: Vg) => {
          estrategico(r).indicadores = QUATRO()
          r.alertas = [
            {
              nivel: 'estrategico',
              metrica: 'E4',
              ancora: 'e4',
              codigo: 'E2_ABAIXO_60',
              valor: 10,
            },
          ]
        },
      }),
    )
    const faixa = await screen.findByTestId('faixa-atencao')
    await screen.findByTestId('nivel-estrategico')
    expect(within(faixa).queryByText(/Estratégico:/)).toBeNull()
  })

  it('CA-13: informativo insuficiente mostra "Amostra insuficiente", sem número e sem "Informativo"', async () => {
    const c = await abrir((r) => {
      estrategico(r).indicadores = [
        info('E4', 7, 'projetos concluídos', {
          status: 'insuficiente',
          amostra: { n: 7, minimo: 20 },
        }),
      ]
    })
    const li = within(c).getByTestId('indicador-E4')
    expect(li).toHaveTextContent('Amostra insuficiente')
    expect(li).not.toHaveTextContent('Informativo')
    expect(li).not.toHaveTextContent(/\b7\b/)
  })

  it('indicador informativo sem valor (amostra pequena do back) nunca mostra 0', async () => {
    const c = await abrir((r) => {
      estrategico(r).indicadores = [
        info('E5', null, 'frentes concluídas', { amostra: { n: 8, minimo: 20 } }),
      ]
    })
    const li = within(c).getByTestId('indicador-E5')
    expect(li).toHaveTextContent('Amostra insuficiente')
    expect(li).not.toHaveTextContent(/\b0\b/)
  })

  it('E9 se chama Projetos aguardando início, e a mediana fracionária do E5 não é arredondada', async () => {
    const c = await abrir((r) => {
      estrategico(r).indicadores = [
        info('E9', 3, 'projetos aguardando início'),
        info('E5', 2.5, 'frentes concluídas'),
      ]
    })
    expect(within(c).getByTestId('indicador-E9')).toHaveTextContent('Projetos aguardando início: 3')
    expect(within(c).getByTestId('indicador-E9')).not.toHaveTextContent('Portfólio')
    expect(within(c).getByTestId('indicador-E5')).toHaveTextContent('mediana de 2,5 concluídas')
  })

  it('valor nulo de informativo diz só Amostra insuficiente, sem selo de meta nem base', async () => {
    const c = await abrir((r) => {
      estrategico(r).indicadores = [info('E5', null, 'frentes concluídas')]
    })
    const li = within(c).getByTestId('indicador-E5')
    expect(li).toHaveTextContent('Amostra insuficiente')
    expect(li).not.toHaveTextContent(/Sem meta numérica|em 30/)
  })

  it('CA-14: sem indicador estratégico, diz que ainda não há dado e mantém o link, sem selo de meta', async () => {
    renderizarApp(
      '/',
      new FonteAjustada({
        VISAO_GERAL: (r: Vg) => {
          estrategico(r).indicadores = []
        },
      }),
    )
    const c = await screen.findByTestId('nivel-estrategico')
    await waitFor(() =>
      expect(c).toHaveTextContent('Ainda não há dado do Estratégico para mostrar aqui.'),
    )
    expect(within(c).getByRole('link', { name: 'Abrir Estratégico' })).toBeInTheDocument()
    expect(c).not.toHaveTextContent(/Amostra insuficiente|Sem meta numérica|Só informação/)
  })

  it('CA-15: só aparecem as linhas que o back enviou', async () => {
    const c = await abrir((r) => {
      estrategico(r).indicadores = [info('E4', 12, 'projetos concluídos')]
    })
    expect(within(c).getAllByRole('listitem')).toHaveLength(1)
    expect(within(c).queryByTestId('indicador-E1')).toBeNull()
  })

  it('CA-17: os outros níveis seguem com no máximo 3 indicadores e o selo de meta', async () => {
    renderizarApp(
      '/',
      new FonteAjustada({
        VISAO_GERAL: (r: Vg) => {
          for (const n of r.niveis)
            if (n.nivel === 'tatico') {
              const base = n.indicadores[0] as Ind
              n.indicadores = [1, 2, 3, 4].map((k) => ({
                ...base,
                codigo: `T${k}`,
                metrica: base.metrica,
              }))
            }
        },
      }),
    )
    const t = await screen.findByTestId('nivel-tatico')
    await waitFor(() => expect(within(t).getAllByRole('listitem').length).toBe(3))
    expect(t).not.toHaveTextContent('Só informação, sem meta')
  })
})
