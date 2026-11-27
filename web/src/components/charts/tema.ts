/** Cores e padrões dos gráficos: leem as mesmas variáveis CSS do tema (claro/escuro). */
export type IndiceCor = 1 | 2 | 3 | 4 | 5 | 6 | 7
export type Padrao = 'liso' | 'listras' | 'pontos' | 'hachura' | 'cruzado' | 'contorno'

export const PADROES: readonly Padrao[] = ['liso', 'listras', 'pontos', 'hachura', 'cruzado']

export const corSerie = (i: IndiceCor): string => `var(--serie-${i})`

/** Cor de série na posição `n` (0-based), ciclando de 1 a 6 e deixando 7 para "Outros". */
export const corNaPosicao = (n: number): IndiceCor => ((n % 6) + 1) as IndiceCor

export const EIXO = {
  stroke: 'var(--borda-controle)',
  tick: { fill: 'var(--texto-2)', fontSize: 12 },
  grade: 'var(--borda)',
} as const

/** Os tipos fixos, na ordem do cartão. Os nomes reais do BusinessMap (Item de trabalho, História...) vêm depois, em ordem alfabética. */
export const ORDEM_TIPOS = [
  'Incidente',
  'Requisição',
  'Melhoria',
  'Iniciativa',
  'Bug interno',
  'Defeito em produção',
  'Dívida técnica',
  'Habilitador',
] as const

const ehFixo = (t: string): boolean => (ORDEM_TIPOS as readonly string[]).includes(t)

/** Tipos na ordem de exibição: os fixos na ordem fixa, depois os nomes reais por ordem alfabética. Sem repetir. */
export function ordenarTipos(tipos: readonly string[]): string[] {
  const unicos = [...new Set(tipos)]
  return [
    ...ORDEM_TIPOS.filter((t) => unicos.includes(t)),
    ...unicos.filter((t) => !ehFixo(t)).sort((a, b) => a.localeCompare(b, 'pt-BR')),
  ]
}

/**
 * Cor e padrão por tipo de demanda (spec 5; cor nunca é o único canal, WCAG 1.4.1). Os tipos fixos têm marca fixa em todo o sistema.
 * Nome real (qualquer outro): ocupa as posições seguintes aos fixos, na ordem alfabética dos nomes reais de `presentes` (os tipos do gráfico),
 * então duas séries do mesmo gráfico nunca repetem cor e padrão (até 30 tipos). Sem `presentes`, a posição vem de um hash estável do nome.
 */
export function marcaDoTipo(
  tipo: string,
  presentes: readonly string[] = [],
): { cor: IndiceCor; padrao: Padrao } {
  let i = (ORDEM_TIPOS as readonly string[]).indexOf(tipo)
  if (i === -1) {
    const reais = ordenarTipos([...presentes, tipo]).filter((t) => !ehFixo(t))
    const extras = 30 - ORDEM_TIPOS.length
    i =
      presentes.length > 0
        ? ORDEM_TIPOS.length + (reais.indexOf(tipo) % extras)
        : ORDEM_TIPOS.length +
          (Array.from(tipo).reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7) % extras)
  }
  // Cor (ciclo de 6) e padrão (ciclo de 5) combinados dão marcas únicas até 30 tipos.
  return { cor: corNaPosicao(i), padrao: PADROES[i % PADROES.length] as Padrao }
}

/** Rótulo da unidade no eixo Y (R3): vertical, à esquerda ou à direita do eixo. */
export const rotuloEixoY = (unidade: string, lado: 'esq' | 'dir' = 'esq') => ({
  value: unidade,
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
