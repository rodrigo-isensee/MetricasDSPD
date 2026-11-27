import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useQueryClient } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'
import { MOTIVOS_FORNECEDOR } from '@metricas-dspd/contratos'
import type {
  Dominio,
  FiltrosDe,
  MetricaId,
  OpcoesFiltro,
  ResultadoDe,
} from '@metricas-dspd/contratos'
import { MockFonteMetricas } from '@/data/mock/MockFonteMetricas'
import { COMUM, FILTROS_FLUXO, FonteFixa, JANELA, insuf } from '@/features/painel/testes/fonteFixa'
import { renderizarCartao } from '@/test/helpers'
import { NOTAS_COMPLEMENTARES } from './notas'
import { CartaoT10, CartaoT11, CartaoT12, CartaoT13, CartaoT14 } from './taticas'

vi.setConfig({ testTimeout: 45000 })

async function abrir(codigo: string, ui: React.ReactElement, fonte?: MockFonteMetricas) {
  renderizarCartao(ui, fonte ? { fonte } : {})
  const el = await screen.findByTestId(`metrica-${codigo}`)
  await waitFor(() => expect(el).toHaveAttribute('data-estado', 'ok'))
  return el
}

const taxaOk = (k: number, n: number) => ({
  status: 'ok' as const,
  k,
  n,
  pct: Math.round((k / n) * 1000) / 10,
})
const taxaInsuf = (k: number, n: number) => ({
  status: 'insuficiente' as const,
  k,
  n,
  minimo: 20 as const,
})
const dur = (n: number, p50: number, p85: number) => ({
  status: 'ok' as const,
  n,
  valor: { p50, p85, p95: p85 + 2 },
  janela: JANELA,
})

const primeiraColuna = (tabela: HTMLElement) =>
  within(tabela)
    .getAllByRole('row')
    .slice(1)
    .map((r) => within(r).getByRole('rowheader').textContent)
const ordenarPor = (tabela: HTMLElement, nome: string) =>
  userEvent.click(within(tabela).getByRole('button', { name: `Ordenar por ${nome}` }))

class FonteErro extends MockFonteMetricas {
  constructor() {
    super({ latenciaMs: 0 })
  }
  override obter<K extends MetricaId>(_id: K, _f: FiltrosDe<K>): Promise<ResultadoDe<K>> {
    return Promise.reject(new Error('falha simulada'))
  }
}

/** Registra os filtros pedidos para cada métrica e devolve o DTO fixo. */
class FonteEspia extends FonteFixa {
  readonly pedidos: unknown[] = []
  override async obter<K extends MetricaId>(id: K, filtros: FiltrosDe<K>): Promise<ResultadoDe<K>> {
    this.pedidos.push(filtros)
    return super.obter(id, filtros)
  }
}

