import {
  createContext,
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
}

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
  return useContext(Ctx) ?? { estado: 'resolvida', marcacao: MARCACAO_PADRAO }
}

export interface LugarDoPainel {
  resolvida: boolean
  marcacao: MarcacaoExibicao
  /** Lugar efetivo: a marcação; sem ela, o catálogo (única fonte do lugar). */
  lugar: (id: CartaoId) => Lugar
  /** Habilitada efetiva, para todos (P1): sem marcação, tudo habilitado (P5). */
  habilitada: (id: CartaoId) => boolean
}

export function useLugar(painel: PainelComCartoes): LugarDoPainel {
  return useLugarDe(painel, useExibicao())
}

/** `useLugar` tolerante: sem provedor, o padrão. */
export function useLugarOuPadrao(painel: PainelComCartoes): LugarDoPainel {
  return useLugarDe(painel, useExibicaoOuPadrao())
}

function useLugarDe(painel: PainelComCartoes, { estado, marcacao }: ExibicaoValor): LugarDoPainel {
  return useMemo(
    () => ({
      resolvida: estado === 'resolvida',
      marcacao,
      lugar: (id) => lugarEfetivo(painel, id, marcacao),
      habilitada: (id) => habilitadaEfetiva(painel, id, marcacao),
    }),
    [painel, estado, marcacao],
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
  const [valor, setValor] = useState<ExibicaoValor>(() => {
    const copia = lerCopiaLocal(guarda)
    return copia
      ? { estado: 'resolvida', marcacao: copia }
      : { estado: 'aguardando', marcacao: MARCACAO_PADRAO }
  })
  const decidida = useRef(valor.estado === 'resolvida')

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

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}
