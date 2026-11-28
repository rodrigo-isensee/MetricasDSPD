// W5-12 (118 E6.706): resto do K-660 no Operacional (D5 a D8, D11 a D14 da bateria 115).
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  FILTROS_FLUXO,
  COMUM,
  FonteAjustada,
  FonteFixa,
  JANELA,
  ok,
} from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoBloqueados } from './components/CartaoBloqueados'
import { CartaoO10 } from './components/CartaoO10'
import { CartaoO18 } from './components/CartaoO18'
import { CartaoO2 } from './components/CartaoO2'
import { CartaoO3 } from './components/CartaoO3'
import { CartaoO9 } from './components/CartaoO9'
import { NOTAS_OPERACIONAL } from './notas'
import {
  distanciaExibidaO9,
  fraseDistanciaO9,
  mesEmAndamento,
  fmtTempo,
  fmtDiasTempo,
} from './tempo'

vi.setConfig({ testTimeout: 45000 })

const pronto = async (c: string) => {
  const el = await screen.findByTestId(`metrica-${c}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), { timeout: 20000 })
  return el
}

describe('W5-12 tempo.ts: números que se subtraem à vista e tempo curto com decimal (D7, D8)', () => {
  it('abaixo de 5 dias, uma casa; de 5 em diante, inteiro', () => {
    expect(fmtTempo(0.43)).toBe('0,4')
    expect(fmtTempo(2.52)).toBe('2,5')
    expect(fmtTempo(12.4)).toBe('12')
    expect(fmtDiasTempo(1)).toBe('1 dia útil')
    expect(fmtDiasTempo(1.47)).toBe('1,5 dias úteis')
  })

  it('fronteira de 5 dias: de 5 a 10 sai inteiro e arredondado', () => {
    expect(fmtTempo(4.94)).toBe('4,9')
    expect(fmtTempo(4.96)).toBe('5')
    expect(fmtTempo(5.5)).toBe('6')
    expect(fmtTempo(9.4)).toBe('9')
  })

  it('A3 do QA: valor positivo abaixo de 0,05 não sai 0', () => {
    expect(fmtTempo(0.04)).toBe('menos de 0,1')
    expect(fmtDiasTempo(0.04)).toBe('menos de 0,1 dia útil')
    expect(fmtTempo(0.05)).toBe('0,1')
    expect(fmtTempo(0)).toBe('0')
  })

  it('A1 do review: pedido grande e compromisso curto, cada número pela sua casa', () => {
    expect(fraseDistanciaO9(12.5, 1.47)).toBe('11,5 dos 13 dias passam antes do compromisso')
    expect(fraseDistanciaO9(6, 2.4)).toBe('3,6 dos 6 dias passam antes do compromisso')
    expect(fraseDistanciaO9(5.4, 1.47)).toBe('3,5 dos 5 dias passam antes do compromisso')
    expect(distanciaExibidaO9(6, 2.4)).toBe(3.6)
    expect(fraseDistanciaO9(10, 0.4)).toBe('9,6 dos 10 dias passam antes do compromisso')
  })

  it('D7: a frase usa os números exibidos, então a subtração fecha', () => {
    // Fluig, Melhoria: pedido 12,5 e trabalho 5,4 (distância 7,1 no contrato): 13 e 5 exibidos.
    expect(fraseDistanciaO9(12.5, 5.4)).toBe('8 dos 13 dias passam antes do compromisso')
    // ERP, Incidente: pedido 2,2 e trabalho 1,5.
    expect(fraseDistanciaO9(2.2, 1.5)).toBe('0,7 dos 2,2 dias passam antes do compromisso')
  })

  it('D13: só o mês da data de referência, antes do último dia, está em andamento', () => {
    expect(mesEmAndamento('2026-10', '2026-10-09')).toBe(true)
    expect(mesEmAndamento('2026-09', '2026-10-09')).toBe(false)
    expect(mesEmAndamento('2026-10', '2026-10-31')).toBe(false)
  })
})

describe('W5-12 D7 e D13: O9', () => {
  const p = (a: number, b: number, c: number) => ({ p50: a, p85: b, p95: c })
  const f = [{ rotulo: '0-10', min: 0, max: 10, contagem: 20 }]
  const dto = {
    ...COMUM,
    janelaPercentis: JANELA,
    classes: [
      {
        tipo: 'Melhoria',
        n: 30,
        relogios: ok(30, {
          cliente: p(12.5, 20, 30),
          equipe: p(5.2, 8, 9),
          ciclo: p(5.4, 8, 9),
          distanciaClienteCicloP50: 7.1,
        }),
        histogramas: ok(30, { cliente: f, equipe: f, ciclo: f }),
        serieMensal: [
          { mes: '2026-09', n: 8, cliente: { p50: 11, p85: 12 }, equipe: null, ciclo: null },
          { mes: '2026-10', n: 3, cliente: { p50: 12, p85: 13 }, equipe: null, ciclo: null },
        ],
      },
    ],
  }

  it('D7: a frase "X dos Y dias" fecha pelos números exibidos e o selo concorda', async () => {
    renderizarCartao(<CartaoO9 filtros={FILTROS_FLUXO} />, { fonte: new FonteFixa({ O9: dto }) })
    const el = await pronto('O9')
    expect(within(el).getByTestId('leitura-O9')).toHaveTextContent(
      'Ou seja, 8 dos 13 dias passam antes do compromisso',
    )
    expect(el.textContent).toContain('Antes do compromisso, no tempo típico (P50): 8 dias úteis')
  })

  it.each([
    [12.5, 1.47, '11,5'],
    [8, 2.5, '5,5'],
    [10, 0.4, '9,6'],
  ])(
    'A1 (E1.25): selo e frase mostram o mesmo número com pedido %s e compromisso %s',
    async (cli, cic, texto) => {
      const base = dto.classes[0]!
      const dtoA1 = {
        ...dto,
        classes: [
          {
            ...base,
            relogios: ok(30, {
              ...(base.relogios as { valor: object }).valor,
              cliente: p(cli, 20, 30),
              ciclo: p(cic, 8, 9),
            }),
          },
        ],
      }
      renderizarCartao(<CartaoO9 filtros={FILTROS_FLUXO} />, {
        fonte: new FonteFixa({ O9: dtoA1 }),
      })
      const el = await pronto('O9')
      expect(within(el).getByTestId('leitura-O9').textContent).toContain(`Ou seja, ${texto} dos `)
      expect(el.textContent).toContain(
        `Antes do compromisso, no tempo típico (P50): ${texto} dias úteis`,
      )
    },
  )

  it('D13: a tabela mensal marca o mês em andamento', async () => {
    renderizarCartao(<CartaoO9 filtros={FILTROS_FLUXO} />, { fonte: new FonteFixa({ O9: dto }) })
    const el = await pronto('O9')
    const tab = within(el).getByTestId('tabela-O9-mensal')
    expect(within(tab).getByText('out/2026 (em andamento)')).toBeInTheDocument()
    expect(within(tab).getByText('set/2026')).toBeInTheDocument()
  })
})

describe('W5-12 D8: tempos curtos com decimal', () => {
  it('Bloqueados mostra 0,4 e não 0 para um bloqueio de poucas horas', async () => {
    renderizarCartao(<CartaoBloqueados filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        BLOQUEADOS: (r: { itens: { bloqueadoHaDiasUteis: number }[] }) => {
          r.itens.forEach((i) => (i.bloqueadoHaDiasUteis = 0.43))
        },
      }),
    })
    const el = await pronto('BLOQUEADOS')
    const celulas = within(el)
      .getAllByRole('cell')
      .map((c) => c.textContent)
    expect(celulas).toContain('0,4')
  })

  it('O2 mostra 5,1 para quem está parado há 5,05 dias úteis', async () => {
    renderizarCartao(<CartaoO2 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        O2: (r: { itens: { semMoverHaDiasUteis: number }[] }) => {
          r.itens.forEach((i) => (i.semMoverHaDiasUteis = 5.05))
        },
      }),
    })
    const el = await pronto('O2')
    const lista = await within(el).findByTestId('o2-lista')
    const celulas = within(lista)
      .getAllByRole('cell')
      .map((c) => c.textContent)
    expect(celulas).toContain('5,1')
  })

  const classeO3 = (tipo: string) => ({
    tipo,
    n: 30,
    estatistica: ok(30, { p50: 1.47, p85: 2.23, p95: 2.52 }),
    pontos: [],
    serieP85: [],
    variacaoP85: {
      status: 'ok' as const,
      n: 30,
      atual: 2.23,
      anterior: 2.43,
      variacaoPct: -8.2,
      janelaAnterior: { inicio: '2026-01-16', fim: '2026-04-09' },
      janela: JANELA,
    },
  })

  it('O3 mostra o prazo de Incidente com uma casa, sem virar 1, 2 e 3', async () => {
    renderizarCartao(<CartaoO3 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteFixa({
        O3: { ...COMUM, janelaPercentis: JANELA, classes: [classeO3('Incidente')] },
      }),
    })
    const el = await pronto('O3')
    expect(within(el).getByTestId('leitura-O3')).toHaveTextContent(
      'Incidente: 50 de cada 100 itens ficam prontos em até 1,5 dias úteis; 85 de cada 100 itens ficam prontos em até 2,2 dias úteis.',
    )
  })

  it('D12: a comparação diz que a janela é a de seis meses antes e compara os números exibidos', async () => {
    renderizarCartao(<CartaoO3 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteFixa({
        O3: { ...COMUM, janelaPercentis: JANELA, classes: [classeO3('Incidente')] },
      }),
    })
    const el = await pronto('O3')
    expect(el.textContent).toContain(
      'Mesma janela, seis meses antes (16/01/2026 a 09/04/2026): 2,4 dias úteis antes, 2,2 dias úteis agora: o prazo seguro melhorou.',
    )
    expect(el.textContent).not.toContain('Janela anterior (')
  })
})

describe('W5-12 D13: O10', () => {
  it('a evolução marca o mês em andamento no eixo', async () => {
    renderizarCartao(<CartaoO10 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        O10: (r: { referencia: string; evolucao: { serie: { mes: string }[] }[] }) => {
          r.referencia = '2026-10-09'
          r.evolucao.forEach((e) => {
            const ult = e.serie[e.serie.length - 1]
            if (ult) ult.mes = '2026-10'
          })
        },
      }),
    })
    const el = await pronto('O10')
    await userEvent.click(within(el).getAllByRole('button', { name: 'Ver como tabela' })[0]!)
    expect(await within(el).findByText('out/2026 (em andamento)')).toBeInTheDocument()
  })
})

describe('W5-12 D6: O18 mostra os bugs que ficam fora dos meses', () => {
  const ajusta = (r: { totais: Record<string, number> }) => {
    Object.assign(r.totais, {
      bugsForaDaJanela: 3,
      bugsEntregaNaoConcluida: 1,
      bugsEntregaForaDoRecorte: 3,
      bugsSemEntrega: 0,
    })
  }

  it('a contagem à parte soma os 7 e diz o porquê de cada parte', async () => {
    renderizarCartao(<CartaoO18 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ O18: ajusta }),
    })
    const el = await pronto('O18')
    const aviso = within(el).getByTestId('o18-bugs-fora')
    expect(aviso).toHaveTextContent(
      '7 bugs do período não entram nas barras: 3 apareceram depois dos 30 dias da entrega, 1 é de entrega ainda não concluída, 3 são de entrega de quadro que o painel não acompanha.',
    )
  })

  it('plural de cada parte, inclusive entrega não concluída e sem entrega vinculada', async () => {
    renderizarCartao(<CartaoO18 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        O18: (r: { totais: Record<string, number> }) => {
          Object.assign(r.totais, {
            bugsForaDaJanela: 0,
            bugsEntregaNaoConcluida: 3,
            bugsEntregaForaDoRecorte: 0,
            bugsSemEntrega: 2,
          })
        },
      }),
    })
    const el = await pronto('O18')
    expect(within(el).getByTestId('o18-bugs-fora')).toHaveTextContent(
      '5 bugs do período não entram nas barras: 3 são de entrega ainda não concluída, 2 não têm entrega vinculada.',
    )
  })

  it('uma parte só, no singular: bug sem entrega vinculada', async () => {
    renderizarCartao(<CartaoO18 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        O18: (r: { totais: Record<string, number> }) => {
          Object.assign(r.totais, {
            bugsForaDaJanela: 0,
            bugsEntregaNaoConcluida: 0,
            bugsEntregaForaDoRecorte: 0,
            bugsSemEntrega: 1,
          })
        },
      }),
    })
    const el = await pronto('O18')
    expect(within(el).getByTestId('o18-bugs-fora')).toHaveTextContent(
      '1 bug do período não entra nas barras: 1 não tem entrega vinculada.',
    )
  })

  it('sem bug de fora, a linha não aparece', async () => {
    renderizarCartao(<CartaoO18 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        O18: (r: { totais: Record<string, number> }) => {
          Object.assign(r.totais, {
            bugsForaDaJanela: 0,
            bugsEntregaNaoConcluida: 0,
            bugsEntregaForaDoRecorte: 0,
            bugsSemEntrega: 0,
          })
        },
      }),
    })
    const el = await pronto('O18')
    expect(within(el).queryByTestId('o18-bugs-fora')).not.toBeInTheDocument()
  })
})

describe('W5-12 D14: a nota do O1 diz de onde vem o limite', () => {
  it('soma dos limites das colunas; sem limite, 2 itens por pessoa do time', () => {
    const t = NOTAS_OPERACIONAL.O1.comoSeCalcula
    expect(t).toContain('soma dos limites das colunas')
    expect(t).toContain('2 itens por pessoa')
    expect(t).toContain('lançou horas em cards do time nos últimos 28 dias')
    expect(t).toContain('menos de 2 pessoas')
    expect(t).toContain('basta um sem limite')
    expect(t).toContain('sem limite definido')
  })
})
