import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  NavigationType,
  useLocation,
  useNavigate,
  useNavigationType,
  useSearchParams,
} from 'react-router'
import type {
  FiltrosFluxo,
  FiltrosSustentacao,
  OpcoesFiltro,
  PeriodoPadrao,
} from '@metricas-dspd/contratos'
import { PERIODOS_PADRAO, idDoTipo } from '@metricas-dspd/contratos'
import { useOpcoesFiltro } from '@/data'
import type { FiltroAtivo } from '@/components/ui'
import {
  escreverFluxo,
  colapsarTodos,
  escreverSustentacao,
  lerFluxo,
  lerSustentacao,
  paramsDeFluxo,
  SUFIXO_FORA_DO_SETOR,
  textoBusca,
} from './codec'
import { equipesForaDoSetor } from './cascataSetor'
import {
  buscaVigente,
  informarRenderizada,
  invalidosPendentes,
  registrarBusca,
} from './buscaPendente'
import { useMemoriaAtual, useMemoriaFiltros } from './memoria'
import {
  PAINEIS,
  PARAMS_CONHECIDOS,
  ROTULO_FILTRO,
  ROTULO_PERIODO,
  textoPeriodoCurto,
  rotuloDoFiltro,
  type ChaveFiltro,
  type DominioFiltros,
  type PainelId,
} from './paineis'
import { fmtData } from '@/lib/formatar'

export interface ChipFiltro extends FiltroAtivo {
  /** id do valor (para remover só aquele). */
  valorId: string | null
}

export interface UseFiltros<F> {
  /** Filtros efetivos do painel (os que não se aplicam ao painel vêm vazios). */
  filtros: F
  config: (typeof PAINEIS)[PainelId]
  opcoes: OpcoesFiltro | undefined
  /** A consulta das opções falhou (a lista de cada filtro mostra o erro). */
  opcoesErro: boolean
  /** Uma nova tentativa de "Tentar de novo" está em andamento (a lista segue no estado de erro). */
  opcoesTentando: boolean
  /** Alguma nova tentativa já falhou outra vez (o texto do erro muda). */
  opcoesRepetiu: boolean
  /** Repete a consulta das opções. */
  recarregarOpcoes: () => void
  /** Aplica na hora (sem botão "Aplicar"): cada chamada é uma entrada no histórico (Voltar desfaz). */
  definir: (parcial: Partial<F>, opcoes?: { replace?: boolean }) => void
  /** Remove um filtro (ou só um valor dele). Período volta ao padrão. */
  remover: (chave: string, valorId?: string) => void
  limpar: () => void
  foraDoPadrao: boolean
  chips: ChipFiltro[]
  /** Valores do link que não existem e foram ignorados (spec 2.6); a URL já foi corrigida. */
  invalidos: string[]
  dispensarInvalidos: () => void
  /** Rótulos dos filtros guardados na memória da sessão que este painel não usa (ex.: "Equipe" no Estratégico). */
  guardadosNaoAplicaveis: string[]
  /** Rótulo do período guardado que este painel não oferece ("Período de 4 semanas"), ou null. */
  periodoGuardadoNaoAplicavel: string | null
}

interface OpcaoHook {
  /** Prefixo dos parâmetros (ex.: "sust_"), para um painel com dois conjuntos de filtros. */
  prefixo?: string
}

interface EstadoNav {
  filtrosInvalidos?: string[]
}

