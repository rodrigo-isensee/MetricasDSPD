import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ProvedorCalibracao } from '@/components/ui'
import { NOMES_PRIORIDADE, TERMOS, textoTermo } from '@/content/termos'
import { renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { NumeroChave } from './NumeroChave'
import { numeroS1, numeroS2, numeroVazao } from './modelo'

afterEach(() => window.localStorage.clear())

/** Expressões que não podem aparecer na superfície do Resumo (fora de dica e da Ajuda): CA-1. */
const PROIBIDAS =
  /\bS[123]\b|\bO(?:2|3|4|12)\b|P1\+P2|\bWIP\b|mediana|restauração|\bP85\b|\bP95\b|Em calibração/i

const pessoaOuRanking = /ranking|ranquear|comparad[oa] com|melhor time|pior time|responsável/i

const prio = (restauracaoFora: boolean, avaliada: boolean) => ({
  prioridade: 'P1',
  primeiroAtendimento: {
    taxa: { status: avaliada ? 'ok' : 'insuficiente', k: 20, n: 25, pct: 80, minimo: 20 },
    statusMeta: restauracaoFora ? 'fora' : 'dentro',
  },
  restauracao: {
    taxa: { status: avaliada ? 'ok' : 'insuficiente', k: 20, n: 25, pct: 80, minimo: 20 },
    estatistica: { status: avaliada ? 'ok' : 'insuficiente' },
    statusMeta: restauracaoFora ? 'fora' : 'dentro',
  },
})
const sust = (ps: ReturnType<typeof prio>[]) =>
  ({ prioridades: ps, base: { n: 151, unidade: 'chamados fechados' } }) as never

describe('Resumo em linguagem simples (E2.354)', () => {
  it('CA-1 e CA-14: nenhum código, sigla ou jargão na superfície dos dois blocos, nem pessoa ou ranking', async () => {
    renderizarApp('/operacional?mock=sem-calibracao')
    const fluxo = await screen.findByTestId('resumo-fluxo', undefined, {
      timeout: limiteEspera(8000),
    })
    const sustentacao = await screen.findByTestId('resumo-sustentacao')
    await screen.findByTestId('tendencia-sustentacao', undefined, { timeout: limiteEspera(8000) })
    await screen.findByTestId('tendencia-fluxo', undefined, { timeout: limiteEspera(8000) })
    await waitFor(() => expect(screen.queryAllByTestId(/numero-.*-carregando/)).toHaveLength(0), {
      timeout: limiteEspera(8000),
    })
    for (const bloco of [fluxo, sustentacao]) {
      const texto = bloco.textContent
      expect(texto).not.toMatch(PROIBIDAS)
      expect(texto).not.toMatch(pessoaOuRanking)
    }
    // CA-2: cada número publicado traz a leitura em texto.
    for (const id of ['p85', 'vazao', 'acima-p95', 's2', 's1']) {
      const n = screen.getByTestId(`numero-${id}`)
      if (within(n).queryByTestId(`numero-${id}-valor`))
        expect(within(n).getByTestId(`numero-${id}-leitura`).textContent.length).toBeGreaterThan(20)
    }
  })

  it('CA-1 e CA-5: em período de ajuste, o selo novo e nenhuma menção a "Em calibração" no Resumo', async () => {
    renderizarApp('/operacional')
    const fluxo = await screen.findByTestId('resumo-fluxo', undefined, {
      timeout: limiteEspera(8000),
    })
    await screen.findByTestId('numero-p85', undefined, { timeout: limiteEspera(8000) })
    await waitFor(() => expect(screen.queryAllByTestId(/numero-.*-carregando/)).toHaveLength(0), {
      timeout: limiteEspera(8000),
    })
    expect(fluxo.textContent).not.toMatch(/Em calibração/)
    expect(fluxo.textContent).not.toMatch(PROIBIDAS)
  })

  it('CA-3: leitura do cartão de prazo, com zero e com k maior que zero', () => {
    expect(numeroS1(sust([prio(false, true), prio(false, true)])).leitura).toBe(
      'Bom: em nenhuma das 2 prioridades, 50 de cada 100 chamados demoraram mais que o prazo combinado.',
    )
    expect(numeroS1(sust([prio(true, true), prio(false, true), prio(false, true)])).leitura).toBe(
      'Atenção: em 1 de 3 prioridades, 50 de cada 100 chamados demoraram mais que o prazo combinado.',
    )
    expect(numeroS2(sust([prio(false, true), prio(false, true)])).leitura).toBe(
      'Bom: em todas as 2 prioridades, 90% ou mais dos chamados foram atendidos e resolvidos no prazo.',
    )
  })

  it('prioridade única avaliada: S1 e S2 dizem o bom e "na única" na atenção', () => {
    expect(numeroS1(sust([prio(false, true)])).leitura).toBe(
      'Bom: na única prioridade avaliada, 50 de cada 100 chamados foram resolvidos dentro do prazo.',
    )
    expect(numeroS1(sust([prio(true, true)])).leitura).toBe(
      'Atenção: na única prioridade avaliada, 50 de cada 100 chamados demoraram mais que o prazo combinado.',
    )
    expect(numeroS2(sust([prio(false, true)])).leitura).toBe(
      'Bom: na única prioridade avaliada, 90% ou mais dos chamados foram atendidos e resolvidos no prazo.',
    )
    expect(numeroS2(sust([prio(true, true)])).leitura).toBe(
      'Atenção: na única prioridade avaliada, menos de 90% dos chamados foram atendidos ou resolvidos no prazo.',
    )
  })

  it('em período de ajuste a leitura não leva "Bom:" nem "Atenção:"; fora dele leva', () => {
    const modelo = numeroS1(sust([prio(false, true), prio(false, true)]))
    const ver = (calibrando: boolean) => {
      const { unmount } = render(
        <MemoryRouter>
          <ProvedorCalibracao metricas={new Set(calibrando ? ['S1'] : [])} pronta>
            <dl>
              <NumeroChave
                id="s1"
                codigo="S1"
                rotulo="Prazos"
                estado="ok"
                onTentarDeNovo={vi.fn()}
                modelo={modelo}
              />
            </dl>
          </ProvedorCalibracao>
        </MemoryRouter>,
      )
      const texto = screen.getByTestId('numero-s1-leitura').textContent
      unmount()
      return texto
    }
    expect(ver(true)).toBe(
      'Em nenhuma das 2 prioridades, 50 de cada 100 chamados demoraram mais que o prazo combinado.',
    )
    expect(ver(false)).toMatch(/^Bom: /)
  })

  it('cartão de entregas sem semana fechada explica o vazio', () => {
    const o4 = {
      semanas: [{ itens: 2, emAndamento: true }],
      faixa: { status: 'insuficiente', n: 0, minimo: 20, janela: '12 semanas' },
      base: { n: 2 },
    } as never
    expect(numeroVazao(o4)).toMatchObject({
      valor: null,
      insuficiente: 'Ainda não há semana completa para mostrar.',
    })
  })

  it('CA-4: a base diz "Calculado com" e a janela vem do parâmetro único', () => {
    expect(numeroS1(sust([prio(false, true)])).base).toBe(
      'Calculado com 151 chamados já resolvidos nas últimas 12 semanas. Neste número entram as prioridades com 20 chamados ou mais; no painel de Sustentação as de menos chamados aparecem com o aviso de amostra pequena.',
    )
  })

  it('CA-7: abaixo de 20 itens não há valor nem "k de m"', () => {
    const n = numeroS1(sust([prio(false, false)]))
    expect(n.valor).toBeNull()
    expect(n.leitura).toBeUndefined()
    expect(n.insuficiente).toMatch(/chegou a 20 chamados nas últimas 12 semanas/)
  })

  it('decisão do dono: as prioridades urgentes aparecem com o nome do processo de incidente', () => {
    expect(NOMES_PRIORIDADE).toEqual({
      P1: 'P1 (Crítico)',
      P2: 'P2 (Alto)',
      P3: 'P3 (Médio)',
      P4: 'P4 (Baixo)',
      P5: 'P5 (Planejado / Muito baixo)',
    })
    expect(textoTermo('prioridades-urgentes')).toContain('P1 (Crítico) e P2 (Alto)')
    expect(textoTermo('sla')).toContain('P5 (Planejado / Muito baixo)')
  })

  it('CA-5 e CA-11: o selo de ajuste traz a dica; Enter abre o texto padrão, Esc fecha e o foco fica no gatilho', async () => {
    render(
      <MemoryRouter>
        <ProvedorCalibracao metricas={new Set(['O2'])} pronta>
          <dl>
            <NumeroChave
              id="acima-p95"
              codigo="O2"
              rotulo="Itens em andamento há mais tempo que o normal"
              estado="ok"
              onTentarDeNovo={vi.fn()}
              modelo={{
                id: 'acima-p95',
                codigo: 'O2',
                cartao: 'o2',
                rotulo: 'Itens em andamento há mais tempo que o normal',
                valor: '3',
                unidade: 'itens',
                base: 'Calculado com 42 itens em andamento hoje.',
                link: 'Ver quais itens estão parados há mais tempo, na aba Diária',
                visao: 'diaria',
              }}
            />
          </dl>
        </ProvedorCalibracao>
      </MemoryRouter>,
    )
    expect(
      screen.getByText('Período de ajuste: ainda não dizemos se está bom ou ruim'),
    ).toBeVisible()
    const gatilho = screen.getByRole('button', { name: 'O que é Período de ajuste?' })
    gatilho.focus()
    await userEvent.keyboard('{Enter}')
    expect(await screen.findByText(textoTermo('calibracao'))).toBeVisible()
    expect(textoTermo('calibracao')).toMatch(/não servem para cobrar pessoas ou times/)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByText(textoTermo('calibracao'))).toBeNull())
    expect(document.activeElement).toBe(gatilho)
  })

  it('CA-12: nenhum texto de termo novo ou alterado aparece escrito à mão em componente do Resumo', () => {
    const pasta = join(__dirname)
    const fontes = [
      ...readdirSync(pasta)
        .filter((f) => /\.tsx?$/.test(f) && !/\.test\./.test(f))
        .map((f) => join(pasta, f)),
      join(__dirname, '..', 'atencao.ts'),
    ]
    const ids = [
      'prazo-combinado',
      'calibracao',
      'prioridades-urgentes',
      'resolver-chamado',
      'meta-resumo',
      'p85',
      'sla',
      'mttr',
    ]
    for (const id of ids) {
      const termo = TERMOS.find((t) => t.id === id)
      expect(termo, id).toBeDefined()
      for (const f of fontes)
        expect(readFileSync(f, 'utf8'), `${id} em ${f}`).not.toContain(termo!.curto)
    }
  })
})
