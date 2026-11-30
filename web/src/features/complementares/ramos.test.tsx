import { act, render, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import {
  CATALOGO_CARTOES,
  MOTIVO_O17_CAUSA_RAIZ_SEM_DADO_REAL,
  MOTIVO_O8_POR_TAMANHO_SEM_DADO_REAL,
  ORIGENS_DEMANDA_CAMPO49,
} from '@metricas-dspd/contratos'
import { FRASE_SEM_DADO_GENERICA, fraseDoMotivo } from '@/lib/fraseDoMotivo'
import {
  FILTROS_FLUXO,
  FILTROS_SUSTENTACAO,
  FonteAjustada,
} from '@/features/painel/testes/fonteFixa'
import { fmtDiasUteis } from '@/lib/formatar'
import { fonteDeTeste, ocultarPeloPainel, renderizarApp, renderizarCartao } from '@/test/helpers'
import { MemoryRouter } from 'react-router'
import { PREFERENCIAS_PADRAO } from '@metricas-dspd/contratos'
import type { FontePreferencias } from '@/features/preferencias/fonte'
import { ProvedorPainelPreferencias } from '@/features/preferencias/ProvedorPainelPreferencias'
import { ProvedorPreferencias } from '@/features/preferencias/ProvedorPreferencias'
import { LeiaJunto } from './LeiaJunto'
import { MaisMetricas } from './MaisMetricas'
import { ListaInsuficientes } from './comuns'
import { CartaoO14, CartaoO5, CartaoO8 } from './fluxo'
import { CartaoE4, CartaoE5, CartaoT6 } from './previsao'
import { CartaoO17, CartaoS10, CartaoS12, CartaoS8, CartaoS9 } from './sustentacao'
import { limiteEspera } from '@/test/espera'

vi.setConfig({ testTimeout: 45000 })

const categoriasDaBarras = vi.hoisted(() => ({
  chamadas: [] as string[][],
  series: [] as string[][],
}))
vi.mock('@/components/charts/Barras', async (original) => {
  const m = await original<typeof import('@/components/charts/Barras')>()
  return {
    ...m,
    Barras: (p: Parameters<typeof m.Barras>[0]) => {
      categoriasDaBarras.chamadas.push(p.categorias.map((c) => c.rotulo))
      categoriasDaBarras.series.push(p.series.map((x) => x.chave))
      return m.Barras(p)
    },
  }
})

type Qualquer = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

describe('ramos dos componentes complementares', () => {
  it('lista de insuficientes vazia não desenha nada; seção fora de um painel não desenha nada', () => {
    const a = render(<ListaInsuficientes itens={[]} />)
    expect(a.container).toBeEmptyDOMElement()
    const c = render(
      <ListaInsuficientes
        itens={[
          { rotulo: 'Frente A', n: 1, valor: '5 dias' },
          { rotulo: 'Frente B', n: 7 },
        ]}
      />,
    )
    expect(c.container).toHaveTextContent('Frente A: 5 dias, amostra pequena (1 item)')
    expect(c.container).toHaveTextContent('Frente B: amostra pequena (7 itens)')
    c.unmount()
    const b = render(<MaisMetricas fonte="BusinessMap" renderizar={() => null} />)
    expect(b.container).toBeEmptyDOMElement()
  })

  it('com todas as métricas do painel ocultas, a seção diz quantas complementares estão ocultas', async () => {
    const { roteador } = renderizarApp('/preferencias')
    await ocultarPeloPainel(roteador, {
      estrategico: ['e1', 'e2', 'e3', 'ei-fl3', 'e4', 'e5', 'e6', 'e7', 'e8', 'e9'],
    })
    await act(() => roteador.navigate('/estrategico'))
    await screen.findByTestId('painel-oculto-vazio')
    expect(screen.queryByTestId('mais-metricas')).not.toBeInTheDocument()
    expect(screen.getByTestId('mais-metricas-ocultas')).toHaveTextContent(
      '6 complementares ocultas pelas suas preferências',
    )
  })

  it('o selo "Dados fictícios" só aparece quando o catálogo diz que o status é mock', async () => {
    const c = CATALOGO_CARTOES.find((x) => x.id === 'o5') as { status: string }
    const original = c.status
    c.status = 'disponivel'
    try {
      renderizarCartao(<CartaoO5 filtros={FILTROS_FLUXO} />)
      const el = await screen.findByTestId('metrica-O5')
      await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
      expect(within(el).queryByTestId('selo-ficticio')).not.toBeInTheDocument()
    } finally {
      c.status = original
    }
  })

  it('O14 mostra as origens e o aviso de sem origem informada', async () => {
    const nomes: string[] = []
    const fonte = new FonteAjustada({
      O14: (r: Qualquer) => {
        r.porOrigem.semCampo = 3
        for (const i of r.porOrigem.itens) nomes.push(i.nome)
      },
    })
    renderizarCartao(<CartaoO14 filtros={FILTROS_FLUXO} />, { fonte })
    const el = await screen.findByTestId('metrica-O14')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
    expect(
      within(el).getByText(/3 demandas do período sem origem informada, fora do gráfico/),
    ).toBeInTheDocument()
    // O contrato garante só `itens`, sem agrupamento "demais", e nomes entre as 6 opções do campo
    // (o mock traz 5 e o contrato prevê 6: o teste não fixa o número). O gráfico não desenha os
    // rótulos no jsdom; a origem líder aparece na frase de leitura.
    const rotulos: string[] = ORIGENS_DEMANDA_CAMPO49.map((o) => o.rotulo)
    expect(nomes.length).toBeGreaterThan(0)
    for (const nome of nomes) expect(rotulos).toContain(nome)
    expect(within(el).getByTestId('leitura-O14')).toHaveTextContent(
      `${nomes[0]} é a origem com mais entregas`,
    )
    expect(within(el).queryByText(/^Demais$/)).not.toBeInTheDocument()
  })

  it('Leia junto com id fora do catálogo do painel não desenha nada', async () => {
    const fonte: FontePreferencias = {
      origem: 'navegador',
      obter: () => Promise.resolve(PREFERENCIAS_PADRAO),
      salvar: () => Promise.resolve(),
    }
    render(
      <MemoryRouter>
        <ProvedorPreferencias fonte={fonte}>
          <ProvedorPainelPreferencias painel="operacional">
            <LeiaJunto id="inexistente" />
          </ProvedorPainelPreferencias>
        </ProvedorPreferencias>
      </MemoryRouter>,
    )
    await Promise.resolve()
    expect(screen.queryByTestId('leia-junto-inexistente')).not.toBeInTheDocument()
  })

  it('Leia junto fora de um painel não desenha nada', () => {
    const a = render(<LeiaJunto id="O3" />)
    expect(a.container).toBeEmptyDOMElement()
  })

  it('T6 e E5 em granularidade diária escrevem dias', async () => {
    const aDia = (v: Qualquer) => {
      for (const c of v.classes ?? []) {
        for (const t of c.termino) if (t.previsao.valor) t.previsao.valor.granularidade = 'dia'
      }
      for (const p of v.projetos ?? []) if (p.previsao.valor) p.previsao.valor.granularidade = 'dia'
    }
    const fonte = new FonteAjustada({ T6: aDia, E5: aDia })
    renderizarCartao(<CartaoT6 filtros={FILTROS_FLUXO} />, { fonte })
    const t6 = await screen.findByTestId('metrica-T6')
    await waitFor(() => expect(t6).toHaveAttribute('data-estado', 'ok'))
    expect(t6.textContent).toMatch(/\d+ dias?/)
    renderizarCartao(<CartaoE5 filtros={FILTROS_FLUXO} />, { fonte })
    const e5 = await screen.findAllByTestId('metrica-E5')
    await waitFor(() => expect(e5[0]).toHaveAttribute('data-estado', 'ok'))
  })

  it('K-736: E4 diz iniciados e não concluídos e E5 diz projetos com frentes no escopo, sem "em aberto"', async () => {
    renderizarCartao(<CartaoE4 filtros={FILTROS_FLUXO} />, { fonte: new FonteAjustada({}) })
    const e4 = await screen.findByTestId('metrica-E4')
    await waitFor(() => expect(e4).toHaveAttribute('data-estado', 'ok'))
    expect(e4.textContent).toMatch(/iniciados e ainda não concluídos/)
    expect(e4.textContent).not.toMatch(/em aberto/i)
    renderizarCartao(<CartaoE5 filtros={FILTROS_FLUXO} />, { fonte: new FonteAjustada({}) })
    const e5 = (await screen.findAllByTestId('metrica-E5')).at(-1)!
    await waitFor(() => expect(e5).toHaveAttribute('data-estado', 'ok'))
    expect(await screen.findByTestId('leitura-E5')).toHaveTextContent(
      /\d+ projetos? com frentes no escopo\./,
    )
  })

  it('E4 sem registro de natureza conta zero', async () => {
    const fonte = new FonteAjustada({
      E4: (r: Qualquer) => {
        for (const t of r.trimestres) {
          t.iniciadosPorNatureza = []
          t.iniciadosSemEntregaConcluida = 0
        }
      },
    })
    renderizarCartao(<CartaoE4 filtros={FILTROS_FLUXO} />, { fonte })
    expect(await screen.findByTestId('natureza-E4')).toHaveTextContent(
      '0,0 projetos para manter e 0,0 para evoluir',
    )
    const sem = screen.getByTestId('sem-entrega-E4')
    expect(sem).toHaveTextContent('Nenhum projeto iniciado está sem entrega concluída.')
    expect(sem).not.toHaveTextContent('ficam fora')
  })

  it('E4 mostra o n fracionário com uma casa e a contagem sem entrega concluída à parte', async () => {
    const fonte = new FonteAjustada({
      E4: (r: Qualquer) => {
        const [a, b] = r.trimestres
        a.iniciadosPorNatureza = [
          { natureza: 'Manter', n: 1.5 },
          { natureza: 'Evoluir', n: 2.25 },
        ]
        a.iniciadosSemEntregaConcluida = 1
        b.iniciadosPorNatureza = [
          { natureza: 'Manter', n: 1 },
          { natureza: 'Evoluir', n: 0.5 },
        ]
        b.iniciadosSemEntregaConcluida = 2
      },
    })
    renderizarCartao(<CartaoE4 filtros={FILTROS_FLUXO} />, { fonte })
    const natureza = await screen.findByTestId('natureza-E4')
    expect(natureza).toHaveTextContent('2,5 projetos para manter e 2,8 para evoluir')
    expect(natureza).toHaveTextContent('soma dos trimestres do gráfico')
    expect(natureza).toHaveTextContent('por isso o número pode ter casa decimal')
    expect(screen.getByTestId('sem-entrega-E4')).toHaveTextContent(
      '3 projetos iniciados sem nenhuma entrega concluída: ficam fora da conta de manter e evoluir',
    )
  })

  it('E4 com um projeto sem entrega concluída usa o singular', async () => {
    const fonte = new FonteAjustada({
      E4: (r: Qualquer) => {
        for (const t of r.trimestres) delete t.iniciadosSemEntregaConcluida
        r.trimestres[0].iniciadosSemEntregaConcluida = 1
      },
    })
    renderizarCartao(<CartaoE4 filtros={FILTROS_FLUXO} />, { fonte })
    expect(await screen.findByTestId('sem-entrega-E4')).toHaveTextContent(
      '1 projeto iniciado sem nenhuma entrega concluída: fica fora da conta de manter e evoluir',
    )
  })

  it('S8 mostra a cobertura "n de N" quando o campo não está em todos os chamados', async () => {
    const fonte = new FonteAjustada({
      S8: (r: Qualquer) => {
        r.cobertura = { n: 30, total: 50 }
        r.semResposta = 20
      },
    })
    renderizarCartao(<CartaoS8 filtros={FILTROS_SUSTENTACAO} />, { fonte })
    expect(await screen.findByTestId('cobertura-S8')).toHaveTextContent(
      'Com resposta em 30 de 50 incidentes',
    )
    expect(screen.getByTestId('sem-resposta-S8')).toHaveTextContent(
      '20 incidentes sem resposta à pergunta dos 90 dias',
    )
  })

  it('S8 diz "1 incidente sem resposta à pergunta dos 90 dias" no singular e usa o campo semResposta do contrato', async () => {
    const fonte = new FonteAjustada({
      S8: (r: Qualquer) => {
        r.cobertura = { n: 49, total: 50 }
        r.semResposta = 1
      },
    })
    renderizarCartao(<CartaoS8 filtros={FILTROS_SUSTENTACAO} />, { fonte })
    expect(await screen.findByTestId('sem-resposta-S8')).toHaveTextContent(
      '1 incidente sem resposta à pergunta dos 90 dias',
    )
  })

  it('S8 sem o campo semResposta (opcional) calcula total menos com resposta', async () => {
    const fonte = new FonteAjustada({
      S8: (r: Qualquer) => {
        r.cobertura = { n: 30, total: 50 }
        delete r.semResposta
      },
    })
    renderizarCartao(<CartaoS8 filtros={FILTROS_SUSTENTACAO} />, { fonte })
    expect(await screen.findByTestId('sem-resposta-S8')).toHaveTextContent(
      '20 incidentes sem resposta à pergunta dos 90 dias',
    )
  })

  it('S8 com cobertura de 100% não mostra o aviso de cobertura', async () => {
    const fonte = new FonteAjustada({
      S8: (r: Qualquer) => {
        r.cobertura = { n: 50, total: 50 }
      },
    })
    renderizarCartao(<CartaoS8 filtros={FILTROS_SUSTENTACAO} />, { fonte })
    await screen.findByTestId('metrica-S8')
    expect(screen.queryByTestId('cobertura-S8')).not.toBeInTheDocument()
  })

  it('S8 mostra por mês o denominador (informados) e os reincidentes', async () => {
    const fonte = new FonteAjustada({
      S8: (r: Qualquer) => {
        r.meses[0].informados = 37
        r.meses[0].reabertos = 3
      },
    })
    renderizarCartao(<CartaoS8 filtros={FILTROS_SUSTENTACAO} />, { fonte })
    const el = await screen.findByTestId('metrica-S8')
    const tabela = await within(el).findByRole('table', { name: /denominador da taxa/ })
    expect(
      within(tabela)
        .getAllByRole('columnheader')
        .map((c) => c.textContent),
    ).toEqual(['Mês', 'Com resposta', 'Reincidentes', 'Taxa'])
    expect(within(tabela).getAllByRole('row')[1]).toHaveTextContent('37')
    expect(el).toHaveTextContent('com resposta à pergunta dos 90 dias')
    expect(screen.queryByTestId('s8-falta-campo')).not.toBeInTheDocument()
  })

  it('S8 insuficiente: explica que falta preencher o campo no Acelerato e não mostra leitura', async () => {
    const fonte = new FonteAjustada({
      S8: (r: Qualquer) => {
        r.total = { status: 'insuficiente', n: 9 }
        r.cobertura = { n: 9, total: 195 }
      },
    })
    renderizarCartao(<CartaoS8 filtros={FILTROS_SUSTENTACAO} />, { fonte })
    const el = await screen.findByTestId('metrica-S8')
    expect(await within(el).findByTestId('amostra-insuficiente-S8')).toBeInTheDocument()
    expect(within(el).getByTestId('s8-falta-campo')).toHaveTextContent(
      'Falta preencher no Acelerato o campo "Este problema já ocorreu nos últimos 90 dias?"',
    )
    expect(el).not.toHaveTextContent(
      'dos incidentes com resposta à pergunta dos 90 dias são reincidentes',
    )
    expect(within(el).getByTestId('cobertura-S8')).toHaveTextContent(
      'Com resposta em 9 de 195 incidentes',
    )
  })

  it('S12 mostra a cobertura "n de N" quando o campo não está em todos os chamados', async () => {
    const fonte = new FonteAjustada({
      S12: (r: Qualquer) => {
        r.cobertura = { n: 30, total: 50 }
      },
    })
    renderizarCartao(<CartaoS12 filtros={FILTROS_SUSTENTACAO} />, { fonte })
    expect(await screen.findByTestId('cobertura-S12')).toHaveTextContent(
      'Respondida em 30 de 50 chamados',
    )
    // W2-F7 A10: a coluna usa o vocabulário da pergunta dos 90 dias, não o do campo.
    expect(screen.getByRole('columnheader', { name: 'Com resposta' })).toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: 'Com campo informado' })).toBeNull()
  })

  it('S12 com cobertura total não mostra o aviso', async () => {
    const fonte = new FonteAjustada({
      S12: (r: Qualquer) => {
        r.cobertura = { n: 50, total: 50 }
      },
    })
    renderizarCartao(<CartaoS12 filtros={FILTROS_SUSTENTACAO} />, { fonte })
    await screen.findByTestId('metrica-S12')
    expect(screen.queryByTestId('cobertura-S12')).not.toBeInTheDocument()
    expect(screen.queryByTestId('campo-sem-fonte-S12')).not.toBeInTheDocument()
  })

  it('S12 sem resposta à pergunta dos 90 dias: o aviso só na reincidência; volume e exceção de SLA seguem visíveis', async () => {
    const fonte = new FonteAjustada({
      S12: (r: Qualquer) => {
        r.campoDisponivel = false
        r.cobertura = { n: 0, total: 50 }
      },
    })
    renderizarCartao(<CartaoS12 filtros={FILTROS_SUSTENTACAO} />, { fonte })
    const el = await screen.findByTestId('metrica-S12')
    expect(await within(el).findByTestId('campo-sem-fonte-S12')).toHaveTextContent(
      'Sem resposta no período',
    )
    expect(within(el).queryByTestId('cobertura-S12')).not.toBeInTheDocument()
    expect(within(el).queryByRole('table', { name: /Reincidência por sistema/ })).toBeNull()
    expect(el).toHaveTextContent('é o sistema com mais chamados no período')
    expect(el).toHaveTextContent('Chamados abertos no sistema depois do atendimento')
  })

  it('S12 com o maior grupo sem nome no dado: o cartão diz que falta o sistema, não começa em "é o sistema"', async () => {
    const fonte = new FonteAjustada({
      S12: (r: Qualquer) => {
        r.meses = [
          {
            mes: '2026-10',
            emAndamento: false,
            total: 215,
            porSistema: [
              { sistema: '', n: 100 },
              { sistema: 'Sistema de Gestão Integrada de Atendimento ao Cliente Final', n: 40 },
              { sistema: 'ERP', n: 10 },
            ],
          },
          {
            mes: '2026-11',
            emAndamento: true,
            total: 65,
            porSistema: [{ sistema: '  ', n: 65 }],
          },
        ]
        r.campoDisponivel = true
        r.reincidencia = [
          {
            sistema: '',
            chamados: 165,
            informados: 100,
            reincidentes: 5,
            proporcao: { status: 'ok', k: 5, n: 100, pct: 5 },
          },
        ]
      },
    })
    renderizarCartao(<CartaoS12 filtros={FILTROS_SUSTENTACAO} />, { fonte })
    const leitura = await screen.findByTestId('leitura-S12')
    expect(leitura.textContent).toMatch(
      /^O maior grupo de chamados no período não tem sistema informado no dado: 165\./,
    )
    // O grupo sem nome ganha o rótulo no gráfico (a categoria que o S12 entrega à barra) e na tabela de reincidência,
    // nunca barra ou célula vazia. A checagem do gráfico lê as categorias da barra, que a tabela não alcança.
    const el = screen.getByTestId('metrica-S12')
    const doGrafico = categoriasDaBarras.chamadas.at(-1)!
    expect(doGrafico).toContain('Sem sistema informado')
    expect(doGrafico).not.toContain('')
    const tabela = await within(el).findByRole('table', { name: /Reincidência por sistema/ })
    expect(within(tabela).getByRole('rowheader', { name: 'Sem sistema informado' })).toBeVisible()
  })

  it('S12 sem meses e com exceção de SLA nula: a nota fixa aparece e o texto da reincidência não diz que nada é publicado', async () => {
    const fonte = new FonteAjustada({
      S12: (r: Qualquer) => {
        r.meses = []
        r.excecaoSla = null
        r.notas = ['excecao-sla-s12-sem-fonte']
        r.campoDisponivel = false
      },
    })
    renderizarCartao(<CartaoS12 filtros={FILTROS_SUSTENTACAO} />, { fonte })
    const el = await screen.findByTestId('metrica-S12')
    expect(await within(el).findByTestId('nota-S12-excecao-sla')).toHaveTextContent(
      'Chamados abertos no sistema depois do atendimento: sem dado (hoje essa marca não vem do Acelerato).',
    )
    const aviso = within(el).getByTestId('campo-sem-fonte-S12')
    expect(aviso).toHaveTextContent('O volume por sistema acima é dado real')
    expect(aviso).not.toHaveTextContent('nada é publicado')
  })

  it('S12 com exceção de SLA nula e sem notas na resposta mostra a nota fixa de campo sem fonte', async () => {
    const fonte = new FonteAjustada({
      S12: (r: Qualquer) => {
        r.excecaoSla = null
        r.notas = undefined
      },
    })
    renderizarCartao(<CartaoS12 filtros={FILTROS_SUSTENTACAO} />, { fonte })
    const el = await screen.findByTestId('metrica-S12')
    expect(await within(el).findByTestId('nota-S12-excecao-sla')).toHaveTextContent(
      'Chamados abertos no sistema depois do atendimento: sem dado (hoje essa marca não vem do Acelerato).',
    )
  })

  it('S12 com exceção de SLA informada não mostra a nota de campo sem fonte', async () => {
    renderizarCartao(<CartaoS12 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({ S12: (r: Qualquer) => (r.notas = undefined) }),
    })
    const el = await screen.findByTestId('metrica-S12')
    expect(within(el).queryByTestId('nota-S12-excecao-sla')).not.toBeInTheDocument()
  })

  it('O8 sem tamanho declarado mostra o tempo real e Sem dado real com o motivo só na divisão por tamanho', async () => {
    const semTamanho = new FonteAjustada({
      O8: (r: Qualquer) => {
        for (const t of r.tipos) t.porTamanho = null
        r.motivoPorTamanho = 'aguardando o campo de tamanho no quadro (WS1)'
      },
    })
    renderizarCartao(<CartaoO8 filtros={FILTROS_FLUXO} />, { fonte: semTamanho })
    const el = await screen.findByTestId('metrica-O8')
    const aviso = await within(el).findByTestId('estado-sem-dado-real-O8-por-tamanho')
    expect(aviso).toHaveTextContent('Sem dado real')
    // K-515: texto que o servidor mandou e o mapa não conhece nunca vai à tela; entra a frase genérica.
    const m = within(el).getByTestId('motivo-sem-dado-real-O8-por-tamanho')
    expect(m).toHaveTextContent('Motivo: ' + FRASE_SEM_DADO_GENERICA)
    expect(m).not.toHaveTextContent(/no quadro|WS1/)
    expect(el).toHaveTextContent('Por tamanho declarado')
    expect(el).toHaveTextContent('Mediana')
    expect(el).toHaveTextContent('P85')
    expect(within(el).queryByTestId('nota-O8-sem-tamanho')).not.toBeInTheDocument()
  })

  it('K-515: O8 com o motivo do contrato mostra a frase do mapa, sem o texto cru', async () => {
    const fonte = new FonteAjustada({
      O8: (r: Qualquer) => {
        for (const t of r.tipos) t.porTamanho = null
        r.motivoPorTamanho = MOTIVO_O8_POR_TAMANHO_SEM_DADO_REAL
      },
    })
    renderizarCartao(<CartaoO8 filtros={FILTROS_FLUXO} />, { fonte })
    const el = await screen.findByTestId('metrica-O8')
    const m = await within(el).findByTestId('motivo-sem-dado-real-O8-por-tamanho')
    expect(m).toHaveTextContent('Motivo: ' + fraseDoMotivo(MOTIVO_O8_POR_TAMANHO_SEM_DADO_REAL))
    expect(m).not.toHaveTextContent(MOTIVO_O8_POR_TAMANHO_SEM_DADO_REAL)
  })

  it('O8 com porTamanho nulo e sem motivo (contrato permite) não quebra: o gráfico por tamanho sai sem barras, sem aviso', async () => {
    const incoerente = new FonteAjustada({
      O8: (r: Qualquer) => {
        for (const t of r.tipos) t.porTamanho = null
        r.motivoPorTamanho = null
        r.tipos[0].estatistica = {
          status: 'ok',
          n: 30,
          valor: { mediana: 4, media: 5, p85: 9, acimaP85AnteriorPct: null },
          janela: r.base.janela,
        }
      },
    })
    renderizarCartao(<CartaoO8 filtros={FILTROS_FLUXO} />, { fonte: incoerente })
    const el = await screen.findByTestId('metrica-O8')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(8000),
    })
    expect(el).toHaveTextContent('Mediana')
    expect(within(el).queryByTestId('estado-sem-dado-real-O8-por-tamanho')).not.toBeInTheDocument()
    expect(within(el).getByRole('heading', { name: 'Por tamanho declarado' })).toBeInTheDocument()
  })

  const NOTA_O8 = 'nota-O8-sem-tamanho'
  const comTamanhoExceto = (nulos: number[]) =>
    new FonteAjustada({
      O8: (r: Qualquer) => {
        r.motivoPorTamanho = null
        r.tipos.forEach((t: Qualquer, i: number) => {
          t.estatistica = {
            status: 'ok',
            n: 30,
            valor: { mediana: 4, media: 5, p85: 9, acimaP85AnteriorPct: null },
            janela: r.base.janela,
          }
          t.porTamanho = nulos.includes(i) ? null : [{ tamanho: 'P', mediana: 2 }]
        })
      },
    })

  it('O8 com um tipo sem tamanho: ele sai do gráfico, fica na tabela e entra na nota em parágrafo (CA-1 a CA-4, CA-7)', async () => {
    categoriasDaBarras.chamadas.length = 0
    renderizarCartao(<CartaoO8 filtros={FILTROS_FLUXO} />, { fonte: comTamanhoExceto([0]) })
    const el = await screen.findByTestId('metrica-O8')
    const nota = await within(el).findByTestId(NOTA_O8)
    expect(nota.tagName).toBe('P')
    expect(nota.closest('svg')).toBeNull()
    expect(nota).toHaveTextContent(
      /^Sem divisão por tamanho: .+\. Nenhum card concluído desse tipo, no período, tem tamanho na régua do time\. A mediana e o P85 dele estão na tabela acima\.$/,
    )
    expect(nota.textContent.replace('P85', '')).not.toMatch(/\d|%|zero/i)
    const tipo = nota.textContent.match(/tamanho: (.+?)\./)![1]!
    const tabela = el.querySelector('table')!
    const linha = within(tabela).getByText(tipo).closest('tr')!
    expect(linha).toHaveTextContent(`${fmtDiasUteis(4)}${fmtDiasUteis(9)}`)
    const ultimas = categoriasDaBarras.chamadas.at(-1)!
    expect(ultimas.length).toBeGreaterThan(0)
    expect(ultimas).not.toContain(tipo)
  })

  it('O8 com dois tipos sem tamanho lista os nomes no plural, na ordem da tabela (CA-2)', async () => {
    renderizarCartao(<CartaoO8 filtros={FILTROS_FLUXO} />, { fonte: comTamanhoExceto([0, 1]) })
    const nota = await screen.findByTestId(NOTA_O8)
    expect(nota.textContent).toMatch(
      /^Sem divisão por tamanho: [^,]+, [^,]+?\. Nenhum card concluído desses tipos/,
    )
    expect(nota.textContent.replace('P85', '')).not.toMatch(/\d|%|zero/i)
  })

  const SEIS = ['PP', 'P', 'M', 'G', 'GG', 'XG']
  const comFaixas = (faixas: Qualquer[]) =>
    new FonteAjustada({
      O8: (r: Qualquer) => {
        r.motivoPorTamanho = null
        r.tipos.forEach((t: Qualquer) => {
          t.estatistica = {
            status: 'ok',
            n: 30,
            valor: { mediana: 4, media: 5, p85: 9, acimaP85AnteriorPct: null },
            janela: r.base.janela,
          }
          t.porTamanho = faixas
        })
      },
    })

  it('O8 mostra as seis faixas na ordem, faixa vazia com "sem entregas neste tamanho" e nunca 0 (E7.128)', async () => {
    const faixas = [
      { tamanho: 'PP', n: 0, mediana: null },
      { tamanho: 'P', n: 25, mediana: 2 },
      { tamanho: 'M', n: 0, mediana: null },
      { tamanho: 'G', n: 7, mediana: null },
      { tamanho: 'GG', n: 40, mediana: 6 },
      { tamanho: 'XG', n: 0, mediana: null },
    ]
    renderizarCartao(<CartaoO8 filtros={FILTROS_FLUXO} />, { fonte: comFaixas(faixas) })
    const el = await screen.findByTestId('metrica-O8')
    const bloco = (await within(el).findAllByTestId(/^faixas-O8-/))[0]!
    const itens = within(bloco).getAllByRole('listitem')
    expect(itens.map((i) => i.textContent.split(':')[0])).toEqual(SEIS)
    expect(itens[0]).toHaveTextContent('PP: sem entregas neste tamanho')
    expect(itens[1]).toHaveTextContent('P: tempo típico')
    expect(itens[3]).toHaveTextContent(
      'G: amostra pequena (7 itens concluídos), sem tempo típico calculado',
    )
    expect(itens[5]).toHaveTextContent('XG: sem entregas neste tamanho')
    expect(bloco.textContent).not.toMatch(/: 0\b/)
    expect(within(el).getByTestId('nota-O8-regua')).toHaveTextContent(
      'Cada time tem a sua régua de tamanho, convertida para as seis faixas',
    )
    expect(within(el).getByTestId('nota-O8-regua')).toHaveTextContent(
      'Cards de times sem régua, ou sem tamanho registrado, ficam em Sem tamanho.',
    )
  })

  it('O8 com "Sem tamanho" mostra a faixa por último; faixa ausente da resposta sai como sem entregas', async () => {
    const faixas = [
      { tamanho: 'P', n: 25, mediana: 2 },
      { tamanho: 'Sem tamanho', n: 3, mediana: null },
    ]
    renderizarCartao(<CartaoO8 filtros={FILTROS_FLUXO} />, { fonte: comFaixas(faixas) })
    const el = await screen.findByTestId('metrica-O8')
    const bloco = (await within(el).findAllByTestId(/^faixas-O8-/))[0]!
    const itens = within(bloco).getAllByRole('listitem')
    expect(itens.map((i) => i.textContent.split(':')[0])).toEqual([...SEIS, 'Sem tamanho'])
    expect(itens[0]).toHaveTextContent('PP: sem entregas neste tamanho')
    expect(itens[6]).toHaveTextContent('Sem tamanho: amostra pequena (3 itens')
  })

  it('O8: a legenda do gráfico só traz "Sem tamanho" quando há card nessa faixa (R-3)', async () => {
    categoriasDaBarras.series.length = 0
    const a = renderizarCartao(<CartaoO8 filtros={FILTROS_FLUXO} />, {
      fonte: comFaixas([
        { tamanho: 'P', n: 25, mediana: 2 },
        { tamanho: 'Sem tamanho', n: 0, mediana: null },
      ]),
    })
    await screen.findAllByTestId(/^faixas-O8-/)
    expect(categoriasDaBarras.series.at(-1)).toEqual(SEIS)
    a.unmount()
    categoriasDaBarras.series.length = 0
    renderizarCartao(<CartaoO8 filtros={FILTROS_FLUXO} />, {
      fonte: comFaixas([
        { tamanho: 'P', n: 25, mediana: 2 },
        { tamanho: 'Sem tamanho', n: 3, mediana: null },
      ]),
    })
    await screen.findAllByTestId(/^faixas-O8-/)
    expect(categoriasDaBarras.series.at(-1)).toEqual([...SEIS, 'Sem tamanho'])
  })

  it('O8 com todos os tipos com tamanho não mostra a nota (CA-6)', async () => {
    renderizarCartao(<CartaoO8 filtros={FILTROS_FLUXO} />, { fonte: comTamanhoExceto([]) })
    const el = await screen.findByTestId('metrica-O8')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(8000),
    })
    expect(within(el).queryByTestId(NOTA_O8)).not.toBeInTheDocument()
  })

  it('O17 não diz "mais frequente" quando todas as causas têm 0 incidentes', async () => {
    const zerado = new FonteAjustada({
      O17: (r: Qualquer) => {
        for (const c of r.porCausa) c.n = 0
      },
    })
    const a = renderizarCartao(<CartaoO17 filtros={FILTROS_SUSTENTACAO} />, { fonte: zerado })
    const el = await screen.findByTestId('metrica-O17')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
    expect(el).not.toHaveTextContent('mais frequente')
    expect(el).toHaveTextContent('A lista de causas é uma proposta do time.')
    a.unmount()
    renderizarCartao(<CartaoO17 filtros={FILTROS_SUSTENTACAO} />, { fonte: fonteDeTeste })
    expect(await screen.findByText(/A causa raiz mais frequente é/)).toBeInTheDocument()
  })

  it('O17 mostra os subtítulos Por causa raiz e Por sistema como títulos do cartão', async () => {
    renderizarCartao(<CartaoO17 filtros={FILTROS_SUSTENTACAO} />, { fonte: fonteDeTeste })
    const el = await screen.findByTestId('metrica-O17')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
    expect(within(el).getByRole('heading', { name: 'Por causa raiz' })).toBeInTheDocument()
    expect(within(el).getByRole('heading', { name: 'Por sistema' })).toBeInTheDocument()
  })

  it('O17 sem causa raiz mostra Sem dado real com o motivo e mantém o por sistema', async () => {
    const semCausa = new FonteAjustada({
      O17: (r: Qualquer) => {
        r.campoDisponivel = false
        r.porCausa = null
        r.motivoCausaRaiz =
          'A causa raiz do incidente é registrada em texto livre no Acelerato e por isso não é contada.'
      },
    })
    renderizarCartao(<CartaoO17 filtros={FILTROS_SUSTENTACAO} />, { fonte: semCausa })
    const el = await screen.findByTestId('metrica-O17')
    const aviso = await within(el).findByTestId('estado-sem-dado-real-O17-causa-raiz')
    expect(aviso).toHaveTextContent('Sem dado real')
    expect(within(el).getByTestId('motivo-sem-dado-real-O17-causa-raiz')).toHaveTextContent(
      'texto livre',
    )
    expect(el).not.toHaveTextContent('mais frequente')
    expect(el).toHaveTextContent('Por causa raiz')
    expect(el).toHaveTextContent('Por sistema')
    expect(el).not.toHaveTextContent('Metabase')
    expect(el).not.toHaveTextContent('A lista de causas é uma proposta do time.')
    expect(within(el).queryByTestId('campo-sem-fonte-O17')).not.toBeInTheDocument()
  })

  it('O17 com causa nula e sem motivo no corpo usa o motivo padrão', async () => {
    const semMotivo = new FonteAjustada({
      O17: (r: Qualquer) => {
        r.porCausa = null
        r.motivoCausaRaiz = null
      },
    })
    renderizarCartao(<CartaoO17 filtros={FILTROS_SUSTENTACAO} />, { fonte: semMotivo })
    const el = await screen.findByTestId('metrica-O17')
    // K-515: sem motivo no corpo vale a frase genérica do mapa, nunca o texto técnico do contrato.
    const m = await within(el).findByTestId('motivo-sem-dado-real-O17-causa-raiz')
    expect(m).toHaveTextContent('Motivo: ' + FRASE_SEM_DADO_GENERICA)
    expect(m).not.toHaveTextContent(/fonte real ainda não definida|causa raiz sem dado real/)
  })

  it('K-515: O17 com texto técnico desconhecido no motivo mostra a frase genérica, sem repetir o texto', async () => {
    const fonte = new FonteAjustada({
      O17: (r: Qualquer) => {
        r.porCausa = null
        r.motivoCausaRaiz = 'rode o ac:ref-sync (ref_dominio)'
      },
    })
    renderizarCartao(<CartaoO17 filtros={FILTROS_SUSTENTACAO} />, { fonte })
    const el = await screen.findByTestId('metrica-O17')
    const m = await within(el).findByTestId('motivo-sem-dado-real-O17-causa-raiz')
    expect(m).toHaveTextContent('Motivo: ' + FRASE_SEM_DADO_GENERICA)
    expect(el).not.toHaveTextContent(/ac:ref-sync|ref_dominio/)
  })

  it('K-515: O17 com o motivo do contrato mostra a frase do mapa', async () => {
    const fonte = new FonteAjustada({
      O17: (r: Qualquer) => {
        r.porCausa = null
        r.motivoCausaRaiz = MOTIVO_O17_CAUSA_RAIZ_SEM_DADO_REAL
      },
    })
    renderizarCartao(<CartaoO17 filtros={FILTROS_SUSTENTACAO} />, { fonte })
    const el = await screen.findByTestId('metrica-O17')
    expect(await within(el).findByTestId('motivo-sem-dado-real-O17-causa-raiz')).toHaveTextContent(
      'Motivo: ' + fraseDoMotivo(MOTIVO_O17_CAUSA_RAIZ_SEM_DADO_REAL),
    )
  })

  it('S8 acima da referência diz "Acima de 5%"', async () => {
    const fonte = new FonteAjustada({
      S8: (r: Qualquer) => {
        r.statusMeta = 'fora'
        r.total = { status: 'ok', k: 10, n: 40, pct: 25 }
      },
    })
    renderizarCartao(<CartaoS8 filtros={FILTROS_SUSTENTACAO} />, { fonte })
    expect(await screen.findByText('Acima de 5%')).toBeInTheDocument()
  })

  it('S9 mostra a pendência em horas úteis, nunca em dias úteis nem minutos (CA-1)', async () => {
    renderizarCartao(<CartaoS9 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({
        S9: (r: Qualquer) => {
          r.porMotivo[0].estatistica = {
            status: 'ok',
            n: 30,
            valor: { p50: 26.4, p85: 30, p95: 40 },
            janela: r.base.janela,
          }
        },
      }),
    })
    const el = await screen.findByTestId('metrica-S9')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(8000),
    })
    expect(el.textContent).toContain('26,4 horas úteis')
    expect(el.textContent).not.toMatch(/h úteis?\b/)
    expect(
      within(el).getByRole('heading', {
        name: 'Quanto tempo o chamado fica parado esperando alguém de fora, por motivo',
      }),
    ).toBeInTheDocument()
    for (const nome of ['Tempo típico (P50)', 'Prazo seguro (P85)', 'Limite do normal (P95)'])
      expect(
        within(el).getByRole('columnheader', { name: new RegExp(nome.replace(/[()]/g, '\\$&')) }),
      ).toBeInTheDocument()
    expect(el.textContent).not.toMatch(/dias? úteis|\d min\b/)
  })

  it('S10 com percentis publicados mostra os três e o histograma só quando existe', async () => {
    const ajuste = (histograma: unknown) => ({
      S10: ((r: Qualquer) => {
        r.prioridades[0].estatistica = {
          status: 'ok',
          n: 30,
          valor: { p50: 1, p85: 2, p95: 3 },
          janela: r.base.janela,
        }
        r.prioridades[0].histograma = histograma
      }) as never,
    })
    const a = renderizarCartao(<CartaoS10 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada(ajuste(null)),
    })
    expect(await screen.findByTestId('regua-niveis')).toHaveTextContent(/P50.*P85.*P95/)
    expect(screen.getByTestId('frase-S10')).toHaveTextContent(
      /o chamado típico espera 1 hora útil na fila de atribuição antes de alguém aceitar; 85 de cada 100 esperam até 2 horas úteis\./,
    )
    expect(screen.queryByText(/P50 .* · P85/)).toBeNull()
    a.unmount()
    renderizarCartao(<CartaoS10 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada(ajuste([{ rotulo: '0 a 1 h', min: 0, max: 1, contagem: 12 }])),
    })
    expect(await screen.findByTestId('regua-niveis')).toBeInTheDocument()
  })

  it('S10 com P1 vazia abre na primeira prioridade com dado e resume o n de cada uma', async () => {
    renderizarCartao(<CartaoS10 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({
        S10: (r: Qualquer) => {
          r.prioridades.forEach((p: Qualquer, i: number) => {
            p.n = i === 2 ? 30 : 0
            p.estatistica =
              i === 2
                ? { status: 'ok', n: 30, valor: { p50: 1, p85: 2, p95: 3 }, janela: r.base.janela }
                : { status: 'insuficiente', n: 0 }
            p.histograma = null
          })
        },
      }),
    })
    expect(await screen.findByTestId('regua-niveis')).toHaveTextContent(/P50.*P85.*P95/)
    const resumo = screen.getByTestId('resumo-S10')
    expect(resumo).toHaveTextContent(/raramente passa pela fila de atribuição/)
    expect(resumo).toHaveTextContent(/P1 0 · P2 0 · P3 30/)
  })
})