describe('T10 Tempo de terceiros', () => {
  const dto = (espera: unknown, extra: Record<string, unknown> = {}) => ({
    ...COMUM,
    base: { ...COMUM.base, n: 38, unidade: 'bloqueios encerrados esperando fornecedor' },
    fornecedores: [],
    totalDiasUteis: 52,
    ...(espera === undefined ? {} : { esperaFornecedores: espera }),
    motivoSemFornecedores: 'O nome do fornecedor não é guardado na base.',
    ...extra,
  })

  it('CA-13 (pedido 114): a tabela de uma linha é de ordem fixa, sem botão de ordenar nem seletor', async () => {
    const fonte = new FonteFixa({
      T10: dto({ bloqueios: 30, diasUteis: 52, duracao: dur(30, 3, 6) }),
    })
    const el = await abrir('T10', <CartaoT10 filtros={FILTROS_FLUXO} />, fonte)
    const tabela = within(el).getByTestId('tabela-T10')
    expect(within(tabela).queryByRole('button', { name: /^Ordenar por/ })).toBeNull()
    expect(within(el).queryByLabelText('Linhas visíveis')).toBeNull()
  })

  it('mostra o total esperando fornecedores, com P50, P85 e P95 quando há 20 bloqueios ou mais', async () => {
    const fonte = new FonteFixa({
      T10: dto({ bloqueios: 30, diasUteis: 52, duracao: dur(30, 3, 6) }),
    })
    const el = await abrir('T10', <CartaoT10 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(el).getByTestId('leitura-T10')).toHaveTextContent(
      'Os bloqueios encerrados com os motivos Dependência Externa e Aguardando fornecedor somaram 52 dias úteis no período, em 30 bloqueios. Nas últimas 12 semanas, em 85% dos casos a espera durou até 6 dias úteis. Prazo contratado não informado.',
    )
    const linhas = within(within(el).getByTestId('tabela-T10')).getAllByRole('row').slice(1)
    expect(linhas).toHaveLength(1)
    expect(linhas[0]).toHaveTextContent(
      /Esperando fornecedores\s*30\s*52\s*P50 3 · P85 6 · P95 8 dias úteis/,
    )
    expect(within(el).getByTestId('t10-motivo')).toHaveTextContent(
      'O nome do fornecedor não é guardado na base.',
    )
    expect(el).toHaveTextContent('Fonte: BusinessMap')
    // Sem prazo contratado nem "dentro/acima do contratado" (CA-36) e sem tabela por fornecedor.
    expect(el.textContent).not.toMatch(/dentro do contratado|acima do contratado/i)
    expect(
      within(el).queryByRole('columnheader', { name: /prazo contratado|fornecedor$/i }),
    ).toBeNull()
    expect(within(el).queryAllByRole('rowheader')).toHaveLength(1)
  })

  it('abaixo de 20 bloqueios: contagem e soma sem percentis, "amostra insuficiente" e leitura sem P85', async () => {
    const fonte = new FonteFixa({
      T10: dto({ bloqueios: 1, diasUteis: 1.5, duracao: insuf(1) }),
    })
    const el = await abrir('T10', <CartaoT10 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(el).getByTestId('leitura-T10')).toHaveTextContent(
      'Os bloqueios encerrados com os motivos Dependência Externa e Aguardando fornecedor somaram 1,5 dias úteis no período, em 1 bloqueio. Ainda sem percentis: menos de 20 bloqueios na janela de 12 semanas. Prazo contratado não informado.',
    )
    const linha = within(within(el).getByTestId('tabela-T10')).getAllByRole('row')[1]!
    expect(linha).toHaveTextContent(
      /Esperando fornecedores\s*1\s*1,5\s*— menos de 20 bloqueios na janela de 12 semanas/,
    )
    expect(linha.textContent).not.toMatch(/P50|P85|P95/)
  })

  it('sem o motivo na resposta: não mostra a linha de motivo', async () => {
    const fonte = new FonteFixa({
      T10: dto(
        { bloqueios: 0, diasUteis: 0, duracao: insuf(0) },
        { motivoSemFornecedores: undefined },
      ),
    })
    const el = await abrir('T10', <CartaoT10 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(el).queryByTestId('t10-motivo')).toBeNull()
    expect(within(within(el).getByTestId('tabela-T10')).getAllByRole('row')[1]).toHaveTextContent(
      /Esperando fornecedores\s*0\s*0\s*— menos de 20 bloqueios na janela de 12 semanas/,
    )
  })

  it('cada motivo de MOTIVOS_FORNECEDOR aparece no aviso de vazio e na nota do T10', async () => {
    const fonte = new FonteFixa({ T10: dto(undefined, { totalDiasUteis: 0 }) })
    const el = await abrir('T10', <CartaoT10 filtros={FILTROS_FLUXO} />, fonte)
    const aviso = within(el).getByTestId('t10-sem-fornecedor')
    const nota = NOTAS_COMPLEMENTARES.T10.comoSeCalcula
    for (const motivo of MOTIVOS_FORNECEDOR) {
      expect(aviso).toHaveTextContent(`"${motivo}"`)
      expect(nota).toContain(`"${motivo}"`)
    }
  })

  it('resposta antiga, sem o total: diz o motivo do vazio e o de não separar por fornecedor', async () => {
    const fonte = new FonteFixa({ T10: dto(undefined, { totalDiasUteis: 0 }) })
    const el = await abrir('T10', <CartaoT10 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(el).getByTestId('t10-sem-fornecedor')).toHaveTextContent(
      'Nenhum bloqueio com os motivos "Dependência Externa" ou "Aguardando fornecedor" foi encerrado no período.',
    )
    expect(within(el).getByTestId('t10-motivo')).toHaveTextContent(
      'O nome do fornecedor não é guardado na base.',
    )
    expect(el).toHaveTextContent('Prazo contratado não informado')
  })

  it('vazio sem o motivo na resposta: só a mensagem do vazio', async () => {
    const fonte = new FonteFixa({
      T10: dto(undefined, { motivoSemFornecedores: undefined }),
    })
    const el = await abrir('T10', <CartaoT10 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(el).getByTestId('t10-sem-fornecedor')).toBeInTheDocument()
    expect(within(el).queryByTestId('t10-motivo')).toBeNull()
  })

  it('com o mock: uma linha de total, sem nome de fornecedor nem selo de melhor ou pior', async () => {
    const el = await abrir('T10', <CartaoT10 filtros={FILTROS_FLUXO} />)
    const linhas = within(within(el).getByTestId('tabela-T10')).getAllByRole('row').slice(1)
    expect(linhas).toHaveLength(1)
    expect(linhas[0]).toHaveTextContent(/^Esperando fornecedores/)
    expect(el.textContent).not.toMatch(/Fornecedor (Alfa|Beta|Gama)|totvs/i)
  })

  it('falha da API: botão para tentar de novo', async () => {
    renderizarCartao(<CartaoT10 filtros={FILTROS_FLUXO} />, { fonte: new FonteErro() })
    expect(await screen.findByRole('button', { name: /tentar de novo/i })).toBeInTheDocument()
  })
})

