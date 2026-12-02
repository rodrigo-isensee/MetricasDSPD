import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { gerarCapacidadeMockV2 } from '@metricas-dspd/mock'
import { Provedores } from '@/app/App'
import { fonteDeTeste } from '@/test/helpers'
import CapacidadePage, { type EstadoCapacidade } from './CapacidadePage'
import { SEM_BASE } from './textos'

const dados = gerarCapacidadeMockV2({ hoje: '2026-11-15T12:00:00-03:00' })
const MESES = [dados.mes, '2026-09']
const css = readFileSync(
  resolve(process.cwd(), 'src/features/tatico/capacidade/capacidade.css'),
  'utf8',
)

function montar(
  entrada = '/tatico/capacidade',
  estado: EstadoCapacidade = 'vazio',
  comDados = true,
  dadosDaTela: typeof dados = dados,
) {
  const roteador = createMemoryRouter(
    [
      {
        path: '*',
        element: (
          <CapacidadePage
            estado={estado}
            {...(comDados ? { dados: dadosDaTela } : {})}
            meses={MESES}
            equipes={[{ equipe: 'alfa', rotulo: 'Equipe Alfa' }]}
          />
        ),
      },
    ],
    { initialEntries: [entrada] },
  )
  return render(
    <Provedores fonte={fonteDeTeste}>
      <RouterProvider router={roteador} />
    </Provedores>,
  )
}

/** `a` vem antes de `b` no documento. */
const antes = (a: HTMLElement, b: HTMLElement) =>
  Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)

