import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderizarApp } from '@/test/helpers'
import { COMUM, FonteFixa, J } from '@/features/painel/testes/fonteFixa'
import { limiteEspera } from '@/test/espera'
import { CATALOGO } from '@/content/catalogo-metricas'
import { NOTAS_OPERACIONAL } from './notas'

// K-750: a meta do O7 vale para os meses mostrados (K-750, decisão 1a e A3); o texto do O7 nunca fala em trimestre.
const tipo = (acima: boolean) => ({
  tipo: 'Melhoria',
  entrou: 5,
  saiu: 1,
  saldoPeriodo: 4,
  saldoAcumulado: 4,
  situacao: 'estavel',
  entradaAcimaDaSaidaNosMeses: acima,
  // A2 do QA: o campo velho leva o valor oposto; só o campo novo pode decidir a frase e o selo.
  entradaAcimaDaSaidaNoTrimestre: !acima,
  meses: [{ mes: '2026-09', emAndamento: false, entrada: 5, saida: 1, saldoAcumulado: 4 }],
})

const leituraDoO7 = async (acima: boolean) => {
  renderizarApp(
    '/operacional?cadencia=semanal&periodo=4s',
    new FonteFixa({
      O7: {
        ...COMUM,
        base: { n: 6, unidade: 'cards', janela: J },
        mesesExibidos: 6,
        totais: { entrou: 5, saiu: 1 },
        porTipo: [tipo(acima)],
      },
    }),
  )
  const el = await screen.findByTestId('metrica-O7')
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
    timeout: limiteEspera(4000),
  })
  return el
}

describe('O7 sem trimestre (K-750)', () => {
  it('catálogo e notas: meta nos meses mostrados, sem a palavra trimestre', () => {
    const o7 = CATALOGO.find((m) => m.id === 'O7')
    expect(o7?.meta).toBe('Saída ≥ entrada em cada tipo, em cada mês')
    expect(NOTAS_OPERACIONAL.O7.meta).toBe(
      'Saída maior ou igual à entrada por tipo, em cada mês (a meta é mensal; a tela marca mês a mês).',
    )
    expect(JSON.stringify([o7, NOTAS_OPERACIONAL.O7])).not.toMatch(/trimest/i)
  })

  it.each([true, false])(
    'cartão na tela (entrada acima = %s): nenhum texto cita trimestre',
    async (acima) => {
      const el = await leituraDoO7(acima)
      const texto = el.textContent
      expect(texto).not.toMatch(/trimest|3 últimos meses/i)
      // A1 do QA: a asserção vai no nó da frase, não no contêiner.
      const frase = within(el).getByText(
        acima
          ? /Entrada acima da saída nos meses mostrados: Melhoria\./
          : /Nenhum tipo tem entrada acima da saída nos meses mostrados\./,
      )
      expect(frase).toBeInTheDocument()
      // K-798: o selo diz o recorte.
      if (acima) {
        expect(
          within(el).getByText('Entrada acima da saída nos meses mostrados'),
        ).toBeInTheDocument()
      }
    },
  )
})
