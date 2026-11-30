import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarApp, renderizarCartao } from '@/test/helpers'
import { CartaoT1 } from './components/CartaoT1'
import { CartaoT2 } from './components/CartaoT2'
import { CartaoT3 } from './components/CartaoT3'
import { CartaoT4 } from './components/CartaoT4'
import { CartaoT5 } from './components/CartaoT5'
import { CartaoT7 } from './components/CartaoT7'
import { CartaoT9 } from './components/CartaoT9'
import { limiteEspera } from '@/test/espera'

const pronto = async (codigo: string) => {
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}
const INSUF = { status: 'insuficiente', n: 5, minimo: 20, janela: null }

describe('T1 e T2: nenhuma prioridade com amostra suficiente', () => {
  it('T1 não publica lead time e avisa na leitura', async () => {
    renderizarCartao(<CartaoT1 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T1: (r: { classes: { estatistica: unknown }[] }) =>
          r.classes.forEach((c) => (c.estatistica = INSUF)),
      }),
    })
    const el = await pronto('T1')
    expect(within(el).getByTestId('leitura-T1')).toHaveTextContent(
      'Nenhuma prioridade tem valor calculado para o lead time: poucos itens.',
    )
  })

  it('T2 não publica aderência ao SLE e avisa na leitura', async () => {
    renderizarCartao(<CartaoT2 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T2: (r: { classes: { dentroDoSle: unknown }[] }) =>
          r.classes.forEach((c) => (c.dentroDoSle = INSUF)),
      }),
    })
    const el = await pronto('T2')
    expect(within(el).getByTestId('leitura-T2')).toHaveTextContent(
      'Nenhuma prioridade tem amostra suficiente para publicar a aderência ao prazo combinado (SLE).',
    )
  })
})

describe('T2: fronteira de 20 itens', () => {
  const comN = (n: number) =>
    new FonteAjustada({
      T2: (r: { base: { unidade: string }; classes: { n: number; dentroDoSle: unknown }[] }) => {
        r.base.unidade = 'cards'
        r.classes.forEach((c) => {
          c.n = n
          c.dentroDoSle = null
        })
      },
    })

  it('n = 20 sem SLE publicado: já não é amostra insuficiente', async () => {
    renderizarCartao(<CartaoT2 filtros={FILTROS_FLUXO} />, { fonte: comN(20) })
    const el = await pronto('T2')
    const itens = within(el).getAllByTestId(/^t2-/)
    for (const li of itens) {
      expect(li).toHaveTextContent(
        'Prazo combinado (SLE) não definido para esta prioridade (20 cards).',
      )
      expect(li).not.toHaveTextContent('Amostra insuficiente')
    }
  })

  it('n = 1 sem SLE configurado: usa o singular "card" da unidade da base', async () => {
    renderizarCartao(<CartaoT2 filtros={FILTROS_FLUXO} />, { fonte: comN(1) })
    const el = await pronto('T2')
    const itens = within(el).getAllByTestId(/^t2-/)
    for (const li of itens) {
      expect(li).toHaveTextContent(
        'Prazo combinado (SLE) não definido para esta prioridade (1 card).',
      )
    }
  })

  it('n = 19 sem SLE configurado: diz que o SLE não está definido com o n real, sem limiar de 20', async () => {
    renderizarCartao(<CartaoT2 filtros={FILTROS_FLUXO} />, { fonte: comN(19) })
    const el = await pronto('T2')
    const itens = within(el).getAllByTestId(/^t2-/)
    for (const li of itens) {
      expect(li).toHaveTextContent(
        'Prazo combinado (SLE) não definido para esta prioridade (19 cards).',
      )
      expect(li).not.toHaveTextContent('Sem entregas suficientes')
    }
  })
})

