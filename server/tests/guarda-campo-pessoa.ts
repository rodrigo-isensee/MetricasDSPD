/**
 * K-775 (segurança E6.229): guarda de campo de pessoa do contrato OpenAPI.
 * A regra antiga só olhava o NOME do campo contra uma regex de termos de pessoa; um campo de pessoa com nome inocente
 * (`dono2`, `quem`, `nome`) passava. Agora há duas travas:
 *  1. lista revisada: todo nome de campo e de parâmetro do contrato precisa estar em `campos-revisados-openapi.json`
 *     (campo novo falha o teste até uma pessoa revisar que não é dado de pessoa e o acrescentar à lista);
 *  2. a regex de termos de pessoa continua valendo, e o que casa com ela só passa se estiver na lista `pessoaOpaca`
 *     (chave opaca `pessoaRef`, ADR 0020 R4-4, nunca nome nem id da origem).
 */
export const TERMOS_DE_PESSOA =
  /responsavel|responsaveis|agente|autor|usuario|pessoa|ranking|assignee|owner/i

export interface ListaRevisada {
  revisados: readonly string[]
  pessoaOpaca: readonly string[]
}

/** Nomes de campo (`properties`) e de parâmetro (`parameters[].name`) de um trecho do OpenAPI. */
export function nomesDoOpenapi(no: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(no)) {
    no.forEach((x) => nomesDoOpenapi(x, out))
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
      nomesDoOpenapi(v, out)
    }
  }
  return out
}

/** Nomes fora da lista revisada, e nomes com termo de pessoa fora da lista de chave opaca. */
export function violacoesDaGuarda(
  nomes: ReadonlySet<string>,
  lista: ListaRevisada,
): { naoRevisados: string[]; pessoaNaoAutorizada: string[] } {
  const conhecidos = new Set([...lista.revisados, ...lista.pessoaOpaca])
  const opacos = new Set(lista.pessoaOpaca)
  return {
    naoRevisados: [...nomes].filter((n) => !conhecidos.has(n)).sort(),
    pessoaNaoAutorizada: [...nomes]
      .filter((n) => TERMOS_DE_PESSOA.test(n) && !opacos.has(n))
      .sort(),
  }
}
