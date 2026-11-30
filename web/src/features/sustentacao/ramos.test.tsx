import { render, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FILTROS_SUSTENTACAO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarApp, renderizarCartao } from '@/test/helpers'
import { TextoInsuficiente } from './components/comuns'
import { CartaoS1 } from './components/CartaoS1'
import { CartaoS3 } from './components/CartaoS3'
import { CartaoS4 } from './components/CartaoS4'
import { CartaoS5 } from './components/CartaoS5'
import { CartaoS6 } from './components/CartaoS6'
import { CartaoS7 } from './components/CartaoS7'
import { limiteEspera } from '@/test/espera'

const pronto = async (codigo: string) => {
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}
const INSUF = { status: 'insuficiente', k: 1, n: 5, minimo: 20, janela: null }

describe('S1: tempo por prioridade', () => {
  it('mediana acima do alvo, e exceção de registro no singular', async () => {
    renderizarCartao(<CartaoS1 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({
        S1: (r: {
          excecoesForaDaApuracao: number
          prioridades: Record<string, { statusMeta: string }>[]
        }) => {
          r.excecoesForaDaApuracao = 1
          r.prioridades.forEach((p) => {
            p.primeiroAtendimento!.statusMeta = 'fora'
            p.restauracao!.statusMeta = 'fora'
          })
        },
      }),
    })
    const el = await pronto('S1')
    expect(within(el).getByTestId('s1-excecoes')).toHaveTextContent(
      /^1 chamado registrado depois do atendimento ficou de fora do cálculo/,
    )
    expect(within(el).getAllByText('Tempo típico acima do prazo combinado').length).toBeGreaterThan(
      0,
    )
  })
})

describe('S1: dia útil da Sustentação (D3b)', () => {
  it('mostra o dia útil do resultado e o alvo em dias úteis com 2 casas quando a célula pede dia', async () => {
    renderizarCartao(<CartaoS1 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({
        S1: (r: {
          horasPorDiaUtil: number
          prioridades: {
            prioridade: string
            primeiroAtendimento: { alvoHoras: number; exibirEm: string | null }
            restauracao: { alvoHoras: number; exibirEm: string | null }
          }[]
        }) => {
          r.horasPorDiaUtil = 8.8
          for (const p of r.prioridades) {
            if (p.prioridade === 'P4') {
              p.primeiroAtendimento.alvoHoras = 4
              p.primeiroAtendimento.exibirEm = 'dia'
            }
            if (p.prioridade === 'P5') {
              p.restauracao.alvoHoras = 88
              p.restauracao.exibirEm = 'dia'
            }
          }
        },
      }),
    })
    const el = await pronto('S1')
    expect(within(el).getByTestId('s1-dia-util')).toHaveTextContent(
      'Dia útil da Sustentação: 8,8 horas.',
    )
    expect(el.textContent).toContain('0,45 dia útil')
    expect(el.textContent).toContain('10 dias úteis')
  })
})

describe('S1: unidade de cada prazo (K-314)', () => {
  it('mostra o alvo de cada célula na unidade e no relógio do PROC, na tabela e no rótulo', async () => {
    renderizarCartao(<CartaoS1 filtros={FILTROS_SUSTENTACAO} />)
    const el = await pronto('S1')
    const mtta = within(el).getByTestId('tabela-S1-MTTA-detalhe')
    const mttr = within(el).getByTestId('tabela-S1-MTTR-detalhe')
    expect(within(mtta).getByRole('row', { name: /^P1/ })).toHaveTextContent('15 min corridos')
    expect(within(mtta).getByRole('row', { name: /^P2/ })).toHaveTextContent('30 min corridos')
    expect(within(mttr).getByRole('row', { name: /^P1/ })).toHaveTextContent('4 h corridas')
    expect(within(mttr).getByRole('row', { name: /^P3/ })).toHaveTextContent('2 dias úteis')
    expect(within(mttr).getByRole('row', { name: /^P3/ })).not.toHaveTextContent('17,6 h')
    expect(within(mtta).getByRole('row', { name: /^P4/ })).toHaveTextContent('4 h úteis')
    expect(within(mtta).getByRole('row', { name: /^P5/ })).toHaveTextContent('1 dia útil')
  })

  it('exibirEm nulo: horas com o rótulo do relógio, sem deduzir a unidade pelo valor', async () => {
    renderizarCartao(<CartaoS1 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({
        S1: (r: {
          prioridades: {
            primeiroAtendimento: { exibirEm: string | null }
            restauracao: { exibirEm: string | null }
          }[]
        }) => {
          for (const p of r.prioridades) {
            p.primeiroAtendimento.exibirEm = null
            p.restauracao.exibirEm = null
          }
        },
      }),
    })
    const el = await pronto('S1')
    const mttr = within(el).getByTestId('tabela-S1-MTTR-detalhe')
    expect(within(mttr).getByRole('row', { name: /^P3/ })).toHaveTextContent('17,6 h úteis')
    expect(within(mttr).getByRole('row', { name: /^P1/ })).toHaveTextContent('4 h corridas')
    expect(el.textContent).not.toMatch(/\bmin corridos/)
    expect(el.textContent).not.toMatch(/dias? úteis/)
  })
})

