// K-658 L13 (regra 4a/11a): a EI mostra o valor do servidor de 1 a 19 (segmento e mês), com o selo e o n;
// sem o valor, só o aviso. As notas da EI não dizem mais que nenhuma visão é publicada.
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { ResultadoEI } from '@metricas-dspd/contratos'
import { CartaoEI } from './components/CartaoEI'
import { contagemDaAmostra } from '@/components/ui/BadgeBase'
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
  valor: typeof VALOR = VALOR,
  status: 'insuficiente' | 'ok' = 'insuficiente',
) {
  const d = await base()
  const seg = d.segmentos[0]!
  const estatistica = {
    status,
    n,
    minimo: 20 as const,
    janela: d.segmentos.find((s) => s.estatistica.status === 'ok')!.estatistica.janela,
    ...(comValor ? { valor } : {}),
  } as ResultadoEI['segmentos'][number]['estatistica']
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
    const unidade = (await base()).base.unidade
    expect(await screen.findByTestId('leitura-EI-FL3')).toHaveTextContent(
      `${contagemDaAmostra(n, unidade)}: o valor desta amostra ainda não está disponível.`,
    )
    expect(document.body.textContent).not.toMatch(/servidor|nada a mostrar/)
    expect(document.body.textContent).not.toMatch(/mínimos|nenhuma das duas visões é publicada/)
  })
})

describe('K-658 L13, selo do segmento por status', () => {
  it('n = 25 (ok) com valor: as duas visões e nenhum selo de amostra pequena', async () => {
    const el = await cartao(25, true, [], VALOR, 'ok')
    expect(within(el).getByTestId('ei-cliente-fl3-todos')).toHaveTextContent('12')
    expect(selos(el)).toHaveLength(0)
  })
  it('n = 1: o selo usa o singular e não o plural', async () => {
    const el = await cartao(1, true)
    expect(selos(el)).toHaveLength(1)
    expect(selos(el)[0]).toHaveTextContent(/Amostra pequena: 1 (?!itens|projetos|chamados)\S+\./)
  })
})

describe('K-658 L13, frase-resumo com amostra pequena', () => {
  const FORTE = { ...VALOR, indicePct: 70, acimaDe50: true }
  it('n = 5 e acima de 50%: ressalva de indício e sem a frase "Acima de 50%"', async () => {
    await cartao(5, true, [], FORTE)
    const leitura = await screen.findByTestId('leitura-EI-FL3')
    expect(leitura).toHaveTextContent('Com poucos projetos, leia como indício.')
    expect(leitura).not.toHaveTextContent(/Acima de 50%/)
  })
  it('n = 25 (ok) e acima de 50%: mantém a frase de fila, sem a ressalva', async () => {
    await cartao(25, true, [], FORTE, 'ok')
    const leitura = await screen.findByTestId('leitura-EI-FL3')
    expect(leitura).toHaveTextContent(/Acima de 50% a discussão é de fila/)
    expect(leitura).not.toHaveTextContent(/leia como indício/)
  })
})

