import { PRIORIDADES, type Prioridade } from '@metricas-dspd/contratos'
import {
  PERIODOS_PADRAO,
  idDoTipo,
  TIPO_POR_ID,
  type FiltrosFluxo,
  type FiltrosSustentacao,
  type OpcoesFiltro,
  type PeriodoPadrao,
  type TipoFiltro,
} from '@metricas-dspd/contratos'
import { dataValida } from '@/lib/formatar'
import { validarPeriodoCustom } from './periodo'

/** URL é a fonte da verdade: este módulo converte URLSearchParams <-> filtros tipados (zod nos tipos do contrato). */

/** Marcas de aviso que não são "valor inexistente" (K-691): o texto de cada uma está em `AvisoFiltrosInvalidos`. */
export const SUFIXO_FORA_DO_SETOR = ' (fora do setor)'
export const DATAS_SEM_PERIODO_PERSONALIZADO = 'datas sem período personalizado'

export interface Leitura<F> {
  filtros: F
  /** Valores desconhecidos que foram ignorados (spec 2.6), ex.: `equipe "xyz"`. */
  invalidos: string[]
}

type Opcoes = OpcoesFiltro | undefined

const lista = (params: URLSearchParams, chave: string): string[] =>
  (params.get(chave) ?? '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)

function lerLista<T extends string>(
  params: URLSearchParams,
  chave: string,
  validos: readonly T[] | null,
  rotulo: string,
  invalidos: string[],
): T[] {
  const bruto = lista(params, chave)
  const ok: T[] = []
  for (const v of bruto) {
    if (validos === null || (validos as readonly string[]).includes(v)) {
      if (!ok.includes(v as T)) ok.push(v as T)
    } else invalidos.push(`${rotulo} "${v}"`)
  }
  // selecionar todos equivale a "Todos" (URL omite o parâmetro)
  if (validos !== null && ok.length === validos.length) return []
  return ok
}

/** Períodos que o painel aceita (2.3). Um período válido, mas fora da lista, é "não aplicável": silêncio, vale o padrão. */
export interface RestricaoPeriodo {
  periodos: readonly PeriodoPadrao[]
  personalizado: boolean
}
const SEM_RESTRICAO: RestricaoPeriodo = { periodos: PERIODOS_PADRAO, personalizado: true }

function lerPeriodo(
  params: URLSearchParams,
  padrao: PeriodoPadrao,
  opcoes: Opcoes,
  invalidos: string[],
  restricao: RestricaoPeriodo,
): FiltrosFluxo['periodo'] {
  const bruto = params.get('periodo')
  // `de` e `ate` só valem com `periodo=custom`: sem ele a URL os perde, e a tela avisa em vez de calar (K-691).
  if (bruto !== 'custom' && (params.has('de') || params.has('ate')))
    invalidos.push(DATAS_SEM_PERIODO_PERSONALIZADO)
  if (!bruto) return { tipo: padrao }
  if ((PERIODOS_PADRAO as readonly string[]).includes(bruto))
    return restricao.periodos.includes(bruto as PeriodoPadrao)
      ? { tipo: bruto as PeriodoPadrao }
      : { tipo: padrao }
  if (bruto === 'custom') {
    const de = params.get('de') ?? ''
    const ate = params.get('ate') ?? ''
    const historico = opcoes?.historico
    const erro = historico
      ? validarPeriodoCustom(de, ate, historico)
      : dataValida(de) && dataValida(ate) && de < ate
        ? null
        : 'inválido'
    if (!erro) return restricao.personalizado ? { tipo: 'custom', de, ate } : { tipo: padrao }
    invalidos.push('período personalizado')
    return { tipo: padrao }
  }
  invalidos.push(`período "${bruto}"`)
  return { tipo: padrao }
}

const idsDe = (o: Opcoes, campo: 'equipes' | 'sistemas' | 'setores'): string[] | null => {
  if (!o) return null
  if (campo === 'sistemas') return o.dominio === 'businessmap' ? o.sistemas.map((x) => x.id) : null
  // Cada domínio com os seus setores; resposta sem `setores` (servidor antigo) equivale a lista vazia.
  if (campo === 'setores') return (o.setores ?? []).map((x) => x.id)
  return o.equipes.map((x) => x.id)
}

export function lerFluxo(
  params: URLSearchParams,
  opcoes: Opcoes,
  padrao: PeriodoPadrao,
  prefixo = '',
  restricao: RestricaoPeriodo = SEM_RESTRICAO,
): Leitura<FiltrosFluxo> {
  const p = prefixar(params, prefixo)
  const invalidos: string[] = []
  const setor = lerLista(p, 'setor', idsDe(opcoes, 'setores'), 'setor', invalidos)
  return {
    filtros: {
      ...(setor.length > 0 ? { setor } : {}),
      equipe: lerLista(p, 'equipe', idsDe(opcoes, 'equipes'), 'equipe', invalidos),
      tipo: lerLista(tipoPorId(p, opcoes), 'tipo', idsTipo(opcoes), 'tipo', invalidos).map((id) =>
        tipoDoId(id, opcoes),
      ),
      sistema: lerLista(p, 'sistema', idsDe(opcoes, 'sistemas'), 'sistema', invalidos),
      periodo: lerPeriodo(p, padrao, opcoes, invalidos, restricao),
    },
    invalidos,
  }
}

export function lerSustentacao(
  params: URLSearchParams,
  opcoes: Opcoes,
  padrao: PeriodoPadrao,
  prefixo = '',
  restricao: RestricaoPeriodo = SEM_RESTRICAO,
): Leitura<FiltrosSustentacao> {
  const p = prefixar(params, prefixo)
  const invalidos: string[] = []
  const setor = lerLista(p, 'setor', idsDe(opcoes, 'setores'), 'setor', invalidos)
  return {
    filtros: {
      ...(setor.length > 0 ? { setor } : {}),
      equipe: lerLista(p, 'equipe', idsDe(opcoes, 'equipes'), 'equipe', invalidos),
      prioridade: lerLista(p, 'prioridade', idsPrioridade(opcoes), 'prioridade', invalidos).map(
        (x) => x.toUpperCase() as Prioridade,
      ),
      periodo: lerPeriodo(p, padrao, opcoes, invalidos, restricao),
    },
    invalidos,
  }
}

/**
 * Tipos válidos (contrato 0.10.0): os ids das opções da API, que trazem o nome real do tipo (id = slug do nome); sem opções, os ids
 * dos tipos fixos do contrato. Valor fora disso, como o antigo `trabalho-produto` (o tipo agora vem pelo nome real), cai em
 * `invalidos` e some do filtro, como qualquer valor desconhecido: o link abre sem erro.
 */
const idsTipo = (o: Opcoes): string[] =>
  o?.dominio === 'businessmap' ? o.tipos.map((x) => x.id.toLowerCase()) : [...TIPO_POR_ID.keys()]

/** A URL também aceita o nome do tipo (`tipo=melhoria`, `tipo=Trabalho de produto`): vira o id da opção antes da validação. */
function tipoPorId(p: URLSearchParams, o: Opcoes): URLSearchParams {
  if (o?.dominio !== 'businessmap' || !p.has('tipo')) return p
  const ids = lista(p, 'tipo').map(
    (v) => o.tipos.find((x) => x.nome.toLowerCase() === v)?.id.toLowerCase() ?? v,
  )
  const q = new URLSearchParams(p)
  q.set('tipo', ids.join(','))
  return q
}

/** Id do tipo (já validado) -> tipo do filtro: o rótulo do tipo fixo ou o nome real da opção. */
function tipoDoId(id: string, o: Opcoes): TipoFiltro {
  return (
    TIPO_POR_ID.get(id) ??
    (o?.dominio === 'businessmap'
      ? o.tipos.find((x) => x.id.toLowerCase() === id)?.nome
      : undefined) ??
    id
  )
}

/** Prioridades válidas: as presentes nas opções; sem opções, as do vocabulário do briefing. */
const idsPrioridade = (o: Opcoes): string[] =>
  o?.dominio === 'acelerato'
    ? o.prioridades.map((x) => x.id.toLowerCase())
    : PRIORIDADES.map((x) => x.toLowerCase())

/** Visão dos parâmetros com prefixo removido (usado quando um painel tem dois conjuntos de filtros). */
function prefixar(params: URLSearchParams, prefixo: string): URLSearchParams {
  if (!prefixo) return params
  const out = new URLSearchParams()
  for (const [k, v] of params) if (k.startsWith(prefixo)) out.set(k.slice(prefixo.length), v)
  return out
}

function gravar(
  params: URLSearchParams,
  prefixo: string,
  chave: string,
  valor: string | null,
): void {
  if (valor === null || valor === '') params.delete(prefixo + chave)
  else params.set(prefixo + chave, valor)
}

function gravarPeriodo(
  params: URLSearchParams,
  prefixo: string,
  periodo: FiltrosFluxo['periodo'],
  padrao: PeriodoPadrao,
): void {
  if (periodo.tipo === padrao) {
    gravar(params, prefixo, 'periodo', null)
    gravar(params, prefixo, 'de', null)
    gravar(params, prefixo, 'ate', null)
  } else if (periodo.tipo === 'custom') {
    gravar(params, prefixo, 'periodo', 'custom')
    gravar(params, prefixo, 'de', periodo.de)
    gravar(params, prefixo, 'ate', periodo.ate)
  } else {
    gravar(params, prefixo, 'periodo', periodo.tipo)
    gravar(params, prefixo, 'de', null)
    gravar(params, prefixo, 'ate', null)
  }
}

/** Escreve só os valores fora do padrão. Devolve novos parâmetros, preservando os demais (cadência, mock...). */
export function escreverFluxo(
  base: URLSearchParams,
  f: FiltrosFluxo,
  padrao: PeriodoPadrao,
  prefixo = '',
): URLSearchParams {
  const p = new URLSearchParams(base)
  gravar(p, prefixo, 'setor', f.setor?.join(',') || null)
  gravar(p, prefixo, 'equipe', f.equipe.join(',') || null)
  gravar(p, prefixo, 'tipo', f.tipo.map((t) => idDoTipo(t)).join(',') || null)
  gravar(p, prefixo, 'sistema', f.sistema.join(',') || null)
  gravarPeriodo(p, prefixo, f.periodo, padrao)
  return p
}

export function escreverSustentacao(
  base: URLSearchParams,
  f: FiltrosSustentacao,
  padrao: PeriodoPadrao,
  prefixo = '',
): URLSearchParams {
  const p = new URLSearchParams(base)
  gravar(p, prefixo, 'setor', f.setor?.join(',') || null)
  gravar(p, prefixo, 'equipe', f.equipe.join(',') || null)
  gravar(p, prefixo, 'prioridade', f.prioridade.map((x) => x.toLowerCase()).join(',') || null)
  gravarPeriodo(p, prefixo, f.periodo, padrao)
  return p
}

/** Texto de URL de cada filtro de fluxo (para a memória de sessão e para os links). */
export function paramsDeFluxo(
  f: FiltrosFluxo,
): Record<'setor' | 'equipe' | 'tipo' | 'sistema' | 'periodo' | 'de' | 'ate', string | null> {
  return {
    setor: f.setor?.join(',') || null,
    equipe: f.equipe.join(',') || null,
    tipo: f.tipo.map((t) => idDoTipo(t)).join(',') || null,
    sistema: f.sistema.join(',') || null,
    periodo: f.periodo.tipo,
    de: f.periodo.tipo === 'custom' ? f.periodo.de : null,
    ate: f.periodo.tipo === 'custom' ? f.periodo.ate : null,
  }
}

/** Texto de busca da URL com vírgulas legíveis (`equipe=a,b`): `URLSearchParams` codifica a vírgula como %2C. */
export function textoBusca(p: URLSearchParams): string {
  return p.toString().replaceAll('%2C', ',')
}

/** Rótulos dos tipos presentes nas opções (null sem opções: nada a colapsar). */
const rotulosTipo = (o: Opcoes): string[] | null =>
  o?.dominio === 'businessmap' ? o.tipos.map((x) => tipoDoId(x.id.toLowerCase(), o)) : null

/** Prioridades presentes nas opções, em maiúsculas (P1...); null sem opções. */
const maiusculasPrioridade = (o: Opcoes): string[] | null =>
  o?.dominio === 'acelerato' ? o.prioridades.map((x) => x.id.toUpperCase()) : null

/** Marcar todos os valores de um filtro equivale ao padrão ("Todos"): a lista vira vazia (FIL-04). */
export function colapsarTodos<F extends FiltrosFluxo | FiltrosSustentacao>(
  f: F,
  opcoes: Opcoes,
  sustentacao: boolean,
): F {
  const todos = (sel: readonly string[], validos: readonly string[] | null): boolean =>
    validos !== null && validos.length > 0 && validos.every((v) => sel.includes(v))
  const r = { ...f } as FiltrosFluxo & FiltrosSustentacao
  if (todos(r.setor ?? [], idsDe(opcoes, 'setores'))) delete r.setor
  if (todos(r.equipe, idsDe(opcoes, 'equipes'))) r.equipe = []
  if (sustentacao) {
    if (todos(r.prioridade, maiusculasPrioridade(opcoes))) r.prioridade = []
  } else {
    if (todos(r.tipo, rotulosTipo(opcoes))) r.tipo = []
    if (todos(r.sistema, idsDe(opcoes, 'sistemas'))) r.sistema = []
  }
  return r as F
}