describe('S3: entrada de chamados', () => {
  it('último mês fechado sem proporção publicada (menos de 20 chamados)', async () => {
    renderizarCartao(<CartaoS3 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({
        S3: (r: { meses: { emAndamento: boolean; total: number; p1p2Pct: number | null }[] }) =>
          r.meses.forEach((m) => {
            m.emAndamento = false
            m.total = Math.max(m.total, 1)
            m.p1p2Pct = null
          }),
      }),
    })
    const el = await pronto('S3')
    expect(within(el).getByTestId('leitura-S3')).toHaveTextContent(
      'a proporção de P1 e P2 deste mês não foi calculada.',
    )
  })

  it('a frase fala do total e a barra tem a série Sem prioridade (P1 a P5)', async () => {
    renderizarCartao(<CartaoS3 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({
        S3: (r: {
          meses: {
            emAndamento: boolean
            total: number
            p1p2Pct: number | null
            porPrioridade: { prioridade: string; n: number; pct: number | null }[]
          }[]
        }) =>
          r.meses.forEach((m, i) => {
            m.emAndamento = false
            m.total = 175
            m.p1p2Pct = 11
            m.porPrioridade = ['P1', 'P2', 'P3', 'P4', 'P5'].map((prioridade, k) => ({
              prioridade,
              n: i >= 0 ? [10, 9, 60, 30, 16][k]! : 0,
              pct: null,
            }))
          }),
      }),
    })
    const el = await pronto('S3')
    const leitura = within(el).getByTestId('leitura-S3')
    expect(leitura).toHaveTextContent('entraram 175 chamados; 19 (11%) foram P1 ou P2.')
    expect(leitura).toHaveTextContent('50 chamados não têm prioridade de P1 a P5.')
    expect(within(el).getAllByText('Sem prioridade (P1 a P5)').length).toBeGreaterThan(0)
  })

  it('na visão de proporção, lista os meses sem proporção (menos de 20 chamados)', async () => {
    renderizarCartao(<CartaoS3 filtros={FILTROS_SUSTENTACAO} />, {
      url: '/?s3=proporcao',
      fonte: new FonteAjustada({
        S3: (r: { meses: { total: number; p1p2Pct: number | null }[] }) => {
          const m = r.meses[0] as { total: number; p1p2Pct: number | null }
          m.total = 5
          m.p1p2Pct = null
        },
      }),
    })
    const el = await pronto('S3')
    expect(within(el).getByTestId('s3-sem-proporcao')).toHaveTextContent(
      /Sem proporção \(o servidor não devolveu o cálculo; o absoluto permanece\): .*\./,
    )
  })
})

describe('S4: resolução por nível', () => {
  it('se a prioridade da aba não existe no resultado, mostra a primeira disponível', async () => {
    renderizarCartao(<CartaoS4 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({
        S4: (r: { prioridades: { prioridade: string }[] }) => {
          r.prioridades = r.prioridades.filter((p) => p.prioridade !== 'P1')
        },
      }),
    })
    const el = await pronto('S4')
    const abas = within(el).getAllByRole('tab')
    expect(abas[0]).toHaveAttribute('aria-selected', 'true')
    expect(abas[0]).toHaveTextContent('P2')
  })
})

