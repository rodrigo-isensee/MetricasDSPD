/**
 * Pedido 119 (L9, volta A4 do review): indicadores por categoria na forma de entrada do Placar (L5), todos lidos do L6, só
 * BusinessMap. Cálculo puro da biblioteca T2.5: a rota da aba não faz conta própria, só chama esta função.
 * O tempo de ciclo entra só pela mediana (P50 da janela móvel de 12 semanas, em dias úteis, aviso abaixo de 20 itens;
 * decisões G6 e G6b do dono), nunca pelo P85. A linha de base de cada indicador é a média dos valores nos meses da base do
 * esforço (a mesma lista de meses do L5).
 */
import type { IndicadorEntrada } from './placar'
import type { IndicadoresCategoria, IndicadoresDaCategoria } from './indicadores-categoria'
import type { ResultadoCusto } from './custo'
import type { RetrabalhoRecorte } from './retrabalho'

interface Definicao {
  id: string
  rotulo: string
  direcao: 'maior-melhor' | 'menor-melhor'
  unidade: IndicadorEntrada['unidade']
  valor: (c: IndicadoresDaCategoria) => number | null
  /** Itens por trás do valor (aviso de amostra pequena, ADR 0039). */
  n?: (c: IndicadoresDaCategoria) => number
  /** Só entra na linha quando o valor atual é maior que zero (o estoque de dívida técnica não é de toda categoria). */
  soComValor?: boolean
}

/** Entregas do período da categoria: soma das semanas do O4. */
export const itensEntregues = (c: IndicadoresDaCategoria): number =>
  c.entregas.semanas.reduce((s, x) => s + x.itens, 0)

const DEFINICOES: readonly Definicao[] = [
  {
    id: 'entregas',
    rotulo: 'Entregas',
    direcao: 'maior-melhor',
    unidade: 'numero',
    valor: itensEntregues,
    n: itensEntregues,
  },
  {
    id: 'prazos-cumpridos',
    rotulo: 'Prazos cumpridos',
    direcao: 'maior-melhor',
    unidade: 'pct',
    valor: (c) =>
      c.prazos.totais.acordos === 0
        ? null
        : ((c.prazos.totais.acordos - c.prazos.totais.vencidos) / c.prazos.totais.acordos) * 100,
    n: (c) => c.prazos.totais.acordos,
  },
  {
    id: 'ciclo-mediana',
    rotulo: 'Tempo de ciclo, mediana (dias úteis)',
    direcao: 'menor-melhor',
    unidade: 'dias',
    valor: (c) => c.ciclo?.p50 ?? null,
    n: (c) => c.n,
  },
  {
    id: 'estoque-divida',
    rotulo: 'Dívida técnica aberta',
    direcao: 'menor-melhor',
    unidade: 'numero',
    valor: (c) => c.estoqueDividaTecnica,
    soComValor: true,
  },
]

const media = (xs: readonly number[]): number | null =>
  xs.length === 0 ? null : xs.reduce((s, x) => s + x, 0) / xs.length

/** Categorias do Placar que recebem as linhas desta fatia (ids do HTML, os mesmos da distribuição de horas). */
export const CATEGORIA_EFICIENCIA = 'eficiencia-engenharia'
export const CATEGORIA_ADMINISTRATIVO = 'administrativo'
export const CATEGORIA_REGULATORIO_PLACAR = 'regulatorio'

/**
 * Fontes que o L9 lê fora do L6 (L6b): o retrabalho do L3 e o custo do K-914, do mês escolhido e de cada mês da base, todos do
 * departamento ou da equipe filtrada (nunca por pessoa: nenhum dos dois tem pessoa na entrada). Ausente = a linha não existe.
 */
export interface ExtrasDoPlacar {
  retrabalho?: { atual: RetrabalhoRecorte; bases: readonly RetrabalhoRecorte[] }
  custo?: { atual: ResultadoCusto; bases: readonly ResultadoCusto[] }
}