describe('E1.460 (P2): casca da aba Capacidade portada do protótipo', () => {
  it('a faixa índigo abre a aba com o rótulo, a pergunta e o subtítulo do protótipo, sem o selo de dados simulados', async () => {
    montar()
    const faixa = await screen.findByTestId('faixa-capacidade')
    expect(within(faixa).getByTestId('rotulo-faixa-capacidade')).toHaveTextContent(
      'Unifique · Depto de Desenvolvimento · Capacidade & resultados',
    )
    expect(
      within(faixa).getByText('Onde investimos nossa capacidade e o que ela gerou?'),
    ).toBeVisible()
    expect(within(faixa).getByTestId('subtitulo-capacidade')).toHaveTextContent(
      '9 categorias de investimento',
    )
    expect(screen.queryByText(/DADOS SIMULADOS/i)).toBeNull()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(antes(faixa, screen.getByTestId('filtros-capacidade'))).toBe(true)
  })

  it('filtros e botões ficam numa linha só, na ordem do protótipo, com a nota da linha de base no fim', async () => {
    montar()
    const linha = await screen.findByTestId('filtros-capacidade')
    const itens = Array.from(
      linha.querySelectorAll<HTMLElement>('select, button, [data-testid="nota-linha-de-base"]'),
    ).map((el) =>
      el.tagName === 'SELECT'
        ? `campo:${(el as HTMLSelectElement).labels[0]?.firstChild?.textContent ?? ''}`
        : el.textContent.trim(),
    )
    expect(itens.slice(0, 2)).toEqual(['campo:Período (mês)', 'campo:Equipe'])
    expect(itens.slice(2, 6)).toEqual([
      'Restaurar filtros',
      'Exportar indicadores CSV',
      'Exportar lista por pessoa CSV',
      'Imprimir visão',
    ])
    expect(itens[6]).toMatch(/^Linha de base: média de/)
    expect(within(linha).getByTestId('botoes-exportar')).toBeInTheDocument()
  })

  it('a ordem no DOM é a da tela: o aviso dos nomes reais vem logo depois do botão da lista, antes de Imprimir, e a nota fecha a linha', async () => {
    montar()
    const linha = await screen.findByTestId('filtros-capacidade')
    const lista = within(linha).getByRole('button', { name: 'Exportar lista por pessoa CSV' })
    const aviso = within(linha).getByText('Contém nomes reais; não circule fora da gestão.', {
      exact: false,
    })
    const imprimir = within(linha).getByRole('button', { name: 'Imprimir visão' })
    const nota = within(linha).getByTestId('nota-linha-de-base')
    expect(antes(lista, aviso)).toBe(true)
    expect(antes(aviso, imprimir)).toBe(true)
    expect(antes(imprimir, nota)).toBe(true)
    expect(css).not.toMatch(/order:\s*9\d/)
  })

  it('com linha de base, a nota e o escopo trazem a média dos meses; sem nenhum mês (mesesBase 0), trazem só o texto de sem base', async () => {
    const { unmount } = montar()
    expect(await screen.findByTestId('nota-linha-de-base')).toHaveTextContent(
      /^Linha de base: média de [1-9]/,
    )
    expect(screen.getByTestId('escopo-capacidade')).toHaveTextContent(
      / · Todas as equipes · linha de base: média de /,
    )
    unmount()
    const semBase = structuredClone(dados)
    semBase.businessmap.investimento.mesesBase = 0
    semBase.businessmap.investimento.mesesDaBase = []
    montar('/tatico/capacidade', 'vazio', true, semBase)
    expect((await screen.findByTestId('nota-linha-de-base')).textContent).toBe(SEM_BASE)
    expect(screen.getByTestId('escopo-capacidade')).toHaveTextContent(
      / · Todas as equipes · linha de base: sem linha de base$/,
    )
    expect(screen.getByTestId('escopo-capacidade')).not.toHaveTextContent('média de')
  })

  it('as abas vêm logo depois dos filtros, e Como ler e a finalidade descem para o rodapé em letra pequena', async () => {
    montar()
    const filtros = await screen.findByTestId('filtros-capacidade')
    const abas = screen.getByRole('tablist', { name: 'Visões da capacidade' })
    const rodape = screen.getByTestId('rodape-pagina-capacidade')
    expect(antes(filtros, abas)).toBe(true)
    expect(antes(abas, rodape)).toBe(true)
    const comoLer = within(rodape).getByTestId('como-ler')
    const finalidade = within(rodape).getByTestId('finalidade-capacidade')
    const final = within(rodape).getByTestId('rodape-capacidade')
    expect(antes(comoLer, finalidade)).toBe(true)
    expect(antes(finalidade, final)).toBe(true)
    expect(screen.getAllByTestId('finalidade-capacidade')).toHaveLength(1)
    expect(screen.getAllByTestId('como-ler')).toHaveLength(1)
  })

  it('a Visão executiva segue a ordem do protótipo: topo, as 9 categorias e a Capacidade lado a lado, Governança, Evolução, Transversais e, por último, Por pessoa', async () => {
    montar()
    const topo = await screen.findByRole('heading', { level: 2, name: 'Capacidade e investimento' })
    const ordem = [
      topo,
      screen.getByTestId('cartoes-topo'),
      screen.getByTestId('par-distribuicao-capacidade'),
      screen.getByRole('heading', { level: 2, name: 'Governança × finalidade' }),
      screen.getByRole('heading', { level: 2, name: 'Evolução histórica' }),
      screen.getByRole('heading', { level: 2, name: 'Indicadores transversais' }),
      screen.getByRole('heading', { level: 2, name: 'Por pessoa' }),
    ]
    for (let i = 1; i < ordem.length; i++)
      expect(antes(ordem[i - 1] as HTMLElement, ordem[i] as HTMLElement)).toBe(true)
  })

  it('a seção de abertura traz a linha de escopo: mês, equipe e meses da linha de base', async () => {
    montar()
    const escopo = await screen.findByTestId('escopo-capacidade')
    expect(escopo).toHaveTextContent(/ · Todas as equipes · linha de base: média de .+$/)
  })

  it('as 9 categorias (esquerda) e a Capacidade (direita) ficam em duas colunas, cada uma em seu cartão', async () => {
    montar()
    const par = await screen.findByTestId('par-distribuicao-capacidade')
    const [esquerda, direita] = Array.from(par.children) as HTMLElement[]
    expect(par.children).toHaveLength(2)
    expect(esquerda).toHaveClass('cap-cartao')
    expect(direita).toHaveClass('cap-cartao')
    expect(
      within(esquerda as HTMLElement).getByTestId('distribuicao-capacidade'),
    ).toBeInTheDocument()
    expect(within(direita as HTMLElement).getByTestId('bloco-capacidade')).toBeInTheDocument()
  })

  it('a Evolução histórica põe os dois gráficos lado a lado, em dois cartões, depois da linha explicativa', async () => {
    montar()
    const par = await screen.findByTestId('par-evolucao')
    expect(par).toHaveClass('cap-par')
    const [esquerda, direita] = Array.from(par.children) as HTMLElement[]
    expect(par.children).toHaveLength(2)
    expect(within(esquerda as HTMLElement).getByTestId('grafico-grupos')).toBeInTheDocument()
    expect(within(direita as HTMLElement).getByTestId('grafico-capacidade')).toBeInTheDocument()
    expect(
      screen.getByText('Mesma equipe selecionada · meses até o período escolhido.'),
    ).toBeInTheDocument()
  })

  it('cada seção com linha explicativa a mostra abaixo do título (Governança, Evolução, Transversais)', async () => {
    montar()
    await screen.findByTestId('corpo-executiva')
    expect(
      screen.getByText(/O limite de 100 h \(esforço total da demanda\) define o rito/),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Valem para todas as categorias. Sem boa cobertura, nenhum outro indicador é confiável.',
      ),
    ).toBeInTheDocument()
  })

  it('sem dado, a aba mantém a moldura (faixa, filtros, abas, rodapé) e o bloco diz que não há dado', async () => {
    montar('/tatico/capacidade', 'vazio', false)
    expect(await screen.findByTestId('faixa-capacidade')).toBeInTheDocument()
    expect(screen.getByTestId('filtros-capacidade')).toBeInTheDocument()
    expect(screen.getByRole('tablist', { name: 'Visões da capacidade' })).toBeInTheDocument()
    expect(screen.getByTestId('estado-vazio-CAP')).toHaveTextContent(
      'Ainda não há dado de capacidade',
    )
    expect(screen.getByTestId('rodape-pagina-capacidade')).toBeInTheDocument()
    expect(screen.queryByTestId('escopo-capacidade')).toBeNull()
  })

  it('a moldura é a mesma nas outras duas abas: Placar e Cruzamentos mantêm faixa, filtros e rodapé', async () => {
    const { unmount } = montar('/tatico/capacidade?visao=placar')
    expect(await screen.findByTestId('placar-capacidade')).toBeInTheDocument()
    expect(screen.getByTestId('faixa-capacidade')).toBeInTheDocument()
    expect(screen.getByTestId('rodape-pagina-capacidade')).toBeInTheDocument()
    unmount()
    montar('/tatico/capacidade?visao=cruzamentos')
    expect(await screen.findByTestId('cruzamentos-capacidade')).toBeInTheDocument()
    expect(screen.getByTestId('faixa-capacidade')).toBeInTheDocument()
    expect(screen.getByTestId('passos-analise').closest('.cap-secao-cartao')).not.toBeNull()
  })

  it('o tema é escopado na aba e tem cores equivalentes para o tema escuro', () => {
    expect(css).toContain('.cap-tema {')
    expect(css).toMatch(/--cap-raio:\s*var\(--raio-cartao\)/)
    expect(css).toMatch(/border-bottom:\s*6px solid var\(--cap-amarelo\)/)
    expect(css).toMatch(/\[aria-selected='true'\][^}]*border-bottom-color:\s*var\(--cap-amarelo\)/)
    expect(css).toMatch(/font-size:\s*21px/)
  })

  it('o CSS fixa o sublinhado de 4 px da aba, a aba ativa em peso maior, a nota à direita e a faixa de ponta a ponta', () => {
    expect(css).toMatch(/\[role='tab'\]\s*\{[^}]*border-bottom:\s*4px solid transparent/)
    const peso = (regra: RegExp) => Number(regra.exec(css)?.[1] ?? Number.NaN)
    const abaComum = peso(/\[role='tab'\]\s*\{[^}]*font-weight:\s*(\d+)/)
    const abaAtiva = peso(/\[aria-selected='true'\]\s*\{[^}]*font-weight:\s*(\d+)/)
    expect(abaAtiva).toBeGreaterThan(abaComum)
    expect(css).toMatch(/\.cap-filtros-nota\s*\{[^}]*margin:\s*0 0 0 auto[^}]*max-width:\s*420px/)
    expect(css).toMatch(/\.cap-faixa\s*\{[^}]*margin-inline:\s*calc\(50% - 50vw\)/)
  })

  it('K-1002 UX A1: a borda dos controles vem do token, que muda no tema escuro, e não de um hexadecimal fixo', () => {
    expect(css).toMatch(/\.cap-filtros button\s*\{[^}]*border:\s*1px solid var\(--borda-controle\)/)
    expect(css).not.toContain('#c9cce0')
  })

  it('nenhum seletor da casca cita o cartão do topo: ele é de CartoesTopo, e a regra comum não pode vencer a borda índigo nem o respiro dele', () => {
    expect(css).not.toContain('cartao-topo')
  })

  it('o body corta o overflow horizontal só com a aba aberta, para a faixa de 100vw não criar rolagem lateral', () => {
    expect(css).toMatch(/body:has\(\.cap-tema\)\s*\{[^}]*overflow-x:\s*clip/)
  })

  it('a variação dos indicadores transversais aparece na aba, vinda da base da capacidade', async () => {
    montar()
    const base = dados.businessmap.capacidade.base!
    const sec = await screen.findByTestId('secao-transversais')
    expect(base).toBeDefined()
    expect(within(sec).queryByText('Sem linha de base')).toBeNull()
    expect(within(sec).getAllByTestId('variacao-transversal')).toHaveLength(3)
  })

  it('a legenda da cobertura nos transversais usa o teto que vem do contrato, não um valor fixo', async () => {
    const outro = structuredClone(dados)
    outro.businessmap.capacidade.tetoApontadasPorDiaSegundos = 28800
    montar('/tatico/capacidade', 'vazio', true, outro)
    const sec = await screen.findByTestId('secao-transversais')
    expect(within(sec).getByText('Cobertura do apontamento').closest('div')).toHaveTextContent(
      'Contam as horas apontadas até 8 h 00 por dia útil, só em dias úteis.',
    )
    expect(sec).not.toHaveTextContent('8 h 48')
  })
})

describe('E1.566: faixa na impressão', () => {
  it('a faixa volta à largura do miolo (margem 0) dentro de @media print', () => {
    const impressao = readFileSync(
      resolve(process.cwd(), 'src/features/tatico/capacidade/impressao.css'),
      'utf8',
    )
    const bloco = impressao.slice(impressao.indexOf('@media print'))
    expect(bloco).toMatch(/\.cap-faixa\s*\{[^}]*margin-inline:\s*0\s*;/)
  })
})
