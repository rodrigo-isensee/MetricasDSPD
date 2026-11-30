// K-658 L4a (regra 4a/11a): T3 e T5 mostram o valor do servidor de 1 a 19, com o selo de amostra pequena e o n;
// sem o valor, só o aviso. As notas do Tático não dizem mais "20 itens mínimos".
import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { NOTAS_TATICO } from './notas'
import { CartaoT3 } from './components/CartaoT3'
import { CartaoT4 } from './components/CartaoT4'
import { CartaoT5 } from './components/CartaoT5'
import { CartaoT9 } from './components/CartaoT9'

const pronto = async (codigo: string) => {
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}
const selos = (el: HTMLElement) => within(el).queryAllByTestId('selo-amostra-pequena')

type Fatia = {
  abaixoDe20: boolean
  itens: { quantidade: number; pct: number | null; pctAmostraPequena?: unknown }
}
const t3 = (n: number, irmao: boolean) => (r: { status: string; naturezas: Fatia[] }) => {
  r.status = 'ok'
  r.naturezas.forEach((f, i) => {
    f.abaixoDe20 = i === 1
    f.itens.quantidade = i === 1 ? n : 30
    f.itens.pct = i === 1 ? null : 25
    delete f.itens.pctAmostraPequena
    if (i === 1 && irmao) f.itens.pctAmostraPequena = { n, valor: 12 }
  })
}

describe.each([1, 19])('K-658 L4a, T3 com n = %i', (n) => {
  it('com irmão: percentual da fatia, selo com o n e nada de "20"', async () => {
    renderizarCartao(<CartaoT3 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T3: t3(n, true) }),
    })
    const el = await pronto('T3')
    expect(
      within(el).getByText(new RegExp(`realizado 12.*${n} ${n === 1 ? 'item' : 'itens'}`)),
    ).toBeInTheDocument()
    expect(selos(el)).toHaveLength(1)
    expect(selos(el)[0]).toHaveTextContent(`Amostra pequena: ${n} `)
    expect(el.textContent).not.toMatch(/menos de 20|mínimo/)
  })
  it('sem irmão: só a contagem e o aviso, sem selo', async () => {
    renderizarCartao(<CartaoT3 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T3: t3(n, false) }),
    })
    const el = await pronto('T3')
    expect(
      within(el).getByText(new RegExp(`${n} ${n === 1 ? 'item' : 'itens'} · amostra pequena`)),
    ).toBeInTheDocument()
    expect(within(el).queryByText(/realizado 12/)).toBeNull()
    expect(selos(el)).toHaveLength(0)
  })
})

type Grupo = { id: string; nome: string; n: number; estatistica: unknown }
const COM_VALOR = {
  pctFalha: 40,
  origens: [{ origem: 'Erro em entrega anterior', n: 2, pct: 40 }],
  origemMaior: 'Erro em entrega anterior',
}
const t5 =
  (n: number, irmao: boolean) => (r: { porSistema: Grupo[]; variacaoSemestre: unknown[] }) => {
    // A variação do semestre da fixture traz o próprio selo (n = 10): fora do alvo destes testes.
    r.variacaoSemestre = []
    r.porSistema.forEach((g) => {
      g.n = n
      g.estatistica = {
        status: 'insuficiente',
        n,
        minimo: 20,
        janela: { inicio: '2026-07-18', fim: '2026-10-09' },
        ...(irmao ? { valor: COM_VALOR } : {}),
      }
    })
  }

