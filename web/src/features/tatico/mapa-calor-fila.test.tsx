import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MapaCalor } from '@/components/charts'
import { limiteEspera } from '@/test/espera'
import { renderizarApp } from '@/test/helpers'
import { COMUM, FonteFixa, JANELA } from '@/features/painel/testes/fonteFixa'
import { NOTAS_TATICO } from './notas'

const porEtapa = [
  { etapa: 'Fila' as const, contagem: 129 },
  { etapa: 'Espera' as const, contagem: 22 },
  { etapa: 'Execução' as const, contagem: 10 },
  { etapa: 'Homologação' as const, contagem: 0 },
]
const t2 = {
  ...COMUM,
  janelaPercentis: JANELA,
  semPrioridade: { n: 1, total: 300 },
  classes: [
    {
      classe: 'Média',
      sle: { diasUteis: 9, publicadoEm: '2026-03-02' },
      n: 200,
      dentroDoSle: { status: 'ok' as const, k: 39, n: 200, pct: 19.5 },
      statusMeta: 'fora',
      estouros: { total: 161, porEtapa },
    },
  ],
}

describe('T2: Fila separada no mapa de calor', () => {
  it('mostra a frase na Fila e as quatro contagens da API sem alteração', async () => {
    renderizarApp('/tatico', new FonteFixa({ T2: t2 }))
    const mapa = within(
      await screen.findByTestId('metrica-T2', {}, { timeout: limiteEspera(20000) }),
    ).getByRole('table')
    const fila = within(mapa).getByRole('columnheader', { name: /Fila/ })
    expect(fila).toHaveTextContent('antes de o relógio começar')
    const celulas = within(within(mapa).getByRole('row', { name: /Média/ })).getAllByRole('cell')
    expect(celulas.map((c) => c.textContent)).toEqual(['129', '22', '10', '0'])
  })

  it('o como ler explica a Fila em frase simples', () => {
    expect(NOTAS_TATICO.T2.comoLer).toContain('porque não faz parte do prazo combinado')
  })

  it('com a opção, só a Fila tem a divisória e só ela tem a frase', () => {
    const { container } = render(
      <MapaCalor
        descricao="d"
        rotuloLinhas="L"
        linhas={['a']}
        colunas={['Fila', 'Espera', 'Execução']}
        valores={[[3, 1, 2]]}
        separada={{ coluna: 'Fila', frase: 'antes de o relógio começar' }}
      />,
    )
    const cab = screen.getAllByRole('columnheader').slice(1)
    const comDivisoria = [...cab, ...screen.getAllByRole('cell')].filter((e) =>
      e.className.includes('border-r-2'),
    )
    expect(comDivisoria.map((e) => e.textContent)).toEqual(['Filaantes de o relógio começar', '3'])
    expect(container.querySelectorAll('span.block')).toHaveLength(1)
    expect(cab[0]).toHaveTextContent('antes de o relógio começar')
  })

  it('etapa ausente na API vira 0 na célula', async () => {
    const parcial = { ...t2.classes[0]!, estouros: { total: 1, porEtapa: porEtapa.slice(0, 2) } }
    renderizarApp('/tatico', new FonteFixa({ T2: { ...t2, classes: [parcial] } }))
    const mapa = within(
      await screen.findByTestId('metrica-T2', {}, { timeout: limiteEspera(20000) }),
    ).getByRole('table')
    const celulas = within(within(mapa).getByRole('row', { name: /Média/ })).getAllByRole('cell')
    expect(celulas.map((c) => c.textContent)).toEqual(['129', '22', '0', '0'])
  })

  it('sem a opção, o MapaCalor renderiza como antes (sem frase e sem divisória)', () => {
    render(
      <MapaCalor
        descricao="d"
        rotuloLinhas="L"
        linhas={['a']}
        colunas={['Fila', 'Espera']}
        valores={[[3, 1]]}
      />,
    )
    expect(screen.queryByText(/antes de o relógio/)).toBeNull()
    expect(screen.getByRole('columnheader', { name: 'Fila' }).className).not.toContain('border-r')
  })
})