function useBase(painel: PainelId, prefixo: string) {
  const config = PAINEIS[painel]
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const q = useOpcoesFiltro(config.dominio === 'fluxo' ? 'businessmap' : 'acelerato')
  // No TanStack Query v5 uma consulta sem dado que busca de novo sai de `error`; aqui o erro vale até a
  // nova tentativa terminar, para o botão (e o foco) ficar no lugar e a falha repetida ser percebida.
  const [tentando, setTentando] = useState(false)
  const [repeticoes, setRepeticoes] = useState(0)
  const recarregarOpcoes = () => {
    if (tentando) return
    setTentando(true)
    void q.refetch().then((r) => {
      setTentando(false)
      if (r.isError) setRepeticoes((n) => n + 1)
    })
  }
  return {
    config,
    params,
    navigate,
    location,
    opcoes: q.data,
    opcoesErro: q.isError || tentando,
    opcoesTentando: tentando,
    opcoesRepetiu: repeticoes > 0,
    recarregarOpcoes,
    prefixo,
  }
}

/** Nome pelo id; sem opções carregadas (ou id desconhecido), mostra o próprio id. */
const rotuloDe = (lista: readonly { id: string; nome: string }[] | undefined, id: string): string =>
  lista?.find((x) => x.id === id)?.nome ?? id

/**
 * Cascata setor para equipe (110, E2.270): a equipe escolhida que não é do(s) setor(es) escolhido(s) sai
 * da seleção. Vale para todo caminho (definir, remover chip, link, memória): passa por leitura e aplicar.
 */
function comCascata<F extends FiltrosFluxo | FiltrosSustentacao>(
  filtros: F,
  opcoes: OpcoesFiltro | undefined,
): F {
  if (opcoes?.dominio !== 'businessmap') return filtros
  const f = filtros as FiltrosFluxo
  if (!f.setor || f.setor.length === 0 || f.equipe.length === 0) return filtros
  const fora = equipesForaDoSetor(opcoes.equipes, f.equipe, f.setor)
  return fora.length === 0
    ? filtros
    : { ...filtros, equipe: f.equipe.filter((id) => !fora.includes(id)) }
}

function chipsDe(
  filtros: FiltrosFluxo | FiltrosSustentacao,
  padrao: string,
  opcoes: OpcoesFiltro | undefined,
  visiveis: readonly ChaveFiltro[],
  dominio: DominioFiltros,
): ChipFiltro[] {
  const chips: ChipFiltro[] = []
  const sistemas = opcoes?.dominio === 'businessmap' ? opcoes.sistemas : undefined
  const setores = opcoes?.dominio === 'businessmap' ? opcoes.setores : undefined
  const f = filtros as FiltrosFluxo & FiltrosSustentacao
  if (visiveis.includes('setor'))
    for (const id of f.setor ?? [])
      chips.push({
        chave: 'setor',
        rotulo: ROTULO_FILTRO.setor,
        valor: rotuloDe(setores, id),
        valorId: id,
      })
  if (visiveis.includes('equipe'))
    for (const id of f.equipe)
      chips.push({
        chave: 'equipe',
        rotulo: rotuloDoFiltro('equipe', dominio),
        valor: rotuloDe(opcoes?.equipes, id),
        valorId: id,
      })
  if (visiveis.includes('tipo'))
    for (const t of f.tipo)
      chips.push({ chave: 'tipo', rotulo: ROTULO_FILTRO.tipo, valor: t, valorId: idDoTipo(t) })
  if (visiveis.includes('sistema'))
    for (const id of f.sistema)
      chips.push({
        chave: 'sistema',
        rotulo: ROTULO_FILTRO.sistema,
        valor: rotuloDe(sistemas, id),
        valorId: id,
      })
  if (visiveis.includes('prioridade'))
    for (const p of f.prioridade)
      chips.push({
        chave: 'prioridade',
        rotulo: ROTULO_FILTRO.prioridade,
        valor: p,
        valorId: p.toLowerCase(),
      })
  if (f.periodo.tipo !== padrao) {
    chips.push({
      chave: 'periodo',
      rotulo: ROTULO_FILTRO.periodo,
      valor:
        f.periodo.tipo === 'custom'
          ? `${fmtData(f.periodo.de)} a ${fmtData(f.periodo.ate)}`
          : ROTULO_PERIODO[f.periodo.tipo],
      valorId: null,
    })
  }
  return chips
}