describe.each([1, 19])('K-658 L4a, T5 com n = %i', (n) => {
  it('com valor no envelope: parcela de falha, selo com o n e leitura sem "nenhum grupo"', async () => {
    renderizarCartao(<CartaoT5 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T5: t5(n, true) }),
    })
    const el = await pronto('T5')
    expect(within(el).getByTestId('leitura-T5')).toHaveTextContent('40%')
    expect(within(el).getByTestId('leitura-T5')).toHaveTextContent('amostra pequena')
    expect(selos(el).length).toBeGreaterThan(0)
    expect(selos(el)[0]).toHaveTextContent(`Amostra pequena: ${n} `)
    expect(within(el).queryByTestId('t5-sem-amostra')).toBeNull()
  })
  it('sem valor: só o aviso, sem selo nem parcela', async () => {
    renderizarCartao(<CartaoT5 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T5: t5(n, false) }),
    })
    const el = await pronto('T5')
    expect(selos(el)).toHaveLength(0)
    expect(within(el).getByTestId('t5-sem-amostra')).toHaveTextContent('amostra pequena')
    expect(within(el).getByTestId('leitura-T5')).not.toHaveTextContent('40%')
  })
})

type Variacao = {
  sistema: string
  atualPct: number | null
  anteriorPct: number | null
  variacaoPct: number | null
  variacaoPctAmostraPequena?: { n: number; valor: number }
}
const t5Variacao = (n: number, irmao: boolean) => (r: { variacaoSemestre: Variacao[] }) => {
  r.variacaoSemestre = [
    {
      sistema: 'Alfa',
      atualPct: 30,
      anteriorPct: null,
      variacaoPct: null,
      ...(irmao ? { variacaoPctAmostraPequena: { n, valor: -20 } } : {}),
    },
  ]
}

describe.each([1, 19])('K-658 L4a, T5 variação do semestre com n = %i', (n) => {
  it('com irmão: variação com sinal, selo com o n e sem "indisponível"', async () => {
    renderizarCartao(<CartaoT5 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T5: t5Variacao(n, true) }),
    })
    const el = await pronto('T5')
    const lista = within(el).getByRole('list', {
      name: 'Variação contra o mesmo período, seis meses antes',
    })
    expect(lista).toHaveTextContent(/Alfa:\s*(−|-)20%\s+contra o mesmo período/)
    expect(lista).not.toHaveTextContent('Comparação indisponível')
    const selo = within(lista).getByTestId('selo-amostra-pequena')
    expect(selo).toHaveTextContent(`Amostra pequena: ${n} `)
  })
  it('sem irmão: só a frase de indisponível, sem número nem selo', async () => {
    renderizarCartao(<CartaoT5 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T5: t5Variacao(n, false) }),
    })
    const el = await pronto('T5')
    const lista = within(el).getByRole('list', {
      name: 'Variação contra o mesmo período, seis meses antes',
    })
    expect(lista).toHaveTextContent('Alfa: Comparação indisponível')
    expect(lista).not.toHaveTextContent(/20%/)
    expect(within(lista).queryByTestId('selo-amostra-pequena')).toBeNull()
  })
})

type ClasseT4 = {
  classe: string
  n: number
  estatistica: unknown
  statusMeta: string
  statusMetaAmostraPequena?: unknown
}
const VALOR_T4 = {
  chegada: { min: 1, max: 4, mediana: 2, media: 2 },
  vazao: { min: 0, max: 2, mediana: 1, media: 1 },
  razao: 2,
  backlog: 7,
  semanasParaZerar: null,
  filaCresce: true,
  situacaoFila: 'cresce',
  saldo: 4,
}
const t4 = (n: number, irmao: boolean) => (r: { classes: ClasseT4[] }) => {
  const c = r.classes.find((x) => x.classe === 'Média')!
  c.n = n
  c.statusMeta = 'sem-referencia'
  delete c.statusMetaAmostraPequena
  if (irmao) c.statusMetaAmostraPequena = { n, valor: 'fora' }
  c.estatistica = {
    status: 'insuficiente',
    n,
    minimo: 20,
    janela: { inicio: '2026-07-18', fim: '2026-10-09' },
    ...(irmao ? { valor: VALOR_T4 } : {}),
  }
}

