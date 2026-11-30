import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  MOTIVO_ALVOS_NAO_CARREGADOS,
  MOTIVO_ESCALA_NAO_PROJETADA,
  type Dominio,
  type EstadoColeta,
  type MetricaId,
} from '@metricas-dspd/contratos'
import { describe, expect, it } from 'vitest'
import { FRASE_SEM_DADO_GENERICA, fraseDoMotivo } from '@/lib/fraseDoMotivo'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { SemDadoRealErro } from '@/data'
import { FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarApp } from '@/test/helpers'
import { textoAlerta, textoIndicador, type Alerta, type Indicador } from './textos'

const alerta = (codigo: string, valor: number, de: number | null = null) =>
  ({ nivel: 'operacional', metrica: 'X', ancora: 'x', codigo, valor, de }) as unknown as Alerta
const ind = (codigo: string, valor: number | null, de: number | null = null, status = 'fora') =>
  ({
    metrica: codigo,
    codigo,
    valor,
    de,
    base: { n: 1, unidade: 'u' },
    status,
    amostra: null,
  }) as unknown as Indicador

describe('textos da Visão geral', () => {
  it('todo código de alerta tem frase com os números do DTO (com e sem denominador)', () => {
    const casos: [string, string][] = [
      ['O2_ACIMA_P95', '3 de 10 itens acima do P95 de idade'],
      ['O1_WIP_ACIMA_LIMITE', 'Trabalho em progresso dentro do limite em só 3 de 10 dias úteis'],
      ['O12_VENCIDOS_INTERNOS', '3 itens vencidos por causa interna'],
      ['O10_BACKLOG_180', '3 itens do backlog com mais de 180 dias'],
      ['T2_ABAIXO_85', 'Aderência ao prazo combinado (SLE) abaixo de 85% em 3 de 10 prioridades'],
      ['T4_RAZAO_FORA', 'fora de 0,9 a 1,0 em 3 de 10 prioridades'],
      ['T9_ESCOPO', '3 de 10 projetos com frentes adicionadas depois do início'],
      ['E2_ABAIXO_60', 'Evolução vinculada a objetivo em 3% (meta: 60% ou mais)'],
      ['E3_SEM_RESULTADO', '3 de 10 iniciativas sem resultado declarado'],
      ['S2_ABAIXO_90', 'abaixo de 90% em 3 de 10 prioridades'],
      ['S1_MEDIANA_ACIMA_ALVO', 'Mediana acima do alvo em 3 de 10 prioridades'],
    ]
    for (const [codigo, trecho] of casos)
      expect(textoAlerta(alerta(codigo, 3, 10))).toContain(trecho)
    expect(textoAlerta(alerta('O2_ACIMA_P95', 3))).toBe('3 itens acima do P95 de idade')
  })

  it('todo indicador tem frase; valor ausente conta zero; código desconhecido cai no formato genérico', () => {
    const casos: [string, string][] = [
      ['O2', '3 de 10 acima do P95 de idade (O2)'],
      ['O1', 'Trabalho em progresso dentro do limite em 3% dos dias úteis (O1)'],
      ['BLOQUEADOS', '3 bloqueados agora'],
      ['T2', '3 de 10 prioridades com aderência abaixo de 85% (T2)'],
      ['T4', '3 de 10 prioridades fora de 0,9 a 1,0 (T4)'],
      ['T9', '3 de 10 projetos com frentes adicionadas depois do início (T9)'],
      ['E3', '3 de 10 iniciativas sem resultado declarado (E3)'],
      ['E2', 'Evolução vinculada a objetivo: 3% (E2)'],
      ['S2', '3 de 10 prioridades abaixo de 90% (S2)'],
      ['S1', '3 de 10 prioridades com mediana acima do alvo (S1)'],
      ['S2_P1', 'P1: 3% das restaurações no prazo (S2)'],
      ['O3', '3 (O3)'],
    ]
    for (const [codigo, texto] of casos) expect(textoIndicador(ind(codigo, 3, 10))).toBe(texto)
    expect(textoIndicador(ind('BLOQUEADOS', null))).toBe('0 bloqueados agora')
  })

  it('K-686: O1 sem limite de WIP diz que não há limite, nunca 0%', () => {
    const o1 = { ...ind('O1', null, null, 'sem-meta'), semLimite: true } as unknown as Indicador
    const texto = textoIndicador(o1)
    expect(texto).toBe('Sem limite de trabalho em progresso definido neste recorte (O1)')
    expect(texto).not.toContain('0%')
    expect(textoIndicador(ind('O1', 0, null, 'fora'))).toContain('em 0% dos dias úteis')
  })

  it('indicador sem amostra declarada: frase curta; com amostra: "Amostra pequena: n" e a unidade da base', () => {
    expect(
      textoIndicador({ ...ind('O2', null), status: 'insuficiente' } as unknown as Indicador),
    ).toBe('Amostra pequena')
    expect(
      textoIndicador({
        ...ind('O2', null),
        status: 'insuficiente',
        amostra: { n: 7 },
      } as unknown as Indicador),
    ).toBe('Amostra pequena: 7 u')
    expect(
      textoIndicador({
        ...ind('O2', null),
        status: 'insuficiente',
        amostra: { n: 1 },
      } as unknown as Indicador),
    ).toBe('Amostra pequena: 1 u')
  })
})

