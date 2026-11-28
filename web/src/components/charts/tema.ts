/** Cores e padrões dos gráficos: leem as mesmas variáveis CSS do tema (claro/escuro). */
import { unidadeEmPalavras } from './unidades'

export type IndiceCor = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10
/** Degrau da rampa sequencial de tamanhos (1 = PP, 6 = XG); entra como cor de série pelo índice 11 a 16. */
export type DegrauTamanho = 1 | 2 | 3 | 4 | 5 | 6
export type CorGrafico = IndiceCor | 11 | 12 | 13 | 14 | 15 | 16
export type Padrao = 'liso' | 'listras' | 'pontos' | 'hachura' | 'cruzado' | 'contorno'

export const PADROES: readonly Padrao[] = ['liso', 'listras', 'pontos', 'hachura', 'cruzado']

/**
 * Únicas texturas com sentido no sistema (K-605 L5a): `listras` = em andamento (fora das estatísticas);
 * `cruzado` = acima do limite. `pontos` e `hachura` valem como `liso` até os cartões saírem delas (L5b).
 */
export const PADROES_DEFINIDOS = ['listras', 'cruzado'] as const

/** Papel de série para estado: `neutra` = parte "sem problema"; `alerta` = parte "problema" (nunca tipo, prioridade ou categoria). */
export type PapelSerie = 'neutra' | 'alerta'

export const corDoPapel = (papel: PapelSerie): string => `var(--serie-${papel})`

/** Contorno de 1,5 px da série neutra (a cor sozinha tem 1,5:1 contra a superfície); o alerta não precisa. */
export const bordaDoPapel = (papel: PapelSerie | undefined): string | undefined =>
  papel === 'neutra' ? 'var(--serie-neutra-borda)' : undefined

export const corSerie = (i: CorGrafico): string =>
  i > 10 ? `var(--tamanho-${i - 10})` : `var(--serie-${i})`

/** Cor do degrau `n` da rampa sequencial de tamanhos: do menor ao maior, sem sentido de bom ou ruim (K-629). */
export const corTamanho = (n: DegrauTamanho): CorGrafico => (n + 10) as CorGrafico

const CORES_POR_POSICAO: readonly IndiceCor[] = [1, 2, 3, 4, 5, 6, 8, 9, 10]

/** Cor de série na posição `n` (0-based): 1 a 6 e 8 a 10 (a 7 é do "Outros"); só cicla a partir da 10ª série. */
export const corNaPosicao = (n: number): IndiceCor =>
  CORES_POR_POSICAO[n % CORES_POR_POSICAO.length] as IndiceCor

export const EIXO = {
  stroke: 'var(--borda-controle)',
  tick: { fill: 'var(--texto-2)', fontSize: 12 },
  grade: 'var(--borda)',
} as const

export const ORDEM_TIPOS = [
  'Incidente',
  'Requisição',
  'Melhoria',
  'Iniciativa',
  'Bug interno',
  'Defeito em produção',
  'Dívida técnica',
  'Habilitador',
  'Trabalho de produto',
] as const

/** Cor de cada tipo, na ordem de ORDEM_TIPOS: uma cor sólida distinta por tipo (a 7 é do "Outros"). */
const CORES_DOS_TIPOS: readonly IndiceCor[] = [1, 2, 3, 4, 5, 6, 8, 9, 10]

const CORES_DE_NOME_REAL: readonly IndiceCor[] = CORES_DOS_TIPOS