describe.each([1, 19])('K-658 L4a, T4 com n = %i', (n) => {
  it('com valor: razão, faixas, semáforo do irmão e selo com o n', async () => {
    renderizarCartao(<CartaoT4 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T4: t4(n, true) }),
    })
    const el = await pronto('T4')
    const linha = within(el).getByRole('row', { name: /Média/ })
    expect(linha).toHaveTextContent('2,00')
    expect(linha).toHaveTextContent('Fora da meta')
    expect(linha).toHaveTextContent('1 a 4 (mediana 2)')
    expect(within(linha).getByTestId('selo-amostra-pequena')).toHaveTextContent(
      `Amostra pequena: ${n} `,
    )
    expect(within(el).getByTestId('leitura-T4')).toHaveTextContent('leia como indício')
    expect(el.textContent).not.toMatch(/menos de 20|mínimo/)
  })
  it('sem valor: só o aviso, sem razão, semáforo nem selo', async () => {
    renderizarCartao(<CartaoT4 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T4: t4(n, false) }),
    })
    const el = await pronto('T4')
    const linha = within(el).getByRole('row', { name: /Média/ })
    expect(linha).toHaveTextContent('amostra pequena')
    expect(linha).not.toHaveTextContent('2,00')
    expect(within(linha).queryByTestId('selo-amostra-pequena')).toBeNull()
    expect(within(el).getByTestId('leitura-T4')).toHaveTextContent('indisponíveis')
  })
})

const t4Suficiente = (n: number) => (r: { classes: ClasseT4[] }) => {
  const c = r.classes.find((x) => x.classe === 'Média')!
  c.n = n
  c.statusMeta = 'fora'
  delete c.statusMetaAmostraPequena
  c.estatistica = {
    status: 'ok',
    n,
    valor: VALOR_T4,
    janela: { inicio: '2026-07-18', fim: '2026-10-09' },
  }
}

describe.each([20, 35])('K-658 L4a, T4 com n = %i (limite de 20)', (n) => {
  it('mostra razão e semáforo sem selo nem texto de amostra pequena', async () => {
    renderizarCartao(<CartaoT4 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T4: t4Suficiente(n) }),
    })
    const el = await pronto('T4')
    const linha = within(el).getByRole('row', { name: /Média/ })
    expect(linha).toHaveTextContent('2,00')
    expect(linha).toHaveTextContent('Fora da meta')
    expect(within(linha).queryAllByTestId('selo-amostra-pequena')).toHaveLength(0)
    expect(linha).not.toHaveTextContent(/amostra pequena/i)
    expect(within(el).getByTestId('leitura-T4')).not.toHaveTextContent(/amostra pequena|indício/i)
  })
})

describe('K-658 L4a, notas do Tático', () => {
  it('T3, T4 e T5 não falam em 20 itens mínimos', () => {
    for (const c of ['T3', 'T4', 'T5'] as const) {
      const t = JSON.stringify(NOTAS_TATICO[c])
      expect(t).not.toMatch(/menos de 20|mínimo de 20|20 itens/i)
    }
  })
})

// Review L4a A2: T3 com o status do envelope fora de ok e a leitura de indício do status ok.
const t3Status =
  (status: string, irmao: boolean) => (r: { status: string; naturezas: Fatia[] }) => {
    t3(5, irmao)(r)
    r.status = status
  }
describe('K-658 L4a, T3 com status do envelope', () => {
  it('fora de ok com irmão: mostra o gráfico e a leitura de percentuais com amostra pequena', async () => {
    renderizarCartao(<CartaoT3 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T3: t3Status('insuficiente', true) }),
    })
    const el = await pronto('T3')
    const leitura = within(el).getByTestId('leitura-T3')
    expect(leitura).toHaveTextContent('Percentuais com amostra pequena')
    expect(leitura).toHaveTextContent('leia como indício')
    expect(within(el).queryByTestId('t3-sem-fatia')).toBeNull()
    expect(selos(el)).toHaveLength(1)
  })
  it('ok com fatia de amostra pequena: a leitura manda ler como indício', async () => {
    renderizarCartao(<CartaoT3 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T3: t3Status('ok', true) }),
    })
    const el = await pronto('T3')
    expect(within(el).getByTestId('leitura-T3')).toHaveTextContent(
      'Fatia com amostra pequena traz o selo e o número de itens: leia como indício.',
    )
  })
})

