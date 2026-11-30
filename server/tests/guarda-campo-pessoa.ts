import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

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
 * K-829: a guarda lê também `components.schemas` (segue `$ref`; cada schema entra por inteiro) e a regex única passou a
 * cobrir também nome, email e solicitante (owner, assignee e ranking já estavam na regex anterior); `termoNaoPessoa` registra, por rota, o campo de nome de coisa.
 * `pessoaNominal` lista o campo que leva o nome real de pessoa por desenho (R4-5, K-627 = b): só vale na rota da aba.
 */
export const TERMOS_DE_PESSOA =
  /responsavel|responsaveis|agente|autor|usuario|pessoa|ranking|assignee|owner|e-?mail|nome|solicitante/i

/** Prefixo da chave que representa cada `components.schemas.<Nome>` na guarda (o schema é lido por inteiro, citado ou não). */
export const PREFIXO_COMPONENTE = '#/components/schemas/'

/** Única rota em que pessoa (chave opaca e nome real) pode aparecer no contrato (ADR 0020 R4-1 e R4-5). */
export const ROTA_DA_ABA_APONTAMENTO = '/api/apontamento'

/** Rota irmã da regularidade do apontamento (K-790 B3), do mesmo perímetro `dspd_api_apontamento`. */
export const ROTA_DA_REGULARIDADE = '/api/apontamento/regularidade'

/**
 * Rota da aba Capacidade do Tático (pedido 119, L9; exceção 2, ADR 0020 R12): perímetro do papel `dspd_api_capacidade`. O NOME da pessoa aparece só no campo `nome` de
 * `businessmap.capacidade.pessoas[]`, sem chave de pessoa nem id de origem (R12-4); nenhuma outra rota do papel `dspd_api` leva pessoa.
 */
export const ROTA_DA_CAPACIDADE = '/api/v1/tatico/capacidade'

/**
 * Rotas dos perímetros `dspd_api_apontamento` e `dspd_api_capacidade` em que pessoa pode aparecer no contrato: conjunto fechado, comparado por
 * igualdade exata (sem prefixo, sem regex, sem normalizar caixa). Vive no código do teste, nunca na fixture: quem edita a
 * fixture não cria rota com pessoa. Base: exceção 37c do dono, ADR 0020 R10-3 e aceite 7074394d6/b927833bd. A guarda olha a
 * forma do contrato; que o nome real só saia com APONTAMENTO_NOMES=1 é trava dos testes de execução
 * (apontamento-regularidade.test.ts e apontamento-rota.test.ts), que não podem ser removidos.
 */
export const ROTAS_COM_PESSOA: ReadonlySet<string> = new Set([
  ROTA_DA_ABA_APONTAMENTO,
  ROTA_DA_REGULARIDADE,
  ROTA_DA_CAPACIDADE,
])

export interface ListaRevisada {
  /** Campos inocentes revisados, por rota. */
  revisados: Readonly<Record<string, readonly string[]>>
  /**
   * K-829: campo que casa com o termo de pessoa mas foi revisado e NAO é dado de pessoa (nome de filtro, de sprint, de
   * sistema; chave de classificação), por rota. Também precisa estar em `revisados`.
   */
  termoNaoPessoa: Readonly<Record<string, readonly string[]>>
  /** Chave opaca de pessoa; só vale nas rotas de `ROTAS_COM_PESSOA`. */
  pessoaOpaca: Readonly<Record<string, readonly string[]>>
  /** Campo que leva nome real de pessoa por desenho; só vale nas rotas de `ROTAS_COM_PESSOA`. */
  pessoaNominal: Readonly<Record<string, readonly string[]>>
}

const REF_LOCAL = /^#\/components\/schemas\/([^/]+)$/

function coletar(
  no: unknown,
  out: Set<string>,
  componentes: Readonly<Record<string, unknown>>,
  visitados: Set<string>,
): void {
  if (Array.isArray(no)) {
    no.forEach((x) => coletar(x, out, componentes, visitados))
  } else if (no !== null && typeof no === 'object') {
    for (const [k, v] of Object.entries(no)) {
      if (k === '$ref' && typeof v === 'string') {
        // K-829: segue o $ref para components.schemas (com trava de ciclo); ref que não resolve é violação, não silêncio.
        const alvo = REF_LOCAL.exec(v)?.[1]
        if (alvo === undefined || !(alvo in componentes)) {
          out.add(`$ref-nao-resolvido:${v}`)
        } else if (!visitados.has(alvo)) {
          visitados.add(alvo)
          coletar(componentes[alvo], out, componentes, visitados)
        }
        continue
      }
      if (k === 'properties' && v !== null && typeof v === 'object' && !Array.isArray(v)) {
        Object.keys(v).forEach((n) => out.add(n))
      }
      if (k === 'parameters' && Array.isArray(v)) {
        for (const p of v) {
          const nome = (p as { name?: unknown } | null)?.name
          if (typeof nome === 'string') out.add(nome)
        }
      }
      coletar(v, out, componentes, visitados)
    }
  }
}

