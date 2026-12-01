import type { PessoaCapacidade } from '@metricas-dspd/contratos'
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TabelaPessoas } from './TabelaPessoas'

const pessoa = (nome: string, dias: number, apontadas = 0): PessoaCapacidade => ({
  nome,
  totais: {
    nominal: dias * 31680,
    apontadas,
    extras: 0,
    ausencia: 0,
    disponivel: dias * 31680,
    disponibilidadePct: dias ? 100 : null,
    coberturaPct: dias ? (apontadas / (dias * 31680)) * 100 : null,
    diasNominais: dias,
    amostraPequena: dias < 20,
  },
})

describe('119 F2e: tabela por pessoa', () => {
  it('mostra na ordem do servidor, sem ordenar por coluna, sem total e sem cor de situação', () => {
    const { container } = render(
      <TabelaPessoas
        nomesReais={false}
        pessoas={[
          pessoa('Pessoa 3', 21, 600000),
          pessoa('Pessoa 1', 21, 700000),
          pessoa('Pessoa 2', 21),
        ]}
      />,
    )
    const nomes = screen.getAllByRole('rowheader').map((c) => c.textContent)
    expect(nomes).toEqual(['Pessoa 3', 'Pessoa 1', 'Pessoa 2'])
    expect(screen.queryByRole('button')).toBeNull()
    expect(container.querySelector('[aria-sort]')).toBeNull()
    expect(screen.queryByText(/total/i)).toBeNull()
    expect(container.innerHTML).not.toMatch(
      /text-(ok|alerta|erro|sucesso|perigo)|bg-(ok|alerta|erro)/,
    )
    expect(screen.getByText(/não é controle de ponto/i)).toBeInTheDocument()
    expect(screen.queryByTestId('aviso-nomes-reais')).toBeNull()
  })

  it('11 pessoas: mantém a ordem estável do servidor (2, 1, 10... fora da ordem alfabética) e homônimos não somem', () => {
    const ordemServidor = [2, 1, 10, 9, 11, 3, 8, 4, 7, 6, 5].map((n) => `Pessoa ${n}`)
    const { rerender } = render(
      <TabelaPessoas nomesReais={false} pessoas={ordemServidor.map((n) => pessoa(n, 21))} />,
    )
    expect(screen.getAllByRole('rowheader').map((c) => c.textContent)).toEqual(ordemServidor)
    rerender(
      <TabelaPessoas
        nomesReais={false}
        pessoas={[pessoa('Ana', 21), pessoa('Ana', 12), pessoa('Ana', 21)]}
      />,
    )
    expect(screen.getAllByRole('rowheader')).toHaveLength(3)
  })

  it('12 dias úteis mostram amostra pequena com o número; 21 não', () => {
    render(
      <TabelaPessoas
        nomesReais={false}
        pessoas={[pessoa('Carla', 12, 396000), pessoa('Ana', 21, 700000)]}
      />,
    )
    expect(screen.getByText('Amostra pequena, 12 dias úteis')).toBeInTheDocument()
    expect(screen.getAllByText(/amostra pequena/i)).toHaveLength(1)
  })

  it('quem não apontou aparece com zero, sem destaque e sem filtro; mostra a frase da decisão H', () => {
    render(<TabelaPessoas nomesReais={false} pessoas={[pessoa('Davi', 21, 0)]} />)
    const linha = screen.getByRole('row', { name: /Davi/ })
    expect(within(linha).getAllByText('0 h 00 min').length).toBeGreaterThanOrEqual(2)
    expect(within(linha).getByText(/^0(,0)?%$/)).toBeInTheDocument()
    expect(screen.getByText(/mesmo sem hora apontada/)).toBeInTheDocument()
    expect(screen.queryByRole('checkbox')).toBeNull()
  })

  it('percentual nulo vira "sem dado" e nomes reais trazem o aviso', () => {
    render(<TabelaPessoas nomesReais pessoas={[pessoa('Eva', 0)]} />)
    expect(screen.getAllByText('sem dado')).toHaveLength(2)
    expect(screen.getByTestId('aviso-nomes-reais')).toHaveTextContent('Nomes reais')
    expect(screen.queryByRole('columnheader', { name: /equipe/i })).toBeNull()
  })

  it('desenho do protótipo: cabeçalho em letra pequena maiúscula e nome em destaque na primeira coluna', () => {
    render(<TabelaPessoas nomesReais={false} pessoas={[pessoa('Ana', 21, 700000)]} />)
    for (const c of screen.getAllByRole('columnheader')) {
      expect(c).toHaveClass('uppercase', 'text-[11px]')
    }
    expect(screen.getByRole('rowheader', { name: /Ana/ })).toHaveClass('font-semibold')
  })
})