/** FNV-1a do nome (sem caixa nem espaços nas pontas): estável entre sessões, telas e gráficos. */
function hashDoNome(nome: string): number {
  let h = 0x811c9dc5
  for (const c of nome.normalize('NFC').trim().toLowerCase()) {
    h ^= c.codePointAt(0) as number
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h
}

const ehFixo = (tipo: string): boolean => (ORDEM_TIPOS as readonly string[]).includes(tipo)

/**
 * Cor por tipo de demanda, sempre sólida, sem hachura nem textura (pedido 113, E13.1) e sem sentido de bom ou ruim.
 * Tipo da lista fixa: cor fixa. Nome real do BusinessMap (K-630, K-636): cor pelo hash do nome, a mesma em todo gráfico.
 * Dois nomes reais podem cair na mesma cor; numa legenda com vários tipos use `marcasDosTipos`.
 * K-820: a cor pode variar entre gráficos (colisão na mesma legenda) e nunca identifica sozinha um nome real;
 * o identificador é o nome, sempre junto da cor (legenda com amostra e nome, tooltip e tabela alternativa).
 */
export function marcaDoTipo(tipo: string): { cor: IndiceCor; padrao: Padrao } {
  const i = (ORDEM_TIPOS as readonly string[]).indexOf(tipo)
  const cor =
    i >= 0
      ? (CORES_DOS_TIPOS[i] as IndiceCor)
      : (CORES_DE_NOME_REAL[hashDoNome(tipo) % CORES_DE_NOME_REAL.length] as IndiceCor)
  return { cor, padrao: 'liso' }
}

/**
 * Marcas dos tipos presentes num gráfico, na ordem da legenda: fixos na ordem de `ORDEM_TIPOS`, nomes reais por nome.
 * A cor de cada nome real é a do hash; se colidir com outra já tomada na mesma legenda, passa à próxima livre
 * (só enquanto houver cor livre; depois de 9 tipos a cor repete). Não depende da ordem de chegada dos dados.
 */
export function marcasDosTipos(
  tipos: Iterable<string>,
): { tipo: string; cor: IndiceCor; padrao: Padrao }[] {
  const unicos = [...new Set(tipos)]
  const fixos = (ORDEM_TIPOS as readonly string[]).filter((t) => unicos.includes(t))
  const reais = unicos.filter((t) => !ehFixo(t)).sort((a, b) => a.localeCompare(b, 'pt-BR'))
  const usadas = new Set<IndiceCor>(fixos.map((t) => marcaDoTipo(t).cor))
  const marcas = fixos.map((tipo) => ({ tipo, ...marcaDoTipo(tipo) }))
  for (const tipo of reais) {
    const inicio = CORES_DE_NOME_REAL.indexOf(marcaDoTipo(tipo).cor)
    let cor = CORES_DE_NOME_REAL[inicio] as IndiceCor
    for (let k = 0; k < CORES_DE_NOME_REAL.length; k++) {
      const c = CORES_DE_NOME_REAL[(inicio + k) % CORES_DE_NOME_REAL.length] as IndiceCor
      if (!usadas.has(c)) {
        cor = c
        break
      }
    }
    usadas.add(cor)
    marcas.push({ tipo, cor, padrao: 'liso' })
  }
  return marcas
}

/** Rótulo da unidade no eixo Y (R3): vertical, à esquerda ou à direita do eixo. */
export const rotuloEixoY = (unidade: string, lado: 'esq' | 'dir' = 'esq') => ({
  value: unidadeEmPalavras(unidade),
  angle: lado === 'esq' ? -90 : 90,
  position: lado === 'esq' ? ('insideLeft' as const) : ('insideRight' as const),
  style: { fill: 'var(--texto-2)', fontSize: 12, textAnchor: 'middle' as const },
})

/** Id de padrão SVG. `uid` (de `useId`) evita ids duplicados quando há vários gráficos na página (B7). */
export const idPadrao = (p: Padrao, cor: CorGrafico, uid = ''): string =>
  `pat${uid ? `-${uid}` : ''}-${p}-${cor}`

/** `useId` do React tem ":" (inválido em `url(#id)`): troca por "_". */
export const uidSvg = (id: string): string => id.replace(/[^a-zA-Z0-9_-]/g, '_')

/** Preenchimento de uma série: cor lisa ou referência ao padrão definido em <PadroesSvg />. */
export function preenchimento(p: Padrao, cor: CorGrafico, uid = '', papel?: PapelSerie): string {
  const base = papel ? corDoPapel(papel) : corSerie(cor)
  if (p === 'liso' || p === 'pontos' || p === 'hachura') return base
  if (p === 'contorno') return 'transparent'
  return `url(#${idPadrao(p, cor, uid)})`
}
