// K-620 front: "Ver os cards" no O12 e no O10 (corte de UX 118-k620-ver-os-cards, CA-1 a CA-25).
import { useState } from 'react'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { SemDadoRealErro } from '@/data'
import type { ListasCards, OpcoesListaCards } from '@/data'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { FILTROS_FLUXO } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { limiteEspera } from '@/test/espera'
import { CartaoO10 } from './components/CartaoO10'
import { CartaoO12 } from './components/CartaoO12'
import { VerOsCards } from './components/VerOsCards'

vi.setConfig({ testTimeout: 45000 })

const o12 = (i: number, link: string | null = `https://bm.exemplo/card/${i}`) => ({
  cardId: String(100 + i),
  titulo: `Acordo ${i}`,
  tipo: 'Melhoria',
  link,
  mesAcordo: '2026-09',
  dataAcordada: `2026-09-${String(10 + (i % 15)).padStart(2, '0')}`,
  situacao: 'aberto-vencido' as const,
  diasAtrasoUteis: 10 + i,
})
const o10 = (i: number) => ({
  cardId: String(200 + i),
  titulo: `Backlog ${i}`,
  tipo: 'Bug interno',
  link: `https://bm.exemplo/card/${200 + i}`,
  idadeDiasCorridos: 300 - (i % 100),
  idadeDiasUteis: 210 - (i % 100),
  faixa: '181+',
})

type Chamada = { id: string; filtros: FiltrosFluxo; page: number; pageSize: number }

/** Fonte com a lista controlada pelo teste; registra cada chamada. */
class FonteLista extends MockFonteMetricas {
  readonly chamadas: Chamada[] = []
  private readonly resposta: (id: keyof ListasCards, page: number, size: number) => unknown
  constructor(resposta: (id: keyof ListasCards, page: number, size: number) => unknown) {
    super({ latenciaMs: 0 })
    this.resposta = resposta
  }
  override listaCards<L extends keyof ListasCards>(
    id: L,
    filtros: FiltrosFluxo,
    o: OpcoesListaCards,
  ): Promise<ListasCards[L]> {
    this.chamadas.push({ id, filtros, page: o.page, pageSize: o.pageSize })
    return Promise.resolve(this.resposta(id, o.page, o.pageSize) as ListasCards[L])
  }
}
const lista = (metrica: 'O10' | 'O12', itens: unknown[], total: number, page = 1) => ({
  metrica,
  dataReferencia: '2026-10-09',
  itens,
  itensMeta: { page, pageSize: 200, total },
})
const montar = (fonte: FonteLista, metrica: 'O10' | 'O12', total: number, pequena = false) =>
  renderizarCartao(
    <VerOsCards metrica={metrica} filtros={FILTROS_FLUXO} total={total} amostraPequena={pequena} />,
    { fonte },
  )
const abrir = async (nome: RegExp) =>
  userEvent.click(await screen.findByRole('button', { name: nome }))
const cabecalhos = (t: HTMLElement) =>
  within(t)
    .getAllByRole('columnheader')
    .map((c) => c.getAttribute('aria-label') ?? c.textContent)
    .join('|')

describe('K-620 VerOsCards: botão e abertura', () => {
  it('CA-1/CA-4: o botão traz o N do cartão e nada é chamado antes de abrir', () => {
    const f = new FonteLista(() => lista('O12', [], 0))
    montar(f, 'O12', 7)
    const b = screen.getByRole('button', { name: 'Ver os cards vencidos (7)' })
    expect(b).toHaveAttribute('aria-expanded', 'false')
    expect(f.chamadas).toHaveLength(0)
  })

  it('CA-3: N = 0 não tem botão nem chamada, só o texto do cartão', () => {
    const f = new FonteLista(() => lista('O10', [], 0))
    montar(f, 'O10', 0)
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByText('Nenhum card no backlog da visão do time.')).toBeInTheDocument()
    expect(f.chamadas).toHaveLength(0)
  })

  it('CA-5 a CA-7: abre no cartão com page 1, pageSize 200 e os filtros; reabrir não chama de novo', async () => {
    const f = new FonteLista(() => lista('O12', [o12(1), o12(2)], 2))
    montar(f, 'O12', 2)
    await abrir(/Ver os cards vencidos/)
    const painel = await screen.findByRole('region', { name: /Cards vencidos/ })
    const botao = screen.getByRole('button', { name: /Ver os cards vencidos/ })
    expect(botao).toHaveAttribute('aria-expanded', 'true')
    expect(painel).toHaveTextContent('Posição em 09/10/2026')
    expect(f.chamadas).toEqual([{ id: 'O12', filtros: FILTROS_FLUXO, page: 1, pageSize: 200 }])
    await userEvent.click(botao)
    expect(screen.queryByRole('region', { name: /Cards vencidos/ })).toBeNull()
    await abrir(/Ver os cards vencidos/)
    await screen.findByRole('region', { name: /Cards vencidos/ })
    expect(f.chamadas).toHaveLength(1)
  })
})

