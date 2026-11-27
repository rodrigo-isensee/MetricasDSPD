import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { FonteAjustada } from '@/features/painel/testes/fonteFixa'
import { fonteDeTeste, renderizarApp } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'

// K-714 (decisão do dono, 27/11, opção b): o filtro de equipe lista todas as equipes; a equipe sem chamado no
// período abre uma tela vazia que explica o motivo, sem chamar de erro e sem esconder a equipe.
type Dto = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
const SEM_CHAMADO = new FonteAjustada({
  S3: (r: Dto) => {
    r.base.n = 0
  },
})

describe('K-714: equipe sem chamado no período', () => {
  it('explica o motivo em linguagem simples, sem tratar como erro, e deixa trocar a equipe', async () => {
    renderizarApp('/operacional?cadencia=sustentacao&sust_equipe=sssc-totvs', SEM_CHAMADO)
    const aviso = await screen.findByTestId('equipe-sem-chamado', undefined, {
      timeout: limiteEspera(8000),
    })
    expect(aviso).toHaveTextContent('Esta equipe não teve chamados abertos no período')
    expect(aviso).toHaveTextContent('Isso não é um erro')
    expect(within(aviso).queryByRole('alert')).toBeNull()
    expect(
      within(aviso).getByRole('button', { name: 'Remover filtro Equipe de sustentação' }),
    ).toBeInTheDocument()
    // Tela vazia: os cartões sem número não aparecem um a um.
    expect(screen.queryByTestId('metrica-S2')).toBeNull()
  })

  it('o filtro continua listando as equipes (nada de esconder)', async () => {
    renderizarApp('/operacional?cadencia=sustentacao&sust_equipe=sssc-totvs', SEM_CHAMADO)
    await screen.findByTestId('equipe-sem-chamado', undefined, { timeout: limiteEspera(8000) })
    const { equipes } = await fonteDeTeste.opcoesFiltro('acelerato')
    await userEvent.click(screen.getByTestId('filtro-equipe'))
    const lista = await screen.findByRole('dialog', { name: /Equipe/ })
    expect(equipes.length).toBeGreaterThan(0)
    expect(within(lista).getAllByRole('checkbox')).toHaveLength(equipes.length)
  })

  it('com chamados no período, a tela normal aparece e o aviso não', async () => {
    renderizarApp('/operacional?cadencia=sustentacao&sust_equipe=sssc-totvs', fonteDeTeste)
    const s2 = await screen.findByTestId('metrica-S2')
    await waitFor(() => expect(s2).toBeInTheDocument())
    expect(screen.queryByTestId('equipe-sem-chamado')).toBeNull()
  })

  it('sem equipe escolhida, o vazio geral não vira o aviso da equipe', async () => {
    renderizarApp('/operacional?cadencia=sustentacao', SEM_CHAMADO)
    await screen.findByTestId('recorte-sustentacao')
    expect(screen.queryByTestId('equipe-sem-chamado')).toBeNull()
  })
})