type Extra = (
  e: ExtrasDoPlacar,
  atual: IndicadoresCategoria,
  bases: readonly IndicadoresCategoria[],
) => IndicadorEntrada | null

/** Indicadores sem fonte hoje (P10): saem como `semDado`, sem valor, nunca simulados. A unidade é a do HTML de referência. */
const SEM_FONTE: Readonly<
  Record<string, readonly Pick<IndicadorEntrada, 'id' | 'rotulo' | 'unidade' | 'direcao'>[]>
> = {
  'saude-tecnologica': [
    {
      id: 'riscos-tecnologicos',
      rotulo: 'Riscos tecnológicos abertos',
      unidade: 'numero',
      direcao: 'menor-melhor',
    },
  ],
  [CATEGORIA_EFICIENCIA]: [
    {
      id: 'falha-de-mudancas',
      rotulo: 'Falha de mudanças',
      unidade: 'pct',
      direcao: 'menor-melhor',
    },
    // P11 parado: o BusinessMap não tem o campo de tamanho, a faixa não é inventada
    {
      id: 'custo-por-faixa',
      rotulo: 'Custo por entrega, por faixa de tamanho',
      unidade: 'reais',
      direcao: 'menor-melhor',
    },
  ],
  consultoria: [
    {
      id: 'necessidades-esclarecidas',
      rotulo: 'Necessidades esclarecidas',
      unidade: 'numero',
      direcao: 'maior-melhor',
    },
    {
      id: 'iniciativas-amadurecidas',
      rotulo: 'Iniciativas amadurecidas',
      unidade: 'numero',
      direcao: 'maior-melhor',
    },
  ],
  discovery: [
    {
      id: 'hipoteses-testadas',
      rotulo: 'Hipóteses testadas',
      unidade: 'numero',
      direcao: 'maior-melhor',
    },
    {
      id: 'desvio-da-estimativa',
      rotulo: 'Desvio da estimativa',
      unidade: 'pct',
      direcao: 'menor-melhor',
    },
    {
      id: 'descartadas-cedo',
      rotulo: 'Descartadas cedo',
      unidade: 'numero',
      direcao: 'maior-melhor',
    },
  ],
  capacitacao: [
    {
      id: 'avaliacoes-com-evolucao',
      rotulo: 'Avaliações com evolução',
      unidade: 'pct',
      direcao: 'maior-melhor',
    },
    {
      id: 'aplicacoes-praticas',
      rotulo: 'Aplicações práticas',
      unidade: 'numero',
      direcao: 'maior-melhor',
    },
  ],
}

const semFonte = (categoria: string): IndicadorEntrada[] =>
  (SEM_FONTE[categoria] ?? []).map((d) => ({
    ...d,
    origem: 'businessmap',
    semFonte: true,
    atual: null,
    base: null,
  }))