describe('S6 e S7', () => {
  it('S6 com taxa de contorno indisponível', async () => {
    renderizarCartao(<CartaoS6 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({
        S6: (r: { taxaContorno: unknown }) => (r.taxaContorno = { ...INSUF, k: 3 }),
      }),
    })
    const el = await pronto('S6')
    expect(within(el).getByTestId('leitura-S6')).toHaveTextContent(
      /Taxa de contorno indisponível: amostra pequena, 5 chamados encerrados \(3 por contorno\)/,
    )
    expect(within(el).getByTestId('s6-taxa-contorno')).toHaveTextContent('—')
  })

  it('S7 com mês sem percentual publicado (amostra insuficiente)', async () => {
    renderizarCartao(<CartaoS7 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({
        S7: (r: { ajusteDePrioridade: { meses: { pct: unknown }[] } }) =>
          r.ajusteDePrioridade.meses.forEach((m) => (m.pct = INSUF)),
      }),
    })
    const el = await pronto('S7')
    expect(within(el).getAllByText(/Amostra pequena: 5 chamados/).length).toBeGreaterThan(0)
  })
})

describe('Painel Sustentação: faixa "Pede atenção"', () => {
  it('SLA fora da meta em mais de uma prioridade e mediana acima do alvo em uma só: singular e plural', async () => {
    renderizarApp(
      '/sustentacao?mock=sem-calibracao',
      new FonteAjustada({
        S2: (r: {
          prioridades: {
            primeiroAtendimento: { statusMeta: string }
            restauracao: { statusMeta: string }
          }[]
        }) => r.prioridades.forEach((p) => (p.primeiroAtendimento.statusMeta = 'fora')),
        S1: (r: { prioridades: { restauracao: { statusMeta: string } }[] }) =>
          r.prioridades.forEach((p, i) => (p.restauracao.statusMeta = i === 0 ? 'fora' : 'dentro')),
      }),
    )
    await screen.findByTestId('faixa-atencao')
    expect(
      await screen.findByText(/Em \d+ prioridades, menos de 90% dos chamados cumprem o prazo/),
    ).toBeInTheDocument()
    expect(
      await screen.findByText(
        'Em 1 prioridade, metade ou mais dos chamados leva mais que o prazo combinado para a restauração',
      ),
    ).toBeInTheDocument()
  })

  it('uma só prioridade com SLA fora da meta (singular) e mediana acima do alvo em várias (plural)', async () => {
    renderizarApp(
      '/sustentacao?mock=sem-calibracao',
      new FonteAjustada({
        S2: (r: {
          prioridades: {
            primeiroAtendimento: { statusMeta: string }
            restauracao: { statusMeta: string }
          }[]
        }) =>
          r.prioridades.forEach((p, i) => {
            p.primeiroAtendimento.statusMeta = i === 0 ? 'fora' : 'dentro'
            p.restauracao.statusMeta = 'dentro'
          }),
        S1: (r: { prioridades: { restauracao: { statusMeta: string } }[] }) =>
          r.prioridades.forEach((p) => (p.restauracao.statusMeta = 'fora')),
      }),
    )
    expect(
      await screen.findByText('Em 1 prioridade, menos de 90% dos chamados cumprem o prazo'),
    ).toBeInTheDocument()
    expect(
      await screen.findByText(
        /Em \d+ prioridades, metade ou mais dos chamados leva mais que o prazo combinado para a restauração/,
      ),
    ).toBeInTheDocument()
  })
})

describe('TextoInsuficiente: singular e plural', () => {
  it('diz "1 chamado" com n = 1 e "12 chamados" com n = 12', () => {
    const { rerender } = render(<TextoInsuficiente n={1} />)
    expect(screen.getByText('Amostra pequena: 1 chamado')).toBeInTheDocument()
    rerender(<TextoInsuficiente n={12} />)
    expect(screen.getByText('Amostra pequena: 12 chamados')).toBeInTheDocument()
  })
})

describe('S5: evolução mensal com poucos meses (Q2) e amostra pequena', () => {
  it('mostra a evolução com 1 mês, o aviso de poucos meses e o selo de amostra pequena', async () => {
    renderizarCartao(<CartaoS5 filtros={FILTROS_SUSTENTACAO} />, {
      url: '/?s5=evolucao',
      fonte: new FonteAjustada({
        S5: (r: { evolucao: unknown[]; base: { n: number } }) => {
          r.evolucao = r.evolucao.slice(0, 1)
          r.base.n = 5
        },
      }),
    })
    const el = await pronto('S5')
    expect(within(el).getByTestId('s5-poucos-meses')).toHaveTextContent(
      /Só há 1 mês com dado \(.+\)\./,
    )
    expect(within(el).getByTestId('selo-amostra-pequena')).toHaveTextContent('5 chamados')
  })
  it('com 2 meses diz meses no plural', async () => {
    renderizarCartao(<CartaoS5 filtros={FILTROS_SUSTENTACAO} />, {
      url: '/?s5=evolucao',
      fonte: new FonteAjustada({
        S5: (r: { evolucao: unknown[] }) => {
          r.evolucao = r.evolucao.slice(0, 2)
        },
      }),
    })
    const el = await pronto('S5')
    expect(within(el).getByTestId('s5-poucos-meses')).toHaveTextContent(
      /Só há 2 meses com dado \(.+, .+\)\./,
    )
  })
})

