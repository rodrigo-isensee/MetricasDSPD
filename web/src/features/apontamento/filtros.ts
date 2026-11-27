import { useCallback, useEffect, useMemo } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import type { FiltroAtivo } from '@/components/ui'
import { fmtData } from '@/lib/formatar'
import { useMemoriaFiltros } from '@/features/filtros/memoria'
import { equipesLevaveis } from './equipesDoFluxo'
import {
  ID_SEM_EQUIPE,
  ROTULO_FILTRO_EQUIPE,
  ROTULO_FILTRO_SETOR,
  ROTULO_SEM_EQUIPE,
} from './textos'
import type { Ordem } from './ordem'
import {
  NIVEIS_MATRIZ,
  consultaApontamentoSchema,
  type ConsultaApontamento,
  type FiltroQualidade,
  type NivelMatriz,
  type OpcoesApontamento,
} from './types'

/**
 * Filtros da aba na URL (AP-8): só ids de lista (setor e equipe são slugs, nunca nome de pessoa), ids e códigos de lista fechada. Nada de texto livre,
 * nada em `localStorage`. Valor fora do formato é descartado sem eco (o nome que alguém digitar na URL não volta à tela).
 */

/** Marca interna em `invalidos` do link antigo com `pessoa=`; a barra mostra o aviso próprio, não a chave. */
export const CHAVE_PESSOA_RETIRADA = 'pessoa'

const CHAVES_LISTA = [
  'setor',
  'equipe',
  'projeto',
  'tipo',
  'subtarefa',
  'subgrupo',
  'qualidade',
] as const
export type ChaveLista = (typeof CHAVES_LISTA)[number]

/**
 * Formato de cada valor e teto de itens vêm do schema da consulta do contrato (`consultaApontamentoSchema`), o mesmo
 * que a rota aplica: a tela não repete regex nem limite. Aceitar na URL o que a rota recusaria só geraria erro 400.
 */
const itemValido = (chave: ChaveLista, v: string): boolean =>
  consultaApontamentoSchema.safeParse({ [chave]: [v] }).success
const cabeNoTeto = (chave: ChaveLista, itens: string[]): boolean =>
  consultaApontamentoSchema.safeParse({ [chave]: itens }).success

const ROTULOS: Record<ChaveLista | 'periodo' | 'anomalos', string> = {
  setor: ROTULO_FILTRO_SETOR,
  equipe: ROTULO_FILTRO_EQUIPE,
  projeto: 'Projeto',
  tipo: 'Tipo',
  subtarefa: 'Subtarefa',
  subgrupo: 'Subgrupo',
  qualidade: 'Qualidade',
  periodo: 'Período',
  anomalos: 'Possíveis erros',
}

/** `de` e `ate` juntos ou nenhum, `de <= ate` e dentro da janela máxima: quem decide é o schema do contrato. */
function lerPar(
  params: URLSearchParams,
  a: 'de' | 'diarioDe',
  b: 'ate' | 'diarioAte',
): [string, string] | 'invalido' | null {
  const de = params.get(a)
  const ate = params.get(b)
  if (de === null && ate === null) return null
  const candidato = {
    ...(de !== null && { [a]: de }),
    ...(ate !== null && { [b]: ate }),
  }
  return de !== null && ate !== null && consultaApontamentoSchema.safeParse(candidato).success
    ? [de, ate]
    : 'invalido'
}

export interface FiltrosLidos {
  consulta: ConsultaApontamento
  ordem: Ordem
  /** Nomes de rótulo dos filtros descartados (sem o valor recebido). */
  invalidos: string[]
}

