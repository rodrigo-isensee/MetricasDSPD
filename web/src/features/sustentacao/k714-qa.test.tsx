import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'

type Dto = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
const SEM_CHAMADO = new FonteAjustada({
  S3: (r: Dto) => {
    r.base.n = 0
  },
})

describe('K-714 QA', () => {
  it('com prioridade marcada, a causa nao e atribuida a equipe', async () => {
    renderizarApp(
      '/operacional?cadencia=sustentacao&sust_equipe=sssc-totvs&sust_prioridade=p1',
      SEM_CHAMADO,
    )
    await screen.findByTestId('recorte-sustentacao', undefined, { timeout: limiteEspera(8000) })
    expect(screen.queryByTestId('equipe-sem-chamado')).toBeNull()
  })

  it('o vazio tem Limpar filtros', async () => {
    renderizarApp('/operacional?cadencia=sustentacao&sust_equipe=sssc-totvs', SEM_CHAMADO)
    const aviso = await screen.findByTestId('equipe-sem-chamado', undefined, {
      timeout: limiteEspera(8000),
    })
    expect(aviso).toHaveTextContent('Limpar filtros')
  })

  it('duas equipes: plural', async () => {
    renderizarApp(
      '/operacional?cadencia=sustentacao&sust_equipe=sssc-totvs,sssc-senior',
      SEM_CHAMADO,
    )
    const aviso = await screen.findByTestId('equipe-sem-chamado', undefined, {
      timeout: limiteEspera(8000),
    })
    expect(aviso).toHaveTextContent('Estas equipes não tiveram chamados abertos no período')
  })
})
