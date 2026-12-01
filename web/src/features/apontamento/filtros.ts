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
  MODOS_APONTAMENTO,
  type FiltroQualidade,
  type ModoApontamento,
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

const ROTULOS: Record<ChaveLista | 'periodo' | 'modo' | 'anomalos', string> = {
  setor: ROTULO_FILTRO_SETOR,
  equipe: ROTULO_FILTRO_EQUIPE,
  projeto: 'Projeto',
  tipo: 'Tipo',
  subtarefa: 'Subtarefa',
  subgrupo: 'Subgrupo',
  qualidade: 'Qualidade',
  periodo: 'Período',
  modo: 'Recortar por',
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

/** Filtros que só existem em cada modo (o servidor recusa a mistura, K-600 L3). */
const CHAVES_DO_MODO: Record<ModoApontamento, readonly ChaveLista[]> = {
  projeto: ['projeto'],
  equipe: ['setor', 'equipe'],
}
const OUTRO: Record<ModoApontamento, ModoApontamento> = { projeto: 'equipe', equipe: 'projeto' }

/**
 * Decide o modo: `modo` válido vale. Sem ele (ou inválido): só setor/equipe = equipe; só projeto = projeto; os dois juntos
 * (link antigo) abrem em Por setor e equipe (decisão do dono, 26/11). O que sobra do outro modo sai da consulta e é avisado
 * pelo rótulo (aviso de valor ignorado), nunca com o valor recebido.
 */
function aplicarModo(
  params: URLSearchParams,
  c: ConsultaApontamento,
  invalidos: string[],
): string[] | undefined {
  const bruto = params.get('modo')
  const valido = (MODOS_APONTAMENTO as readonly string[]).includes(bruto ?? '')
  if (bruto !== null && !valido) invalidos.push(ROTULOS.modo)
  const modo: ModoApontamento = valido
    ? (bruto as ModoApontamento)
    : c.setor || c.equipe
      ? 'equipe'
      : 'projeto'
  // Link antigo (projeto junto de equipe/setor, sem `modo`): quem lê precisa da faixa com o que saiu (CA-10), não do aviso genérico.
  const antigo = bruto === null && modo === 'equipe' && c.projeto ? c.projeto : undefined
  for (const chave of CHAVES_DO_MODO[OUTRO[modo]]) {
    if (!c[chave]) continue
    Reflect.deleteProperty(c, chave)
    invalidos.push(ROTULOS[chave])
  }
  c.modo = modo
  return antigo
}

/** Busca da URL depois de trocar para `m`: tira os filtros do outro modo (única regra da troca; o Desfazer volta à busca de antes). */
export function buscaAposTroca(busca: string, m: ModoApontamento): URLSearchParams {
  const p = new URLSearchParams(busca)
  p.set('modo', m)
  for (const c of CHAVES_DO_MODO[OUTRO[m]]) p.delete(c)
  return p
}

/** Rótulos "Setor Setor A" dos filtros ativos que saem ao ir para `m`, para o aviso da troca (CA-4). */
export const removidosNaTroca = (ativos: readonly AtivoApontamento[], m: ModoApontamento) =>
  ativos
    .filter((a) => (CHAVES_DO_MODO[OUTRO[m]] as readonly string[]).includes(a.chave))
    .map((a) => `${a.rotulo} ${a.valor}`)

export interface FiltrosLidos {
  consulta: ConsultaApontamento
  ordem: Ordem
  /** Nomes de rótulo dos filtros descartados (sem o valor recebido). */
  invalidos: string[]
  /** Ids do projeto que um link antigo (sem `modo`, com projeto e equipe/setor) trazia e que saiu da consulta (CA-10). */
  linkAntigo?: string[]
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
  const linkAntigo = aplicarModo(params, consulta, invalidos)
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
  return linkAntigo ? { consulta, ordem, invalidos, linkAntigo } : { consulta, ordem, invalidos }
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
  /** Troca o modo e tira da URL os filtros do outro (período, tipo, subgrupo, subtarefa, qualidade e possíveis erros ficam). */
  definirModo: (m: ModoApontamento) => void
  /** Volta à busca de antes (Desfazer da troca): devolve também a equipe à memória do fluxo (CA-110-E8-20). */
  restaurar: (busca: string) => void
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
  const definirModo = useCallback(
    (m: ModoApontamento) => {
      if (m === 'projeto') guardarEquipe([])
      setParams((atual) => buscaAposTroca(atual.toString(), m), { preventScrollReset: true })
    },
    [setParams, guardarEquipe],
  )
  const restaurar = useCallback(
    (busca: string) => {
      guardarEquipe(lerFiltros(new URLSearchParams(busca)).consulta.equipe ?? [])
      setParams(new URLSearchParams(busca), { preventScrollReset: true })
    },
    [setParams, guardarEquipe],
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
  const modoAtual = lidos.consulta.modo
  const limpar = useCallback(() => {
    guardarEquipe([])
    alterar((p) => {
      for (const c of CHAVES_FILTRO) p.delete(c)
      p.delete('ordem')
      if (modoAtual) p.set('modo', modoAtual) // "Limpar filtros" mantém o modo (CA-8)
    })
  }, [alterar, guardarEquipe, modoAtual])

  // K-722: o objeto precisa ter identidade estável; novo a cada render, ele desfazia o `useMemo` do contexto da aba.
  return useMemo(
    () => ({
      ...lidos,
      definirLista,
      definirPeriodo,
      definirDiario,
      definirModo,
      restaurar,
      definirNivel,
      definirOrdem,
      definirAnomalos,
      remover,
      limpar,
      ignorarEquipesForaDe,
    }),
    [
      lidos,
      definirLista,
      definirPeriodo,
      definirDiario,
      definirModo,
      restaurar,
      definirNivel,
      definirOrdem,
      definirAnomalos,
      remover,
      limpar,
      ignorarEquipesForaDe,
    ],
  )
}

/** Chave estável do recorte (período e filtros de dado); nível da matriz, diário e anômalos não mudam o recorte da distribuição. */
export function chaveDoRecorte(c: ConsultaApontamento): string {
  const { de, ate, setor, equipe, projeto, tipo, subtarefa, subgrupo, qualidade } = c
  return JSON.stringify([de, ate, setor, equipe, projeto, tipo, subtarefa, subgrupo, qualidade])
}
