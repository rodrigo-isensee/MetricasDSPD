/**
 * Pedido 119, GV-B1 (G5 e G11 = A): governança x finalidade da aba Capacidade/Tático. Cálculo puro da biblioteca T2.5: soma as horas
 * apontadas do BusinessMap por categoria e coluna, em segundos inteiros, e devolve o bloco `governanca` do contrato (P6). Nenhum dado de
 * pessoa: a entrada traz só categoria, segundos e a raiz-projeto da hora.
 *
 * Regra do G11 = A: a hora de uma finalidade conta em "Projeto" quando traz `iniciativaCardId` (a raiz da cadeia de pais é um card do
 * tipo Projeto no quadro 35, decidido na coleta); sem ele, a hora fica só no Total e entra em `semProjetoSegundos`. O limite de 100 h
 * não é recontado aqui. Categoria própria é das demais categorias e nunca tem Projeto; finalidade nunca tem categoria própria;
 * Não classificado (e qualquer categoria fora da tabela) só tem o Total. A hora de `sustentacao` não existe no BusinessMap (k917 §3.1) e
 * não gera linha. A coluna do Unidesk é sempre `semDado` até existir fonte.
 */
import { ordenarNeutro } from '../../core/ordenar'

/** Hora apontada já sem pessoa: a categoria vem das regras do L4 e `iniciativaCardId` é a raiz-projeto da coleta (B1 do 113), ou `null`. */
export interface LinhaGovernanca {
  categoria: string
  segundos: number
  iniciativaCardId: number | string | null
}

export interface LinhaDaGovernanca {
  categoria: string
  /** Horas sob projeto do quadro 35; só nas finalidades (nas outras, `null`). */
  projetoPpm: number | null
  /** Horas da categoria sem a coluna Projeto; só nas categorias próprias (nas outras, `null`). */
  categoriaPropria: number | null
  /** O mesmo número da distribuição para a categoria. */
  total: number
}

export interface ResultadoGovernanca {
  colunaUnidesk: { semDado: true }
  /** Horas das finalidades fora de projeto no quadro 35: soma de `total - projetoPpm` nas finalidades. */
  semProjetoSegundos: number
  linhas: LinhaDaGovernanca[]
}

/** As quatro finalidades (têm Projeto e não têm categoria própria), na ordem de exibição. */
export const FINALIDADES_GOVERNANCA = [
  'evolucao-negocio',
  'saude-tecnologica',
  'eficiencia-engenharia',
  'regulatorio',
] as const

/** Categorias com coluna própria (não têm Projeto), na ordem de exibição. */
export const CATEGORIAS_PROPRIAS_GOVERNANCA = [
  'consultoria',
  'discovery',
  'capacitacao',
  'administrativo',
] as const

const NAO_CLASSIFICADO = 'nao-classificado'
/** Sem categoria de horas no BusinessMap (k917 §3.1): a hora que chegar com esse id não gera linha. */
const SUSTENTACAO = 'sustentacao'

const ehFinalidade = (c: string): boolean =>
  (FINALIDADES_GOVERNANCA as readonly string[]).includes(c)
const ehPropria = (c: string): boolean =>
  (CATEGORIAS_PROPRIAS_GOVERNANCA as readonly string[]).includes(c)

const temProjeto = (l: LinhaGovernanca): boolean =>
  l.iniciativaCardId !== null && l.iniciativaCardId !== ''

export function calcularGovernanca(linhas: readonly LinhaGovernanca[]): ResultadoGovernanca {
  const total = new Map<string, number>()
  const projeto = new Map<string, number>()
  for (const l of linhas) {
    if (l.categoria === SUSTENTACAO) continue
    total.set(l.categoria, (total.get(l.categoria) ?? 0) + l.segundos)
    if (ehFinalidade(l.categoria) && temProjeto(l))
      projeto.set(l.categoria, (projeto.get(l.categoria) ?? 0) + l.segundos)
  }

  // categoria fora da tabela (e não classificado) só tem o Total; não classificado vem por último
  const outras = ordenarNeutro(
    [...total.keys()].filter((c) => !ehFinalidade(c) && !ehPropria(c) && c !== NAO_CLASSIFICADO),
    (c) => [c],
  )
  const ordem = [
    ...FINALIDADES_GOVERNANCA,
    ...CATEGORIAS_PROPRIAS_GOVERNANCA,
    ...outras,
    NAO_CLASSIFICADO,
  ]

  const linhasSaida = ordem.map((categoria): LinhaDaGovernanca => {
    const t = total.get(categoria) ?? 0
    return {
      categoria,
      projetoPpm: ehFinalidade(categoria) ? (projeto.get(categoria) ?? 0) : null,
      categoriaPropria: ehPropria(categoria) ? t : null,
      total: t,
    }
  })

  const semProjetoSegundos = linhasSaida
    .filter((l) => ehFinalidade(l.categoria))
    .reduce((s, l) => s + (l.total - (l.projetoPpm ?? 0)), 0)

  return { colunaUnidesk: { semDado: true }, semProjetoSegundos, linhas: linhasSaida }
}

/** Projeto da prova real (GV-B3a): só id, título do projeto (P-GV-T) e segundos; nenhum dado de pessoa. `segundosAcumulados` é o do projeto inteiro (P-GV-E). */
export interface LinhaProvaReal {
  cardId: number | string
  titulo?: string
  segundosMes: number
  segundosAcumulados: number
}

export interface ItemProvaReal extends LinhaProvaReal {
  /** Menos que o limite, estritamente: exatamente o limite não é abaixo. */
  abaixoDoLimite: boolean
}

export interface ResultadoProvaReal {
  limiteSegundos: number
  projetos: ItemProvaReal[]
}

/**
 * Prova real da Governança (GV-B3a): pura, só comparação; não toca `total` nem `projetoPpm`. Projeto sem horas no mês fica fora; a ordem é neutra (id).
 * O limite vem da versão datada em `core/criterios` (T2.6).
 */
export function calcularProvaReal(
  linhas: readonly LinhaProvaReal[],
  limiteSegundos: number,
): ResultadoProvaReal {
  const projetos = linhas
    .filter((l) => l.segundosMes > 0)
    .map((l) => ({
      cardId: l.cardId,
      ...(l.titulo === undefined ? {} : { titulo: l.titulo }),
      segundosMes: l.segundosMes,
      segundosAcumulados: l.segundosAcumulados,
      abaixoDoLimite: l.segundosAcumulados < limiteSegundos,
    }))
  return {
    limiteSegundos,
    projetos: ordenarNeutro(projetos, (p) => [p.cardId]),
  }
}
