import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  MARCACAO_PADRAO,
  habilitadaEfetiva,
  lugarEfetivo,
  type CartaoId,
  type CorpoMarcacaoExibicao,
  type Lugar,
  type MarcacaoExibicao,
  type PainelComCartoes,
} from '@metricas-dspd/contratos'
import { PRAZO_EXIBICAO_MS, gravarCopiaLocal, lerCopiaLocal, type FonteExibicao } from './fonte'

export type EstadoExibicao = 'aguardando' | 'resolvida'

export interface ExibicaoValor {
  /** `aguardando` até a cópia, o servidor, a falha ou o prazo decidirem; depois `resolvida`, sem voltar atrás na carga. */
  estado: EstadoExibicao
  marcacao: MarcacaoExibicao
  /** "Mostrar nesta visita" (P6 = 6a): `painel:id` das desabilitadas para todos que a pessoa abriu, só em memória. */
  visita: ReadonlySet<string>
  mostrarNestaVisita: (painel: PainelComCartoes, id: CartaoId) => void
  /**
   * F8b do 122: grava os dois controles para todos (`PUT /exibicao`) e relê o `GET /exibicao` (se a releitura falhar,
   * vale a marcação devolvida pelo `PUT`). Rejeita com o erro da fonte; a tela aberta só muda quando a gravação passa.
   */
  gravar: (corpo: CorpoMarcacaoExibicao) => Promise<void>
  /**
   * Relê o `GET /exibicao` e troca a marcação da tela, com a revisão nova (usado depois de um 409).
   * Devolve `true` se a releitura passou; falha da leitura não lança e devolve `false` (a tela fica como estava).
   */
  recarregar: () => Promise<boolean>
}

const SEM_VISITA: ReadonlySet<string> = new Set()
const chaveVisita = (painel: PainelComCartoes, id: CartaoId) => `${painel}:${id}`

const Ctx = createContext<ExibicaoValor | null>(null)

export function useExibicao(): ExibicaoValor {
  const v = useContext(Ctx)
  if (!v) throw new Error('useExibicao fora do ProvedorExibicao')
  return v
}

/**
 * Como `useExibicao`, mas sem provedor vale o padrão (tudo habilitado, lugar do catálogo): telas que ainda não
 * esperam o provedor continuam como hoje.
 */
export function useExibicaoOuPadrao(): ExibicaoValor {
  return (
    useContext(Ctx) ?? {
      estado: 'resolvida',
      marcacao: MARCACAO_PADRAO,
      visita: SEM_VISITA,
      mostrarNestaVisita: () => undefined,
      gravar: () => Promise.reject(new Error('gravar fora do ProvedorExibicao')),
      recarregar: () => Promise.resolve(false),
    }
  )
}

export interface LugarDoPainel {
  resolvida: boolean
  marcacao: MarcacaoExibicao
  /** Lugar efetivo: a marcação; sem ela, o catálogo (única fonte do lugar). */
  lugar: (id: CartaoId) => Lugar
  /** Habilitada efetiva, para todos (P1): sem marcação, tudo habilitado (P5); vale também o que a pessoa abriu nesta visita. */
  habilitada: (id: CartaoId) => boolean
  /** Desabilitada para todos na marcação (sem olhar a visita): é o que o marcador e os contadores leem. */
  desabilitadaParaTodos: (id: CartaoId) => boolean
  /** "Mostrar nesta visita" (P6 = 6a): só em memória, vale até recarregar. */
  mostrarNestaVisita: (id: CartaoId) => void
}

export function useLugar(painel: PainelComCartoes): LugarDoPainel {
  return useLugarDe(painel, useExibicao())
}

/** `useLugar` tolerante: sem provedor, o padrão. */
export function useLugarOuPadrao(painel: PainelComCartoes): LugarDoPainel {
  return useLugarDe(painel, useExibicaoOuPadrao())
}