describe('Página Visão geral: ramos', () => {
  it('indicador com amostra pequena sem valor mostra o selo "Amostra pequena" e o n, sem número', async () => {
    renderizarApp(
      '/',
      new FonteAjustada({
        VISAO_GERAL: (r: { niveis: { indicadores: { status: string; amostra: unknown }[] }[] }) => {
          const i = (r.niveis[0] as { indicadores: { status: string; amostra: unknown }[] })
            .indicadores[0] as {
            status: string
            amostra: unknown
          }
          i.status = 'insuficiente'
          i.amostra = { n: 5 }
        },
      }),
    )
    const nivel = await screen.findByTestId('nivel-operacional')
    await waitFor(() =>
      expect(within(nivel).getAllByText('Amostra pequena').length).toBeGreaterThan(0),
    )
  })

  it('espera invisível sem segmento publicável: mostra o quanto falta, com e sem nome do segmento', async () => {
    renderizarApp(
      '/',
      new FonteAjustada({
        VISAO_GERAL: (r: {
          esperaInvisivel: {
            nivel: string
            segmentos: { rotulo: string | null; estatistica: unknown }[]
          }[]
        }) => {
          const insuf = (n: number) => ({
            status: 'insuficiente',
            n,
            minimo: 20,
            janela: { inicio: '2026-07-18', fim: '2026-10-09' },
          })
          const fl1 = r.esperaInvisivel.find(
            (e) => e.nivel === 'FL1',
          ) as (typeof r.esperaInvisivel)[number]
          fl1.segmentos.forEach((s) => (s.estatistica = insuf(9)))
          const fl2 = r.esperaInvisivel.find(
            (e) => e.nivel === 'FL2',
          ) as (typeof r.esperaInvisivel)[number]
          fl2.segmentos = [{ rotulo: null, estatistica: insuf(4) }]
          const fl3 = r.esperaInvisivel.find(
            (e) => e.nivel === 'FL3',
          ) as (typeof r.esperaInvisivel)[number]
          fl3.segmentos = []
        },
      }),
    )
    const fl1 = await screen.findByTestId('ei-resumo-fl1')
    expect(fl1).toHaveTextContent(/Amostra pequena: 9 demandas \(no maior segmento: /)
    expect(screen.getByTestId('ei-resumo-fl2')).toHaveTextContent(/Amostra pequena: 4 frentes/)
    expect(screen.getByTestId('ei-resumo-fl3')).toHaveTextContent(
      /^Estratégico:Amostra pequena\s*Ver todos/,
    )
  })

  it('espera invisível com 1 item no maior segmento insuficiente: fala "1 frente" no singular', async () => {
    renderizarApp(
      '/',
      new FonteAjustada({
        VISAO_GERAL: (r: {
          esperaInvisivel: {
            nivel: string
            segmentos: { rotulo: string | null; estatistica: unknown }[]
          }[]
        }) => {
          const fl2 = r.esperaInvisivel.find(
            (e) => e.nivel === 'FL2',
          ) as (typeof r.esperaInvisivel)[number]
          fl2.segmentos = [
            {
              rotulo: null,
              estatistica: {
                status: 'insuficiente',
                n: 1,
                minimo: 20,
                janela: { inicio: '2026-07-18', fim: '2026-10-09' },
              },
            },
          ]
        },
      }),
    )
    expect(await screen.findByTestId('ei-resumo-fl2')).toHaveTextContent(
      /Amostra pequena: 1 frente(?!s)/,
    )
  })

  it('espera invisível em dias úteis: o resumo fala "dias úteis" com uma casa; em horas, "h úteis" com duas', async () => {
    renderizarApp(
      '/',
      new FonteAjustada({
        VISAO_GERAL: (r: { esperaInvisivel: { nivel: string; unidade: string }[] }) => {
          const fl1 = r.esperaInvisivel.find((e) => e.nivel === 'FL1')
          if (fl1) fl1.unidade = 'dias-uteis'
          const fl2 = r.esperaInvisivel.find((e) => e.nivel === 'FL2')
          if (fl2) fl2.unidade = 'horas-uteis'
        },
      }),
    )
    const fl1 = await screen.findByTestId('ei-resumo-fl1')
    expect(fl1).toHaveTextContent(/cliente \d+(,\d)? dias úteis, time \d+(,\d)? dias úteis/)
    expect(fl1).not.toHaveTextContent(/horas? úteis?/)
    expect(screen.getByTestId('ei-resumo-fl2')).toHaveTextContent(
      /cliente \d+(,\d{2})? horas? úteis?, time \d+(,\d{2})? horas? úteis?/,
    )
  })

  it('o link da espera leva a aba do segmento: com busca na rota (Operacional) e sem ela (Tático)', async () => {
    renderizarApp(
      '/',
      new FonteAjustada({
        VISAO_GERAL: (r: {
          esperaInvisivel: { nivel: string; segmentos: { chave?: string | null }[] }[]
        }) => {
          const fl2 = r.esperaInvisivel.find((e) => e.nivel === 'FL2')
          // Dois segmentos nomeados (um só não é citado): o link ganha a aba do escolhido.
          if (fl2 && fl2.segmentos[0])
            fl2.segmentos = [
              { ...fl2.segmentos[0], chave: 'seg-0' },
              { ...fl2.segmentos[0], chave: 'seg-1' },
            ]
        },
      }),
    )
    const fl1 = await screen.findByTestId('ei-resumo-fl1')
    expect(within(fl1).getByRole('link')).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/operacional\?cadencia=semanal&ei_fl1=melhoria#ei-fl1$/),
    )
    expect(within(screen.getByTestId('ei-resumo-fl2')).getByRole('link')).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/tatico\?ei_fl2=seg-\d#ei-fl2$/),
    )
  })

  it('a API responde "sem dado real" para a Visão geral inteira: mostra o aviso com o motivo, sem número', async () => {
    class FonteSemDado extends MockFonteMetricas {
      constructor() {
        super({ latenciaMs: 0 })
      }
      override obter(id: MetricaId): Promise<never> {
        return Promise.reject(new SemDadoRealErro(id, MOTIVO_ALVOS_NAO_CARREGADOS))
      }
    }
    renderizarApp('/', new FonteSemDado())
    const el = await screen.findByTestId('sem-dado-real-VISAO_GERAL')
    expect(within(el).getByText('Sem dado real')).toBeInTheDocument()
    expect(within(el).getByTestId('motivo-sem-dado-real-VISAO_GERAL')).toHaveTextContent(
      fraseDoMotivo(MOTIVO_ALVOS_NAO_CARREGADOS),
    )
    expect(el).not.toHaveTextContent(MOTIVO_ALVOS_NAO_CARREGADOS)
    expect(screen.queryByTestId('nivel-operacional')).not.toBeInTheDocument()
  })

  it('DTO sem o nível Sustentação e sem a espera do FL1: omite o cartão e a linha, sem inventar dado', async () => {
    renderizarApp(
      '/',
      new FonteAjustada({
        VISAO_GERAL: (r: { niveis: { nivel: string }[]; esperaInvisivel: { nivel: string }[] }) => {
          r.niveis = r.niveis.filter((n) => n.nivel !== 'sustentacao')
          r.esperaInvisivel = r.esperaInvisivel.filter((e) => e.nivel !== 'FL1')
        },
      }),
    )
    await screen.findByTestId('nivel-operacional')
    expect(screen.queryByTestId('nivel-sustentacao')).not.toBeInTheDocument()
    expect(screen.queryByTestId('ei-resumo-fl1')).not.toBeInTheDocument()
    expect(screen.getByTestId('ei-resumo-fl2')).toBeInTheDocument()
  })

  it('?mock=erro: a Visão geral mostra o erro de página dentro do shell', async () => {
    renderizarApp('/?mock=erro')
    expect(await screen.findByTestId('erro-pagina')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(screen.getByTestId('erro-pagina')).toBeInTheDocument()
  })
})