describe('T3: divisão das entregas por fatia', () => {
  it('fatia publicada mostra o percentual sem desvio e sem selo; a abaixo de 20 mostra só a contagem', async () => {
    renderizarCartao(<CartaoT3 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T3: (r: {
          status: string
          naturezas: {
            abaixoDe20: boolean
            itens: { quantidade: number; pct: number | null }
          }[]
        }) => {
          r.status = 'ok'
          r.naturezas.forEach((n, i) => {
            n.abaixoDe20 = i === 1
            n.itens.pct = i === 1 ? null : 10
            n.itens.quantidade = i === 1 ? 7 : 30
          })
        },
      }),
    })
    const el = await pronto('T3')
    expect(within(el).getAllByText(/realizado 10/).length).toBeGreaterThan(0)
    expect(within(el).getByText(/7 itens · amostra pequena/)).toBeInTheDocument()
    expect(within(el).queryByText(/desvio [+\d-]/)).not.toBeInTheDocument()
    expect(within(el).queryByText(/acordado/i)).not.toBeInTheDocument()
    expect(within(el).getByTestId('leitura-T3')).toHaveTextContent('como as entregas se dividiram')
    expect(within(el).getByTestId('leitura-T3')).toHaveTextContent('abaixo de 100%')
  })
})

describe('T4: demanda x capacidade', () => {
  const ok = (extra: object) => ({
    status: 'ok',
    n: 40,
    janela: null,
    valor: {
      chegada: { min: 1, max: 5, mediana: 3, media: 3 },
      vazao: { min: 1, max: 5, mediana: 3, media: 3 },
      razao: 1,
      backlog: 10,
      semanasParaZerar: 4,
      filaCresce: false,
      situacaoFila: 'diminui',
      saldo: 0,
      ...extra,
    },
  })
  const comClasse = (fn: (c: Record<string, unknown>) => void) =>
    new FonteAjustada({
      T4: (r: { classes: Record<string, unknown>[] }) => {
        const padrao = r.classes.find((c) => c.classe === 'Média') as Record<string, unknown>
        fn(padrao)
      },
    })

  it('fila que não cresce com semanas para zerar; razão indefinida e semanas ausentes na tabela', async () => {
    renderizarCartao(<CartaoT4 filtros={FILTROS_FLUXO} />, {
      fonte: comClasse((c) => (c.estatistica = ok({ semanasParaZerar: 4 }))),
    })
    const el = await pronto('T4')
    expect(within(el).getByTestId('leitura-T4')).toHaveTextContent('Semanas para zerar a fila: 4.')
  })

  it('K-657: fila estável não diz que zera nem que cresce, na leitura e na tabela', async () => {
    renderizarCartao(<CartaoT4 filtros={FILTROS_FLUXO} />, {
      fonte: comClasse(
        (c) => (c.estatistica = ok({ situacaoFila: 'estavel', semanasParaZerar: null, razao: 1 })),
      ),
    })
    const el = await pronto('T4')
    const leitura = within(el).getByTestId('leitura-T4')
    expect(leitura).toHaveTextContent('A fila fica estável: chegam tantos itens quanto saem.')
    expect(leitura).not.toHaveTextContent('Semanas para zerar')
    expect(leitura).not.toHaveTextContent('cresce')
    const tabela = within(el).getByTestId('tabela-T4-classes')
    const linha = within(tabela).getByRole('row', { name: /^Média/ })
    expect(linha).toHaveTextContent('Não zera: a fila está estável')
    expect(linha).not.toHaveTextContent('cresce')
  })

  it('razão indefinida (sem chegadas) com fila que diminui sem número: tabela mostra "—"', async () => {
    renderizarCartao(<CartaoT4 filtros={FILTROS_FLUXO} />, {
      fonte: comClasse((c) => (c.estatistica = ok({ semanasParaZerar: null, razao: null }))),
    })
    const el = await pronto('T4')
    const tabela = within(el).getByTestId('tabela-T4-classes')
    expect(within(tabela).getByText('Indefinida (sem chegadas)')).toBeInTheDocument()
    const leitura = within(el).getByTestId('leitura-T4')
    expect(leitura).toHaveTextContent('A fila diminui.')
    expect(leitura).not.toHaveTextContent('cresce')
    expect(leitura).not.toHaveTextContent('Semanas para zerar a fila')
    const linha = within(tabela).getByRole('row', { name: /^Média/ })
    const colunaZerar = within(tabela)
      .getAllByRole('columnheader')
      .findIndex((h) => h.textContent.includes('Semanas para zerar'))
    expect(colunaZerar).toBeGreaterThan(-1)
    expect(linha.children[colunaZerar]).toHaveTextContent(/^—$/)
  })

  it('fila que cresce: a leitura e a tabela avisam', async () => {
    renderizarCartao(<CartaoT4 filtros={FILTROS_FLUXO} />, {
      fonte: comClasse(
        (c) =>
          (c.estatistica = ok({
            filaCresce: true,
            situacaoFila: 'cresce',
            semanasParaZerar: null,
            razao: 1.5,
          })),
      ),
    })
    const el = await pronto('T4')
    expect(within(el).getByTestId('leitura-T4')).toHaveTextContent('A fila cresce')
    const linha = within(within(el).getByTestId('tabela-T4-classes')).getByRole('row', {
      name: /^Média/,
    })
    expect(linha).toHaveTextContent('Não zera: a fila cresce')
  })

  it('K-922: fixture 251 chegadas x 250 entregas cresce, mesmo com razão arredondada 1,00', async () => {
    renderizarCartao(<CartaoT4 filtros={FILTROS_FLUXO} />, {
      fonte: comClasse(
        (c) =>
          (c.estatistica = ok({
            situacaoFila: 'cresce',
            semanasParaZerar: null,
            razao: 251 / 250,
            chegada: { mediana: 251, media: 251 },
            vazao: { mediana: 250, media: 250 },
          })),
      ),
    })
    const el = await pronto('T4')
    const leitura = within(el).getByTestId('leitura-T4')
    expect(leitura).toHaveTextContent('A fila cresce: chegam mais itens do que saem.')
    expect(leitura).not.toHaveTextContent('estável')
    const linha = within(within(el).getByTestId('tabela-T4-classes')).getByRole('row', {
      name: /^Média/,
    })
    expect(linha).toHaveTextContent('1,00 (chega um pouco mais do que sai)')
    expect(linha).toHaveTextContent('Não zera: a fila cresce')
  })

  it('prioridade com amostra insuficiente: leitura "n de 20" e bloco de amostra insuficiente', async () => {
    renderizarCartao(<CartaoT4 filtros={FILTROS_FLUXO} />, {
      fonte: comClasse((c) => (c.estatistica = { ...INSUF, n: 9 })),
    })
    const el = await pronto('T4')
    expect(within(el).getByTestId('leitura-T4')).toHaveTextContent(
      'amostra pequena, 9 itens concluídos',
    )
    expect(within(el).getByTestId('amostra-insuficiente-T4')).toBeInTheDocument()
  })

  it('sem a prioridade Média no resultado, não há leitura nem gráfico (nada é inventado)', async () => {
    renderizarCartao(<CartaoT4 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T4: (r: { classes: { classe: string }[] }) => {
          r.classes = r.classes.filter((c) => c.classe !== 'Média')
        },
      }),
    })
    const el = await pronto('T4')
    expect(within(el).queryByTestId('leitura-T4')).toBeNull()
    expect(within(el).queryByTestId('amostra-insuficiente-T4')).toBeNull()
  })
})

