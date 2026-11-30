import { cleanup, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { FILTROS_FLUXO, FonteAjustada, JANELA } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoT10, CartaoT11, CartaoT12, CartaoT13, CartaoT14 } from './taticas'

vi.setConfig({ testTimeout: 60000 })

// K-658 L6 (decisão 11a): de 1 a 19 o valor do servidor aparece com "amostra pequena" e o n; nada é calculado no front.
const pequena = (n: number, valor: unknown) => ({
  status: 'insuficiente',
  n,
  minimo: 20,
  valor,
  janela: JANELA,
})
const P = { p50: 3, p85: 6, p95: 8 }

async function abrir(
  codigo: string,
  el: React.ReactElement,
  fonte: MockFonteMetricas,
  id = codigo,
) {
  renderizarCartao(el, { fonte })
  const c = await screen.findByTestId(`metrica-${id}`)
  await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'), { timeout: 40000 })
  return c
}

describe('K-658 L6: táticas complementares com 1 a 19', () => {
  it('T10: P50, P85 e P95 do servidor com o selo e o n; sem "menos de 20"', async () => {
    const fonte = new FonteAjustada({
      T10: (r: never) => {
        const d = r as { esperaFornecedores?: unknown }
        d.esperaFornecedores = { bloqueios: 7, diasUteis: 9, duracao: pequena(7, P) }
      },
    })
    const c = await abrir('T10', <CartaoT10 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(c).getByTestId('tabela-T10')).toHaveTextContent(
      'P50 3 · P85 6 · P95 8 dias úteis',
    )
    expect(within(c).getByTestId('leitura-T10')).toHaveTextContent(
      'a espera durou até 6 dias úteis, amostra pequena.',
    )
    expect(within(c).getByTestId('selo-amostra-pequena')).toHaveTextContent('7 bloqueios')
    expect(within(c).getByTestId('tabela-T10').textContent).not.toMatch(/menos de 20/)
  })

  it('T11: média e anos dos irmãos com o selo e o n; o mapa mostra o valor do mês', async () => {
    const fonte = new FonteAjustada({
      T11: (r: never) => {
        const d = r as Record<string, unknown>
        const mes = { mes: 1, entradas: 4, emAndamento: false }
        Object.assign(d, { anos: [], mediaMensal: null })
        d.anosAmostraPequena = { n: 6, valor: [{ ano: 2026, meses: [mes] }] }
        d.mediaMensalAmostraPequena = { n: 6, valor: 2.5 }
      },
    })
    const c = await abrir('T11', <CartaoT11 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(c).getByTestId('selo-amostra-pequena')).toHaveTextContent('6 pedidos')
    expect(within(c).getByTestId('tabela-T11')).toHaveTextContent(/2026\s*4/)
    expect(within(c).getByTestId('leitura-T11')).toHaveTextContent(
      '2,5 pedidos por mês (amostra pequena)',
    )
  })

  it('T12: área com 1 a 19 mostra o percentual do servidor, o "k de n" e "amostra pequena"', async () => {
    const fonte = new FonteAjustada({
      T12: (r: never) => {
        const d = r as { areas: { taxa: unknown }[] }
        d.areas[0]!.taxa = { status: 'insuficiente', k: 3, n: 8, minimo: 20, pct: 37.5 }
      },
    })
    const c = await abrir('T12', <CartaoT12 filtros={FILTROS_FLUXO} />, fonte)
    const itens = within(within(c).getByTestId('t12-areas')).getAllByRole('listitem')
    expect(itens[0]).toHaveTextContent('37,5% (3 de 8, amostra pequena) com ida e volta')
  })

  it('T13: o par com × sem aparece com valor e um selo por grupo pequeno', async () => {
    const fonte = new FonteAjustada({
      T13: (r: never) => {
        const d = r as { porGranularidade: { comparacoes: { com: unknown }[] }[] }
        d.porGranularidade[0]!.comparacoes[0]!.com = pequena(7, P)
      },
    })
    const c = await abrir('T13', <CartaoT13 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(c).getByTestId('tabela-T13')).toHaveTextContent(/Com dependência\s*7\s*3\s*6/)
    expect(within(c).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      'grupo com dependência: 7 entregas',
    )
  })

  it('T13: com um grupo de 1 a 19 e o outro sem valor, o aviso nomeia só o grupo sem valor', async () => {
    const vazio = { status: 'insuficiente', n: 0, minimo: 20, janela: JANELA }
    const caso = async (com: unknown, sem: unknown) => {
      const fonte = new FonteAjustada({
        T13: (r: never) => {
          const d = r as {
            porGranularidade: { comparacoes: Record<string, unknown>[] }[]
          }
          Object.assign(d.porGranularidade[0]!.comparacoes[0]!, {
            com,
            sem,
            grupoAbaixoDoMinimo: 'ambos',
          })
        },
      })
      const c = await abrir('T13', <CartaoT13 filtros={FILTROS_FLUXO} />, fonte)
      return within(c).getByTestId('t13-par-insuficiente')
    }
    const a = await caso(pequena(5, P), vazio)
    expect(a).toHaveTextContent('o grupo sem dependência está sem valor calculado')
    expect(a.textContent).not.toMatch(/os dois grupos/)
    cleanup()
    const b = await caso(vazio, pequena(5, P))
    expect(b).toHaveTextContent('o grupo com dependência está sem valor calculado')
    expect(b.textContent).not.toMatch(/os dois grupos/)
  })

  it('T14: participação de 1 a 19 mostra o percentual do servidor com "amostra pequena"', async () => {
    const taxa = { status: 'insuficiente', k: 4, n: 9, minimo: 20, pct: 44.4 }
    const fonte = new FonteAjustada({
      T14: (r: never) => {
        const d = r as Record<string, unknown>
        const proj = { oculto: false, projetoId: 'p1', codigo: 'PRJ-1', titulo: 'A', total: 10 }
        Object.assign(d, { semEquipe: false, equipe: 'Time A' })
        d.base = { ...(d.base as object), n: 9 }
        d.porGranularidade = [
          {
            granularidade: 'story',
            total: taxa,
            projetos: [{ ...proj, meuTime: taxa, outrosTimes: 5, semTime: 1 }],
          },
        ]
      },
    })
    const c = await abrir(
      'T14',
      <CartaoT14 filtros={{ ...FILTROS_FLUXO, equipe: ['time-a'] }} />,
      fonte,
    )
    expect(within(c).getByTestId('t14-projetos')).toHaveTextContent(
      '44,4% (4 de 9, amostra pequena) meu time',
    )
    expect(within(c).getByTestId('t14-projetos').textContent).not.toMatch(/menos de 20/)
  })
})