export function lerFiltros(params: URLSearchParams): FiltrosLidos {
  const invalidos: string[] = []
  const consulta: ConsultaApontamento = { nivelMatriz: 'tipo', anomalos: 'incluir' }
  for (const chave of CHAVES_LISTA) {
    const bruto = params.get(chave)
    if (bruto === null || bruto === '') continue
    const itens = bruto.split(',')
    const validos = [...new Set(itens.filter((v) => itemValido(chave, v)))]
    const cabe = validos.length === 0 || cabeNoTeto(chave, validos)
    if (validos.length !== itens.length || !cabe) invalidos.push(ROTULOS[chave])
    if (validos.length > 0 && cabe)
      (consulta as unknown as Record<string, string[]>)[chave] = validos
  }
  // `pessoa` saiu dos filtros (097, CA-9): link antigo é ignorado, avisado e a página segue (nunca vai para a consulta).
  if (params.has('pessoa')) invalidos.push(CHAVE_PESSOA_RETIRADA)
  const periodo = lerPar(params, 'de', 'ate')
  if (periodo === 'invalido') invalidos.push(ROTULOS.periodo)
  else if (periodo) [consulta.de, consulta.ate] = periodo
  const diario = lerPar(params, 'diarioDe', 'diarioAte')
  if (diario === 'invalido') invalidos.push('Período do mapa diário')
  else if (diario) [consulta.diarioDe, consulta.diarioAte] = diario
  const nivel = params.get('nivelMatriz')
  if (nivel !== null && (NIVEIS_MATRIZ as readonly string[]).includes(nivel))
    consulta.nivelMatriz = nivel as NivelMatriz
  else if (nivel !== null) invalidos.push('Agrupar por')
  if (params.get('anomalos') === 'ocultar') consulta.anomalos = 'ocultar'
  const ordem: Ordem = params.get('ordem') === 'total' ? 'total' : 'alfabetica'
  return { consulta, ordem, invalidos }
}

/** Opções de equipe da resposta; a sem equipe ganha o rótulo da tela. Sem `equipes` (resposta antiga), lista vazia. */
export function opcoesDeEquipe(
  opcoes: OpcoesApontamento,
): readonly { id: string; rotulo: string }[] {
  return (opcoes.equipes ?? []).map((o) =>
    o.id === ID_SEM_EQUIPE ? { ...o, rotulo: ROTULO_SEM_EQUIPE } : o,
  )
}

/**
 * Opções de setor da resposta (o servidor já traz "Sem setor" com o próprio rótulo). Campo opcional do contrato:
 * `undefined` = resposta sem setores e a barra não mostra o filtro; lista vazia = filtro com "sem opções".
 */
export function opcoesDeSetor(
  opcoes: OpcoesApontamento,
): readonly { id: string; rotulo: string }[] | undefined {
  return opcoes.setores
}

const LISTA_DE_OPCOES = {
  projeto: 'projetos',
  tipo: 'tipos',
  subtarefa: 'subtarefas',
  subgrupo: 'subgrupos',
} as const

/** Rótulo do valor escolhido, vindo das opções da resposta; sem elas (ou fora delas) vale o próprio id. */
function nomeDoValor(
  chave: Exclude<ChaveLista, 'qualidade'>,
  id: string,
  opcoes: OpcoesApontamento | undefined,
): string {
  if (!opcoes) return id
  const lista: readonly { id: string; nome: string }[] = (
    chave === 'equipe'
      ? opcoesDeEquipe(opcoes)
      : chave === 'setor'
        ? (opcoesDeSetor(opcoes) ?? [])
        : opcoes[LISTA_DE_OPCOES[chave]]
  ).map((o) => ({ id: o.id, nome: o.rotulo }))
  return lista.find((o) => o.id === id)?.nome ?? id
}

export interface UsoFiltrosApontamento extends FiltrosLidos {
  definirLista: (chave: ChaveLista, ids: string[], replace?: boolean) => void
  definirPeriodo: (de: string | null, ate: string | null) => void
  definirDiario: (de: string | null, ate: string | null) => void
  definirNivel: (n: NivelMatriz) => void
  definirOrdem: (o: Ordem) => void
  definirAnomalos: (ocultar: boolean) => void
  remover: (chave: string, valorId?: string) => void
  limpar: () => void
  /** Tira da URL a equipe que não está entre as opções da aba e avisa (CA-110-E8-19). */
  ignorarEquipesForaDe: (opcoesEquipe: readonly string[]) => void
}

const ROTULOS_QUALIDADE: Record<FiltroQualidade, string> = {
  'sem-comentario': 'Sem comentário',
  generico: 'Comentário genérico',
  'sem-vinculo': 'Sem vínculo claro',
  'sem-iniciativa': 'Card sem iniciativa',
  'valor-atipico': 'Possível erro de apontamento',
  completo: 'Completo',
}

