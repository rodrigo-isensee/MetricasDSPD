import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { FILTROS_SUSTENTACAO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { definirFilaImediata } from '@/components/charts/filaDeGraficos'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoS3 } from '@/features/sustentacao/components/CartaoS3'
import { CartaoS7 } from '@/features/sustentacao/components/CartaoS7'
import { CartaoS11, CartaoS12, CartaoS9 } from './sustentacao'

// K-652 L4c-1 (121, E1.653): ordenação numérica (CA-4, CA-7), amostra insuficiente no fim (CA-8) e séries por mês
// sem ordenação (CA-13) em S9, S11, S12, S3 e S7.
vi.setConfig({ testTimeout: 45000 })
beforeAll(() => definirFilaImediata(true))
afterAll(() => definirFilaImediata(false))

type Qualquer = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

const ok = (k: number, n: number, pct: number) => ({ status: 'ok', k, n, pct })
const pouco = (k: number, n: number, pct: number) => ({ status: 'insuficiente', k, n, pct })

async function abrir(ui: React.ReactElement, codigo: string, ajuste?: (r: Qualquer) => void) {
  const fonte = new FonteAjustada(ajuste ? { [codigo]: ajuste } : {})
  renderizarCartao(ui, { fonte })
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}

/** Clica no botão da coluna e espera o aria-sort antes de ler a ordem (estável sob carga). */
async function ordenar(tabela: HTMLElement, coluna: string, sentido: 'ascending' | 'descending') {
  const botao = await within(tabela).findByRole('button', { name: `Ordenar por ${coluna}` })
  await userEvent.click(botao)
  await waitFor(() =>
    expect(within(tabela).getByRole('columnheader', { name: new RegExp(coluna) })).toHaveAttribute(
      'aria-sort',
      sentido,
    ),
  )
}

const primeiraColuna = (tabela: HTMLElement) =>
  within(tabela)
    .getAllByRole('row')
    .slice(1)
    .map((r) => within(r).getAllByRole('rowheader')[0]?.textContent)

describe('K-652 L4c-1: ordenação nas tabelas da Sustentação', () => {
  it('S9: Pendências ordena em número (2, 9, 30, 100) e a linha de amostra insuficiente fica no fim nos dois sentidos', async () => {
    const est = (p50: number) => ({
      status: 'ok',
      n: 30,
      valor: { p50, p85: p50 + 1, p95: p50 + 2 },
    })
    const el = await abrir(<CartaoS9 filtros={FILTROS_SUSTENTACAO} />, 'S9', (r) => {
      r.porMotivo = [
        { motivo: 'Cem', n: 100, estatistica: { ...est(5), janela: r.base.janela } },
        { motivo: 'Dois', n: 2, estatistica: { ...est(7), janela: r.base.janela } },
        { motivo: 'Poucos', n: 1, estatistica: { status: 'insuficiente', n: 1 } },
        { motivo: 'Nove', n: 9, estatistica: { ...est(6), janela: r.base.janela } },
        { motivo: 'Trinta', n: 30, estatistica: { ...est(8), janela: r.base.janela } },
      ]
    })
    const t = within(el).getByTestId('tabela-S9')
    await ordenar(t, 'Pendências', 'ascending')
    expect(primeiraColuna(t)).toEqual(['Dois', 'Nove', 'Trinta', 'Cem', 'Poucos'])
    await ordenar(t, 'Pendências', 'descending')
    expect(primeiraColuna(t)).toEqual(['Cem', 'Trinta', 'Nove', 'Dois', 'Poucos'])
  })

  it('S11: a taxa ordena pelo percentual em número e a de 1 a 19 chamados vai ao fim', async () => {
    const el = await abrir(<CartaoS11 filtros={FILTROS_SUSTENTACAO} />, 'S11', (r) => {
      r.porGrupo = [
        { grupo: 'Cem', taxa: ok(100, 100, 100) },
        { grupo: 'Pouco', taxa: pouco(4, 10, 40) },
        { grupo: 'Cinco', taxa: ok(5, 100, 5) },
        { grupo: 'Doze', taxa: ok(25, 200, 12.5) },
      ]
    })
    const t = within(el).getByTestId('tabela-S11')
    await ordenar(t, 'Com avaliação', 'ascending')
    expect(primeiraColuna(t)).toEqual(['Cinco', 'Doze', 'Cem', 'Pouco'])
    await ordenar(t, 'Com avaliação', 'descending')
    expect(primeiraColuna(t)).toEqual(['Cem', 'Doze', 'Cinco', 'Pouco'])
  })

  it('S12: Chamados e Proporção ordenam em número; proporção de amostra pequena vai ao fim', async () => {
    const el = await abrir(<CartaoS12 filtros={FILTROS_SUSTENTACAO} />, 'S12', (r) => {
      r.campoDisponivel = true
      r.reincidencia = [
        {
          sistema: 'Cem',
          chamados: 100,
          informados: 90,
          reincidentes: 9,
          proporcao: ok(9, 90, 10),
        },
        {
          sistema: 'Dois',
          chamados: 2,
          informados: 2,
          reincidentes: 1,
          proporcao: pouco(1, 2, 50),
        },
        { sistema: 'Nove', chamados: 9, informados: 9, reincidentes: 0, proporcao: pouco(0, 9, 0) },
        {
          sistema: 'Trinta',
          chamados: 30,
          informados: 25,
          reincidentes: 5,
          proporcao: ok(5, 25, 20),
        },
      ]
    })
    const t = await within(el).findByTestId('tabela-S12-reincidencia')
    await ordenar(t, 'Chamados', 'ascending')
    expect(primeiraColuna(t)).toEqual(['Dois', 'Nove', 'Trinta', 'Cem'])
    await ordenar(t, 'Chamados', 'descending')
    expect(primeiraColuna(t)).toEqual(['Cem', 'Trinta', 'Nove', 'Dois'])
    await ordenar(t, 'Proporção', 'ascending')
    expect(primeiraColuna(t)).toEqual(['Cem', 'Trinta', 'Dois', 'Nove'])
    await ordenar(t, 'Proporção', 'descending')
    expect(primeiraColuna(t)).toEqual(['Trinta', 'Cem', 'Dois', 'Nove'])
  })

  it('S12: o rodapé do seletor de linhas conta sistemas, não "itens"', async () => {
    const el = await abrir(<CartaoS12 filtros={FILTROS_SUSTENTACAO} />, 'S12', (r) => {
      r.campoDisponivel = true
      r.reincidencia = Array.from({ length: 7 }, (_, i) => ({
        sistema: `Sistema ${i + 1}`,
        chamados: 10 + i,
        informados: 10,
        reincidentes: 1,
        proporcao: ok(1, 10, 10),
      }))
    })
    await within(el).findByTestId('tabela-S12-reincidencia')
    expect(el).toHaveTextContent(/Mostrando \d+ de 7 sistemas/)
  })

  it.each([
    ['S3', <CartaoS3 key="s3" filtros={FILTROS_SUSTENTACAO} />, 'tabela-S3-resumo'],
    ['S7', <CartaoS7 key="s7" filtros={FILTROS_SUSTENTACAO} />, 'tabela-S7-prioridade'],
  ])('%s: série por mês não tem botão de ordenar', async (codigo, ui, testid) => {
    const el = await abrir(ui, codigo)
    expect(await within(el).findByTestId(testid)).toBeInTheDocument()
    expect(within(el).queryByRole('button', { name: /^Ordenar por/ })).toBeNull()
  })
})