describe('T5: parcela de falha', () => {
  it('sem origem maior, a leitura não cita origem; voltar da aba "por área" para "por sistema"', async () => {
    const r = renderizarCartao(<CartaoT5 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T5: (x: {
          porSistema: { estatistica: { status: string; valor?: { origemMaior: unknown } } }[]
        }) => {
          x.porSistema.forEach((g) => {
            if (g.estatistica.status === 'ok' && g.estatistica.valor)
              g.estatistica.valor.origemMaior = null
          })
        },
      }),
    })
    const el = await pronto('T5')
    expect(within(el).getByTestId('leitura-T5')).not.toHaveTextContent('a maior origem')
    await userEvent.click(within(el).getByRole('tab', { name: 'Por área' }))
    expect(r.roteador.state.location.search).toContain('t5=area')
    await userEvent.click(within(el).getByRole('tab', { name: 'Por sistema' }))
    expect(r.roteador.state.location.search).not.toContain('t5=')
  })

  it('nenhum grupo com 20 itens: não publica a parcela de falha', async () => {
    renderizarCartao(<CartaoT5 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T5: (x: { porSistema: { estatistica: unknown }[] }) =>
          x.porSistema.forEach((g) => (g.estatistica = INSUF)),
      }),
    })
    const el = await pronto('T5')
    expect(within(el).getByTestId('leitura-T5')).toHaveTextContent(
      'Nenhum grupo tem amostra suficiente para publicar a parcela de falha.',
    )
  })
})