describe('K-620 VerOsCards: conteúdo, só dado de card', () => {
  it('CA-8/CA-10/CA-11: O12 com as colunas do corte, link seguro e nenhuma coluna de pessoa', async () => {
    const f = new FonteLista(() => lista('O12', [o12(1), o12(2)], 2))
    montar(f, 'O12', 2)
    await abrir(/Ver os cards vencidos/)
    const tabela = await screen.findByRole('table')
    expect(cabecalhos(tabela)).toBe(
      'Card|Tipo|Mês do acordo|Acordado em|Situação|Atraso em dias úteis',
    )
    expect(tabela.textContent).not.toMatch(/respons|solicitante|pessoa/i)
    // UX A1 (WCAG 2.5.3): o nome acessível começa pelo texto visível (o título) e só acrescenta o aviso.
    const link = within(tabela).getByRole('link', { name: 'Acordo 1 (abre em outra aba)' })
    expect(link).toHaveAttribute('href', 'https://bm.exemplo/card/1')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link).toHaveTextContent('Acordo 1')
    expect(tabela).toHaveTextContent('Aberto e vencido')
    expect(tabela).toHaveTextContent('11/09/2026')
    expect(screen.queryByText(/Sem link/)).toBeNull()
  })

  it('CA-12: link nulo vira texto e o aviso aparece uma vez só', async () => {
    const f = new FonteLista(() => lista('O12', [o12(1, null), o12(2, null)], 2))
    montar(f, 'O12', 2)
    await abrir(/Ver os cards vencidos/)
    await screen.findByRole('table')
    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.getByText('101 Acordo 1')).toBeInTheDocument()
    expect(
      screen.getAllByText(/Sem link: o endereço do BusinessMap não está configurado/),
    ).toHaveLength(1)
  })

  it('CA-9: O10 com idade em dias corridos, em dias úteis e faixa em texto', async () => {
    const f = new FonteLista(() => lista('O10', [o10(1)], 1))
    montar(f, 'O10', 1)
    await abrir(/Ver os cards do backlog \(1\)/)
    const tabela = await screen.findByRole('table')
    expect(cabecalhos(tabela)).toBe(
      'Card|Tipo|Idade em dias corridos|Idade em dias úteis|Faixa de idade',
    )
    expect(tabela).toHaveTextContent('299')
    expect(tabela).toHaveTextContent('209')
    expect(tabela).toHaveTextContent('181+ dias')
  })

  it('CA-25: com poucos cards (N > 0 e < 20) a lista aparece completa, sem média, percentil nem percentual', async () => {
    const f = new FonteLista(() => lista('O12', [o12(1), o12(2), o12(3)], 3))
    montar(f, 'O12', 3, true)
    await abrir(/Ver os cards vencidos \(3\)/)
    const painel = await screen.findByRole('region', { name: /Cards vencidos/ })
    expect(within(painel).getAllByRole('row')).toHaveLength(4)
    expect(painel).toHaveTextContent('Poucos cards: ainda não dá para ler tendência.')
    expect(painel.textContent).not.toMatch(/média|mediana|P50|P85|P95|%/i)
  })

  it('sem o aviso de amostra pequena no cartão, o painel não repete a frase', async () => {
    const f = new FonteLista(() => lista('O12', [o12(1)], 1))
    montar(f, 'O12', 1, false)
    await abrir(/Ver os cards vencidos/)
    await screen.findByRole('table')
    expect(screen.queryByText(/Poucos cards/)).toBeNull()
  })
})

