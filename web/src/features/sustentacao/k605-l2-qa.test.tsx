import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FILTROS_SUSTENTACAO, FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import userEvent from '@testing-library/user-event'
import { CartaoS3 } from './components/CartaoS3'
import { CartaoS5 } from './components/CartaoS5'
import { CartaoS6 } from './components/CartaoS6'
import { limiteEspera } from '@/test/espera'

// QA do K-605 L2 (E18.23): bordas de S3 (sem prioridade: zero, um, vários) e S5/S6 (1, 2, 3 meses; 19 e 20 itens).
const pronto = async (codigo: string) => {
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(8000),
  })
  return el
}

type MesS3 = {
  emAndamento: boolean
  total: number
  p1p2Pct: number | null
  porPrioridade: { prioridade: string; n: number; pct: number | null }[]
}
const NS = [10, 9, 60, 30, 16] // soma 125
const s3 = (total: number) =>
  new FonteAjustada({
    S3: (r: { meses: MesS3[] }) =>
      r.meses.forEach((m) => {
        m.emAndamento = false
        m.total = total
        m.p1p2Pct = 15
        m.porPrioridade = ['P1', 'P2', 'P3', 'P4', 'P5'].map((prioridade, k) => ({
          prioridade,
          n: NS[k]!,
          pct: null,
        }))
      }),
  })

describe('S3: série Sem prioridade (P1 a P5), Q2/A4', () => {
  it('zero sem prioridade: sem frase, sem série na legenda e na tabela', async () => {
    renderizarCartao(<CartaoS3 filtros={FILTROS_SUSTENTACAO} />, { fonte: s3(125) })
    const el = await pronto('S3')
    expect(within(el).getByTestId('leitura-S3')).not.toHaveTextContent('não têm prioridade')
    expect(within(el).queryByText('Sem prioridade (P1 a P5)')).toBeNull()
  })

  it('vários: a frase traz o número e a tabela equivalente traz a série com a soma que fecha o total', async () => {
    renderizarCartao(<CartaoS3 filtros={FILTROS_SUSTENTACAO} />, { fonte: s3(175) })
    const el = await pronto('S3')
    await userEvent.click(within(el).getByRole('button', { name: 'Ver como tabela' }))
    expect(within(el).getByTestId('leitura-S3')).toHaveTextContent(
      '50 chamados não têm prioridade de P1 a P5.',
    )
    const tabela = within(el)
      .getAllByRole('table')
      .find((t) => within(t).queryByRole('columnheader', { name: /Sem prioridade/ }))!
    expect(tabela).toBeDefined()
    const linha = within(tabela).getAllByRole('row')[1]!
    expect(linha).toHaveTextContent('175')
    expect(linha).toHaveTextContent('50')
  })

  it('em Proporção a série Sem prioridade não existe (fica só no absoluto)', async () => {
    renderizarCartao(<CartaoS3 filtros={FILTROS_SUSTENTACAO} />, {
      url: '/?s3=proporcao',
      fonte: s3(175),
    })
    const el = await pronto('S3')
    await waitFor(() =>
      expect(within(el).getByRole('button', { name: 'Proporção' })).toHaveAttribute(
        'aria-pressed',
        'true',
      ),
    )
    expect(within(el).queryByText('Sem prioridade (P1 a P5)')).toBeNull()
  })

  it('total menor que a soma das barras não inventa série negativa', async () => {
    renderizarCartao(<CartaoS3 filtros={FILTROS_SUSTENTACAO} />, { fonte: s3(100) })
    const el = await pronto('S3')
    expect(within(el).queryByText('Sem prioridade (P1 a P5)')).toBeNull()
    expect(within(el).getByTestId('leitura-S3')).not.toHaveTextContent('não têm prioridade')
  })
})

const evol = (nMeses: number, n: number) => (r: { evolucao: unknown[]; base: { n: number } }) => {
  r.evolucao = r.evolucao.slice(0, nMeses)
  r.base.n = n
}

describe.each([
  ['S5', CartaoS5, 's5'],
  ['S6', CartaoS6, 's6'],
] as const)('%s: evolução mensal com poucos meses e selo', (codigo, Cartao, chave) => {
  const montar = (nMeses: number, n: number) =>
    renderizarCartao(<Cartao filtros={FILTROS_SUSTENTACAO} />, {
      url: `/?${chave}=evolucao`,
      fonte: new FonteAjustada({ [codigo]: evol(nMeses, n) }),
    })

  it('com 3 meses não há aviso de poucos meses, e a evolução aparece', async () => {
    montar(3, 40)
    const el = await pronto(codigo)
    expect(within(el).queryByTestId(`${chave}-poucos-meses`)).toBeNull()
    expect(within(el).getByRole('button', { name: 'Evolução mensal' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('com 1 mês o aviso fala no singular e lista o mês', async () => {
    montar(1, 40)
    const el = await pronto(codigo)
    expect(within(el).getByTestId(`${chave}-poucos-meses`)).toHaveTextContent(
      /^Só há 1 mês com dado \(\S+\)\./,
    )
  })

  it('19 itens têm o selo; 20 itens não têm (fronteira)', async () => {
    montar(3, 19)
    const el = await pronto(codigo)
    expect(within(el).getByTestId('selo-amostra-pequena')).toHaveTextContent('19 chamados')
  })
  it('com 20 itens não há selo', async () => {
    montar(3, 20)
    const el = await pronto(codigo)
    expect(within(el).queryByTestId('selo-amostra-pequena')).toBeNull()
  })
})
