import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { leituraPercentil, termo } from '@/content/termos'
import { FaixaAtencao } from './FaixaAtencao'
import { LegendaPrevisao } from './LegendaPrevisao'
import { NumeroGrande } from './NumeroGrande'
import { TabelaDados } from './TabelaDados'

describe('termos nos componentes (E2.324)', () => {
  it('CA-9, CA-1: coluna de tabela com termo mostra a dica "O que é Prazo seguro?" com o texto padrão', async () => {
    render(
      <TabelaDados
        legenda="Tempo"
        colunas={[
          { chave: 'a', titulo: 'Tipo' },
          { chave: 'p85', titulo: 'P85', termo: 'p85' },
        ]}
        linhas={[{ a: 'Bug', p85: '9' }]}
      />,
    )
    expect(await screen.findAllByRole('button', { name: /O que é/ })).toHaveLength(1)
    await userEvent.click(await screen.findByRole('button', { name: 'O que é Prazo seguro?' }))
    expect(await screen.findByRole('note')).toHaveTextContent(termo('p85').curto)
  })

  it('CA-10: número grande lê a forma expandida e oferece a dica fora do texto escondido', async () => {
    render(
      <NumeroGrande
        valor="9"
        rotulo="P85, dias úteis"
        termo="p85"
        textoCompleto={leituraPercentil('p85', '9 dias úteis')}
      />,
    )
    expect(
      screen.getByText('P85, 85 de cada 100 itens terminaram em até 9 dias úteis'),
    ).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'O que é Prazo seguro?' })).toBeVisible()
  })

  it('CA-11: item de Pede atenção com termo ganha a dica ao lado do link, fora dele', async () => {
    render(
      <MemoryRouter>
        <FaixaAtencao
          itens={[
            {
              id: 'o2',
              codigo: 'O2',
              para: '#o2',
              texto: '3 itens acima do P95',
              termo: 'acima-p95',
            },
          ]}
        />
      </MemoryRouter>,
    )
    const gatilho = await screen.findByRole('button', {
      name: 'O que é Itens em andamento há mais tempo que o normal?',
    })
    expect(gatilho.closest('a')).toBeNull()
    await userEvent.click(gatilho)
    expect(await screen.findByRole('note')).toHaveTextContent(termo('acima-p95').curto)
  })

  it('CA-12: legenda "Como a previsão é feita" com Monte Carlo e P50/P85/P95 em simulações', () => {
    render(
      <MemoryRouter>
        <LegendaPrevisao />
      </MemoryRouter>,
    )
    expect(screen.getByText('Como a previsão é feita')).toBeInTheDocument()
    expect(screen.getByText(termo('monte-carlo').curto)).toBeInTheDocument()
    expect(screen.getByText(termo('previsao').curto)).toBeInTheDocument()
  })

  it('K-444: "O que é Monte Carlo?" vem depois de um ponto médio, sozinho: alvo de toque e inline-flex', () => {
    render(
      <MemoryRouter>
        <LegendaPrevisao />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'O que é Monte Carlo?' })).toHaveClass(
      'alvo',
      'inline-flex',
      'items-center',
    )
  })
})
