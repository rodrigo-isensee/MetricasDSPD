import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { gerarCapacidadeMockV2 } from '@metricas-dspd/mock'
import { Distribuicao } from './Distribuicao'
import { Placar } from './Placar'
import { ROTULO_CATEGORIA } from './textos'

const dto = gerarCapacidadeMockV2({ hoje: '2026-11-15T12:00:00-03:00' })
const inv = dto.businessmap.investimento

describe('E1.930 busca em Placar e Distribuição (P7, P2)', () => {
  it('Placar com mais de 5 linhas filtra pela categoria, mostra "N de M" e o vazio com Limpar', async () => {
    const user = userEvent.setup()
    const total = dto.businessmap.placar.linhas.length
    expect(total).toBeGreaterThan(5)
    render(<Placar dados={dto} />)
    const campo = screen.getByRole('searchbox')
    await user.type(campo, 'evolucao de negocio')
    await waitFor(() => expect(screen.getAllByTestId('linha-placar')).toHaveLength(1))
    expect(screen.getByTestId('busca-contagem')).toHaveTextContent(`1 de ${total} linhas`)
    await user.clear(campo)
    await user.type(campo, 'zzz')
    expect(await screen.findByTestId('busca-sem-acerto')).toHaveTextContent(
      "Nenhuma linha encontrada para 'zzz'.",
    )
    await user.click(screen.getByRole('button', { name: /Limpar busca/ }))
    await waitFor(() => expect(screen.getAllByTestId('linha-placar')).toHaveLength(total))
  })

  it('Placar com até 5 linhas não tem campo', () => {
    const poucas = {
      ...dto,
      businessmap: {
        ...dto.businessmap,
        placar: { ...dto.businessmap.placar, linhas: dto.businessmap.placar.linhas.slice(0, 5) },
      },
    }
    render(<Placar dados={poucas} />)
    expect(screen.queryByRole('searchbox')).toBeNull()
  })

  it('Distribuição, na tabela, filtra pela categoria, mostra "N de M" e o vazio com Limpar', async () => {
    const user = userEvent.setup()
    const total = inv.categorias.length
    expect(total).toBeGreaterThan(5)
    render(<Distribuicao investimento={inv} />)
    await user.click(screen.getByRole('button', { name: 'Ver como tabela' }))
    const campo = screen.getByRole('searchbox')
    const alvo = ROTULO_CATEGORIA[inv.categorias[0]!.categoria]
    await user.type(campo, alvo)
    await waitFor(() => expect(screen.getAllByTestId('linha-categoria').length).toBeLessThan(total))
    expect(screen.getByTestId('busca-contagem')).toHaveTextContent(`de ${total} linhas`)
    await user.clear(campo)
    await user.type(campo, 'zzz')
    expect(await screen.findByTestId('busca-sem-acerto')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Limpar busca/ }))
    await waitFor(() => expect(screen.getAllByTestId('linha-categoria')).toHaveLength(total))
  })
})
