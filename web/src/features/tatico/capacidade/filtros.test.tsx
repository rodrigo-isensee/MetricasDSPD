import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { gerarCapacidadeMockV2 } from '@metricas-dspd/mock'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fonteDeTeste } from '@/test/helpers'
import { Provedores } from '@/app/App'
import CapacidadePage from './CapacidadePage'

const dados = gerarCapacidadeMockV2({ hoje: '2026-11-15T12:00:00Z' })
const MESES = [dados.mes, '2026-10', '2026-09']
const EQUIPES = [
  { equipe: 'alfa', rotulo: 'Equipe Alfa' },
  { equipe: 'beta', rotulo: 'Equipe Beta' },
]

function montar(entrada = '/tatico/capacidade', comDados = true) {
  const roteador = createMemoryRouter(
    [
      {
        path: '*',
        element: (
          <CapacidadePage {...(comDados ? { dados } : {})} meses={MESES} equipes={EQUIPES} />
        ),
      },
    ],
    { initialEntries: [entrada] },
  )
  render(
    <Provedores fonte={fonteDeTeste}>
      <RouterProvider router={roteador} />
    </Provedores>,
  )
  return roteador
}

afterEach(() => vi.restoreAllMocks())

describe('119 F2a: filtros da aba Capacidade', () => {
  it('equipe: Todas as equipes vem primeiro e é o padrão, e é uma opção por vez (select simples)', async () => {
    montar()
    const equipe = await screen.findByRole('combobox', { name: 'Equipe' })
    const opcoes = within(equipe).getAllByRole('option')
    expect(opcoes.map((o) => o.textContent)).toEqual([
      'Todas as equipes',
      'Equipe Alfa',
      'Equipe Beta',
    ])
    expect(equipe).toHaveValue('todas')
    expect(equipe).not.toHaveAttribute('multiple')
  })

  it('período: lista de meses, com o mês do contrato como padrão', async () => {
    montar()
    const mes = await screen.findByRole('combobox', { name: 'Período (mês)' })
    expect(within(mes).getAllByRole('option')).toHaveLength(3)
    expect(mes).toHaveValue(dados.mes)
  })

  it('Restaurar filtros volta ao mês do contrato e a Todas as equipes, mantendo a aba aberta', async () => {
    const u = userEvent.setup()
    const roteador = montar('/tatico/capacidade?visao=placar')
    await u.selectOptions(await screen.findByRole('combobox', { name: 'Equipe' }), 'beta')
    await u.selectOptions(screen.getByRole('combobox', { name: 'Período (mês)' }), '2026-09')
    expect(roteador.state.location.search).toContain('equipe=beta')
    expect(screen.getByRole('combobox', { name: 'Equipe' })).toHaveValue('beta')
    await u.click(screen.getByRole('button', { name: 'Restaurar filtros' }))
    expect(screen.getByRole('combobox', { name: 'Equipe' })).toHaveValue('todas')
    expect(screen.getByRole('combobox', { name: 'Período (mês)' })).toHaveValue(dados.mes)
    expect(roteador.state.location.search).toBe('?visao=placar')
  })

  it('Imprimir visão chama window.print', async () => {
    const u = userEvent.setup()
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => undefined)
    montar()
    await u.click(await screen.findByRole('button', { name: 'Imprimir visão' }))
    expect(imprimir).toHaveBeenCalledTimes(1)
  })

  it('a nota da linha de base vem do contrato: "2 de 3 meses" e "parcial" com base incompleta', async () => {
    montar()
    const nota = await screen.findByTestId('nota-linha-de-base')
    expect(nota).toHaveTextContent('média de 2 de 3 meses anteriores')
    expect(nota).toHaveTextContent('Base parcial.')
    expect(nota).not.toHaveTextContent(/Businessmap, Unidesk ou PPM/)
  })

  it('sem dado do contrato não há nota, e o rodapé do HTML continua na página', async () => {
    montar('/tatico/capacidade', false)
    expect(await screen.findByTestId('filtros-capacidade')).toBeInTheDocument()
    expect(screen.queryByTestId('nota-linha-de-base')).toBeNull()
    expect(screen.getByTestId('rodape-capacidade')).toHaveTextContent(
      'Nenhum indicador isolado demonstra produtividade, eficiência ou causalidade.',
    )
  })
})
