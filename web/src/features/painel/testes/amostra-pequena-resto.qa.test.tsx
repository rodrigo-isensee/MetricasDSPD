import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  FILTROS_FLUXO,
  FILTROS_SUSTENTACAO,
  FonteAjustada,
} from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoE2 } from '@/features/estrategico/components/CartaoE2'
import { CartaoS6 } from '@/features/sustentacao/components/CartaoS6'
import { CartaoT4 } from '@/features/tatico/components/CartaoT4'
import { CartaoT5 } from '@/features/tatico/components/CartaoT5'

// QA 120-vinte-resto (E1.164): fronteiras n = 1 (singular) e n = 19 (logo abaixo do mínimo de 20)
// nos textos de amostra pequena de E2, S6, T4 e T5. O texto fixo antigo ("N de 20 itens mínimos")
// deve sumir; a unidade vem de d.base.unidade.
const pronto = async (codigo: string) => {
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}
const J = { inicio: '2026-07-18', fim: '2026-10-09' }
const INSUF = (n: number) => ({ status: 'insuficiente', k: 0, n, minimo: 20, janela: null })

describe.each([1, 19])('amostra pequena com n = %i', (n) => {
  const nao = /de 20 itens mínimos|\(mínimo de 20|20 itens ou mais/

  it('E2: leitura do cartão traz a unidade da base e n, sem o texto fixo', async () => {
    renderizarCartao(<CartaoE2 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        E2: (r: { evolucaoVinculada: unknown; base: { unidade: string } }) => {
          r.base.unidade = 'itens entregues'
          r.evolucaoVinculada = { ...INSUF(n), janela: J }
        },
      }),
    })
    const el = await pronto('E2')
    const t = within(el).getByTestId('leitura-E2').textContent
    expect(t).toContain(`amostra pequena, ${n} `)
    expect(t).not.toMatch(nao)
    expect(t).toMatch(
      n === 1 ? /amostra pequena, 1 item entregue\./ : /amostra pequena, 19 itens entregues\./,
    )
  })

  it('E2: trimestre oculto traz amostra pequena com n, sem o texto fixo', async () => {
    renderizarCartao(<CartaoE2 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        E2: (r: {
          base: { unidade: string }
          trimestres: {
            n: number
            evolucaoVinculada: unknown
            segmentos: { pct: number | null; n: number }[]
          }[]
        }) => {
          r.base.unidade = 'itens entregues'
          const t = r.trimestres[r.trimestres.length - 1]!
          t.n = n
          t.evolucaoVinculada = { ...INSUF(n), janela: J }
          t.segmentos.forEach((s) => (s.pct = null))
        },
      }),
    })
    const el = await pronto('E2')
    const t = within(el).getByTestId('e2-sem-percentual').textContent
    expect(t).not.toMatch(nao)
    expect(t).toMatch(/percentuais indisponíveis: amostra pequena, /)
    expect(t).toMatch(
      n === 1 ? /amostra pequena, 1 item entregue\.$/ : /amostra pequena, 19 itens entregues\.$/,
    )
    expect(t.match(/(?:item|itens) entregues?/g)).toHaveLength(1)
  })

  it('S6: taxa de contorno indisponível traz amostra pequena com n e a unidade', async () => {
    renderizarCartao(<CartaoS6 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({
        S6: (r: { taxaContorno: unknown; base: { unidade: string } }) => {
          r.base.unidade = 'chamados encerrados'
          r.taxaContorno = { ...INSUF(n), k: 1 }
        },
      }),
    })
    const el = await pronto('S6')
    const t = within(el).getByTestId('leitura-S6').textContent
    expect(t).not.toMatch(nao)
    expect(t).toMatch(
      n === 1
        ? /indisponível: amostra pequena, 1 chamado encerrado \(1 por contorno\)/
        : /indisponível: amostra pequena, 19 chamados encerrados \(1 por contorno\)/,
    )
  })

  it('T4: leitura e tabela por prioridade trazem amostra pequena com n e a unidade', async () => {
    renderizarCartao(<CartaoT4 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T4: (r: { base: { unidade: string }; classes: Record<string, unknown>[] }) => {
          r.base.unidade = 'chegadas e entregas'
          const c = r.classes.find((x) => x.classe === 'Média') as Record<string, unknown>
          c.estatistica = INSUF(n)
        },
      }),
    })
    const el = await pronto('T4')
    const leitura = within(el).getByTestId('leitura-T4').textContent
    expect(leitura).not.toMatch(nao)
    expect(leitura).toMatch(
      n === 1
        ? /amostra pequena, 1 chegada e entrega\./
        : /amostra pequena, 19 chegadas e entregas\./,
    )
    const linha = within(within(el).getByTestId('tabela-T4-classes')).getByRole('row', {
      name: /Média/,
    })
    expect(linha.textContent).not.toMatch(nao)
    expect(linha.textContent).toMatch(
      n === 1 ? /amostra pequena, 1 chegada e entrega/ : /amostra pequena, 19 chegadas e entregas/,
    )
  })

  it('T5: grupo sem amostra lista amostra pequena com n e a unidade', async () => {
    renderizarCartao(<CartaoT5 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T5: (r: {
          base: { unidade: string }
          porSistema: { n: number; estatistica: unknown }[]
        }) => {
          r.base.unidade = 'pedidos'
          r.porSistema[0]!.n = n
          r.porSistema[0]!.estatistica = INSUF(n)
        },
      }),
    })
    const el = await pronto('T5')
    const t = within(el).getByTestId('t5-sem-amostra').textContent
    expect(t).not.toMatch(nao)
    expect(t).toContain(n === 1 ? 'amostra pequena, 1 pedido' : 'amostra pequena, 19 pedidos')
  })
})
