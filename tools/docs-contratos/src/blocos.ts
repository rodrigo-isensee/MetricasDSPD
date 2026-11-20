export const MARCA_INICIO = '<!-- gerado:inicio -->'
export const MARCA_FIM = '<!-- gerado:fim -->'

export type Modelo = { titulo: string; proposito: string; publico: string }

const REVISAO = /(Revisão:\**\s*)\d{4}-\d{2}-\d{2}/
const REVISAO_GLOBAL = /(Revisão:\**\s*)\d{4}-\d{2}-\d{2}/g

const ABRE = /^<{7}(\s.*)?$/
const MEIO = /^={7}$/
const BASE = /^\|{7}(\s.*)?$/
const FECHA = /^>{7}(\s.*)?$/

type Conflito = { inicio: number; meio: number; fim: number }

/**
 * Varre as linhas e devolve os conflitos completos (trio `<<<<<<<`, `=======`, `>>>>>>>` em ordem). `=======` solto
 * (título Markdown sublinhado) não conta. Conflito diff3/zdiff3 (`|||||||`), aninhado ou sem fechamento lança erro com a linha.
 */
function achar(linhas: string[], caminho: string): Conflito[] {
  const saida: Conflito[] = []
  let atual: { inicio: number; meio?: number } | undefined
  linhas.forEach((linha, i) => {
    const onde = `${caminho}:${i + 1}`
    if (ABRE.test(linha)) {
      if (atual)
        throw new Error(
          `${onde}: conflito de merge aninhado ou sem fechamento (aberto na linha ${atual.inicio + 1})`,
        )
      atual = { inicio: i }
    } else if (atual && BASE.test(linha)) {
      throw new Error(
        `${onde}: conflito de merge no estilo diff3/zdiff3 (seção base); resolva à mão`,
      )
    } else if (atual && atual.meio === undefined && MEIO.test(linha)) {
      atual.meio = i
    } else if (atual && atual.meio !== undefined && FECHA.test(linha)) {
      saida.push({ inicio: atual.inicio, meio: atual.meio, fim: i })
      atual = undefined
    }
  })
  if (atual)
    throw new Error(
      `${caminho}:${atual.inicio + 1}: conflito de merge sem fechamento; resolva à mão`,
    )
  return saida
}

/** Há conflito de merge (o trio `<<<<<<<`, `=======`, `>>>>>>>` em ordem) no texto. Título sublinhado com `=======` não conta. */
export function temConflito(texto: string): boolean {
  let estado = 0
  for (const l of texto.split('\n')) {
    if (estado === 0 && ABRE.test(l)) estado = 1
    else if (estado === 1 && MEIO.test(l)) estado = 2
    else if (estado === 2 && FECHA.test(l)) return true
  }
  return false
}

const semData = (ls: string[]): string => ls.join('\n').replace(REVISAO_GLOBAL, '$1')

/**
 * Resolve só o conflito seguro: os dois lados diferem apenas na data da linha `Revisão:` (fica o lado de cima), ou o
 * conflito está inteiro dentro do bloco gerado (o bloco é regravado). Qualquer outro lança erro com caminho e linha
 * do marcador, sem devolver texto.
 */
function resolverConflito(texto: string, caminho: string): string {
  const linhas = texto.split('\n')
  const conflitos = achar(linhas, caminho)
  const saida: string[] = []
  let cursor = 0
  for (const c of conflitos) {
    const cima = linhas.slice(c.inicio + 1, c.meio)
    const baixo = linhas.slice(c.meio + 1, c.fim)
    const antes = [...saida, ...linhas.slice(cursor, c.inicio)]
    const depois = linhas.slice(c.fim + 1)
    const dentroDoBloco =
      antes.includes(MARCA_INICIO) &&
      !antes.includes(MARCA_FIM) &&
      depois.includes(MARCA_FIM) &&
      ![...cima, ...baixo].some((l) => l === MARCA_INICIO || l === MARCA_FIM)
    const soData = semData(cima) === semData(baixo) && /Revisão:/.test(cima.join('\n'))
    if (!soData && !dentroDoBloco)
      throw new Error(
        `${caminho}:${c.inicio + 1}: conflito de merge em texto fora do bloco gerado e da data de Revisão; resolva à mão`,
      )
    saida.push(...linhas.slice(cursor, c.inicio), ...cima)
    cursor = c.fim + 1
  }
  saida.push(...linhas.slice(cursor))
  return saida.join('\n')
}

/** Texto do bloco gerado (entre as marcas), ou `undefined` se a página não tem as duas marcas em ordem. */
export function extrairBloco(texto: string): string | undefined {
  const i = texto.indexOf(MARCA_INICIO)
  const f = texto.indexOf(MARCA_FIM)
  if (i === -1 || f === -1 || f < i) return undefined
  return texto
    .slice(i + MARCA_INICIO.length, f)
    .replace(/^\n/, '')
    .replace(/\n$/, '')
}

const embrulhar = (bloco: string): string => `${MARCA_INICIO}\n${bloco}\n${MARCA_FIM}`

/** Página nova: cabeçalho padrão (propósito, público, revisão) + bloco gerado. */
export function paginaNova(modelo: Modelo, bloco: string, hoje: string): string {
  return [
    `# ${modelo.titulo}`,
    '',
    `Propósito: ${modelo.proposito} Público: ${modelo.publico} Revisão: ${hoje}.`,
    '',
    embrulhar(bloco),
    '',
  ].join('\n')
}

/**
 * Grava o bloco gerado preservando o que está fora das marcas. Se o bloco mudou, atualiza a data de revisão
 * do cabeçalho. Conflito de merge só é resolvido se for na data de Revisão ou dentro do bloco gerado; qualquer outro
 * lança erro com caminho e linha, sem gravar. Página sem marcas é recusada: o gerador não sobrescreve texto escrito à mão.
 */
export function aplicarBloco(
  existente: string | undefined,
  modelo: Modelo,
  bloco: string,
  hoje: string,
  caminho = '(página)',
): string {
  if (existente === undefined) return paginaNova(modelo, bloco, hoje)
  const conflito = temConflito(existente)
  if (conflito) existente = resolverConflito(existente, caminho)
  else achar(existente.split('\n'), caminho)
  const atual = extrairBloco(existente)
  if (atual === undefined) throw new Error('página existente sem as marcas de bloco gerado')
  if (atual === bloco && !conflito) return existente
  if (atual === bloco) return existente.replace(REVISAO, `$1${hoje}`)
  const i = existente.indexOf(MARCA_INICIO)
  const f = existente.indexOf(MARCA_FIM) + MARCA_FIM.length
  const novo = existente.slice(0, i) + embrulhar(bloco) + existente.slice(f)
  return novo.replace(REVISAO, `$1${hoje}`)
}