const objeto = (x: unknown): Record<string, unknown> =>
  x !== null && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {}

/**
 * Campos (`properties`) e parâmetros (`parameters[].name`) de cada rota de `paths`, por chave de rota, seguindo `$ref` para
 * `components.schemas`; cada schema de `components.schemas` entra também por inteiro, sob `#/components/schemas/<Nome>`.
 * Recebe o documento OpenAPI (`{ paths, components }`).
 */
export function nomesDoOpenapi(doc: unknown): Map<string, Set<string>> {
  const porRota = new Map<string, Set<string>>()
  const { paths, components } = objeto(doc)
  const schemas = objeto(objeto(components).schemas)
  for (const [rota, definicao] of Object.entries(objeto(paths))) {
    const campos = new Set<string>()
    coletar(definicao, campos, schemas, new Set())
    porRota.set(rota, campos)
  }
  for (const [nome, definicao] of Object.entries(schemas)) {
    const campos = new Set<string>()
    coletar(definicao, campos, schemas, new Set([nome]))
    porRota.set(`${PREFIXO_COMPONENTE}${nome}`, campos)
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
    const noPerimetro = ROTAS_COM_PESSOA.has(rota)
    const revisados = daRota(lista.revisados, rota)
    const opacos = noPerimetro ? daRota(lista.pessoaOpaca, rota) : new Set<string>()
    const naoPessoa = daRota(lista.termoNaoPessoa, rota)
    const nominais = noPerimetro ? daRota(lista.pessoaNominal, rota) : new Set<string>()
    for (const campo of campos) {
      const chave = `${rota}::${campo}`
      if (!revisados.has(campo) && !opacos.has(campo) && !nominais.has(campo)) {
        naoRevisados.push(chave)
      }
      if (TERMOS_DE_PESSOA.test(campo) && !opacos.has(campo) && !naoPessoa.has(campo)) {
        pessoaNaoAutorizada.push(chave)
      }
    }
  }
  return { naoRevisados: naoRevisados.sort(), pessoaNaoAutorizada: pessoaNaoAutorizada.sort() }
}

const lerLista = (): ListaRevisada =>
  JSON.parse(
    readFileSync(
      fileURLToPath(new URL('./fixtures/campos-revisados-openapi.json', import.meta.url)),
      'utf8',
    ),
  ) as ListaRevisada

/** `termoNaoPessoa` por rota (K-829, A2): o nome de coisa só é isento na rota que o revisou. */
const NAO_PESSOA_POR_ROTA = lerLista().termoNaoPessoa

/** Isenções que valem para o corpo: só as da rota declarada (K-834: a rota é obrigatória, sem isenção global). */
const isentos = (rota: string): ReadonlySet<string> => new Set(NAO_PESSOA_POR_ROTA[rota] ?? [])

/**
 * Chaves que casam com TERMOS_DE_PESSOA, descontadas as revisadas como não-pessoa. Só vale a isenção
 * declarada em `termoNaoPessoa` para a `rota` (`nome` em rota sem exceção é barrado).
 */
export const chavesDePessoa = (chaves: Iterable<string>, rota: string): string[] => {
  const livres = isentos(rota)
  return [...chaves].filter((k) => TERMOS_DE_PESSOA.test(k) && !livres.has(k))
}

/** Trechos de texto JSON que casam com TERMOS_DE_PESSOA, depois de tirar as chaves isentas (mesma regra de `rota`). */
export const termosDePessoaNoTexto = (texto: string, rota: string): string[] => {
  let limpo = texto
  for (const k of isentos(rota)) limpo = limpo.split(`"${k}":`).join('"":')
  return limpo.match(new RegExp(TERMOS_DE_PESSOA.source, 'gi')) ?? []
}