/** Linhas com fonte fora do L6 (L3 e K-914) e a obrigação legal (E2, do L6): valor nulo quando não há dado, nunca 0. */
const EXTRAS: Readonly<Record<string, readonly Extra[]>> = {
  [CATEGORIA_EFICIENCIA]: [
    (e) => {
      if (e.retrabalho === undefined) return null
      const v = (r: RetrabalhoRecorte): number | null => r.pct.pct ?? null
      return {
        id: 'retrabalho',
        rotulo: 'Retrabalho',
        direcao: 'menor-melhor',
        unidade: 'pct',
        origem: 'businessmap',
        atual: v(e.retrabalho.atual),
        base: media(e.retrabalho.bases.flatMap((b) => (v(b) === null ? [] : [v(b) as number]))),
        n: e.retrabalho.atual.pct.n,
      }
    },
    (e) => {
      if (e.custo === undefined) return null
      const v = (r: ResultadoCusto): number | null => r.porEntrega.porEntregaReais
      return {
        id: 'custo-por-entrega',
        rotulo: 'Custo por entrega',
        direcao: 'menor-melhor',
        unidade: 'reais',
        origem: 'businessmap',
        atual: v(e.custo.atual),
        base: media(e.custo.bases.flatMap((b) => (v(b) === null ? [] : [v(b) as number]))),
        n: e.custo.atual.porEntrega.n,
      }
    },
  ],
  [CATEGORIA_ADMINISTRATIVO]: [
    (e) => {
      if (e.custo === undefined) return null
      const v = (r: ResultadoCusto): number | null => r.administrativo.totalReais
      return {
        id: 'custo-administrativo',
        rotulo: 'Custo administrativo',
        direcao: 'menor-melhor',
        unidade: 'reais',
        origem: 'businessmap',
        atual: v(e.custo.atual),
        base: media(e.custo.bases.flatMap((b) => (v(b) === null ? [] : [v(b) as number]))),
      }
    },
  ],
  // Segundo número do Regulatório (decisão de 21:49): ao lado do `prazos-cumpridos` (O12) da categoria, nunca somado a ele.
  [CATEGORIA_REGULATORIO_PLACAR]: [
    (_e, atual, bases) => {
      const v = (i: IndicadoresCategoria): number | null =>
        i.obrigacaoLegal.pct ?? i.obrigacaoLegal.pctAmostraPequena?.valor ?? null
      return {
        id: 'obrigacao-legal',
        rotulo: 'Obrigação legal, fatia da capacidade entregue',
        direcao: 'contexto',
        unidade: 'pct',
        origem: 'businessmap',
        atual: v(atual),
        base: media(bases.flatMap((b) => (v(b) === null ? [] : [v(b) as number]))),
        n: atual.obrigacaoLegal.total,
      }
    },
  ],
}

/**
 * Indicadores de cada categoria para o Placar: o valor do mês escolhido e a média dos meses da linha de base, todos vindos do
 * L6, mais (L6b) o retrabalho (L3) e o custo (K-914) em `extras`, a obrigação legal ao lado do `prazos-cumpridos` do Regulatório e os
 * indicadores sem fonte como `semDado` (P10). Sem `extras`, as linhas de retrabalho e custo não existem; com `extras` e sem dado,
 * saem com valor nulo, nunca 0. Categoria sem nenhuma linha não tem entrada (`entregas` sempre tem valor: zero é valor).
 */
export function indicadoresParaPlacar(
  atual: IndicadoresCategoria,
  bases: readonly IndicadoresCategoria[],
  categorias: readonly string[],
  extras: ExtrasDoPlacar = {},
): Record<string, IndicadorEntrada[]> {
  const saida: Record<string, IndicadorEntrada[]> = {}
  for (const categoria of categorias) {
    const c = atual.categorias.find((x) => x.categoria === categoria)
    const doL6 = DEFINICOES.flatMap((d): IndicadorEntrada[] => {
      if (c === undefined) return []
      const valor = d.valor(c)
      if (valor === null || (d.soComValor === true && valor <= 0)) return []
      const base = media(
        bases.flatMap((b) => {
          const cb = b.categorias.find((x) => x.categoria === categoria)
          const v = cb === undefined ? null : d.valor(cb)
          return v === null ? [] : [v]
        }),
      )
      return [
        {
          id: d.id,
          rotulo: d.rotulo,
          direcao: d.direcao,
          unidade: d.unidade,
          origem: 'businessmap',
          atual: valor,
          base,
          ...(d.n === undefined ? {} : { n: d.n(c) }),
        },
      ]
    })
    const ligados = (EXTRAS[categoria] ?? []).flatMap((f) => {
      const i = f(extras, atual, bases)
      return i === null ? [] : [i]
    })
    const linhas = [...doL6, ...ligados, ...semFonte(categoria)]
    if (linhas.length > 0) saida[categoria] = linhas
  }
  return saida
}