export function useFiltros(painel: 'sustentacao', o?: OpcaoHook): UseFiltros<FiltrosSustentacao>
export function useFiltros(
  painel: Exclude<PainelId, 'sustentacao'>,
  o?: OpcaoHook,
): UseFiltros<FiltrosFluxo>
/**
 * Único ponto de leitura e escrita dos filtros: a URL é a fonte da verdade. Valores inválidos
 * caem no padrão, a URL é corrigida com `replace` e o aviso (2.6) fica disponível em `invalidos`.
 * Fluxo e sustentação têm tipos distintos e nunca se herdam.
 */
export function useFiltros(
  painel: PainelId,
  o: OpcaoHook = {},
): UseFiltros<FiltrosFluxo> | UseFiltros<FiltrosSustentacao> {
  const prefixo = o.prefixo ?? ''
  const tipoNavegacao = useNavigationType()
  const {
    config,
    params,
    navigate,
    location,
    opcoes,
    opcoesErro,
    opcoesTentando,
    opcoesRepetiu,
    recarregarOpcoes,
  } = useBase(painel, prefixo)
  const ehSust = config.dominio === 'sustentacao'
  const memoria = useMemoriaFiltros()
  const guardados = useMemoriaAtual()
  const restricao = useMemo(
    () => ({ periodos: config.periodos, personalizado: config.personalizado }),
    [config],
  )

  const leitura = useMemo(() => {
    const l = ehSust
      ? lerSustentacao(params, opcoes, config.periodoPadrao, prefixo, restricao)
      : lerFluxo(params, opcoes, config.periodoPadrao, prefixo, restricao)
    // Equipe de outro setor na URL: a cascata a tira da seleção, e a tela avisa quem saiu (K-691). Só nos painéis
    // com filtro de equipe: no Estratégico a equipe nunca vale (sai em silêncio, 2.6.1), então não há o que avisar (K-761).
    const fora =
      opcoes?.dominio === 'businessmap' && config.filtros.includes('equipe') && 'setor' in l.filtros
        ? equipesForaDoSetor(opcoes.equipes, l.filtros.equipe, l.filtros.setor)
        : []
    // Id desconhecido já saiu em `lerFluxo` (valor inexistente); quem chega aqui está nas opções, então há nome.
    const nomes = fora.map(
      (id) =>
        `${(opcoes?.equipes.find((e) => e.id === id) as { nome: string }).nome}${SUFIXO_FORA_DO_SETOR}`,
    )
    return {
      ...l,
      filtros: comCascata(l.filtros, opcoes),
      invalidos: [...l.invalidos, ...nomes],
    }
  }, [params, opcoes, config, ehSust, prefixo, restricao])

  // Filtros que o painel não oferece (equipe e tipo no Estratégico) não entram nos cálculos.
  const efetivo = useMemo(() => {
    const f = leitura.filtros as FiltrosFluxo & FiltrosSustentacao
    if (ehSust) return f
    const { setor, ...resto } = f
    return {
      ...resto,
      // Só com seleção: sem setor o objeto é o de antes (mesma chave de cache e mesma consulta).
      ...(config.filtros.includes('setor') && setor && setor.length > 0 ? { setor } : {}),
      equipe: config.filtros.includes('equipe') ? f.equipe : [],
      tipo: config.filtros.includes('tipo') ? f.tipo : [],
    }
  }, [leitura, config, ehSust])

  const estado = (location.state ?? {}) as EstadoNav
  const invalidosEstado = estado.filtrosInvalidos ?? []

  // Memória de sessão (filtros de fluxo): URL -> memória. Presente na URL = guarda; ausente = apaga
  // só nos filtros que o painel oferece (a URL é a verdade ali). O período do Estratégico, restrito
  // a 6m/12m, não é apagado por ausência (o valor guardado pertence ao outro painel).
  const memorizaFluxo = !ehSust && prefixo === ''
  useEffect(() => {
    if (!memorizaFluxo || !opcoes) return
    const livre = lerFluxo(params, opcoes, config.periodoPadrao, '').filtros
    const txt = paramsDeFluxo(livre)
    const upd: Parameters<typeof memoria.atualizar>[0] = {}
    for (const k of ['setor', 'equipe', 'tipo', 'sistema'] as const) {
      if (params.has(k)) upd[k] = txt[k]
      else if (config.filtros.includes(k)) upd[k] = null
    }
    // Período que o painel não oferece, vindo da URL (link aberto sem memória): descarte em silêncio
    // (2.6.1), não vira "guardado". Só o que a pessoa escolheu em painel que oferece é guardado.
    const periodoOferecido =
      livre.periodo.tipo === 'custom'
        ? config.personalizado
        : (config.periodos as readonly string[]).includes(livre.periodo.tipo)
    // K-852: painel que só oferece 6m/12m (Estratégico) não grava período: o guardado do fluxo
    // (por exemplo 4 semanas) volta ao retornar a um painel de fluxo.
    const periodoDoFluxo = config.periodos.length === PAINEIS.operacional.periodos.length
    if (params.has('periodo')) {
      if (periodoOferecido && periodoDoFluxo) {
        upd.periodo = txt.periodo
        upd.de = txt.de
        upd.ate = txt.ate
      }
    } else if (config.periodos.length === PAINEIS.operacional.periodos.length) {
      upd.periodo = null
      upd.de = null
      upd.ate = null
    }
    memoria.atualizar(upd)
  }, [memorizaFluxo, opcoes, params, config, memoria])

  // Normaliza a URL com `replace`: (1) valores inválidos caem no padrão, com aviso (2.6); (2) parâmetros
  // conhecidos que o painel não usa são removidos em silêncio (2.6.1).
  const normalizada = useMemo(() => {
    const temInvalidos = leitura.invalidos.length > 0 && !!opcoes
    let p = new URLSearchParams(params)
    // URL canônica (2.5): só valores fora do padrão, em minúsculas, sem repetição e sem "todas as
    // opções" (IF-006). Só com as opções carregadas, que é quando se sabe o que é "todas".
    if (temInvalidos || opcoes)
      p = ehSust
        ? escreverSustentacao(
            params,
            leitura.filtros as FiltrosSustentacao,
            config.periodoPadrao,
            prefixo,
          )
        : escreverFluxo(params, leitura.filtros as FiltrosFluxo, config.periodoPadrao, prefixo)
    if (prefixo === '') {
      for (const k of PARAMS_CONHECIDOS) if (!config.params.includes(k)) p.delete(k)
      // Período válido, mas fora das opções do painel (periodo=4s no Estratégico): não aplicável.
      const ef = leitura.filtros.periodo
      const bruto = params.get('periodo')
      // `custom` inválido não é "não aplicável": o aviso de ignorado vem da validação (IF-005).
      const personalizadoValido =
        bruto !== 'custom' || !leitura.invalidos.includes('período personalizado')
      if (
        bruto &&
        personalizadoValido &&
        ((PERIODOS_PADRAO as readonly string[]).includes(bruto) || bruto === 'custom') &&
        ef.tipo === config.periodoPadrao &&
        bruto !== config.periodoPadrao
      ) {
        p.delete('periodo')
        p.delete('de')
        p.delete('ate')
      }
    }
    if (p.toString() === params.toString()) return null
    return { p, invalidos: temInvalidos }
  }, [leitura, opcoes, params, ehSust, config, prefixo])
  const invalidosAgora = leitura.invalidos

  // Período guardado (de outro painel) que este painel não oferece: "Período de 4 semanas" (K-761 A2).
  const gp = guardados.periodo
  const periodoGuardadoNaoAplicavel: string | null =
    !memorizaFluxo || !gp
      ? null
      : gp === 'custom'
        ? config.personalizado
          ? null
          : 'Período personalizado'
        : (PERIODOS_PADRAO as readonly string[]).includes(gp) &&
            !(config.periodos as readonly string[]).includes(gp)
          ? `Período de ${textoPeriodoCurto({ tipo: gp as PeriodoPadrao })}`
          : null
  // A URL que acabou de renderizar alcança (e descarta) a busca pendente; sem isto Voltar a faria renascer (K-565).
  useEffect(() => {
    informarRenderizada(location.pathname, location.search, tipoNavegacao === NavigationType.Pop)
  }, [location.pathname, location.search, tipoNavegacao])
  useEffect(() => {
    if (!normalizada) return
    // Dois conjuntos de filtros na mesma URL (o Resumo tem o do fluxo e o da Sustentação) normalizam no mesmo
    // instante: cada um aplica só a sua diferença sobre a URL vigente (a pendente conta) e soma os seus avisos.
    const vigente = new URLSearchParams(buscaVigente(location.pathname, location.search))
    const p =
      vigente.toString() === params.toString() ? new URLSearchParams(normalizada.p) : vigente
    if (p === vigente)
      for (const k of new Set([...params.keys(), ...normalizada.p.keys()])) {
        const novo = normalizada.p.get(k)
        if (novo === params.get(k)) continue
        if (novo === null) p.delete(k)
        else p.set(k, novo)
      }
    const search = textoBusca(p)
    const avisos = [
      ...new Set([
        ...invalidosPendentes(location.pathname),
        ...(normalizada.invalidos ? invalidosAgora : []),
      ]),
    ]
    registrarBusca(location.pathname, search ? `?${search}` : '', avisos)
    void navigate(
      { pathname: location.pathname, search, hash: location.hash },
      {
        replace: true,
        state:
          avisos.length > 0
            ? ({ filtrosInvalidos: avisos } satisfies EstadoNav)
            : (location.state as EstadoNav | null),
      },
    )
  }, [
    normalizada,
    navigate,
    params,
    location.pathname,
    location.search,
    location.hash,
    location.state,
    invalidosAgora,
  ])

  // Parâmetros "de agora": incluem a última navegação que o router ainda não renderizou, para que
  // uma ação rápida parta do estado que o usuário acabou de montar (IF-001, IS-003).
  const paramsVigentes = useCallback(
    () => new URLSearchParams(buscaVigente(location.pathname, location.search)),
    [location.pathname, location.search],
  )
  const lerAgora = useCallback(
    () =>
      comCascata(
        (ehSust
          ? lerSustentacao(paramsVigentes(), opcoes, config.periodoPadrao, prefixo, restricao)
          : lerFluxo(paramsVigentes(), opcoes, config.periodoPadrao, prefixo, restricao)
        ).filtros,
        opcoes,
      ) as FiltrosFluxo & FiltrosSustentacao,
    [paramsVigentes, opcoes, config.periodoPadrao, ehSust, prefixo, restricao],
  )

  const aplicar = useCallback(
    (bruto: FiltrosFluxo | FiltrosSustentacao, replace: boolean) => {
      const novo = comCascata(colapsarTodos(bruto, opcoes, ehSust), opcoes)
      const p = ehSust
        ? escreverSustentacao(
            paramsVigentes(),
            novo as FiltrosSustentacao,
            config.periodoPadrao,
            prefixo,
          )
        : escreverFluxo(paramsVigentes(), novo as FiltrosFluxo, config.periodoPadrao, prefixo)
      if (memorizaFluxo) {
        // Ação do usuário é autoridade: os filtros do painel atualizam a memória (período padrão = apaga).
        const f = novo as FiltrosFluxo
        const txt = paramsDeFluxo(f)
        const padraoP = f.periodo.tipo === config.periodoPadrao
        memoria.atualizar({
          setor: txt.setor,
          ...(config.filtros.includes('equipe') ? { equipe: txt.equipe } : {}),
          ...(config.filtros.includes('tipo') ? { tipo: txt.tipo } : {}),
          sistema: txt.sistema,
          // K-852: o período de 6m/12m do Estratégico não é do fluxo e não entra na memória.
          ...(config.periodos.length === PAINEIS.operacional.periodos.length
            ? {
                periodo: padraoP ? null : txt.periodo,
                de: padraoP ? null : txt.de,
                ate: padraoP ? null : txt.ate,
              }
            : {}),
        })
      }
      const search = textoBusca(p)
      registrarBusca(location.pathname, search ? `?${search}` : '')
      void navigate({ pathname: location.pathname, search, hash: location.hash }, { replace })
    },
    [
      paramsVigentes,
      navigate,
      location.pathname,
      location.hash,
      opcoes,
      ehSust,
      config,
      prefixo,
      memorizaFluxo,
      memoria,
    ],
  )

  const definir = useCallback(
    (parcial: Partial<FiltrosFluxo & FiltrosSustentacao>, op: { replace?: boolean } = {}) =>
      aplicar({ ...lerAgora(), ...parcial }, op.replace ?? false),
    [aplicar, lerAgora],
  )
  const vazio = useCallback(
    (): FiltrosFluxo & FiltrosSustentacao => ({
      ...lerAgora(),
      setor: [],
      equipe: [],
      tipo: [],
      sistema: [],
      prioridade: [],
      periodo: { tipo: config.periodoPadrao },
    }),
    [lerAgora, config.periodoPadrao],
  )
  const remover = useCallback(
    (chave: string, valorId?: string) => {
      const f = { ...lerAgora() }
      if (chave === 'periodo') f.periodo = { tipo: config.periodoPadrao }
      else if (chave === 'tipo')
        f.tipo = valorId ? f.tipo.filter((t) => idDoTipo(t) !== valorId && t !== valorId) : []
      else if (chave === 'prioridade')
        f.prioridade = valorId
          ? f.prioridade.filter((x) => x.toLowerCase() !== valorId.toLowerCase())
          : []
      else if (chave === 'setor')
        f.setor = valorId ? (f.setor ?? []).filter((x) => x !== valorId) : []
      else if (chave === 'equipe') f.equipe = valorId ? f.equipe.filter((x) => x !== valorId) : []
      else if (chave === 'sistema')
        f.sistema = valorId ? f.sistema.filter((x) => x !== valorId) : []
      aplicar(f, false)
    },
    [lerAgora, aplicar, config.periodoPadrao],
  )
  const limpar = useCallback(() => aplicar(vazio(), false), [aplicar, vazio])
  const dispensarInvalidos = useCallback(
    () =>
      void navigate(
        { pathname: location.pathname, search: location.search, hash: location.hash },
        { replace: true, state: null },
      ),
    [navigate, location],
  )

  const chips = useMemo(
    () => chipsDe(efetivo, config.periodoPadrao, opcoes, config.filtros, config.dominio),
    [efetivo, config, opcoes],
  )

  return {
    filtros: efetivo,
    config,
    opcoes,
    opcoesErro,
    opcoesTentando,
    opcoesRepetiu,
    recarregarOpcoes,
    definir,
    remover,
    limpar,
    foraDoPadrao: chips.length > 0,
    chips,
    invalidos: invalidosEstado,
    dispensarInvalidos,
    guardadosNaoAplicaveis: memorizaFluxo
      ? [
          ...(['equipe', 'tipo'] as const)
            .filter((k) => !config.filtros.includes(k) && guardados[k])
            .map((k) => ROTULO_FILTRO[k]),
          ...(periodoGuardadoNaoAplicavel ? [periodoGuardadoNaoAplicavel] : []),
        ]
      : [],
    periodoGuardadoNaoAplicavel,
  }
}
