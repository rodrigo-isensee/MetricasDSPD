// K-658 L13 (regra 4a/11a): a EI mostra o valor do servidor de 1 a 19 (segmento e mês), com o selo e o n;
// sem o valor, só o aviso. As notas da EI não dizem mais que nenhuma visão é publicada.
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { ResultadoEI } from '@metricas-dspd/contratos'
import { CartaoEI } from './components/CartaoEI'
import { fonteDeTeste, renderizarCartao } from '@/test/helpers'
import { NOTAS_EI } from './notas'

const FILTROS = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12m' as const } }
const VALOR = { cliente: 12, time: 8, indicePct: 33, acimaDe50: false }

async function base(): Promise<ResultadoEI> {
  const d = await fonteDeTeste.obter('EI_FL1', FILTROS)
  return { ...d, nivel: 'FL3', segmentoPor: 'todos' }
}

async function cartao(
  n: number,
  comValor: boolean,
  serie: ResultadoEI['segmentos'][number]['serie'] = [],
) {
  const d = await base()
  const seg = d.segmentos[0]!
  const estatistica = {
    status: 'insuficiente' as const,
    n,
    minimo: 20 as const,
    janela: d.segmentos.find((s) => s.estatistica.status === 'ok')!.estatistica.janela,
    ...(comValor ? { valor: VALOR } : {}),
  }
  renderizarCartao(
    <CartaoEI
      nivel="FL3"
      periodo={{ tipo: '12m' }}
      q={{
        estado: 'ok',
        dados: {
          ...d,
          segmentos: [
            { ...seg, chave: 'todos', rotulo: 'Todos os projetos', n, estatistica, serie },
          ],
        },
        erro: null,
        atualizando: false,
        recarregar: () => undefined,
      }}
    />,
  )
  return screen.findByTestId('ei-segmento-fl3-todos')
}

const selos = (el: HTMLElement) => within(el).queryAllByTestId('selo-amostra-pequena')

describe.each([1, 19])('K-658 L13, segmento com n = %i', (n) => {
  it('com o valor: as duas visões, o índice e o selo com o n, sem "mínimos"', async () => {
    const el = await cartao(n, true)
    expect(within(el).getByTestId('ei-cliente-fl3-todos')).toHaveTextContent('12')
    expect(within(el).getByTestId('ei-time-fl3-todos')).toHaveTextContent('8')
    expect(selos(el)).toHaveLength(1)
    expect(selos(el)[0]).toHaveTextContent(`Amostra pequena: ${n} `)
    expect(document.body.textContent).not.toMatch(/mínimos/)
  })
  it('sem o valor: só o aviso, sem número nem selo', async () => {
    const el = await cartao(n, false)
    expect(within(el).queryByTestId('ei-cliente-fl3-todos')).toBeNull()
    expect(selos(el)).toHaveLength(0)
  })
})

describe('K-658 L13, série mensal', () => {
  const mes = (m: string, n: number, pequeno: boolean) => ({
    mes: m,
    n,
    cliente: null,
    time: null,
    indicePct: null,
    ...(pequeno ? { medianasAmostraPequena: { n, valor: VALOR } } : {}),
  })

  it('mês de 1 a 19 com as medianas: gráfico aberto com o selo do mês e o n', async () => {
    const el = await cartao(5, true, [mes('2026-08', 5, true), mes('2026-09', 1, true)])
    await userEvent.click(screen.getByRole('button', { name: /Ver evolução mensal/ }))
    const evolucao = await within(el).findByTestId('ei-evolucao-fl3-todos')
    const selo = selos(evolucao)[0]!
    expect(selo).toHaveTextContent(/Amostra pequena na série mensal/)
    expect(selo).toHaveTextContent(/5 /)
  })

  it('mês sem as medianas: sem botão de evolução', async () => {
    await cartao(5, true, [mes('2026-08', 5, false)])
    expect(screen.queryByRole('button', { name: /Ver evolução mensal/ })).toBeNull()
  })
})

describe('K-658 L13, notas', () => {
  it.each(['FL1', 'FL2', 'FL3', 'SUST'] as const)(
    'a nota do %s não diz "nenhuma ... publicada"',
    (k) => {
      expect(NOTAS_EI[k].comoSeCalcula).not.toMatch(/nenhum[a]? .*(publicad|mostrad)/)
      expect(NOTAS_EI[k].comoSeCalcula).toMatch(/amostra pequena/)
    },
  )
})