describe('K-620 VerOsCards: mais de 200 e estados', () => {
  it('CA-14/CA-15: 200 de 250 mostram o aviso e "Carregar mais 200" sem ordenar; completo, libera a ordenação', async () => {
    const todos = Array.from({ length: 250 }, (_, i) => o12(i))
    const f = new FonteLista((_, page, size) =>
      lista('O12', todos.slice((page - 1) * size, page * size), 250, page),
    )
    montar(f, 'O12', 250)
    await abrir(/Ver os cards vencidos \(250\)/)
    expect(
      await screen.findByText(/Mostrando os 200 cards com maior atraso de 250/),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Ordenar por/ })).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Carregar mais 200' }))
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Carregar mais 200' })).toBeNull(),
    )
    expect(f.chamadas.map((c) => c.page)).toEqual([1, 2])
    expect(screen.getByText('250 cards carregados.')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Ordenar por/ }).length).toBeGreaterThan(0)
  })

  it('UX A2: falha em "Carregar mais 200" mantém as linhas, avisa junto da tabela e "Tentar de novo" repete a página', async () => {
    const todos = Array.from({ length: 250 }, (_, i) => o12(i))
    let falhar = true
    const f = new FonteLista((_, page, size) => {
      if (page === 2 && falhar) throw new Error('falhou a página 2')
      return lista('O12', todos.slice((page - 1) * size, page * size), 250, page)
    })
    montar(f, 'O12', 250)
    await abrir(/Ver os cards vencidos/)
    await screen.findByRole('table')
    await userEvent.click(screen.getByRole('button', { name: 'Carregar mais 200' }))
    const erro = await screen.findByTestId('estado-erro-O12-cards-mais')
    expect(erro).toHaveTextContent('Não foi possível carregar mais cards.')
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.getAllByRole('row')).toHaveLength(201)
    expect(screen.queryByTestId('estado-erro-O12-cards')).toBeNull()
    falhar = false
    await userEvent.click(within(erro).getByRole('button', { name: 'Tentar de novo' }))
    await waitFor(() => expect(screen.getByText('250 cards carregados.')).toBeInTheDocument())
    expect(screen.queryByTestId('estado-erro-O12-cards-mais')).toBeNull()
    expect(f.chamadas.map((c) => c.page)).toEqual([1, 2, 2])
  })

  it('UX A3: durante "Carregar mais 200" o botão segue focável (aria-disabled), anuncia e não repete a chamada', async () => {
    const todos = Array.from({ length: 250 }, (_, i) => o12(i))
    let liberar: () => void = () => undefined
    const f = new FonteLista((_, page, size) =>
      page === 2
        ? new Promise((resolve) => {
            liberar = () => resolve(lista('O12', todos.slice(size), 250, 2))
          })
        : lista('O12', todos.slice(0, size), 250, 1),
    )
    montar(f, 'O12', 250)
    await abrir(/Ver os cards vencidos/)
    await screen.findByRole('table')
    const botao = screen.getByRole('button', { name: 'Carregar mais 200' })
    await userEvent.click(botao)
    await waitFor(() => expect(botao).toHaveAttribute('aria-disabled', 'true'))
    expect(botao).not.toBeDisabled()
    expect(botao).toHaveFocus()
    expect(screen.getByText('Carregando mais cards.')).toBeInTheDocument()
    await userEvent.click(botao)
    expect(f.chamadas.map((c) => c.page)).toEqual([1, 2])
    liberar()
    await waitFor(() => expect(screen.getByText('250 cards carregados.')).toBeInTheDocument())
  })

  it('O10 com mais de 200 diz "mais antigos"', async () => {
    const todos = Array.from({ length: 205 }, (_, i) => o10(i))
    const f = new FonteLista((_, page, size) =>
      lista('O10', todos.slice((page - 1) * size, page * size), 205, page),
    )
    montar(f, 'O10', 205)
    await abrir(/Ver os cards do backlog/)
    expect(
      await screen.findByText(/Mostrando os 200 cards mais antigos de 205/),
    ).toBeInTheDocument()
  })

  it('CA-16: enquanto carrega, o painel mostra o esqueleto do cartão e anuncia o carregamento', async () => {
    const f = new FonteLista(() => lista('O12', [o12(1)], 1))
    f.listaCards = () => new Promise(() => undefined)
    montar(f, 'O12', 1)
    await abrir(/Ver os cards vencidos/)
    const painel = await screen.findByRole('region', { name: /Cards vencidos/ })
    expect(within(painel).getByTestId('estado-carregando-O12-cards')).toBeInTheDocument()
    expect(painel).toHaveAttribute('aria-busy', 'true')
    expect(painel).toHaveTextContent('Carregando os cards.')
    expect(within(painel).queryByRole('table')).toBeNull()
  })

  it('K-783: ordenada por coluna, a legenda troca a ordem do servidor e a ordem padrão volta ao limpar', async () => {
    const f = new FonteLista(() => lista('O12', [o12(1), o12(2), o12(3)], 3))
    montar(f, 'O12', 3)
    await abrir(/Ver os cards vencidos/)
    const tabela = await screen.findByRole('table')
    expect(tabela).toHaveTextContent('cards vencidos, na ordem do maior atraso')
    await userEvent.click(screen.getAllByRole('button', { name: /Ordenar por/ })[0] as HTMLElement)
    expect(tabela).toHaveTextContent(/cards vencidos, ordenada por .+, crescente/)
    expect(tabela).not.toHaveTextContent('na ordem do maior atraso')
    await userEvent.click(screen.getByRole('button', { name: /Voltar à ordem padrão/ }))
    expect(tabela).toHaveTextContent('cards vencidos, na ordem do maior atraso')
  })

  it('CA-20: mudar o filtro com o painel aberto refaz a lista com o filtro novo e a página 1', async () => {
    const f = new FonteLista(() => lista('O12', [o12(1)], 1))
    const outro = { ...FILTROS_FLUXO, dataReferencia: '2026-09-30' } as FiltrosFluxo
    function Casca() {
      const [filtros, setFiltros] = useState<FiltrosFluxo>(FILTROS_FLUXO)
      return (
        <>
          <button onClick={() => setFiltros(outro)}>trocar filtro</button>
          <VerOsCards metrica="O12" filtros={filtros} total={1} />
        </>
      )
    }
    renderizarCartao(<Casca />, { fonte: f })
    await abrir(/Ver os cards vencidos/)
    await screen.findByRole('table')
    expect(f.chamadas).toHaveLength(1)
    await userEvent.click(screen.getByRole('button', { name: 'trocar filtro' }))
    await waitFor(() => expect(f.chamadas).toHaveLength(2))
    expect(f.chamadas[1]).toMatchObject({ filtros: outro, page: 1 })
  })

  it('CA-18: erro mostra a mensagem e "Tentar de novo" refaz a chamada', async () => {
    let falhar = true
    const f = new FonteLista(() => {
      if (falhar) throw new Error('falhou')
      return lista('O12', [o12(1)], 1)
    })
    montar(f, 'O12', 1)
    await abrir(/Ver os cards vencidos/)
    expect(await screen.findByTestId('estado-erro-O12-cards')).toHaveTextContent(
      'Não foi possível carregar os cards.',
    )
    falhar = false
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(await screen.findByRole('table')).toBeInTheDocument()
    expect(screen.queryByTestId('estado-erro-O12-cards')).toBeNull()
  })

  it('CA-17: sem dado real mostra o motivo e nenhuma tabela', async () => {
    const f = new FonteLista(() => {
      throw new SemDadoRealErro('O12', 'sem fonte real nesta base')
    })
    montar(f, 'O12', 4)
    await abrir(/Ver os cards vencidos/)
    expect(await screen.findByText('sem fonte real nesta base')).toBeInTheDocument()
    expect(screen.queryByRole('table')).toBeNull()
  })

  it('CA-19: lista vazia com N > 0 diz "Nenhum card nesta seleção." sem erro', async () => {
    const f = new FonteLista(() => lista('O12', [], 0))
    montar(f, 'O12', 3)
    await abrir(/Ver os cards vencidos/)
    expect(await screen.findByText('Nenhum card nesta seleção.')).toBeInTheDocument()
    expect(screen.queryByTestId('estado-erro-O12-cards')).toBeNull()
  })
})