// Review L4a A3, caso (c) do plano: com 20 ou mais, sem selo nem texto de amostra pequena (o T4 já tem o seu).
describe.each([20, 35])('K-658 L4a, T3 e T5 com n = %i (limite de 20)', (n) => {
  it('T3: percentual da fatia sem selo nem texto de amostra pequena', async () => {
    renderizarCartao(<CartaoT3 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T3: (r: { status: string; naturezas: Fatia[] }) => {
          r.status = 'ok'
          r.naturezas.forEach((f) => {
            f.abaixoDe20 = false
            f.itens.quantidade = n
            f.itens.pct = 25
            delete f.itens.pctAmostraPequena
          })
        },
      }),
    })
    const el = await pronto('T3')
    expect(within(el).getAllByText(new RegExp(`realizado 25.*${n} itens`)).length).toBeGreaterThan(
      0,
    )
    expect(selos(el)).toHaveLength(0)
    // O texto fixo do "Como ler" cita o selo; vale a leitura do cartão e a lista das fatias.
    expect(within(el).getByTestId('leitura-T3')).not.toHaveTextContent(/amostra pequena|indício/i)
    expect(within(el).getByRole('list', { name: 'Divisão por fatia' })).not.toHaveTextContent(
      /amostra pequena/i,
    )
  })
  it('T5: parcela de falha sem selo nem texto de amostra pequena', async () => {
    renderizarCartao(<CartaoT5 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T5: (r: { porSistema: Grupo[]; variacaoSemestre: unknown[] }) => {
          r.variacaoSemestre = []
          r.porSistema.forEach((g) => {
            g.n = n
            g.estatistica = {
              status: 'ok',
              n,
              valor: COM_VALOR,
              janela: { inicio: '2026-07-18', fim: '2026-10-09' },
            }
          })
        },
      }),
    })
    const el = await pronto('T5')
    expect(within(el).getByTestId('leitura-T5')).toHaveTextContent('40%')
    expect(selos(el)).toHaveLength(0)
    expect(within(el).queryByTestId('t5-sem-amostra')).toBeNull()
    expect(within(el).getByTestId('leitura-T5')).not.toHaveTextContent(/amostra pequena|indício/i)
  })
})

// UX K-652 L5a A1: a célula Frentes do T9 é só barra; o leitor de tela precisa das quatro contagens em texto.
describe('K-652 L5a, T9 coluna Frentes', () => {
  it.each([
    [1, 1, '1 concluída, 2 em andamento, 4 a fazer, 1 adicionada'],
    [3, 5, '3 concluídas, 2 em andamento, 4 a fazer, 5 adicionadas'],
  ])(
    'a linha traz em texto as quatro contagens (%i concluídas)',
    async (concluidas, adicionadas, esperado) => {
      renderizarCartao(<CartaoT9 filtros={FILTROS_FLUXO} />, {
        fonte: new FonteAjustada({
          T9: (x: {
            projetos: {
              concluidas: number
              emAndamento: number
              aFazer: number
              adicionadas: number
            }[]
          }) => {
            const p = x.projetos[0]!
            p.concluidas = concluidas
            p.emAndamento = 2
            p.aFazer = 4
            p.adicionadas = adicionadas
          },
        }),
      })
      const el = await pronto('T9')
      const textos = [...el.querySelectorAll('.sr-only')].map((n) => n.textContent)
      expect(textos).toContain(esperado)
    },
  )
})