describe('K-983, ressalva de indício fora do FL3', () => {
  function q(
    nivel: 'FL1' | 'FL2' | 'SUST',
    status: string,
    n: number,
    unidade: string,
    extra = {},
    segmentoPor: 'todos' | 'tipo' = 'todos',
  ) {
    return {
      estado: 'ok',
      erro: null,
      atualizando: false,
      recarregar: () => undefined,
      dados: {
        nivel,
        segmentoPor,
        base: { unidade },
        segmentos: [
          {
            chave: '',
            rotulo: '',
            estatistica: {
              status,
              n,
              valor: { cliente: 12, time: 8, indicePct: 70, acimaDe50: true, ...extra },
            },
            serie: [],
          },
        ],
        serie: [],
      },
    } as never
  }
  const sust = { filaInicial: 3, espera: 2 }

  it('SUST com amostra pequena: "Com poucos chamados, leia como indício." ao fim das três partes', async () => {
    renderizarCartao(
      <CartaoEI
        nivel="SUST"
        periodo={{} as never}
        q={q('SUST', 'insuficiente', 5, 'chamados', sust)}
      />,
    )
    const leitura = await screen.findByTestId('leitura-EI-SUST')
    expect(leitura).toHaveTextContent(
      /os três não somam o tempo do cliente\. Com poucos chamados, leia como indício\./,
    )
  })
  it('FL2 por tipo com amostra pequena: "Com poucos itens, leia como indício." e sem o aviso de fila', async () => {
    renderizarCartao(
      <CartaoEI
        nivel="FL2"
        periodo={{} as never}
        q={q('FL2', 'insuficiente', 5, 'itens', {}, 'tipo')}
      />,
    )
    const leitura = await screen.findByTestId('leitura-EI-FL2')
    expect(leitura).toHaveTextContent('Com poucos itens, leia como indício.')
    expect(leitura).not.toHaveTextContent(/Acima de 50%/)
    expect(leitura).not.toHaveTextContent('Todos os tipos de projeto estão juntos.')
  })
  it('SUST ok: sem a ressalva', async () => {
    renderizarCartao(
      <CartaoEI nivel="SUST" periodo={{} as never} q={q('SUST', 'ok', 25, 'chamados', sust)} />,
    )
    const leitura = await screen.findByTestId('leitura-EI-SUST')
    expect(leitura).toHaveTextContent(/os três não somam o tempo do cliente\./)
    expect(leitura).not.toHaveTextContent(/leia como indício/)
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
    expect(selo).toHaveTextContent(/set\/2026 \(1 \S+\)/)
  })

  it('L13 A2: mês pequeno vira losango e o selo cita o losango; mês normal segue com ponto cheio', async () => {
    const normal = { mes: '2026-07', n: 30, cliente: 10, time: 6, indicePct: 40 }
    const el = await cartao(5, true, [normal, mes('2026-08', 5, true)])
    await userEvent.click(screen.getByRole('button', { name: /Ver evolução mensal/ }))
    const evolucao = await within(el).findByTestId('ei-evolucao-fl3-todos')
    // O Recharts desenha as marcas depois de medir o contêiner; com outros arquivos na fila isso
    // atrasa além do findByTestId do invólucro. Espera as marcas, sem afrouxar a contagem.
    await waitFor(() => {
      expect(
        evolucao.querySelectorAll('[data-testid="ponto-amostra-pequena"]').length,
      ).toBeGreaterThan(0)
      expect(evolucao.querySelectorAll('[data-testid="ponto-cheio"]').length).toBeGreaterThan(0)
    })
    expect(selos(evolucao)[0]).toHaveTextContent(
      /aparecem com losango no gráfico e identificados na tabela/,
    )
  })

  it('L13 A2: na tabela, o mês pequeno traz o n real e a unidade do cartão; o mês normal, sem sufixo', async () => {
    const unidade = (await base()).base.unidade
    const normal = { mes: '2026-07', n: 30, cliente: 10, time: 6, indicePct: 40 }
    const el = await cartao(5, true, [normal, mes('2026-03', 12, true)])
    await userEvent.click(screen.getByRole('button', { name: /Ver evolução mensal/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Ver como tabela' }))
    const evolucao = await within(el).findByTestId('ei-evolucao-fl3-todos')
    const texto = evolucao.textContent
    expect(texto).toContain(`mar/2026 (amostra pequena, 12 ${unidade})`)
    expect(texto).toMatch(/jul\/2026(?! \()/)
    expect(texto).not.toContain('jul/2026 (')
  })

  it('mês normal (cliente preenchido) sem mês pequeno: gráfico aberto e sem o selo da série', async () => {
    const normal = { mes: '2026-08', n: 30, cliente: 10, time: 6, indicePct: 40 }
    const el = await cartao(5, true, [normal])
    await userEvent.click(screen.getByRole('button', { name: /Ver evolução mensal/ }))
    const evolucao = await within(el).findByTestId('ei-evolucao-fl3-todos')
    expect(selos(evolucao)).toHaveLength(0)
    expect(within(evolucao).queryByText(/Amostra pequena na série mensal/)).toBeNull()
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
