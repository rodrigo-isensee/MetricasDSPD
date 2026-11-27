import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { COMUM, FonteFixa, J, insuf } from '@/features/painel/testes/fonteFixa'
import { limiteEspera } from '@/test/espera'

const cartao = async (c: string, url: string, fonte: FonteFixa) => {
  renderizarApp(url, fonte)
  const el = await screen.findByTestId(`metrica-${c}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(4000),
  })
  return el
}

describe('Total da coluna nas barras empilhadas dos cartões O7 e O4 (K-604)', () => {
  it('O7: o rótulo acessível da barra de entrada traz o total do mês e, em andamento, o aviso', async () => {
    const mes = (m: string, e: number, s: number, andamento = false) => ({
      mes: m,
      emAndamento: andamento,
      entrada: e,
      saida: s,
      saldoAcumulado: 0,
    })
    const tipo = (t: string, entrou: number) => ({
      tipo: t,
      entrou,
      saiu: 1,
      saldoPeriodo: entrou - 1,
      saldoAcumulado: 0,
      situacao: 'estavel',
      entradaAcimaDaSaidaNosMeses: false,
      entradaAcimaDaSaidaNoTrimestre: false,
      meses: [mes('2026-09', entrou, 1), mes('2026-10', 2, 0, true)],
    })
    const el = await cartao(
      'O7',
      '/operacional?cadencia=semanal&periodo=4s',
      new FonteFixa({
        O7: {
          ...COMUM,
          base: { n: 8, unidade: 'cards', janela: J },
          mesesExibidos: 6,
          totais: { entrou: 8, saiu: 3 },
          porTipo: [tipo('Melhoria', 5), tipo('Incidente', 3)],
        },
      }),
    )
    await within(el).findAllByRole('img')
    const nomes = within(el)
      .getAllByRole('img')
      .map((i) => i.getAttribute('aria-label') ?? '')
    expect(nomes).toContain('set/2026 - Entrada: 8 cards. Melhoria: 5 cards')
    expect(nomes).toContain('set/2026 - Saída: 2 cards. Incidente: 1 cards')
    expect(nomes.some((n) => /^out\/2026 - Entrada: 4 cards \(em andamento/.test(n))).toBe(true)
  })

  it('O4 por tipo (padrão): total da semana em itens; sem empilhar, sem total', async () => {
    const el = await cartao(
      'O4',
      '/operacional?cadencia=semanal',
      new FonteFixa({
        O4: {
          ...COMUM,
          semanas: [
            {
              semana: '2026-09-21',
              itens: 7,
              emAndamento: false,
              porTipo: [
                { tipo: 'Melhoria', itens: 4 },
                { tipo: 'Incidente', itens: 3 },
              ],
            },
          ],
          janelaFaixa: J,
          faixa: insuf(7),
        },
      }),
    )
    const empilhar = within(el).getByRole('checkbox', { name: /Empilhar por tipo/ })
    expect(await within(el).findAllByRole('img', { name: /: 7 itens\. / })).toHaveLength(2)
    await userEvent.click(empilhar)
    expect(within(el).queryAllByRole('img', { name: /7 itens/ })).toHaveLength(0)
  })
})
