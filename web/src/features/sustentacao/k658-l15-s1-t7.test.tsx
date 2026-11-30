import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  FILTROS_FLUXO,
  FILTROS_SUSTENTACAO,
  FonteAjustada,
  J,
} from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoS1 } from './components/CartaoS1'
import { CartaoT7 } from '@/features/tatico/components/CartaoT7'

vi.setConfig({ testTimeout: 45000 })

/**
 * K-658 L15 (regra 4a): S1 com a razão do irmão e T7 com a situação do irmão, com o selo e o n do servidor.
 * O T5 já mostra os grupos de 1 a 19 itens (L4a): aqui só se confere que segue assim.
 */
type Obj = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

const espera = async (cartao: string) => {
  const c = await screen.findByTestId(`metrica-${cartao}`)
  await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'))
  return c
}

describe('K-658 L15', () => {
  it('S1: a barra usa a razão do irmão e marca a prioridade como amostra pequena', async () => {
    const ajuste = (r: never) => {
      const c = (r as Obj).prioridades[0].restauracao
      c.estatistica = { ...c.estatistica, status: 'insuficiente', n: 1, minimo: 20 }
      c.razaoMediana = null
      c.razaoP85 = null
      c.razaoMedianaAmostraPequena = { n: 1, valor: 0.5 }
      c.razaoP85AmostraPequena = { n: 1, valor: 0.8 }
    }
    renderizarCartao(<CartaoS1 filtros={FILTROS_SUSTENTACAO} />, {
      fonte: new FonteAjustada({ S1: ajuste }),
    })
    const c = await espera('S1')
    await userEvent.click(within(c).getAllByRole('button', { name: 'Ver como tabela' })[0]!)
    const mttr = within(c).getByTestId('s1-mttr')
    expect(mttr).toHaveTextContent(/P1 · prazo .*\(amostra pequena\)/)
    expect(mttr).toHaveTextContent('50%')
  })

  it('T7: a situação da frente vem do irmão, com selo e n no singular', async () => {
    const ajuste = (r: never) => {
      const o = r as Obj
      o.referencia = {
        status: 'insuficiente',
        n: 1,
        minimo: 20,
        janela: J,
        valor: { p50: 3, p85: 5, p95: 8 },
      }
      o.idades[0].situacao = 'sem-referencia'
      o.idades[0].situacaoAmostraPequena = { n: 1, valor: 'acima-p95' }
    }
    renderizarCartao(<CartaoT7 filtros={FILTROS_FLUXO} />, {
      fonte: new FonteAjustada({ T7: ajuste }),
    })
    const c = await espera('T7')
    // a linha diz só "(amostra pequena)"; o n fica no selo da referência, uma vez (UX A5)
    expect(c).toHaveTextContent('Acima do P95 (amostra pequena)')
    expect(c).not.toHaveTextContent('amostra pequena, 1 frente')
    expect(within(c).getByTestId('selo-amostra-pequena')).toHaveTextContent('1 frente')
  })
})