describe('T11 Sazonalidade da chegada', () => {
  const meses = (valores: (number | null)[], andamento = -1) =>
    valores.map((entradas, i) => ({ mes: i + 1, entradas, emAndamento: i === andamento }))
  const dto = (curto: boolean) => ({
    ...COMUM,
    anos: [
      { ano: 2025, meses: meses([30, 12, 14, 9, 10, 11, 38, 12, 9, 10, 11, 8]) },
      { ano: 2026, meses: meses([33, 13, 0, 10, 11, 12, 41, 13, 9, 7, null, null], 9) },
    ],
    marcacoes: [],
    mesesComDado: curto ? 14 : 24,
    mediaMensal: 14.5,
    historicoCurto: curto,
  })

  it('mapa mês × ano com o número em cada célula, o mês corrente "em andamento" e a média só como referência', async () => {
    const fonte = new FonteFixa({ T11: dto(false) })
    const el = await abrir('T11', <CartaoT11 filtros={FILTROS_FLUXO} />, fonte)
    const mapa = within(el).getByTestId('tabela-T11')
    const jul2026 = within(mapa).getByRole('row', { name: /2026/ })
    expect(jul2026).toHaveTextContent(/41/)
    expect(within(mapa).getAllByText('em andamento')).toHaveLength(1)
    expect(within(mapa).getAllByLabelText(/sem dado/)).toHaveLength(2)
    expect(within(el).getByTestId('leitura-T11')).toHaveTextContent(
      'Média mensal de referência: 14,5 pedidos por mês, em 24 meses fechados. O mapa mostra todos os meses.',
    )
    expect(within(el).queryByTestId('t11-historico-curto')).not.toBeInTheDocument()
  })

  it('com o tipo já escolhido no filtro global, mostra só o mapa, sem abas de tipo', async () => {
    const fonte = new FonteFixa({ T11: dto(false) })
    const el = await abrir(
      'T11',
      <CartaoT11 filtros={{ ...FILTROS_FLUXO, tipo: ['Melhoria'] }} />,
      fonte,
    )
    expect(within(el).getByTestId('tabela-T11')).toBeInTheDocument()
    expect(within(el).queryByRole('tab')).not.toBeInTheDocument()
  })

  it('com menos de dois anos de histórico, avisa que não dá para separar padrão de acaso', async () => {
    const fonte = new FonteFixa({ T11: dto(true) })
    const el = await abrir('T11', <CartaoT11 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(el).getByTestId('t11-historico-curto')).toHaveTextContent(
      'Com menos de dois anos, ainda não dá para separar padrão de acaso.',
    )
  })

  it('um tipo por vez: a aba refaz a consulta com o tipo escolhido; "Todos os tipos" é o padrão', async () => {
    const fonte = new FonteEspia({ T11: dto(false) })
    const el = await abrir('T11', <CartaoT11 filtros={FILTROS_FLUXO} />, fonte)
    // as abas de tipo vêm de opcoes.tipos da API (assíncrono)
    await within(el).findByRole('tab', { name: 'Melhoria' })
    const abas = within(el).getAllByRole('tab')
    expect(abas[0]).toHaveTextContent('Todos os tipos')
    expect(abas[0]).toHaveAttribute('aria-selected', 'true')
    await userEvent.setup().click(within(el).getByRole('tab', { name: 'Melhoria' }))
    await waitFor(() =>
      expect(fonte.pedidos.some((p) => (p as { tipo: string[] }).tipo[0] === 'Melhoria')).toBe(
        true,
      ),
    )
    expect(within(el).getByRole('tab', { name: 'Melhoria' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })
})

/** Fonte com tipos escolhidos nas opções do BusinessMap (dado real), para provar de onde vêm as abas do T11. */
class FonteTipos extends FonteEspia {
  private readonly tipos: { id: string; nome: string }[] | 'nunca'
  constructor(dto: unknown, tipos: { id: string; nome: string }[] | 'nunca') {
    super({ T11: dto })
    this.tipos = tipos
  }
  override async opcoesFiltro<D extends Dominio>(
    dominio: D,
  ): Promise<Extract<OpcoesFiltro, { dominio: D }>> {
    if (this.tipos === 'nunca') return new Promise(() => {})
    const real = await super.opcoesFiltro(dominio)
    return real.dominio === 'businessmap' ? { ...real, tipos: this.tipos } : real
  }
}

describe('T11: abas de tipo vêm das opções (097 K-295, E4.35)', () => {
  const meses = [30, 12, 14, 9, 10, 11, 38, 12, 9, 10, 11, 8].map((entradas, i) => ({
    mes: i + 1,
    entradas,
    emAndamento: false,
  }))
  const dto = {
    ...COMUM,
    anos: [{ ano: 2025, meses }],
    marcacoes: [],
    mesesComDado: 24,
    mediaMensal: 14.5,
    historicoCurto: false,
  }

  it('só aparecem as abas dos tipos que as opções trazem, com o rótulo do contrato', async () => {
    const fonte = new FonteTipos(dto, [
      { id: 'requisicao', nome: 'qualquer nome' },
      { id: 'divida-tecnica', nome: 'outro nome' },
    ])
    const el = await abrir('T11', <CartaoT11 filtros={FILTROS_FLUXO} />, fonte)
    await within(el).findByRole('tab', { name: 'Requisição' })
    expect(
      within(el)
        .getAllByRole('tab')
        .map((a) => a.textContent),
    ).toEqual(['Todos os tipos', 'Requisição', 'Dívida técnica'])
    await userEvent.setup().click(within(el).getByRole('tab', { name: 'Dívida técnica' }))
    await waitFor(() =>
      expect(
        fonte.pedidos.some((p) => (p as { tipo: string[] }).tipo[0] === 'Dívida técnica'),
      ).toBe(true),
    )
    expect(within(el).getByRole('tab', { name: 'Dívida técnica' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(within(el).queryByRole('tab', { name: 'Melhoria' })).toBeNull()
    expect(within(el).queryByTestId('t11-sem-outros-tipos')).toBeNull()
    // voltar a "Todos os tipos" limpa o tipo da consulta
    await userEvent.setup().click(within(el).getByRole('tab', { name: 'Todos os tipos' }))
    expect(within(el).getByRole('tab', { name: 'Todos os tipos' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  it('tipo de nome real (fora do contrato) vira aba com o nome e refaz a consulta com ele', async () => {
    const fonte = new FonteTipos(dto, [
      { id: 'projeto-estrategico', nome: 'Projeto Estratégico' },
      { id: 'melhoria', nome: 'Melhoria' },
    ])
    const el = await abrir('T11', <CartaoT11 filtros={FILTROS_FLUXO} />, fonte)
    await within(el).findByRole('tab', { name: 'Melhoria' })
    await userEvent.setup().click(within(el).getByRole('tab', { name: 'Projeto Estratégico' }))
    await waitFor(() =>
      expect(
        fonte.pedidos.some((p) => (p as { tipo: string[] }).tipo[0] === 'Projeto Estratégico'),
      ).toBe(true),
    )
    expect(within(el).getByRole('tab', { name: 'Projeto Estratégico' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  it('fallback ?? nome: tipo fixo usa o rótulo do contrato; o desconhecido, o nome da opção', async () => {
    const fonte = new FonteTipos(dto, [
      { id: 'requisicao', nome: 'qualquer nome' },
      { id: 'xyz', nome: 'Nome Real' },
    ])
    const el = await abrir('T11', <CartaoT11 filtros={FILTROS_FLUXO} />, fonte)
    await within(el).findByRole('tab', { name: 'Requisição' })
    expect(
      within(el)
        .getAllByRole('tab')
        .map((a) => a.textContent),
    ).toEqual(['Todos os tipos', 'Requisição', 'Nome Real'])
  })

  it('W2-F7 A4: tipo escolhido sem aba de mesmo nome nas opções novas segue pelo id do tipo (idDoTipo)', async () => {
    class FonteTiposMutavel extends FonteEspia {
      tipos: { id: string; nome: string }[] = [{ id: 'xyz', nome: 'Nome Real' }]
      constructor() {
        super({ T11: dto })
      }
      override async opcoesFiltro<D extends Dominio>(
        dominio: D,
      ): Promise<Extract<OpcoesFiltro, { dominio: D }>> {
        const real = await super.opcoesFiltro(dominio)
        return real.dominio === 'businessmap' ? { ...real, tipos: [...this.tipos] } : real
      }
    }
    const fonte = new FonteTiposMutavel()
    function Recarregar() {
      const qc = useQueryClient()
      return (
        <button
          type="button"
          onClick={() => void qc.invalidateQueries({ queryKey: ['opcoes-filtro'] })}
        >
          Recarregar opções
        </button>
      )
    }
    const el = await abrir(
      'T11',
      <>
        <CartaoT11 filtros={FILTROS_FLUXO} />
        <Recarregar />
      </>,
      fonte,
    )
    const u = userEvent.setup()
    await u.click(await within(el).findByRole('tab', { name: 'Nome Real' }))
    expect(within(el).getByRole('tab', { name: 'Nome Real' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    // As opções novas trazem o tipo com o id igual ao nome escolhido e outro rótulo: a aba por nome não existe mais.
    fonte.tipos = [{ id: 'Nome Real', nome: 'Outro Nome' }]
    await u.click(screen.getByRole('button', { name: 'Recarregar opções' }))
    await waitFor(() => expect(within(el).queryByRole('tab', { name: 'Nome Real' })).toBeNull())
    expect(within(el).getByRole('tab', { name: 'Outro Nome' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  it('sem tipos no dado, a aba única vem com a explicação', async () => {
    const el = await abrir('T11', <CartaoT11 filtros={FILTROS_FLUXO} />, new FonteTipos(dto, []))
    expect(await within(el).findByTestId('t11-sem-outros-tipos')).toHaveTextContent(
      'Sem outros tipos no dado deste recorte.',
    )
    expect(within(el).getAllByRole('tab')).toHaveLength(1)
  })

  it('enquanto as opções não chegam, não afirma que não há outros tipos', async () => {
    const el = await abrir(
      'T11',
      <CartaoT11 filtros={FILTROS_FLUXO} />,
      new FonteTipos(dto, 'nunca'),
    )
    expect(within(el).getAllByRole('tab')).toHaveLength(1)
    expect(within(el).queryByTestId('t11-sem-outros-tipos')).toBeNull()
  })
})

describe('T12 Qualidade da entrada por área', () => {
  const dto = () => ({
    ...COMUM,
    total: taxaOk(40, 220),
    areas: [
      { area: 'Financeiro', taxa: taxaOk(11, 34) },
      { area: 'Comercial', taxa: taxaOk(8, 28) },
      { area: 'Jurídico', taxa: taxaInsuf(3, 9) },
    ],
  })

  it('CA-7 e CA-8 (pedido 114): ordena por área e por demandas, com a amostra pequena sempre ao fim', async () => {
    const f = {
      ...dto(),
      areas: [...dto().areas, { area: 'Administrativo', taxa: taxaInsuf(2, 6) }],
    }
    const el = await abrir('T12', <CartaoT12 filtros={FILTROS_FLUXO} />, new FonteFixa({ T12: f }))
    const tabela = within(el).getByTestId('tabela-T12')
    await ordenarPor(tabela, 'Área solicitante')
    expect(primeiraColuna(tabela)).toEqual([
      'Comercial',
      'Financeiro',
      'Jurídico',
      'Administrativo',
    ])
    await ordenarPor(tabela, 'Área solicitante')
    expect(primeiraColuna(tabela)).toEqual([
      'Financeiro',
      'Comercial',
      'Jurídico',
      'Administrativo',
    ])
    await ordenarPor(tabela, 'Demandas')
    expect(primeiraColuna(tabela)).toEqual([
      'Comercial',
      'Financeiro',
      'Jurídico',
      'Administrativo',
    ])
  })

  it('lista por área na ordem de volume da API, com "k de n" e percentual só a partir de 20', async () => {
    const fonte = new FonteFixa({ T12: dto() })
    const el = await abrir('T12', <CartaoT12 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(el).getByTestId('leitura-T12')).toHaveTextContent(
      '18% das demandas do período precisaram de ida e volta antes de começar. Na área Financeiro, 11 de 34.',
    )
    const itens = within(within(el).getByTestId('t12-areas')).getAllByRole('listitem')
    expect(itens.map((i) => i.querySelector('span')?.textContent)).toEqual([
      'Financeiro',
      'Comercial',
      'Jurídico',
    ])
    expect(itens[0]).toHaveTextContent('11 de 34 com ida e volta (32,4%)')
    expect(itens[2]).toHaveTextContent(
      '3 de 9 com ida e volta (percentual não publicado, menos de 20)',
    )
    expect(itens[2]!.textContent).not.toMatch(/\d%/)
    expect(el).toHaveTextContent('Não é nota da área')
    expect(within(el).getByTestId('tabela-T12')).toHaveTextContent(
      'Ordem inicial: da área com mais demandas para a com menos',
    )
    expect(within(el).getByTestId('tabela-T12')).not.toHaveTextContent('ordem de volume')
  })

  it('total abaixo de 20 e sem áreas: só "k de n", sem percentual', async () => {
    const fonte = new FonteFixa({ T12: { ...dto(), total: taxaInsuf(6, 15), areas: [] } })
    const el = await abrir('T12', <CartaoT12 filtros={FILTROS_FLUXO} />, fonte)
    const leitura = within(el).getByTestId('leitura-T12')
    expect(leitura).toHaveTextContent(
      '6 de 15 demandas do período precisaram de ida e volta antes de começar.',
    )
    expect(leitura.textContent).not.toMatch(/%/)
  })

  it('com o mock, publica o cartão com a tabela equivalente', async () => {
    const el = await abrir('T12', <CartaoT12 filtros={FILTROS_FLUXO} />)
    expect(
      within(el).getByRole('table', { name: /ida e volta por área solicitante/ }),
    ).toBeVisible()
  })

  it('falha da API: botão para tentar de novo', async () => {
    renderizarCartao(<CartaoT12 filtros={FILTROS_FLUXO} />, { fonte: new FonteErro() })
    expect(await screen.findByRole('button', { name: /tentar de novo/i })).toBeInTheDocument()
  })
})

describe('T13 Dependências entre quadros', () => {
  const bloco = (
    g: 'story' | 'frente',
    entregas: unknown,
    comparacoes: unknown[],
    semDado = 0,
  ) => ({
    granularidade: g,
    entregas,
    semDado,
    comparacoes,
  })
  const dto = () => ({
    ...COMUM,
    segmentoPor: 'tipo',
    porGranularidade: [
      bloco(
        'story',
        taxaOk(31, 88),
        [
          {
            tipo: 'Melhoria',
            com: dur(24, 9, 21),
            sem: dur(40, 4, 9),
            grupoAbaixoDoMinimo: null,
          },
          {
            tipo: 'Incidente',
            com: insuf(7),
            sem: dur(25, 2, 5),
            grupoAbaixoDoMinimo: 'com',
          },
        ],
        3,
      ),
      bloco('frente', taxaInsuf(4, 11), []),
    ],
  })

  it('CA-13 (pedido 114): o par com e sem dependência é de ordem fixa, sem botão de ordenar', async () => {
    const el = await abrir(
      'T13',
      <CartaoT13 filtros={FILTROS_FLUXO} />,
      new FonteFixa({ T13: dto() }),
    )
    const tabela = within(el).getByTestId('tabela-T13')
    expect(within(tabela).queryByRole('button', { name: /^Ordenar por/ })).toBeNull()
  })

  it('mostra o destaque, o par com × sem do mesmo tipo e o aviso de vínculos sem quadro', async () => {
    const fonte = new FonteFixa({ T13: dto() })
    const el = await abrir('T13', <CartaoT13 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(el).getByTestId('t13-destaque')).toHaveTextContent(
      '31 de 88 entregas (35%) dependeram de outro quadro',
    )
    expect(within(el).getByTestId('leitura-T13')).toHaveTextContent(
      '35% das demandas entregues dependeram de trabalho de outro quadro. Em Melhoria, essas tiveram P85 de 21 dias úteis, contra 9 das que não dependeram.',
    )
    expect(within(el).getByTestId('t13-sem-dado')).toHaveTextContent(/3 entregas com o quadro/)
    const par = within(el).getByTestId('tabela-T13')
    expect(within(par).getAllByRole('row')).toHaveLength(3)
    expect(el).toHaveTextContent('Dados fictícios')
  })

  it('grupo abaixo de 20 no tipo: não exibe a comparação e diz qual grupo falta (CA-6)', async () => {
    const fonte = new FonteFixa({ T13: dto() })
    const el = await abrir('T13', <CartaoT13 filtros={FILTROS_FLUXO} />, fonte)
    await userEvent.setup().click(within(el).getByRole('tab', { name: 'Incidente' }))
    expect(within(el).getByTestId('t13-par-insuficiente')).toHaveTextContent(
      'Comparação não exibida em Incidente: o grupo com dependência tem menos de 20 itens no tipo.',
    )
    expect(within(el).queryByTestId('tabela-T13')).not.toBeInTheDocument()
  })

  it('uma granularidade por vez: trocar para Frentes substitui o bloco, e abaixo de 20 só "k de n"', async () => {
    const fonte = new FonteFixa({ T13: dto() })
    const el = await abrir('T13', <CartaoT13 filtros={FILTROS_FLUXO} />, fonte)
    await userEvent.setup().click(within(el).getByRole('tab', { name: 'Frentes' }))
    expect(within(el).getByTestId('t13-destaque')).toHaveTextContent(
      '4 de 11 entregas dependeram de outro quadro (percentual não publicado, menos de 20)',
    )
    expect(within(el).queryByText(/31 de 88/)).not.toBeInTheDocument()
    // L2T-001: o selo usa o n das frentes (11), nunca o das demandas (88).
    expect(within(el).getByTestId('base-T13')).toHaveTextContent('Amostra pequena: 11 frentes')
    expect(within(el).getByTestId('base-T13')).not.toHaveTextContent(/88/)
    expect(within(el).getByTestId('t13-sem-par')).toBeInTheDocument()
  })

  it('os dois grupos abaixo de 20: diz que ambos faltam; P85 decimal sem dependência aparece com uma casa', async () => {
    const d = dto()
    d.porGranularidade[0]!.comparacoes = [
      { tipo: 'Melhoria', com: dur(24, 9, 21), sem: dur(40, 4, 9.5), grupoAbaixoDoMinimo: null },
      { tipo: 'Defeito', com: insuf(3), sem: insuf(5), grupoAbaixoDoMinimo: null },
    ]
    const fonte = new FonteFixa({ T13: d })
    const el = await abrir('T13', <CartaoT13 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(el).getByTestId('leitura-T13')).toHaveTextContent('contra 9,5 das que não')
    await userEvent.setup().click(within(el).getByRole('tab', { name: 'Defeito' }))
    expect(within(el).getByTestId('t13-par-insuficiente')).toHaveTextContent(
      'os dois grupos, com e sem dependência, têm menos de 20 itens no tipo.',
    )
  })

  it('só uma granularidade na resposta: sem seletor', async () => {
    const d = dto()
    d.porGranularidade = [d.porGranularidade[0]!]
    const el = await abrir('T13', <CartaoT13 filtros={FILTROS_FLUXO} />, new FonteFixa({ T13: d }))
    expect(within(el).queryByRole('tab', { name: 'Frentes' })).not.toBeInTheDocument()
    expect(within(el).getByTestId('t13-destaque')).toBeInTheDocument()
  })

  it('resposta sem nenhum bloco de granularidade: o cartão não quebra', async () => {
    const d = { ...dto(), porGranularidade: [] }
    const el = await abrir('T13', <CartaoT13 filtros={FILTROS_FLUXO} />, new FonteFixa({ T13: d }))
    expect(within(el).queryByTestId('t13-destaque')).not.toBeInTheDocument()
  })

  it('falha da API: botão para tentar de novo', async () => {
    renderizarCartao(<CartaoT13 filtros={FILTROS_FLUXO} />, { fonte: new FonteErro() })
    expect(await screen.findByRole('button', { name: /tentar de novo/i })).toBeInTheDocument()
  })
})

describe('T14 Participação do meu time no projeto', () => {
  const projeto = (
    codigo: string,
    total: number,
    meu: ReturnType<typeof taxaOk> | ReturnType<typeof taxaInsuf>,
    outros: number,
    semTime: number,
  ) => ({
    oculto: false as const,
    projetoId: `id-${codigo}`,
    codigo,
    titulo: `Projeto ${codigo}`,
    total,
    meuTime: meu,
    outrosTimes: outros,
    semTime,
  })
  // K-130: a linha oculta só traz a fatia do meu time (sem total, n, outros nem sem time).
  const ocultoDe = (codigo: string, k: number) => ({
    oculto: true as const,
    projetoId: `id-${codigo}`,
    codigo,
    titulo: `Projeto ${codigo}`,
    meuTime: { k },
  })
  const dto = (
    story: unknown[],
    totalStory: unknown = taxaOk(61, 173),
    baseN = 173,
    semEquipe = false,
  ) => ({
    ...COMUM,
    base: { ...COMUM.base, n: baseN, unidade: 'demandas com time informado' },
    equipe: semEquipe ? null : 'Time A',
    semEquipe,
    porGranularidade: semEquipe
      ? []
      : [
          { granularidade: 'story', total: totalStory, projetos: story },
          {
            granularidade: 'frente',
            total: taxaInsuf(2, 9),
            projetos: [projeto('PRJ-090', 11, taxaInsuf(2, 9), 7, 2)],
          },
        ],
  })
  const visiveis = [
    projeto('PRJ-010', 120, taxaOk(57, 112), 55, 8),
    projeto('PRJ-031', 40, taxaOk(4, 34), 30, 6),
    projeto('PRJ-044', 15, taxaInsuf(5, 12), 7, 3),
  ]
  const filtros = { ...FILTROS_FLUXO, equipe: ['time-a'] }

  it('CA-7 e CA-8 (pedido 114): projeto com restante não exibido fica ao fim em qualquer coluna e sentido', async () => {
    const f = dto([...visiveis, ocultoDe('PRJ-001', 1)])
    const el = await abrir('T14', <CartaoT14 filtros={filtros} />, new FonteFixa({ T14: f }))
    const tabela = within(el).getByTestId('tabela-T14')
    const codigos = () => primeiraColuna(tabela).map((t) => t.slice(0, 7))
    await ordenarPor(tabela, 'Projeto')
    expect(codigos()).toEqual(['PRJ-010', 'PRJ-031', 'PRJ-044', 'PRJ-001'])
    await ordenarPor(tabela, 'Projeto')
    expect(codigos()).toEqual(['PRJ-044', 'PRJ-031', 'PRJ-010', 'PRJ-001'])
    await ordenarPor(tabela, 'Meu time')
    expect(codigos()).toEqual(['PRJ-031', 'PRJ-044', 'PRJ-010', 'PRJ-001'])
  })

  it('com os outros times publicáveis: barra, "k de n (p%) meu time", destaque e selo (CA-27, CA-34)', async () => {
    const fonte = new FonteFixa({ T14: dto(visiveis) })
    const el = await abrir('T14', <CartaoT14 filtros={filtros} />, fonte)
    expect(within(el).getByTestId('leitura-T14')).toHaveTextContent(
      '61 de 173 demandas com time informado (35%) são do meu time. As outras 112 estão em outros times. No PRJ-031, 4 de 34 (12%) são do meu time.',
    )
    expect(within(el).getByTestId('t14-selo')).toHaveTextContent(
      'Só mostra meu time e os outros somados. Não compara times.',
    )
    const projetos = within(within(el).getByTestId('t14-projetos')).getAllByRole('listitem')
    // Ordem da API (total de demandas do projeto): a tela não reordena pela participação.
    expect(projetos.map((p) => p.querySelector('span')?.textContent)).toEqual([
      'PRJ-010 Projeto PRJ-010',
      'PRJ-031 Projeto PRJ-031',
      'PRJ-044 Projeto PRJ-044',
    ])
    expect(projetos[0]).toHaveTextContent('57 de 112 (50,9%) meu time · 8 sem time informado')
    expect(projetos[2]).toHaveTextContent(
      '5 de 12 meu time (percentual não publicado, menos de 20)',
    )
    expect(within(el).queryByTestId('t14-oculto')).not.toBeInTheDocument()
    expect(within(el).getByTestId('base-T14')).toBeInTheDocument()
  })

  it('K-130: linha oculta mostra só "Meu time: k", sem "sem time informado"; o total é só dos visíveis, com a nota', async () => {
    // Números escolhidos para não coincidir com nenhum outro texto da tela.
    const oculto = ocultoDe('PRJ-077', 5)
    const fonte = new FonteFixa({
      T14: dto([visiveis[1]!, oculto], taxaOk(9, 213), 213),
    })
    const el = await abrir('T14', <CartaoT14 filtros={filtros} />, fonte)
    const fatia = within(el).getByTestId('t14-fatia-PRJ-077')
    expect(fatia.textContent).toBe('Meu time: 5 demandas')
    expect(fatia.closest('li')).not.toHaveTextContent(/sem time informado/i)
    expect(fatia.closest('li')).not.toHaveTextContent('%')
    // O total do bloco (só visíveis) aparece, com a nota de que não inclui os ocultos.
    // K-177 M-2: a frase não afirma o total da equipe; diz que é dos projetos com outros times exibidos.
    expect(within(el).getByTestId('leitura-T14')).toHaveTextContent(
      'Nos projetos com outros times exibidos, 9 de 213 demandas com time informado (4%) são do meu time. As outras 204 estão em outros times.',
    )
    // K-177 B-1: a própria linha oculta explica a omissão, sem motivo nem número.
    expect(within(el).getByTestId('t14-fatia-aviso-PRJ-077').textContent).toBe(
      '(restante do projeto não exibido)',
    )
    expect(fatia.closest('li')).toHaveTextContent(
      'Meu time: 5 demandas (restante do projeto não exibido)',
    )
    expect(within(el).getByTestId('base-T14')).toBeInTheDocument()
    expect(within(el).getByTestId('t14-oculto')).toHaveTextContent(
      'não inclui projetos com outros times ocultos',
    )
    const linha = within(within(el).getByTestId('tabela-T14')).getByRole('row', {
      name: /PRJ-077/,
    })
    expect(linha).toHaveTextContent(
      /PRJ-077 Projeto PRJ-077\s*5\s*não exibido\s*não exibido\s*não exibido/,
    )
    expect(linha.textContent).not.toMatch(/%/)
    // O projeto visível segue com a barra completa.
    expect(el).toHaveTextContent('4 de 34 (11,8%) meu time')
  })

  it('K-177 B-2: todos os projetos ocultos: sem destaque de total e sem aviso de total inexistente', async () => {
    const d = dto([ocultoDe('PRJ-005', 3), ocultoDe('PRJ-077', 5)], taxaInsuf(0, 0), 0)
    const el = await abrir('T14', <CartaoT14 filtros={filtros} />, new FonteFixa({ T14: d }))
    expect(within(el).getByTestId('leitura-T14')).toHaveTextContent(
      'Em todos os projetos só a parte do meu time é mostrada; por isso não há total nem percentual.',
    )
    expect(within(el).getByTestId('leitura-T14').textContent).not.toMatch(/\d+ de \d+/)
    expect(within(el).queryByTestId('t14-oculto')).not.toBeInTheDocument()
    const itens = within(within(el).getByTestId('t14-projetos')).getAllByRole('listitem')
    expect(itens).toHaveLength(2)
    for (const li of itens) {
      expect(li).toHaveTextContent('(restante do projeto não exibido)')
      expect(li.textContent).not.toMatch(/%| de \d+ meu time/)
    }
    const linhas = within(within(el).getByTestId('tabela-T14')).getAllByRole('row')
    expect(linhas.slice(1).every((l) => /não exibido/.test(l.textContent))).toBe(true)
    // A6: sem barra, a legenda some e o selo não fala dos outros somados.
    expect(within(el).queryByRole('list', { name: 'Legenda das barras' })).not.toBeInTheDocument()
    expect(within(el).getByTestId('t14-selo').textContent).toBe('Não compara times.')
    // A5: legenda da tabela sem jargão.
    expect(within(el).getByTestId('tabela-T14')).toHaveTextContent(
      'Ordem inicial: do projeto com mais demandas para o com menos; projetos com restante não exibido ao fim',
    )
  })

  it('A1 do review: "as outras" flexiona (uma) e some quando não sobra nenhuma', async () => {
    const um = await abrir(
      'T14',
      <CartaoT14 filtros={filtros} />,
      new FonteFixa({ T14: dto(visiveis, taxaOk(20, 21), 21) }),
    )
    expect(within(um).getByTestId('leitura-T14').textContent).toContain(
      'Uma outra está em outro time.',
    )
    expect(within(um).getByTestId('leitura-T14').textContent).not.toMatch(/As outras|0 estão/)
  })

  it('A3 do review: com k = n a leitura termina em "do meu time." sem frase das outras', async () => {
    const el = await abrir(
      'T14',
      <CartaoT14 filtros={filtros} />,
      new FonteFixa({ T14: dto(visiveis, taxaOk(21, 21), 21) }),
    )
    const leitura = within(el).getByTestId('leitura-T14').textContent
    expect(leitura).toContain('21 de 21 demandas com time informado (100%) são do meu time.')
    expect(leitura).not.toMatch(/outra|outros times\./)
    expect(leitura).toMatch(/são do meu time\. No PRJ-031/)
  })

  it('sem projeto oculto: nenhuma nota de total sem ocultos', async () => {
    const el = await abrir(
      'T14',
      <CartaoT14 filtros={filtros} />,
      new FonteFixa({ T14: dto(visiveis) }),
    )
    expect(within(el).queryByTestId('t14-oculto')).not.toBeInTheDocument()
  })

  it('a ordem é a do servidor: visíveis e depois ocultos por código', async () => {
    const d = dto([visiveis[0]!, visiveis[1]!, ocultoDe('PRJ-005', 3), ocultoDe('PRJ-077', 5)])
    const el = await abrir('T14', <CartaoT14 filtros={filtros} />, new FonteFixa({ T14: d }))
    const itens = within(within(el).getByTestId('t14-projetos')).getAllByRole('listitem')
    expect(itens.map((p) => p.querySelector('span')?.textContent)).toEqual([
      'PRJ-010 Projeto PRJ-010',
      'PRJ-031 Projeto PRJ-031',
      'PRJ-005 Projeto PRJ-005',
      'PRJ-077 Projeto PRJ-077',
    ])
  })

  it('"Meu time: k" usa o plural certo (1 demanda, 1 frente, 2 demandas)', async () => {
    const d = dto([ocultoDe('PRJ-081', 1), ocultoDe('PRJ-082', 2)])
    d.porGranularidade[1] = {
      granularidade: 'frente',
      total: taxaOk(1, 83),
      projetos: [ocultoDe('PRJ-091', 1)],
    }
    const el = await abrir('T14', <CartaoT14 filtros={filtros} />, new FonteFixa({ T14: d }))
    expect(within(el).getByTestId('t14-fatia-PRJ-081').textContent).toBe('Meu time: 1 demanda')
    expect(within(el).getByTestId('t14-fatia-PRJ-082').textContent).toBe('Meu time: 2 demandas')
    await userEvent.setup().click(within(el).getByRole('tab', { name: 'Frentes' }))
    expect(within(el).getByTestId('t14-fatia-PRJ-091').textContent).toBe('Meu time: 1 frente')
  })

  it('sem projeto em andamento: avisa em vez de desenhar uma lista vazia', async () => {
    const fonte = new FonteFixa({ T14: dto([], taxaInsuf(0, 0), 5) })
    const el = await abrir('T14', <CartaoT14 filtros={filtros} />, fonte)
    expect(within(el).getByTestId('t14-sem-projetos')).toBeInTheDocument()
  })

  it('só uma granularidade na resposta: sem seletor', async () => {
    const d = dto(visiveis)
    d.porGranularidade = [d.porGranularidade[0]!]
    const el = await abrir('T14', <CartaoT14 filtros={filtros} />, new FonteFixa({ T14: d }))
    expect(within(el).queryByRole('tab', { name: 'Frentes' })).not.toBeInTheDocument()
  })

  it('sem equipe no filtro: orienta a escolher uma e não mostra valor (CA-28)', async () => {
    const fonte = new FonteFixa({
      T14: {
        ...dto([], taxaInsuf(0, 0), 0, true),
        base: { ...COMUM.base, n: 0, unidade: 'demandas' },
      },
    })
    const el = await abrir('T14', <CartaoT14 filtros={FILTROS_FLUXO} />, fonte)
    expect(within(el).getByTestId('t14-sem-equipe')).toHaveTextContent(
      'Escolha uma equipe para ver a participação do meu time.',
    )
    expect(within(el).queryByTestId('t14-projetos')).not.toBeInTheDocument()
  })

  it('uma granularidade por vez: demandas por padrão e troca para frentes', async () => {
    const fonte = new FonteFixa({ T14: dto(visiveis) })
    const el = await abrir('T14', <CartaoT14 filtros={filtros} />, fonte)
    expect(within(el).getByRole('tab', { name: 'Demandas' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await userEvent.setup().click(within(el).getByRole('tab', { name: 'Frentes' }))
    const lista = within(el).getByTestId('t14-projetos')
    expect(within(lista).getByText('PRJ-090 Projeto PRJ-090')).toBeInTheDocument()
    expect(within(lista).queryByText('PRJ-010 Projeto PRJ-010')).not.toBeInTheDocument()
  })

  it('nunca nomeia nem lista outro time: a tabela só tem "Outros times (somados)"', async () => {
    const fonte = new FonteFixa({ T14: dto(visiveis) })
    const el = await abrir('T14', <CartaoT14 filtros={filtros} />, fonte)
    // O ícone de ordenar é aria-hidden: o que se lê de cada cabeçalho é o nome acessível, sem a seta.
    const cabecalhos = within(within(el).getByTestId('tabela-T14')).getAllByRole('columnheader')
    const nomes = ['Projeto', 'Meu time', 'Outros times (somados)', 'Sem time informado']
    nomes.push('Participação do meu time')
    expect(cabecalhos).toHaveLength(nomes.length)
    nomes.forEach((nome, i) => expect(cabecalhos[i]).toHaveAccessibleName(nome))
  })

  it('falha da API: botão para tentar de novo', async () => {
    renderizarCartao(<CartaoT14 filtros={filtros} />, { fonte: new FonteErro() })
    expect(await screen.findByRole('button', { name: /tentar de novo/i })).toBeInTheDocument()
  })
})
