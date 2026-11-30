import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderizarApp, renderizarCartao } from '@/test/helpers'
import { CartaoT8 } from '@/features/complementares/previsao'
import { limiteEspera } from '@/test/espera'
import { CartaoT4 } from './components/CartaoT4'
import {
  COMUM,
  FILTROS_FLUXO,
  FonteAjustada,
  FonteFixa,
  J,
} from '@/features/painel/testes/fonteFixa'

// K-605 L9b (CA-L9-10, 11, 12, 14): T4 com o gráfico antes da tabela, séries explicadas e faixa só
// onde a fila cresce; T8 com "Passou para a próxima sprint".
const t4 = {
  ...COMUM,
  semPrioridade: { n: 0, total: 80 },
  classes: [
    {
      classe: 'Média',
      n: 100,
      estatistica: {
        status: 'ok' as const,
        n: 100,
        janela: J,
        valor: {
          chegada: { min: 1, max: 9, mediana: 5, media: 5 },
          vazao: { min: 1, max: 9, mediana: 4, media: 4 },
          razao: 1.25,
          backlog: 10,
          semanasParaZerar: null,
          filaCresce: true,
          situacaoFila: 'cresce' as const,
          saldo: 0,
        },
      },
      statusMeta: 'sem-referencia' as const,
      totais: { chegadas: 10, saidas: 8, backlog: 10 },
      semanas: [{ semana: '2026-09-28', emAndamento: false, chegada: 5, vazao: 4 }],
    },
  ],
}

describe('K-605 L9b', () => {
  it('T4: o gráfico vem antes da tabela e as séries dizem o que contam', async () => {
    renderizarApp('/tatico', new FonteFixa({ T4: t4 }))
    const el = await screen.findByTestId('metrica-T4')
    const tabela = await within(el).findByTestId('tabela-T4-classes')
    const grafico = within(el).getByTestId('seletor-local-t4')
    expect(grafico.compareDocumentPosition(tabela) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(el).toHaveTextContent('Chegada (pedidos novos por semana)')
    expect(el).toHaveTextContent('Vazão (entregas por semana)')
    expect(el).toHaveTextContent('1,25')
  })

  it('T8: a coluna e a legenda dizem "Passou para a próxima sprint"', async () => {
    renderizarCartao(<CartaoT8 filtros={FILTROS_FLUXO} />, { fonte: new FonteAjustada({}) })
    const el = await screen.findByTestId('tabela-T8-detalhe', {}, { timeout: 40000 })
    expect(el).toHaveTextContent('Passou para a próxima sprint')
    expect(el).not.toHaveTextContent(/Carry-over/)
  })

  it('T8: a legenda da tabela também diz "Passou para a próxima sprint"', async () => {
    renderizarCartao(<CartaoT8 filtros={FILTROS_FLUXO} />, { fonte: new FonteAjustada({}) })
    await screen.findByTestId('tabela-T8-detalhe', {}, { timeout: 40000 })
    const regiao = screen.getByRole('region', { name: /^Tabela de Sprints: / })
    expect(regiao.getAttribute('aria-label')).toContain('passou para a próxima sprint')
    expect(regiao.getAttribute('aria-label')).not.toMatch(/carry-over/i)
  })
})

// CA-L9-12: a faixa só existe onde a chegada passa a vazão (semana 1 abaixo, 2 acima, 3 igual).
describe('K-605 L9b: faixa "A fila cresce" do T4', () => {
  it('só a semana com chegada acima da vazão tem faixa; tinta de alerta e legenda com o mesmo papel', async () => {
    const { container } = renderizarCartao(<CartaoT4 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({
        T4: (r: { classes: { classe: string; semanas: Record<string, unknown>[] }[] }) => {
          const media = r.classes.find((c) => c.classe === 'Média')
          if (!media) throw new Error('fixture sem a prioridade Média')
          media.semanas = [
            { semana: '2026-09-14', emAndamento: false, chegada: 3, vazao: 5 },
            { semana: '2026-09-21', emAndamento: false, chegada: 9, vazao: 4 },
            { semana: '2026-09-28', emAndamento: false, chegada: 6, vazao: 6 },
          ]
        },
      }),
    })
    const el = await screen.findByTestId('metrica-T4')
    await waitFor(() => expect(container.querySelector('.recharts-area-area')).not.toBeNull(), {
      timeout: limiteEspera(20000),
    })
    const area = container.querySelector('.recharts-area-area') as Element
    // Tinta do papel alerta, não cor de tipo.
    expect(area.getAttribute('fill')).toBe('var(--serie-alerta)')
    // Caminho: borda de cima da esquerda para a direita, depois a de baixo da direita para a esquerda.
    const pontos = (area.getAttribute('d') ?? '')
      .split(/[ML]/)
      .filter(Boolean)
      .map((p) => Number(p.replace('Z', '').split(',')[1]))
    expect(pontos).toHaveLength(6)
    const altura = (i: number) => Math.abs((pontos[i] as number) - (pontos[5 - i] as number))
    expect(altura(0)).toBe(0)
    expect(altura(1)).toBeGreaterThan(10)
    expect(altura(2)).toBe(0)
    // Legenda: rótulo e amostra com a tinta do papel alerta.
    const legenda = within(el).getByRole('list', { name: 'Legenda' })
    const item = within(legenda).getByText('A fila cresce (chegada acima da vazão)')
    expect(item.querySelector('rect[rx]')?.getAttribute('stroke')).toBe('var(--serie-alerta)')
  })
})
