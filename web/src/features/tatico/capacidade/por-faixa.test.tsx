import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { gerarCapacidadeMock } from '@metricas-dspd/mock'
import { PorFaixa } from './PorFaixa'

const dto = gerarCapacidadeMock({ hoje: '2026-11-15T12:00:00-03:00' })
const bloco = dto.businessmap.porFaixa!

describe('PorFaixa (K916-F1, E1.417)', () => {
  it('CA-1 e CA-10: título, caption e cabeçalhos com scope', () => {
    render(<PorFaixa bloco={bloco} />)
    expect(screen.getByRole('heading', { name: 'Por faixa de esforço' })).toBeInTheDocument()
    const tabela = screen.getByRole('table', { name: 'Por faixa de esforço' })
    const cols = within(tabela).getAllByRole('columnheader')
    expect(cols.map((c) => c.textContent)).toEqual([
      'Faixa',
      'Itens entregues',
      'Mediana do ciclo (dias úteis)',
      'Custo médio estimado por item',
    ])
    cols.forEach((c) => expect(c).toHaveAttribute('scope', 'col'))
    within(tabela)
      .getAllByRole('rowheader')
      .forEach((r) => expect(r).toHaveAttribute('scope', 'row'))
  })

  it('CA-2: faixas na ordem PP a XG, sem controle de ordenação', () => {
    render(<PorFaixa bloco={bloco} />)
    const nomes = screen
      .getAllByTestId('linha-faixa')
      .map((l) => within(l).getByRole('rowheader').textContent)
    expect(nomes).toEqual([
      'PP (até 2,2 h)',
      'P (até 4,4 h)',
      'M (até 8,8 h)',
      'G (até 17,6 h)',
      'GG (até 35,2 h)',
      'XG (até 70,4 h)',
    ])
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('valores: mediana em dias com uma casa e custo em reais; semDado vira o texto de amostra (CA-3)', () => {
    render(<PorFaixa bloco={bloco} />)
    const [pp, , , g, gg, xg] = screen.getAllByTestId('linha-faixa')
    expect(
      within(pp!)
        .getAllByRole('cell')
        .map((c) => c.textContent),
    ).toEqual(['24', '1,0 dias', 'R$ 210'])
    expect(
      within(g!)
        .getAllByRole('cell')
        .map((c) => c.textContent),
    ).toEqual(['12', 'Amostra insuficiente (12 itens de 20 mínimos)'])
    expect(within(gg!).getByTestId('faixa-sem-dado')).toHaveTextContent(
      'Amostra insuficiente (3 itens de 20 mínimos)',
    )
    expect(within(xg!).getByTestId('faixa-sem-dado')).toHaveTextContent(
      'Amostra insuficiente (0 itens de 20 mínimos)',
    )
    expect(within(g!).getByTestId('faixa-sem-dado')).toHaveAttribute('colspan', '2')
    const tabela = screen.getByRole('table')
    expect(within(tabela).queryByText(/^0 dias|R\$ 0$/)).toBeNull()
  })

  it('CA-3: amostra insuficiente no singular com 1 item', () => {
    const faixas = bloco.faixas.map((f, i) => (i === 3 ? { ...f, n: 1 } : f))
    render(<PorFaixa bloco={{ ...bloco, faixas }} />)
    expect(
      within(screen.getAllByTestId('linha-faixa')[3]!).getByTestId('faixa-sem-dado'),
    ).toHaveTextContent('Amostra insuficiente (1 item de 20 mínimos)')
  })

  it('CA-4: frase do critério com os limites da escala, sem a data', () => {
    render(<PorFaixa bloco={bloco} />)
    expect(screen.getByTestId('por-faixa-criterio')).toHaveTextContent(
      'Faixa pelo campo Esforço (45) do BusinessMap, em horas: PP até 2,2 h, P até 4,4 h, M até 8,8 h, G até 17,6 h, GG até 35,2 h, XG até 70,4 h. Vale o Esforço do dia da entrega.',
    )
    expect(screen.getByTestId('por-faixa-criterio').textContent).not.toMatch(/\d{2}\/\d{2}\/\d{4}/)
  })

  it('CA-5: contagens acima de XG e sem esforço, inclusive com zero e no singular', () => {
    const { rerender } = render(<PorFaixa bloco={bloco} />)
    expect(screen.getByTestId('por-faixa-acima')).toHaveTextContent(
      'Acima de XG: 2 itens. A escala pede quebrar esses itens.',
    )
    expect(screen.getByTestId('por-faixa-sem-esforco')).toHaveTextContent(
      'Sem esforço preenchido: 9 itens. Ficam fora da tabela.',
    )
    rerender(<PorFaixa bloco={{ ...bloco, acimaDeXg: 0, semEsforco: 0 }} />)
    expect(screen.getByTestId('por-faixa-sem-esforco')).toHaveTextContent(
      'Sem esforço preenchido: 0 itens.',
    )
    rerender(<PorFaixa bloco={{ ...bloco, acimaDeXg: 0, semEsforco: 1 }} />)
    expect(screen.getByTestId('por-faixa-acima')).toHaveTextContent('Acima de XG: 0 itens.')
    expect(screen.getByTestId('por-faixa-sem-esforco')).toHaveTextContent(
      'Sem esforço preenchido: 1 item. Ficam fora da tabela.',
    )
  })

  it('CA-6: frase do primeiro valor lido só com contagem maior que zero', () => {
    const { rerender } = render(<PorFaixa bloco={bloco} />)
    expect(screen.getByTestId('por-faixa-primeiro-lido')).toHaveTextContent(
      'Em 14 itens, entregues antes de o campo Esforço começar a ser lido, vale o primeiro valor lido.',
    )
    rerender(<PorFaixa bloco={{ ...bloco, esforcoPrimeiroLido: 1 }} />)
    expect(screen.getByTestId('por-faixa-primeiro-lido')).toHaveTextContent(
      'Em 1 item, entregue antes de o campo Esforço começar a ser lido, vale o primeiro valor lido.',
    )
    rerender(<PorFaixa bloco={{ ...bloco, esforcoPrimeiroLido: 0 }} />)
    expect(screen.queryByTestId('por-faixa-primeiro-lido')).toBeNull()
  })

  it('CA-7: sem bloco ou sem faixas mostra o texto de sem dado, sem tabela e sem zeros', () => {
    const { rerender } = render(<PorFaixa bloco={undefined} />)
    const texto =
      /Ainda não há dado de esforço para mostrar\. O campo Esforço \(45\) começou a ser lido há pouco/
    expect(screen.getByTestId('por-faixa-sem-dado')).toHaveTextContent(texto)
    expect(screen.queryByRole('table')).toBeNull()
    rerender(<PorFaixa bloco={{ ...bloco, faixas: [] }} />)
    expect(screen.getByTestId('por-faixa-sem-dado')).toHaveTextContent(texto)
    expect(screen.queryByRole('table')).toBeNull()
    expect(screen.queryByTestId('por-faixa-acima')).toBeNull()
  })

  it('CA-8: nota de custo estimado e marca de critério com a data', () => {
    const valor = dto.businessmap.custo!.valorHoraReais
    const { rerender } = render(<PorFaixa bloco={bloco} valorHoraReais={valor} />)
    expect(screen.getByTestId('por-faixa-nota-custo')).toHaveTextContent(
      `Custo estimado = todas as horas apontadas no item até a entrega x R$ ${valor} por hora. Não mede pessoa nem é meta.`,
    )
    rerender(<PorFaixa bloco={bloco} />)
    expect(screen.getByTestId('por-faixa-nota-custo')).toHaveTextContent(
      'Custo estimado = todas as horas apontadas no item até a entrega x o valor da hora. Não mede pessoa nem é meta.',
    )
    rerender(<PorFaixa bloco={bloco} valorHoraReais={valor} />)
    expect(screen.getByTestId('por-faixa-marca')).toHaveTextContent(
      'Critério de 30/11/2026; mudança de escala gera nova data e é marcada aqui.',
    )
  })

  it('CA-8: valor da hora fracionario usa ate 2 casas', () => {
    render(<PorFaixa bloco={bloco} valorHoraReais={140.55} />)
    expect(screen.getByTestId('por-faixa-nota-custo')).toHaveTextContent('x R$ 140,55 por hora.')
  })

  it('K-1026: faixa com n >= 20, ciclo e sem custo mostra o ciclo e "sem valor da hora", nunca 0', () => {
    const faixas = bloco.faixas.map((f, i) =>
      i === 0 ? { ...f, n: 25, semDado: false, cicloMedianaDias: 3.4, custoMedioReais: null } : f,
    )
    render(<PorFaixa bloco={{ ...bloco, faixas }} />)
    const linha = screen.getAllByTestId('linha-faixa')[0]!
    expect(linha).toHaveTextContent('3,4 dias')
    expect(within(linha).getByTestId('faixa-sem-valor-hora')).toHaveTextContent('sem valor da hora')
    expect(linha).not.toHaveTextContent(/Amostra insuficiente|R\$ 0/)
  })

  it('CA-9: sem nome, pessoa, equipe, ranking nem cor de bom ou ruim', () => {
    const { container } = render(<PorFaixa bloco={bloco} />)
    expect(container.textContent).not.toMatch(/ranking|equipe|responsável/i)
    expect(
      container.querySelector('[class*="sucesso"], [class*="perigo"], [class*="alerta"]'),
    ).toBeNull()
  })
})