describe('T7 e T9', () => {
  it('T7 não compara com limite mesmo se a fonte trouxer um', async () => {
    renderizarCartao(<CartaoT7 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T7: (x: { kpis: { acimaDoLimite: boolean } }) => (x.kpis.acimaDoLimite = true),
      }),
    })
    const el = await pronto('T7')
    expect(within(el).getByText('Sem limite de frentes')).toBeInTheDocument()
    expect(within(el).queryByText('Acima do limite')).not.toBeInTheDocument()
    expect(within(el).queryByText('Dentro do limite')).not.toBeInTheDocument()
  })

  it.each([
    [1, 'está acima do P85'],
    [2, 'estão acima do P85'],
  ])('T7 leitura concorda com %i frente(s) acima do P85', async (n, trecho) => {
    renderizarCartao(<CartaoT7 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T7: (x: { idades: { situacao: string }[] }) =>
          x.idades.forEach((i, k) => (i.situacao = k < n ? 'acima-p95' : 'dentro')),
      }),
    })
    const el = await pronto('T7')
    expect(within(el).getByTestId('leitura-T7')).toHaveTextContent(`${n} ${trecho}`)
  })

  it('T7 leitura no singular com um projeto e uma frente aberta', async () => {
    renderizarCartao(<CartaoT7 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T7: (x: { kpis: { projetosComFrentes: number; frentesEmAndamento: number } }) => {
          x.kpis.projetosComFrentes = 1
          x.kpis.frentesEmAndamento = 1
        },
      }),
    })
    const el = await pronto('T7')
    expect(within(el).getByTestId('leitura-T7')).toHaveTextContent(
      '1 projeto tem frente em andamento (1 aberta).',
    )
  })

  it('T7 leitura com um projeto e três frentes abertas: projeto no singular, frentes no plural (K-769)', async () => {
    renderizarCartao(<CartaoT7 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T7: (x: { kpis: { projetosComFrentes: number; frentesEmAndamento: number } }) => {
          x.kpis.projetosComFrentes = 1
          x.kpis.frentesEmAndamento = 3
        },
      }),
    })
    const el = await pronto('T7')
    expect(within(el).getByTestId('leitura-T7')).toHaveTextContent(
      '1 projeto tem frentes em andamento (3 abertas).',
    )
  })

  it('T7 leitura com zero: tudo no plural, "0 projetos têm frentes em andamento (0 abertas). 0 estão acima do P85" (K-769)', async () => {
    renderizarCartao(<CartaoT7 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T7: (x: {
          kpis: { projetosComFrentes: number; frentesEmAndamento: number }
          idades: unknown[]
        }) => {
          x.kpis.projetosComFrentes = 0
          x.kpis.frentesEmAndamento = 0
          x.idades = []
        },
      }),
    })
    const el = await pronto('T7')
    expect(within(el).getByTestId('leitura-T7')).toHaveTextContent(
      '0 projetos têm frentes em andamento (0 abertas). 0 estão acima do P85',
    )
  })

  it('T9: uma frente adicionada no singular', async () => {
    renderizarCartao(<CartaoT9 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T9: (x: { projetos: { adicionadas: number }[] }) =>
          x.projetos.forEach((p) => (p.adicionadas = 1)),
      }),
    })
    const el = await pronto('T9')
    expect(
      within(el).getAllByText(/Frente adicionada depois do início: \+1 \(/).length,
    ).toBeGreaterThan(0)
  })

  it('T9: um projeto sem data de início fica fora da conta, no singular', async () => {
    renderizarCartao(<CartaoT9 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T9: (x: { projetosSemInicio: number }) => (x.projetosSemInicio = 1),
      }),
    })
    const el = await pronto('T9')
    expect(within(el).getByTestId('t9-nota-escopo')).toHaveTextContent(
      '1 projeto sem data de início ficou fora desta conta.',
    )
  })

  it('T9: vários projetos sem data de início ficam fora da conta, no plural', async () => {
    renderizarCartao(<CartaoT9 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T9: (x: { projetosSemInicio: number }) => (x.projetosSemInicio = 3),
      }),
    })
    const el = await pronto('T9')
    expect(within(el).getByTestId('t9-nota-escopo')).toHaveTextContent(
      '3 projetos sem data de início ficaram fora desta conta.',
    )
  })
})