describe('Página Visão geral: partes sem dado real (K-463)', () => {
  it('com semDadoReal contendo o Estratégico, o cartão do nível mostra o aviso e o motivo, sem número', async () => {
    renderizarApp(
      '/',
      new FonteAjustada({
        VISAO_GERAL: (r: { semDadoReal?: { parte: string; motivo: string }[] }) => {
          r.semDadoReal = [
            { parte: 'estrategico', motivo: 'Fonte do Estratégico ainda não definida' },
            { parte: 'FL3', motivo: 'Espera do Estratégico sem fonte' },
          ]
        },
      }),
    )
    const nivel = await screen.findByTestId('nivel-estrategico')
    expect(within(nivel).getByText('Sem dado real')).toBeInTheDocument()
    // K-515: motivo fora do mapa vira a frase genérica, nunca o texto recebido.
    const m = within(nivel).getByTestId('motivo-sem-dado-real-VG-estrategico')
    expect(m).toHaveTextContent(FRASE_SEM_DADO_GENERICA)
    expect(m).not.toHaveTextContent('Fonte do Estratégico ainda não definida')
    expect(within(nivel).queryByRole('list')).not.toBeInTheDocument()
    const ei = screen.getByTestId('ei-resumo-fl3')
    expect(ei).toHaveTextContent(FRASE_SEM_DADO_GENERICA)
    expect(ei).not.toHaveTextContent('Espera do Estratégico sem fonte')
    expect(ei).not.toHaveTextContent('Amostra pequena')
    expect(screen.getByTestId('nivel-operacional')).toBeInTheDocument()
    expect(within(screen.getByTestId('nivel-operacional')).queryByText('Sem dado real')).toBeNull()
  })

  it('sem o campo semDadoReal, nada muda: nenhum aviso aparece', async () => {
    renderizarApp(
      '/',
      new FonteAjustada({
        VISAO_GERAL: (r: { semDadoReal?: unknown }) => {
          delete r.semDadoReal
        },
      }),
    )
    await screen.findByTestId('nivel-estrategico')
    expect(screen.queryByText('Sem dado real')).not.toBeInTheDocument()
    expect(screen.getAllByTestId(/^indicador-/).length).toBeGreaterThan(0)
  })

  it('formato real: S1 em semDadoReal vira item da lista do cartão Sustentação, com o nome do indicador e sem número', async () => {
    renderizarApp(
      '/',
      new FonteAjustada({
        VISAO_GERAL: (r: { semDadoReal?: { parte: string; motivo: string }[] }) => {
          r.semDadoReal = [{ parte: 'S1', motivo: 'Chamado com prioridade sem escala P' }]
        },
      }),
    )
    const nivel = await screen.findByTestId('nivel-sustentacao')
    const s1 = within(nivel).getByTestId('s1-sem-dado')
    expect(s1.tagName).toBe('LI')
    expect(within(nivel).getByRole('list')).toContainElement(s1)
    expect(s1).toHaveTextContent('Primeiro atendimento e restauração')
    expect(within(s1).queryByText('S1')).toBeNull()
    expect(within(s1).getByText('Sem dado real')).toBeInTheDocument()
    expect(within(s1).getByTestId('motivo-sem-dado-real-VG-S1')).toHaveTextContent(
      FRASE_SEM_DADO_GENERICA,
    )
    expect(s1).not.toHaveTextContent('Chamado com prioridade sem escala P')
    expect(within(s1).queryByText(/\d+([.,]\d+)? ?(h|dias|%)/)).toBeNull()
  })

  it('o motivo técnico do S1 sem escala de prioridade chega em frase de quem usa o painel', async () => {
    renderizarApp(
      '/',
      new FonteAjustada({
        VISAO_GERAL: (r: { semDadoReal?: { parte: string; motivo: string }[] }) => {
          r.semDadoReal = [{ parte: 'S1', motivo: MOTIVO_ESCALA_NAO_PROJETADA }]
        },
      }),
    )
    const motivo = await screen.findByTestId('motivo-sem-dado-real-VG-S1')
    expect(motivo).toHaveTextContent(fraseDoMotivo(MOTIVO_ESCALA_NAO_PROJETADA))
    expect(motivo).not.toHaveTextContent(/escala_p|ac:reprojetar/)
  })

  class SemCalibracao extends FonteAjustada {
    override async estadoColeta(dominio: Dominio): Promise<EstadoColeta> {
      return { ...(await super.estadoColeta(dominio)), calibracao: [], metricasEmCalibracao: [] }
    }
  }

  it('selo da Sustentação: com o S1 sem dado real e status dentro, não declara meta cumprida; com o S1 avaliado, mantém o selo', async () => {
    const dentro = (r: { niveis: { nivel: string; status: string }[] }) => {
      r.niveis.find((n) => n.nivel === 'sustentacao')!.status = 'dentro'
    }
    const { unmount } = renderizarApp(
      '/',
      new SemCalibracao({
        VISAO_GERAL: (r: {
          niveis: { nivel: string; status: string }[]
          semDadoReal?: { parte: string; motivo: string }[]
        }) => {
          dentro(r)
          r.semDadoReal = [{ parte: 'S1', motivo: MOTIVO_ESCALA_NAO_PROJETADA }]
        },
      }),
    )
    const sem = await screen.findByTestId('nivel-sustentacao')
    expect(
      within(sem).getByText('Dentro da meta, sem Primeiro atendimento e restauração'),
    ).toBeInTheDocument()
    expect(within(sem).queryByText(/sem o S1/)).toBeNull()
    unmount()
    renderizarApp('/', new SemCalibracao({ VISAO_GERAL: dentro }))
    const com = await screen.findByTestId('nivel-sustentacao')
    expect(within(com).getAllByText('Dentro da meta').length).toBeGreaterThan(0)
    expect(within(com).queryByText(/sem o S1/)).toBeNull()
  })

  it('selo da Sustentação: com a API mandando atenção e o S1 sem dado real, o selo segue Atenção, sem a qualificação', async () => {
    renderizarApp(
      '/',
      new SemCalibracao({
        VISAO_GERAL: (r: {
          niveis: { nivel: string; status: string }[]
          semDadoReal?: { parte: string; motivo: string }[]
        }) => {
          r.niveis.find((n) => n.nivel === 'sustentacao')!.status = 'atencao'
          r.semDadoReal = [{ parte: 'S1', motivo: MOTIVO_ESCALA_NAO_PROJETADA }]
        },
      }),
    )
    const nivel = await screen.findByTestId('nivel-sustentacao')
    expect(within(nivel).getByText('Atenção')).toBeInTheDocument()
    expect(within(nivel).queryByText(/^Dentro da meta, sem/)).toBeNull()
    expect(within(nivel).queryByText(/sem Primeiro atendimento/)).toBeNull()
    expect(within(nivel).getByTestId('s1-sem-dado')).toBeInTheDocument()
  })

  it('FL2 isolado em semDadoReal: só a espera do Tático sai com o aviso; as demais seguem com dado', async () => {
    renderizarApp(
      '/',
      new FonteAjustada({
        VISAO_GERAL: (r: {
          esperaInvisivel: { nivel: string }[]
          semDadoReal?: { parte: string; motivo: string }[]
        }) => {
          r.esperaInvisivel = r.esperaInvisivel.filter((e) => e.nivel !== 'FL2')
          r.semDadoReal = [{ parte: 'FL2', motivo: MOTIVO_ALVOS_NAO_CARREGADOS }]
        },
      }),
    )
    const fl2 = await screen.findByTestId('ei-resumo-fl2')
    expect(within(fl2).getByText('Sem dado real')).toBeInTheDocument()
    expect(fl2).toHaveTextContent(fraseDoMotivo(MOTIVO_ALVOS_NAO_CARREGADOS))
    expect(fl2).not.toHaveTextContent(/cliente .* time/)
    expect(within(screen.getByTestId('ei-resumo-fl1')).queryByText('Sem dado real')).toBeNull()
    expect(within(screen.getByTestId('ei-resumo-sust')).queryByText('Sem dado real')).toBeNull()
  })

  it('SUST isolado em semDadoReal: só a espera da Sustentação sai com o aviso', async () => {
    renderizarApp(
      '/',
      new FonteAjustada({
        VISAO_GERAL: (r: {
          esperaInvisivel: { nivel: string }[]
          semDadoReal?: { parte: string; motivo: string }[]
        }) => {
          r.esperaInvisivel = r.esperaInvisivel.filter((e) => e.nivel !== 'SUST')
          r.semDadoReal = [{ parte: 'SUST', motivo: MOTIVO_ALVOS_NAO_CARREGADOS }]
        },
      }),
    )
    const sust = await screen.findByTestId('ei-resumo-sust')
    expect(within(sust).getByText('Sem dado real')).toBeInTheDocument()
    expect(sust).toHaveTextContent(fraseDoMotivo(MOTIVO_ALVOS_NAO_CARREGADOS))
    expect(sust).not.toHaveTextContent(/cliente .* time/)
    expect(within(screen.getByTestId('ei-resumo-fl1')).queryByText('Sem dado real')).toBeNull()
  })

  it('formato real: nível ausente em niveis e presente em semDadoReal mostra o aviso e a faixa fica parcial', async () => {
    renderizarApp(
      '/',
      new FonteAjustada({
        VISAO_GERAL: (r: {
          niveis: { nivel: string }[]
          alertas: unknown[]
          semDadoReal?: { parte: string; motivo: string }[]
        }) => {
          r.niveis = r.niveis.filter((n) => n.nivel !== 'estrategico')
          r.alertas = []
          r.semDadoReal = [{ parte: 'estrategico', motivo: 'Sem fonte do Estratégico' }]
        },
      }),
    )
    const nivel = await screen.findByTestId('nivel-estrategico')
    expect(within(nivel).getByText('Sem dado real')).toBeInTheDocument()
    expect(screen.queryByText(/Nada pede atenção agora/)).toBeNull()
    expect(screen.getByTestId('faixa-atencao-sem-dado-real-parcial')).toBeInTheDocument()
    expect(screen.queryByTestId('faixa-atencao-sem-dado-real')).toBeNull()
  })

  it('todos os níveis sem dado real: a faixa não diz "Nada pede atenção"', async () => {
    renderizarApp(
      '/',
      new FonteAjustada({
        VISAO_GERAL: (r: {
          niveis: unknown[]
          alertas: unknown[]
          semDadoReal?: { parte: string; motivo: string }[]
        }) => {
          r.niveis = []
          r.alertas = []
          r.semDadoReal = ['operacional', 'tatico', 'estrategico', 'sustentacao'].map((parte) => ({
            parte,
            motivo: 'Sem fonte',
          }))
        },
      }),
    )
    await screen.findByTestId('nivel-operacional')
    expect(screen.queryByText(/Nada pede atenção agora/)).toBeNull()
    expect(screen.getByTestId('faixa-atencao-sem-dado-real')).toHaveTextContent(
      'Sem dado real para verificar o que pede atenção.',
    )
    expect(screen.queryByTestId('faixa-atencao-sem-dado-real-parcial')).toBeNull()
  })

  it('o link do cartão sem dado real usa o mesmo texto do cartão com dado', async () => {
    renderizarApp(
      '/',
      new FonteAjustada({
        VISAO_GERAL: (r: { semDadoReal?: { parte: string; motivo: string }[] }) => {
          r.semDadoReal = [
            { parte: 'tatico', motivo: 'Sem fonte' },
            { parte: 'sustentacao', motivo: 'Sem fonte' },
          ]
        },
      }),
    )
    const tatico = await screen.findByTestId('nivel-tatico')
    expect(within(tatico).getByRole('link', { name: 'Abrir Tático' })).toBeInTheDocument()
    expect(
      within(screen.getByTestId('nivel-sustentacao')).getByRole('link', {
        name: 'Abrir Operacional · Sustentação',
      }),
    ).toBeInTheDocument()
    expect(
      within(screen.getByTestId('nivel-operacional')).getByRole('link', {
        name: 'Abrir Operacional',
      }),
    ).toBeInTheDocument()
  })

  it('com alertas vazios e sem semDadoReal, a faixa segue dizendo que nada pede atenção', async () => {
    renderizarApp(
      '/',
      new FonteAjustada({
        VISAO_GERAL: (r: { alertas: unknown[]; semDadoReal?: unknown }) => {
          r.alertas = []
          delete r.semDadoReal
        },
      }),
    )
    await screen.findByTestId('nivel-operacional')
    expect(screen.getByText(/Nada pede atenção agora/)).toBeInTheDocument()
  })
})
