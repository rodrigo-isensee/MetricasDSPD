/** Cores e padrões dos gráficos: leem as mesmas variáveis CSS do tema (claro/escuro). */
import { unidadeEmPalavras } from './unidades'

export type IndiceCor = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10
export type Padrao = 'liso' | 'listras' | 'pontos' | 'hachura' | 'cruzado' | 'contorno'

export const PADROES: readonly Padrao[] = ['liso', 'listras', 'pontos', 'hachura', 'cruzado']

export const corSerie = (i: IndiceCor): string => `var(--serie-${i})`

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

/** Cor FIXA por tipo de demanda, igual em todo o sistema; sempre sólida, sem hachura nem textura (pedido 113, E13.1). */
export function marcaDoTipo(tipo: string): { cor: IndiceCor; padrao: Padrao } {
  // Tipo fora da lista cai no primeiro (indexOf devolve -1); o índice fica sempre dentro das 9 cores.
  const i = Math.max(0, (ORDEM_TIPOS as readonly string[]).indexOf(tipo))
  return { cor: CORES_DOS_TIPOS[i] as IndiceCor, padrao: 'liso' }
}

/** Rótulo da unidade no eixo Y (R3): vertical, à esquerda ou à direita do eixo. */
export const rotuloEixoY = (unidade: string, lado: 'esq' | 'dir' = 'esq') => ({
  value: unidadeEmPalavras(unidade),
  angle: lado === 'esq' ? -90 : 90,
  position: lado === 'esq' ? ('insideLeft' as const) : ('insideRight' as const),
  style: { fill: 'var(--texto-2)', fontSize: 12, textAnchor: 'middle' as const },
})

/** Id de padrão SVG. `uid` (de `useId`) evita ids duplicados quando há vários gráficos na página (B7). */
export const idPadrao = (p: Padrao, cor: IndiceCor, uid = ''): string =>
  `pat${uid ? `-${uid}` : ''}-${p}-${cor}`

/** `useId` do React tem ":" (inválido em `url(#id)`): troca por "_". */
export const uidSvg = (id: string): string => id.replace(/[^a-zA-Z0-9_-]/g, '_')

/** Preenchimento de uma série: cor lisa ou referência ao padrão definido em <PadroesSvg />. */
export function preenchimento(p: Padrao, cor: IndiceCor, uid = ''): string {
  if (p === 'liso') return corSerie(cor)
  if (p === 'contorno') return 'transparent'
  return `url(#${idPadrao(p, cor, uid)})`
}