describe('T9: estados de borda (UX T9-1, T9-2, T9-3)', () => {
  it('todos os projetos sem início: o vazio mostra quantos ficaram fora, no plural', async () => {
    renderizarCartao(<CartaoT9 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T9: (x: { projetos: unknown[]; projetosSemInicio: number; base: { n: number } }) => {
          x.projetos = []
          x.base.n = 0
          x.projetosSemInicio = 2
        },
      }),
    })
    const el = await screen.findByTestId('metrica-T9')
    expect(await within(el).findByTestId('t9-nota-vazio')).toHaveTextContent(
      'Fora da conta: 2 projetos sem data de início.',
    )
  })

  it('vazio sem projetos fora da conta: nenhuma nota', async () => {
    renderizarCartao(<CartaoT9 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T9: (x: { projetos: unknown[]; projetosSemInicio: number; base: { n: number } }) => {
          x.projetos = []
          x.base.n = 0
          x.projetosSemInicio = 0
        },
      }),
    })
    const el = await screen.findByTestId('metrica-T9')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'vazio'), {
      timeout: limiteEspera(8000),
    })
    expect(within(el).queryByTestId('t9-nota-vazio')).toBeNull()
  })

  it('sem frente original: "Frentes adicionadas depois do início" e sem frente original, sem percentual', async () => {
    renderizarCartao(<CartaoT9 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T9: (x: { projetos: { originais: number; adicionadas: number; totalFrentes: number }[] }) =>
          x.projetos.forEach((p) => {
            p.originais = 0
            p.adicionadas = 1
            p.totalFrentes = 1
          }),
      }),
    })
    const el = await pronto('T9')
    expect(
      within(el).getAllByText(/Frente adicionada depois do início: \+1 \(sem frente original\)/)
        .length,
    ).toBeGreaterThan(0)
    expect(within(el).queryByText(/o escopo cresceu/)).toBeNull()
    expect(within(el).getByTestId('leitura-T9')).toHaveTextContent(
      '1 frente foi adicionada depois do início: o projeto não tem frente original.',
    )
    expect(within(el).getByTestId('leitura-T9')).toHaveTextContent('de 1 frente concluída')
  })

  it('sem frente original com várias adicionadas: plural', async () => {
    renderizarCartao(<CartaoT9 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T9: (x: { projetos: { originais: number; adicionadas: number; totalFrentes: number }[] }) =>
          x.projetos.forEach((p) => {
            p.originais = 0
            p.adicionadas = 3
            p.totalFrentes = 3
          }),
      }),
    })
    const el = await pronto('T9')
    expect(
      within(el).getAllByText(/Frentes adicionadas depois do início: \+3 \(sem frente original\)/)
        .length,
    ).toBeGreaterThan(0)
  })

  it('a nota explica a regra sem vocabulário técnico', async () => {
    renderizarCartao(<CartaoT9 filtros={FILTROS_FLUXO} />, { fonte: new FonteAjustada({}) })
    const el = await pronto('T9')
    expect(within(el).getByTestId('t9-nota-escopo')).toHaveTextContent(
      'O sistema não registra quando a frente foi ligada ao projeto',
    )
  })
})

describe('Painel Tático: faixa "Pede atenção"', () => {
  it('mais de uma prioridade fora da meta: plural; a alocação não gera alerta de desvio (E7.496)', async () => {
    renderizarApp(
      '/tatico',
      new FonteAjustada({
        T2: (x: { classes: { statusMeta: string }[] }) =>
          x.classes.forEach((c) => (c.statusMeta = 'fora')),
        T3: (x: { status: string }) => {
          x.status = 'ok'
        },
      }),
    )
    await screen.findByTestId('faixa-atencao')
    expect(
      await screen.findByText(
        /Aderência ao prazo combinado \(SLE\) abaixo da meta em \d+ prioridades/,
      ),
    ).toBeInTheDocument()
    expect(screen.queryByText(/desvio acima de 10 p\.p\./)).not.toBeInTheDocument()
  })
})