function useLugarDe(
  painel: PainelComCartoes,
  { estado, marcacao, visita, mostrarNestaVisita }: ExibicaoValor,
): LugarDoPainel {
  return useMemo(
    () => ({
      resolvida: estado === 'resolvida',
      marcacao,
      lugar: (id) => lugarEfetivo(painel, id, marcacao),
      habilitada: (id) =>
        habilitadaEfetiva(painel, id, marcacao) || visita.has(chaveVisita(painel, id)),
      desabilitadaParaTodos: (id) => !habilitadaEfetiva(painel, id, marcacao),
      mostrarNestaVisita: (id) => mostrarNestaVisita(painel, id),
    }),
    [painel, estado, marcacao, visita, mostrarNestaVisita],
  )
}

/**
 * Marcação de exibição para todos (lugar e habilitada). Regra do D6 do 117: com cópia local válida, desenha na
 * hora e consulta o servidor em segundo plano; a marcação nova vale na próxima carga, nunca troca a tela aberta.
 * Sem cópia, aguarda o servidor até `prazoMs`; falha, marcação inválida ou prazo estourado valem o padrão
 * (tudo habilitado, lugar do catálogo) e a decisão não volta atrás na mesma carga. Nunca trava a tela.
 */
export function ProvedorExibicao({
  fonte,
  armazenamento,
  prazoMs = PRAZO_EXIBICAO_MS,
  children,
}: {
  fonte: FonteExibicao
  /** Padrão: `localStorage`. */
  armazenamento?: Pick<Storage, 'getItem' | 'setItem'>
  prazoMs?: number
  children: ReactNode
}) {
  const [guarda] = useState(() => armazenamento ?? window.localStorage)
  const [visita, setVisita] = useState<ReadonlySet<string>>(SEM_VISITA)
  const mostrarNestaVisita = useCallback((painel: PainelComCartoes, id: CartaoId) => {
    setVisita((v) => new Set(v).add(chaveVisita(painel, id)))
  }, [])
  const [base, setValor] = useState<Pick<ExibicaoValor, 'estado' | 'marcacao'>>(() => {
    const copia = lerCopiaLocal(guarda)
    return copia
      ? { estado: 'resolvida', marcacao: copia }
      : { estado: 'aguardando', marcacao: MARCACAO_PADRAO }
  })
  const decidida = useRef(base.estado === 'resolvida')

  useEffect(() => {
    const ctrl = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined
    const resolverPadrao = () => {
      if (decidida.current) return
      decidida.current = true
      setValor({ estado: 'resolvida', marcacao: MARCACAO_PADRAO })
    }
    if (!decidida.current) timer = setTimeout(resolverPadrao, prazoMs)
    fonte.obter(ctrl.signal).then(
      (m) => {
        if (ctrl.signal.aborted) return
        // A cópia segue o servidor mesmo fora do prazo: vale na próxima carga.
        gravarCopiaLocal(guarda, m)
        if (decidida.current) return
        decidida.current = true
        clearTimeout(timer)
        setValor({ estado: 'resolvida', marcacao: m })
      },
      () => {
        if (ctrl.signal.aborted) return
        clearTimeout(timer)
        resolverPadrao()
      },
    )
    return () => {
      ctrl.abort()
      clearTimeout(timer)
    }
  }, [fonte, guarda, prazoMs])

  /** Troca a marcação da tela e a cópia local pela que o servidor acabou de confirmar. */
  const aplicar = useCallback(
    (m: MarcacaoExibicao) => {
      gravarCopiaLocal(guarda, m)
      decidida.current = true
      setValor({ estado: 'resolvida', marcacao: m })
    },
    [guarda],
  )
  const recarregar = useCallback(async () => {
    try {
      aplicar(await fonte.obter())
      return true
    } catch {
      /* sem leitura nova: fica a marcação que a tela já tem */
      return false
    }
  }, [fonte, aplicar])
  const gravar = useCallback(
    async (corpo: CorpoMarcacaoExibicao) => {
      const gravada = await fonte.gravar(corpo)
      try {
        aplicar(await fonte.obter())
      } catch {
        aplicar(gravada)
      }
    },
    [fonte, aplicar],
  )

  const valor = useMemo<ExibicaoValor>(
    () => ({ ...base, visita, mostrarNestaVisita, gravar, recarregar }),
    [base, visita, mostrarNestaVisita, gravar, recarregar],
  )
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}