/** Filtros ativos para os chips e para "Remover filtro X"; os rótulos dos valores vêm das opções da resposta. */
export type AtivoApontamento = FiltroAtivo & { valorId: string | null }

export function filtrosAtivos(
  c: ConsultaApontamento,
  opcoes: OpcoesApontamento | undefined,
): AtivoApontamento[] {
  const lista: AtivoApontamento[] = []
  for (const chave of CHAVES_LISTA) {
    for (const id of c[chave] ?? [])
      lista.push({
        chave,
        rotulo: ROTULOS[chave],
        valor:
          chave === 'qualidade'
            ? ROTULOS_QUALIDADE[id as FiltroQualidade]
            : nomeDoValor(chave, id, opcoes),
        valorId: id,
      })
  }
  if (c.de && c.ate)
    lista.push({
      chave: 'periodo',
      rotulo: ROTULOS.periodo,
      valor: `${fmtData(c.de)} a ${fmtData(c.ate)}`,
      valorId: null,
    })
  if (c.anomalos === 'ocultar')
    lista.push({ chave: 'anomalos', rotulo: ROTULOS.anomalos, valor: 'ocultos', valorId: null })
  return lista
}

/** Chaves de filtro (não de visão) na URL; `nivelMatriz` e a janela do mapa são de visão e não contam (a `ordem` sai junto em "Limpar filtros"). */
const CHAVES_FILTRO = [...CHAVES_LISTA, 'de', 'ate', 'anomalos'] as const

/** Estado de navegação que diz que a equipe da URL foi descartada por não existir nas opções (CA-110-E8-19). */
interface EstadoEquipeIgnorada {
  equipeIgnorada?: boolean
  /** O `tipo` da URL tinha valor que não é id numérico: saiu da URL e o aviso fica (118 K-725). */
  tipoIgnorado?: boolean
}
const ROTULO_EQUIPE_IGNORADA = ROTULOS.equipe

/**
 * `equipesDoFluxo`: ids de equipe do BusinessMap, para guardar na memória de sessão só o que o fluxo entende (Q-E8-1).
 */
