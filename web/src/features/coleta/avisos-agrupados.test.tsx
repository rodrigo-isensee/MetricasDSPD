import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { GrupoAvisos } from '@/components/ui'
import { limiteEspera } from '@/test/espera'
import { renderizarApp } from '@/test/helpers'

const SUST = '/operacional?cadencia=sustentacao'

describe('F7b avisos de contexto agrupados (K-074)', () => {
  it('o botão diz quantos avisos são e abre e fecha o conteúdo, ligado por aria-controls', async () => {
    render(
      <GrupoAvisos
        itens={[
          { id: 'a', resumo: 'calibração do BusinessMap', conteudo: <p>Aviso de calibração</p> },
          { id: 'b', resumo: 'calibração do Acelerato', conteudo: <p>Aviso de critério</p> },
        ]}
      />,
    )
    const botao = screen.getByRole('button', {
      name: '2 avisos sobre estes dados: calibração do BusinessMap e calibração do Acelerato',
    })
    expect(botao).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('Aviso de calibração')).not.toBeVisible()
    await userEvent.click(botao)
    expect(botao).toHaveAttribute('aria-expanded', 'true')
    expect(document.getElementById(botao.getAttribute('aria-controls')!)).toBeVisible()
    expect(screen.getByText('Aviso de critério')).toBeVisible()
    await userEvent.click(botao)
    expect(screen.getByText('Aviso de critério')).not.toBeVisible()
  })

  it('com um só aviso mostra a faixa direto, sem botão; sem avisos não mostra nada', () => {
    const { rerender } = render(
      <GrupoAvisos itens={[{ id: 'a', resumo: 'x', conteudo: <p>Faixa direta</p> }]} />,
    )
    expect(screen.getByText('Faixa direta')).toBeVisible()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    rerender(<GrupoAvisos itens={[]} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByTestId('grupo-avisos')).not.toBeInTheDocument()
  })

  it('enquanto o estado carrega reserva a altura do botão, escondida da leitura de tela', () => {
    render(<GrupoAvisos itens={[]} carregando />)
    expect(screen.getByTestId('grupo-avisos-reserva')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('CA-F7b-1 Sustentação: a calibração de uma só fonte aparece direto, com "Saiba mais"', async () => {
    renderizarApp(SUST)
    const faixa = await screen.findByTestId('faixa-calibracao-acelerato', undefined, {
      timeout: limiteEspera(8000),
    })
    expect(faixa).toBeVisible()
    expect(screen.queryByTestId('grupo-avisos-botao')).not.toBeInTheDocument()
    expect(
      within(faixa).getByRole('link', { name: 'Saiba mais sobre o período de ajuste' }),
    ).toHaveAttribute('href', '/dados?fonte=ac#calibracao')
  })

  it('CA-F7b-2 falha de coleta do BusinessMap não recolhe: aviso visível com o grupo fechado', async () => {
    renderizarApp('/operacional?cadencia=semanal')
    const falha = await screen.findByTestId('falha-coleta-businessmap')
    await waitFor(() => expect(falha).toBeVisible())
    expect(falha.closest('[data-testid="grupo-avisos"]')).toBeNull()
  })

  it('CA-F7b-3 o link vira "Detalhes da coleta" e "Entenda" não existe mais', async () => {
    renderizarApp(SUST)
    expect(
      await screen.findByRole('link', { name: 'Detalhes da coleta (página Dados): Acelerato' }),
    ).toHaveTextContent('Detalhes da coleta (página Dados)')
    expect(screen.queryByText('Entenda')).not.toBeInTheDocument()
  })
})
