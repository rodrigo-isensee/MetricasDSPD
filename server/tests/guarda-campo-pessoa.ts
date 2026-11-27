/**
 * K-775 (segurança E6.229; volta E6.585, achados A1 e A2 da segurança): guarda de campo de pessoa do contrato OpenAPI.
 * A regra antiga só olhava o NOME do campo contra uma regex de termos de pessoa; um campo de pessoa com nome inocente
 * (`dono2`, `quem`, `nome`) passava. A lista revisada era global por nome: um nome genérico já revisado voltava em qualquer
 * rota nova sem revisão. Agora a chave é `rota::campo`, e há duas travas:
 *  1. lista revisada por rota: todo campo e parâmetro de cada rota de `paths` precisa estar em `campos-revisados-openapi.json`
 *     naquela rota (campo novo, ou campo antigo numa rota nova, falha o teste até uma pessoa revisar que não é dado de
 *     pessoa e o acrescentar à lista da rota);
 *  2. a regex de termos de pessoa continua valendo, e o que casa com ela só passa se estiver em `pessoaOpaca` (chave opaca
 *     `pessoaRef`, ADR 0020 R4-4, nunca nome nem id da origem) E a rota for a da aba Apontamento (ADR 0020 R4-1: nas demais
 *     rotas do papel `dspd_api` não há pessoa).
 * `pessoaNominal` lista o campo que leva o nome real de pessoa por desenho (R4-5, K-627 = b): só vale na rota da aba.
 */
export const TERMOS_DE_PESSOA =
  /responsavel|responsaveis|agente|autor|usuario|pessoa|ranking|assignee|owner/i

/** Única rota em que pessoa (chave opaca e nome real) pode aparecer no contrato (ADR 0020 R4-1 e R4-5). */
export const ROTA_DA_ABA_APONTAMENTO = '/api/apontamento'

export interface ListaRevisada {
  /** Campos inocentes revisados, por rota. */
  revisados: Readonly<Record<string, readonly string[]>>
  /** Chave opaca de pessoa; só vale na rota da aba. */
  pessoaOpaca: Readonly<Record<string, readonly string[]>>
  /** Campo que leva nome real de pessoa por desenho; só vale na rota da aba. */
  pessoaNominal: Readonly<Record<string, readonly string[]>>
}

function coletar(no: unknown, out: Set<string>): void {
  if (Array.isArray(no)) {
    no.forEach((x) => coletar(x, out))
  } else if (no !== null && typeof no === 'object') {
    for (const [k, v] of Object.entries(no)) {
      if (k === 'properties' && v !== null && typeof v === 'object' && !Array.isArray(v)) {
        Object.keys(v).forEach((n) => out.add(n))
      }
      if (k === 'parameters' && Array.isArray(v)) {
        for (const p of v) {
          const nome = (p as { name?: unknown } | null)?.name
          if (typeof nome === 'string') out.add(nome)
        }
      }
      coletar(v, out)
    }
  }
}

/** Campos (`properties`) e parâmetros (`parameters[].name`) de cada rota de `paths`, por chave de rota. */
export function nomesDoOpenapi(paths: unknown): Map<string, Set<string>> {
  const porRota = new Map<string, Set<string>>()
  if (paths !== null && typeof paths === 'object' && !Array.isArray(paths)) {
    for (const [rota, definicao] of Object.entries(paths)) {
      const campos = new Set<string>()
      coletar(definicao, campos)
      porRota.set(rota, campos)
    }
  }
  return porRota
}

const daRota = (grupo: ListaRevisada['revisados'], rota: string): ReadonlySet<string> =>
  new Set(grupo[rota] ?? [])

/** `rota::campo` fora da lista revisada, e `rota::campo` com termo de pessoa fora da chave opaca da rota da aba. */
export function violacoesDaGuarda(
  porRota: ReadonlyMap<string, ReadonlySet<string>>,
  lista: ListaRevisada,
): { naoRevisados: string[]; pessoaNaoAutorizada: string[] } {
  const naoRevisados: string[] = []
  const pessoaNaoAutorizada: string[] = []
  for (const [rota, campos] of porRota) {
    const naAba = rota === ROTA_DA_ABA_APONTAMENTO
    const revisados = daRota(lista.revisados, rota)
    const opacos = naAba ? daRota(lista.pessoaOpaca, rota) : new Set<string>()
    const nominais = naAba ? daRota(lista.pessoaNominal, rota) : new Set<string>()
    for (const campo of campos) {
      const chave = `${rota}::${campo}`
      if (!revisados.has(campo) && !opacos.has(campo) && !nominais.has(campo)) {
        naoRevisados.push(chave)
      }
      if (TERMOS_DE_PESSOA.test(campo) && !opacos.has(campo)) pessoaNaoAutorizada.push(chave)
    }
  }
  return { naoRevisados: naoRevisados.sort(), pessoaNaoAutorizada: pessoaNaoAutorizada.sort() }
}
