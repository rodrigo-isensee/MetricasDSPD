import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { gerarCapacidadeMockV2 } from '@metricas-dspd/mock'
import { fonteDeTeste, renderizarApp } from '@/test/helpers'
import { formatarValor } from './formatarUnidade'
import { Provedores } from '@/app/App'
import CapacidadePage, { type EstadoCapacidade } from './CapacidadePage'

function montar(estado: EstadoCapacidade, onTentarDeNovo?: () => void) {
  const roteador = createMemoryRouter(
    [
      {
        path: '*',
        element: <CapacidadePage estado={estado} {...(onTentarDeNovo ? { onTentarDeNovo } : {})} />,
      },
    ],
    { initialEntries: ['/tatico/capacidade'] },
  )
  return render(
    <Provedores fonte={fonteDeTeste}>
      <RouterProvider router={roteador} />
    </Provedores>,
  )
}

describe('119 F1: rota /tatico/capacidade', () => {
  it('abre dentro do shell e traz o aviso de que ausência é dia útil sem apontamento, não controle de ponto', async () => {
    renderizarApp('/tatico/capacidade')
    expect(await screen.findByRole('heading', { level: 1, name: 'Tático' })).toBeInTheDocument()
    const como = await screen.findByTestId('como-ler')
    expect(como).toHaveTextContent('dia útil sem apontamento')
    expect(como).toHaveTextContent('Não é controle de ponto')
    expect(screen.getByRole('heading', { level: 2, name: 'Como ler esta aba' })).toBeInTheDocument()
  })

  it('a finalidade não promete nem nega pessoa, esforço ou custo, e o aviso não fala de recorte por equipe', async () => {
    montar('vazio')
    const f = await screen.findByTestId('finalidade-capacidade')
    expect(f).not.toHaveTextContent(/nenhuma pessoa|esforço|custo/i)
    expect(f).toHaveTextContent(
      'Não há ranking, meta por pessoa, comparação entre equipes nem avaliação individual',
    )
    const como = screen.getByTestId('como-ler')
    expect(como).toHaveTextContent('Nenhuma visão compara equipes entre si.')
    expect(como).not.toHaveTextContent(/uma equipe por vez/)
  })

  it('o cabeçalho traz a pergunta e o subtítulo do HTML e o rodapé do HTML fecha a página', async () => {
    renderizarApp('/tatico/capacidade')
    expect(
      await screen.findByText('Onde investimos nossa capacidade e o que ela gerou?'),
    ).toBeInTheDocument()
    expect(screen.getByTestId('subtitulo-capacidade')).toHaveTextContent(
      '9 categorias de investimento, ausências medidas à parte, resultados comparados com a linha de base',
    )
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByTestId('rodape-capacidade')).toHaveTextContent(
      'Unifique · Depto de Desenvolvimento · Nenhum indicador isolado demonstra produtividade, eficiência ou causalidade',
    )
  })

  it('K-945: a finalidade cobre distribuição e resultados e mantém o que não há', async () => {
    montar('vazio')
    const f = await screen.findByTestId('finalidade-capacidade')
    expect(f).toHaveTextContent('como o tempo apontado se distribui por categoria e que resultados')
    expect(f).not.toHaveTextContent('serve só para')
  })

  it('anuncia a visão ao leitor de tela com um h2 Capacidade', async () => {
    montar('vazio')
    expect(await screen.findByRole('heading', { level: 2, name: 'Capacidade' })).toBeInTheDocument()
  })

  it('o seletor marca Capacidade e leva ao Painel', async () => {
    const u = userEvent.setup()
    renderizarApp('/tatico/capacidade')
    expect(await screen.findByRole('radiogroup', { name: 'Visão' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Capacidade' })).toBeChecked()
    await u.click(screen.getByRole('radio', { name: 'Painel' }))
    expect(await screen.findByTestId('metrica-T2')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Painel' })).toBeChecked()
    expect(screen.queryByTestId('aba-capacidade')).not.toBeInTheDocument()
  })

  it('o Tático abre em Painel e o seletor leva à Capacidade', async () => {
    const u = userEvent.setup()
    renderizarApp('/tatico')
    expect(await screen.findByRole('radio', { name: 'Painel' })).toBeChecked()
    expect(screen.queryByTestId('aba-capacidade')).not.toBeInTheDocument()
    await u.click(screen.getByRole('radio', { name: 'Capacidade' }))
    expect(await screen.findByTestId('aba-capacidade')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Capacidade' })).toBeChecked()
  })

  it('sem dado ainda: estado vazio com orientação, sem botão de exportar', async () => {
    montar('vazio')
    expect(await screen.findByTestId('estado-vazio-CAP')).toHaveTextContent(
      'Ainda não há dado de capacidade',
    )
    expect(screen.queryByRole('button', { name: /exportar/i })).not.toBeInTheDocument()
  })

  it('carregando: esqueleto, com o anúncio para leitor de tela', async () => {
    montar('carregando')
    expect(await screen.findByTestId('estado-carregando-CAP')).toBeInTheDocument()
    expect(screen.getByTestId('anuncio-capacidade')).toHaveTextContent('Carregando a capacidade.')
  })

  it('erro: mensagem e "Tentar de novo" chama a nova tentativa', async () => {
    const u = userEvent.setup()
    const tentar = vi.fn()
    montar('erro', tentar)
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar a capacidade',
    )
    await u.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(tentar).toHaveBeenCalledTimes(1)
  })
})

describe('E1.937 K-915: custo por entrega da Visão executiva', () => {
  it('o cartão mostra o mesmo valor da linha custo-por-entrega do Placar, na mesma resposta', () => {
    const dados = gerarCapacidadeMockV2({ hoje: '2026-11-15T12:00:00-03:00' })
    for (const l of dados.businessmap.placar.linhas)
      for (const i of l.indicadores)
        if (i.id === 'custo-por-entrega') {
          i.semDado = false
          i.atual = 12345.67
        }
    const abrir = (url: string) =>
      render(
        <Provedores fonte={fonteDeTeste}>
          <RouterProvider
            router={createMemoryRouter(
              [{ path: '*', element: <CapacidadePage estado="vazio" dados={dados} /> }],
              { initialEntries: [url] },
            )}
          />
        </Provedores>,
      )
    const esperado = formatarValor('reais', 12345.67)
    const executiva = abrir('/tatico/capacidade')
    const valorCartao = screen.getByTestId('valor-custo').textContent
    expect(valorCartao).toContain(esperado)
    executiva.unmount()
    abrir('/tatico/capacidade?visao=placar')
    const linha = document.querySelector(
      '[data-testid="indicador-placar"][data-id="custo-por-entrega"]',
    )
    expect(linha).toHaveTextContent(valorCartao.replace(/\s/g, ' '))
  })
})