describe('Textos da Sustentação (115 K-660): ramos e singulares', () => {
  it('S1 sem chamado fora do cálculo: frase do zero, sem número nem plural', async () => {
    renderizarCartao(<CartaoS1 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({
        S1: (r: { excecoesForaDaApuracao: number }) => (r.excecoesForaDaApuracao = 0),
      }),
    })
    const el = await pronto('S1')
    expect(within(el).getByTestId('s1-excecoes')).toHaveTextContent(
      'Nenhum chamado ficou de fora do cálculo por ter sido registrado depois do atendimento (o Acelerato hoje não informa essa marca).',
    )
  })

  it('S3 com 1 chamado, 1 deles P1: "entrou 1 chamado; 1 (100%) foi P1 ou P2"', async () => {
    renderizarCartao(<CartaoS3 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({
        S3: (r: {
          meses: {
            emAndamento: boolean
            total: number
            p1p2Pct: number | null
            porPrioridade: { prioridade: string; n: number; pct: number | null }[]
          }[]
        }) =>
          r.meses.forEach((m) => {
            m.emAndamento = false
            m.total = 1
            m.p1p2Pct = 100
            m.porPrioridade = [{ prioridade: 'P1', n: 1, pct: null }]
          }),
      }),
    })
    const el = await pronto('S3')
    expect(within(el).getByTestId('leitura-S3')).toHaveTextContent(
      'entrou 1 chamado; 1 (100%) foi P1 ou P2.',
    )
  })

  it('S7 com 1 ajuste e 1 reclassificação: singular, pergunta nova e nota da diferença para o S6', async () => {
    renderizarCartao(<CartaoS7 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({
        S7: (r: {
          ajusteDePrioridade: {
            totais: { ocorrencias: number; total: number }
            justificados: { k: number; n: number }
          }
          reclassificacaoDeTipo: { totais: { ocorrencias: number; total: number } }
        }) => {
          r.ajusteDePrioridade.totais = { ocorrencias: 1, total: 1 }
          r.ajusteDePrioridade.justificados = { k: 1, n: 1 }
          r.reclassificacaoDeTipo.totais = { ocorrencias: 1, total: 1 }
        },
      }),
    })
    const el = await pronto('S7')
    expect(el).toHaveTextContent(
      '1 chamado teve a prioridade ajustada manualmente (1 de 1 justificado) e 1 foi encerrado como "Reclassificado, não é incidente".',
    )
    expect(within(el).getByTestId('s7-prioridade-total')).toHaveTextContent('em 1 chamado')
    expect(within(el).getByTestId('s7-tipo-total')).toHaveTextContent('em 1 chamado')
    expect(within(el).getByTestId('s7-tipo-diferenca-s6')).toHaveTextContent(
      'Aqui contam chamados de todas as naturezas; no S6 o mesmo motivo conta só incidentes, por isso os números podem diferir.',
    )
    expect(el).toHaveTextContent(
      'Quantos chamados tiveram a prioridade ajustada à mão ou foram reclassificados como não incidente?',
    )
    expect(el).not.toHaveTextContent('e por quê?')
  })

  it('S5 com menos de 20 chamados: frase nova do CartaoMotivos, sem repetir a contagem do selo', async () => {
    renderizarCartao(<CartaoS5 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({
        // contrato: abaixo de 20 e sem irmão `AmostraPequena`, nenhum motivo traz percentual
        S5: (r: { base: { n: number }; motivos: { pct: number | null }[] }) => {
          r.base.n = 5
          r.motivos.forEach((m) => (m.pct = null))
        },
      }),
    })
    const el = await pronto('S5')
    expect(within(el).getByTestId('s5-sem-percentual')).toHaveTextContent(
      /^Percentuais não publicados: amostra pequena; as contagens permanecem\.$/,
    )
  })
})