export function useFiltrosApontamento(equipesDoFluxo?: readonly string[]): UsoFiltrosApontamento {
  const [params, setParams] = useSearchParams()
  const memoria = useMemoriaFiltros()
  const { state } = useLocation() as { state: EstadoEquipeIgnorada | null }
  const textoParams = params.toString()
  const lidos = useMemo(() => {
    const l = lerFiltros(new URLSearchParams(textoParams))
    const extras = [
      ...(state?.equipeIgnorada ? [ROTULO_EQUIPE_IGNORADA] : []),
      ...(state?.tipoIgnorado ? [ROTULOS.tipo] : []),
    ]
    return extras.length ? { ...l, invalidos: [...l.invalidos, ...extras] } : l
  }, [textoParams, state])

  // 118 K-725: o `tipo` aceita só id numérico; o valor inválido (slug, rótulo) é avisado e sai da URL (replace), sem adivinhar o tipo.
  const tipoNaUrl = params.get('tipo')
  useEffect(() => {
    if (tipoNaUrl === null || tipoNaUrl === '') return
    const itens = tipoNaUrl.split(',')
    const validos = itens.filter((v) => itemValido('tipo', v))
    if (validos.length === itens.length) return
    setParams(
      (atual) => {
        const p = new URLSearchParams(atual)
        if (validos.length) p.set('tipo', validos.join(','))
        else p.delete('tipo')
        return p
      },
      { replace: true, preventScrollReset: true, state: { ...state, tipoIgnorado: true } },
    )
  }, [tipoNaUrl, setParams, state])
  const equipesNaUrl = lidos.consulta.equipe

  // CA-110-E8-19: equipe que não existe nas opções da aba sai da URL (replace) com aviso; a página segue sem erro.
  const ignorarEquipesForaDe = useCallback(
    (opcoesEquipe: readonly string[]) => {
      if (!equipesNaUrl) return
      const validas = equipesNaUrl.filter((id) => opcoesEquipe.includes(id))
      if (validas.length === equipesNaUrl.length) return
      setParams(
        (atual) => {
          const p = new URLSearchParams(atual)
          if (validas.length) p.set('equipe', validas.join(','))
          else p.delete('equipe')
          return p
        },
        { replace: true, preventScrollReset: true, state: { equipeIgnorada: true } },
      )
    },
    [equipesNaUrl, setParams],
  )

  // CA-110-E8-20: a escolha da pessoa vai para a memória de sessão do fluxo (só em memória, nunca `localStorage`).
  const guardarEquipe = useCallback(
    (ids: readonly string[]) => {
      // Sem a lista do fluxo (carregando ou com erro) nada é confirmado como do fluxo: grava `null` em vez de deixar a equipe velha (CA-110-E8-20).
      const levaveis = equipesLevaveis(ids, equipesDoFluxo)
      memoria.atualizar({ equipe: levaveis.length ? levaveis.join(',') : null })
    },
    [memoria, equipesDoFluxo],
  )

  const alterar = useCallback(
    (fn: (p: URLSearchParams) => void, replace = false) =>
      setParams(
        (atual) => {
          const p = new URLSearchParams(atual)
          fn(p)
          return p
        },
        { replace, preventScrollReset: true },
      ),
    [setParams],
  )

  const definirLista = useCallback(
    (chave: ChaveLista, ids: string[], replace = false) => {
      if (chave === 'equipe') guardarEquipe(ids)
      alterar((p) => (ids.length ? p.set(chave, ids.join(',')) : p.delete(chave)), replace)
    },
    [alterar, guardarEquipe],
  )
  const definirPeriodo = useCallback(
    (de: string | null, ate: string | null) =>
      alterar((p) => {
        if (de && ate) {
          p.set('de', de)
          p.set('ate', ate)
        } else {
          p.delete('de')
          p.delete('ate')
        }
      }),
    [alterar],
  )
  const definirDiario = useCallback(
    (de: string | null, ate: string | null) =>
      alterar((p) => {
        if (de && ate) {
          p.set('diarioDe', de)
          p.set('diarioAte', ate)
        } else {
          p.delete('diarioDe')
          p.delete('diarioAte')
        }
      }),
    [alterar],
  )
  const definirNivel = useCallback(
    (n: NivelMatriz) =>
      alterar((p) => (n === 'tipo' ? p.delete('nivelMatriz') : p.set('nivelMatriz', n))),
    [alterar],
  )
  const definirOrdem = useCallback(
    (o: Ordem) => alterar((p) => (o === 'total' ? p.set('ordem', 'total') : p.delete('ordem'))),
    [alterar],
  )
  const definirAnomalos = useCallback(
    (ocultar: boolean) =>
      alterar((p) => (ocultar ? p.set('anomalos', 'ocultar') : p.delete('anomalos'))),
    [alterar],
  )
  const remover = useCallback(
    (chave: string, valorId?: string) => {
      if (chave === 'equipe')
        guardarEquipe(
          valorId === undefined ? [] : (equipesNaUrl ?? []).filter((v) => v !== valorId),
        )
      alterar((p) => {
        if (chave === 'periodo') {
          p.delete('de')
          p.delete('ate')
          return
        }
        const atual = p.get(chave)
        if (valorId !== undefined && atual !== null) {
          const resto = atual.split(',').filter((v) => v !== valorId)
          if (resto.length) p.set(chave, resto.join(','))
          else p.delete(chave)
        } else p.delete(chave)
      })
    },
    [alterar, guardarEquipe, equipesNaUrl],
  )
  const limpar = useCallback(() => {
    guardarEquipe([])
    alterar((p) => {
      for (const c of CHAVES_FILTRO) p.delete(c)
      p.delete('ordem')
    })
  }, [alterar, guardarEquipe])

  return {
    ...lidos,
    definirLista,
    definirPeriodo,
    definirDiario,
    definirNivel,
    definirOrdem,
    definirAnomalos,
    remover,
    limpar,
    ignorarEquipesForaDe,
  }
}

/** Chave estável do recorte (período e filtros de dado); nível da matriz, diário e anômalos não mudam o recorte da distribuição. */
export function chaveDoRecorte(c: ConsultaApontamento): string {
  const { de, ate, setor, equipe, projeto, tipo, subtarefa, subgrupo, qualidade } = c
  return JSON.stringify([de, ate, setor, equipe, projeto, tipo, subtarefa, subgrupo, qualidade])
}
