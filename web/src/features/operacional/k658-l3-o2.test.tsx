import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FILTROS_FLUXO, FonteAjustada, J } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { CartaoO2 } from './components/CartaoO2'
import { NOTAS_OPERACIONAL } from './notas'

vi.setConfig({ testTimeout: 45000 })

// O gráfico não escreve os valores como texto: o espião guarda as referências que o cartão entrega a ele.
const chamadas = vi.hoisted(() => ({ referencias: [] as readonly unknown[] }))
vi.mock('@/components/charts', async (importar) => {
  const real = await importar<typeof import('@/components/charts')>()
  return {
    ...real,
    Dispersao: (props: Parameters<typeof real.Dispersao>[0]) => {
      chamadas.referencias = props.referencias ?? []
      return real.Dispersao(props)
    },
  }
})
const ultimasReferencias = () => chamadas.referencias

/**
 * K-658 L3 (regra 4a): O2 com a referência do tipo de 1 a 19 itens mostra as linhas P50/P85/P95 e a situação de
 * cada item do irmão do servidor, com o selo e o n; sem o irmão, só o aviso. O front não calcula.
 */
type Obj = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
const VALOR = { p50: 3, p85: 5, p95: 8 }

function pequena(n: number, comValor: boolean, comIrmao: boolean) {
  return (r: never) => {
    const o = r as Obj
    const tipo = o.tipoSugerido ?? o.tipos[0].tipo
    o.tipos.find((t: Obj) => t.tipo === tipo).referencia = {
      status: 'insuficiente',
      n,
      minimo: 20,
      janela: J,
      ...(comValor ? { valor: VALOR } : {}),
    }
    const doTipo = o.itens.filter((i: Obj) => i.tipo === tipo)
    for (const i of doTipo) {
      i.situacao = 'sem-referencia'
      delete i.situacaoAmostraPequena
    }
    if (comIrmao && doTipo[0]) doTipo[0].situacaoAmostraPequena = { n, valor: 'acima-p95' }
    o.base.unidade = 'itens abertos'
    o.acimaP95 = 0 // o servidor só conta com referência de 20 ou mais
    o.statusMeta = 'sem-referencia'
    delete o.statusMetaAmostraPequena
    if (comIrmao) o.statusMetaAmostraPequena = { n, valor: 'fora' }
  }
}

const abrir = async (ajuste: (r: never) => void) => {
  renderizarCartao(<CartaoO2 filtros={FILTROS_FLUXO} />, {
    fonte: new FonteAjustada({ O2: ajuste }),
  })
  const c = await screen.findByTestId('metrica-O2')
  await waitFor(() => expect(c).toHaveAttribute('data-estado', 'ok'))
  return c
}

describe('K-658 L3: O2 com 1 a 19 itens na referência', () => {
  it('mostra as linhas, a situação do item e o selo com o n no singular', async () => {
    const c = await abrir(pequena(1, true, true))
    const grafico = within(c).getByTestId('o2-grafico')
    expect(within(grafico).getByTestId('legenda-percentis')).toBeInTheDocument()
    expect(grafico).toHaveTextContent('Amostra pequena: 1 item entregue do tipo')
    expect(grafico).not.toHaveTextContent('Poucos itens')
    // valores do servidor nas linhas de percentil (o front não os altera)
    expect(ultimasReferencias()).toEqual([
      expect.objectContaining({ rotulo: 'P50', valor: VALOR.p50 }),
      expect.objectContaining({ rotulo: 'P85', valor: VALOR.p85 }),
      expect.objectContaining({ rotulo: 'P95', valor: VALOR.p95 }),
    ])
    // selo do topo do cartão, fora do gráfico e da lista, com a unidade da base no singular
    const topo = within(c)
      .getAllByTestId('selo-amostra-pequena')
      .find((s) => !grafico.contains(s) && !within(c).getByTestId('o2-lista').contains(s))
    expect(topo).toHaveTextContent('Amostra pequena: 1 item aberto. Use com cuidado.')
    // meta do servidor (fora) no rodapé, não a do item
    expect(c.querySelector('[data-status="fora"]')).toHaveTextContent('Fora da meta')
    // leitura: o item acima pelo irmão não vira "nenhum item acima do P95" sem qualificação
    expect(c).toHaveTextContent(
      'Referência com amostra pequena: leia como indício. Entre os tipos com referência de 20 ou mais itens entregues, nenhum item está acima do P95 do seu tipo',
    )
    expect(c).not.toHaveTextContent('Nenhum item está acima')
    const lista = within(c).getByTestId('o2-lista')
    expect(lista).toHaveTextContent('Acima do P95 do tipo')
    // a linha diz só "(amostra pequena)"; o selo com o n aparece uma vez, no gráfico (UX A2)
    expect(lista).toHaveTextContent('(amostra pequena)')
    expect(lista).not.toHaveTextContent('Amostra pequena: 1 item entregue do tipo')
    expect(within(grafico).getAllByTestId('selo-amostra-pequena')).toHaveLength(1)
  })

  it('A3: com itens acima do P95 e também item acima pelo irmão, a frase de contagem traz a qualificação', async () => {
    const base = pequena(5, true, true)
    const c = await abrir((r: never) => {
      base(r)
      const o = r as Obj
      const outro = o.itens.find((i: Obj) => !i.situacaoAmostraPequena)
      outro.situacao = 'acima-p95'
      o.acimaP95 = 1
    })
    expect(c).toHaveTextContent(
      'Referência com amostra pequena: leia como indício. 1 item está acima do P95 do seu tipo, entre os tipos com referência de 20 ou mais itens entregues (limite',
    )
  })

  it('A4: a nota do O2 diz quantos itens entregues entraram, sem a letra n', () => {
    const nota = NOTAS_OPERACIONAL.O2.comoSeCalcula
    expect(nota).toContain('selo de amostra pequena e quantos itens entregues entraram')
    expect(nota).not.toMatch(/\bo n\b/)
  })

  it('sem o valor, mantém só o aviso de amostra insuficiente', async () => {
    const c = await abrir(pequena(12, false, false))
    const grafico = within(c).getByTestId('o2-grafico')
    expect(within(grafico).queryByTestId('legenda-percentis')).not.toBeInTheDocument()
    expect(within(grafico).queryByTestId('selo-amostra-pequena')).not.toBeInTheDocument()
    expect(within(c).getByTestId('o2-lista')).toHaveTextContent(
      'Sem referência: amostra insuficiente',
    )
  })
})
