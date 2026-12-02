import type { PessoaCapacidade } from '@metricas-dspd/contratos'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

const AVISO = 'Ordem escolhida por você; ela não mede desempenho.'
const nomesDe = () => screen.getAllByRole('rowheader').map((c) => c.textContent)
const doze = Array.from({ length: 12 }, (_, i) => 'Pessoa ' + String(i + 1).padStart(2, '0'))

describe('119 F2e e E1.700: tabela por pessoa no padrão das outras tabelas', () => {
  it('abre na ordem do servidor, sem aviso de ordem, sem total e sem cor de situação', () => {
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
    expect(nomesDe()).toEqual(['Pessoa 3', 'Pessoa 1', 'Pessoa 2'])
    expect(screen.getByText('Capacidade por pessoa, em ordem alfabética')).toBeInTheDocument()
    expect(screen.queryByText(AVISO)).toBeNull()
    expect(screen.queryByText(/total/i)).toBeNull()
    expect(container.innerHTML).not.toMatch(
      /text-(ok|alerta|erro|sucesso|perigo)|bg-(ok|alerta|erro)/,
    )
    expect(screen.getByText(/não é controle de ponto/i)).toBeInTheDocument()
    expect(screen.queryByTestId('aviso-nomes-reais')).toBeNull()
  })

  it('12 pessoas: mostra 10 e o Expandir abre as 12, na ordem do servidor', async () => {
    const user = userEvent.setup()
    render(<TabelaPessoas nomesReais={false} pessoas={doze.map((n) => pessoa(n, 21))} />)
    expect(nomesDe()).toEqual(doze.slice(0, 10))
    await user.click(screen.getByRole('button', { name: /expandir/i }))
    expect(nomesDe()).toEqual(doze)
  })

  it('10 pessoas: todas aparecem e não há Expandir; homônimos não somem', () => {
    const { rerender } = render(
      <TabelaPessoas nomesReais={false} pessoas={doze.slice(0, 10).map((n) => pessoa(n, 21))} />,
    )
    expect(nomesDe()).toHaveLength(10)
    expect(screen.queryByRole('button', { name: /expandir/i })).toBeNull()
    rerender(
      <TabelaPessoas
        nomesReais={false}
        pessoas={[pessoa('Ana', 21), pessoa('Ana', 12), pessoa('Ana', 21)]}
      />,
    )
    expect(screen.getAllByRole('rowheader')).toHaveLength(3)
  })

  it('reordenar por coluna é escolha de quem lê: mostra o aviso e Voltar restaura a ordem de abertura', async () => {
    const user = userEvent.setup()
    render(
      <TabelaPessoas
        nomesReais={false}
        pessoas={[pessoa('Ana', 21, 600000), pessoa('Bia', 21, 900000), pessoa('Caio', 21, 700000)]}
      />,
    )
    await user.click(screen.getByRole('button', { name: /ordenar por apontadas/i }))
    expect(screen.getByText(AVISO)).toBeInTheDocument()
    expect(nomesDe()).toEqual(['Ana', 'Caio', 'Bia'])
    await user.click(screen.getByRole('button', { name: /voltar à ordem padrão/i }))
    expect(screen.queryByText(AVISO)).toBeNull()
    expect(nomesDe()).toEqual(['Ana', 'Bia', 'Caio'])
  })

  it('ordenar por qualquer coluna: a legenda diz a ordem e a pessoa de amostra pequena vai ao fim, nos dois sentidos', async () => {
    const user = userEvent.setup()
    render(
      <TabelaPessoas
        nomesReais={false}
        pessoas={[pessoa('Ana', 21, 100000), pessoa('Bia', 12, 900000), pessoa('Caio', 21, 700000)]}
      />,
    )
    await user.click(screen.getByRole('button', { name: /ordenar por apontadas/i }))
    expect(nomesDe()).toEqual(['Ana', 'Caio', 'BiaAmostra pequena, 12 dias úteis'])
    expect(screen.getByText(/ordenada por apontadas, crescente/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /ordenar por apontadas/i }))
    expect(nomesDe()).toEqual(['Caio', 'Ana', 'BiaAmostra pequena, 12 dias úteis'])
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
})