describe('K-620 nos cartões O12 e O10', () => {
  it('O12: botão com o N do cartão e a lista pela rota do próprio cartão', async () => {
    const f = new FonteLista(() => lista('O12', [o12(1)], 1))
    renderizarCartao(<CartaoO12 filtros={FILTROS_FLUXO} />, { fonte: f })
    const el = await screen.findByTestId('metrica-O12')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(8000),
    })
    const vencidos = (await f.obter('O12', FILTROS_FLUXO)).totais.vencidos
    const botao = within(el).getByRole('button', { name: `Ver os cards vencidos (${vencidos})` })
    expect(f.chamadas).toHaveLength(0)
    await userEvent.click(botao)
    await within(el).findByRole('table')
    expect(f.chamadas[0]).toMatchObject({ id: 'O12', filtros: FILTROS_FLUXO })
  })

  it('O10: um só botão (visão do time), com o N do time', async () => {
    const f = new FonteLista(() => lista('O10', [o10(1)], 1))
    renderizarCartao(<CartaoO10 filtros={FILTROS_FLUXO} />, { fonte: f })
    const el = await screen.findByTestId('metrica-O10')
    await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'), {
      timeout: limiteEspera(8000),
    })
    const n = (await f.obter('O10', FILTROS_FLUXO)).time.n
    expect(within(el).getAllByRole('button', { name: /^Ver os cards/ })).toHaveLength(1)
    await userEvent.click(
      within(el).getByRole('button', { name: `Ver os cards do backlog (${n})` }),
    )
    await within(el).findByRole('table')
    expect(f.chamadas[0]).toMatchObject({ id: 'O10' })
  })
})
