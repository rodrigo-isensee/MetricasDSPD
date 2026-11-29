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
  PAINEIS_COM_CARTOES,
  PREFERENCIAS_PADRAO,
  cartoesDoPainel,
  type CartaoId,
  type PainelComCartoes,
  type PreferenciasMetricas,
} from '@metricas-dspd/contratos'
import { nomeComCodigo } from '@/content/termos'
import { ocultosValidos, type FontePreferencias, type MarcadoresOcultas } from './fonte'

type ResultadoSalvar = 'salvo' | 'erro'
export type EstadoSalvar = 'ocioso' | 'salvo' | 'erro'

export interface PreferenciasValor {
  /** false até a primeira leitura da fonte: os painéis esperam para não piscar com o recorte errado. */
  pronto: boolean
  origem: FontePreferencias['origem']
  estadoSalvar: EstadoSalvar
  /** Ocultos do perfil (o padrão pessoal). */
  ocultosSalvos: (painel: PainelComCartoes) => readonly CartaoId[]
  /** Ocultos na visita atual: o ajuste feito no painel, ou o perfil se não houve ajuste. */
  ocultosNaVisita: (painel: PainelComCartoes) => readonly CartaoId[]
  /** Marcadores das métricas ocultas nos painéis (K-445): `mostrar` por padrão. */
  marcadoresOcultas: MarcadoresOcultas
  definirMarcadoresOcultas: (m: MarcadoresOcultas) => void
  definirSalvos: (painel: PainelComCartoes, ocultos: readonly CartaoId[]) => void
  restaurarPadrao: () => void
  /** Há um "Restaurar padrão" para desfazer (sem prazo; sai quando a pessoa muda o perfil, a visita ou a seção aberta). */
  podeDesfazerRestaurar: boolean
  /** Códigos das métricas que o "Restaurar padrão" devolveu, para o botão Desfazer nomear o que volta a ficar oculto. */
  codigosRestaurados: readonly string[]
  desfazerRestaurarPadrao: () => void
  /** `null` volta ao perfil ("Usar minhas preferências"); lista vazia = "Mostrar todas". */
  definirNaVisita: (painel: PainelComCartoes, ocultos: readonly CartaoId[] | null) => void
  /** Aviso da migração da v1 (P-122-F): a pessoa tinha ocultado algo neste navegador e ainda não fechou o aviso. */
  avisoMigracao: boolean
  dispensarAvisoMigracao: () => void
  /** Seção "Mais métricas deste painel" aberta na visita (fechada por padrão; vale na sessão, não no perfil). */
  secaoAberta: (painel: PainelComCartoes) => boolean
  definirSecaoAberta: (painel: PainelComCartoes, aberta: boolean) => void
}

const Ctx = createContext<PreferenciasValor | null>(null)

export function usePreferencias(): PreferenciasValor {
  const v = useContext(Ctx)
  if (!v) throw new Error('usePreferencias fora do ProvedorPreferencias')
  return v
}

/** Alguma métrica ocultada na v1 guardada no navegador (o que o aviso da migração conta). */
const v1TinhaOcultas = (p: PreferenciasMetricas) =>
  Object.values(p.paineis).some((x) => x.ocultar.length > 0)

/**
 * Estado das preferências no navegador. Pedido 122 (F1b, P-122-F): a v1 guardada no navegador NÃO decide mais o
 * que fica habilitado (quem decide é a exibição para todos, `features/exibicao`): é lida só para o aviso da
 * migração e nunca é apagada nem regravada aqui. O ajuste feito na tela vale na sessão (memória), sem tocar na v1.
 * Nada aqui chega a cálculo, alerta ou aviso.
 */
export function ProvedorPreferencias({
  fonte,
  children,
}: {
  fonte: FontePreferencias
  children: ReactNode
}) {
  const [prefs, setPrefs] = useState<PreferenciasMetricas>(PREFERENCIAS_PADRAO)
  const [marcadores, setMarcadores] = useState<MarcadoresOcultas>('mostrar')
  const [pronto, setPronto] = useState(false)
  const [avisoMigracao, setAvisoMigracao] = useState(false)
  const [estadoSalvar, setEstadoSalvar] = useState<EstadoSalvar>('ocioso')
  const [visita, setVisita] = useState<Partial<Record<PainelComCartoes, readonly CartaoId[]>>>({})
  const [abertas, setAbertas] = useState<Partial<Record<PainelComCartoes, boolean>>>({})
  const [restauracao, setRestauracao] = useState<{
    paineis: PreferenciasMetricas['paineis']
    visita: Partial<Record<PainelComCartoes, readonly CartaoId[]>>
    abertas: Partial<Record<PainelComCartoes, boolean>>
    codigos: readonly string[]
    marcadores: MarcadoresOcultas
  } | null>(null)
  const atual = useRef(prefs)

  useEffect(() => {
    let vivo = true
    const lerMarcadores = (): Promise<MarcadoresOcultas> =>
      (fonte.obterMarcadores?.() ?? Promise.resolve<MarcadoresOcultas>('mostrar')).catch(
        () => 'mostrar',
      )
    const lerVisto = (): Promise<boolean> =>
      (fonte.avisoMigracaoVisto?.() ?? Promise.resolve(false)).catch(() => false)
    void Promise.all([
      fonte.obter().catch(() => PREFERENCIAS_PADRAO),
      lerMarcadores(),
      lerVisto(),
    ]).then(([v1, m, visto]) => {
      if (!vivo) return
      // A v1 só acende o aviso: o recorte parte do padrão (tudo habilitado), como a marcação para todos.
      setAvisoMigracao(!visto && v1TinhaOcultas(v1))
      setMarcadores(m)
      setPronto(true)
    })
    return () => {
      vivo = false
    }
  }, [fonte])

  const gravar = useCallback((paineis: PreferenciasMetricas['paineis']) => {
    const prox: PreferenciasMetricas = {
      versao: 1,
      paineis,
      atualizadoEm: new Date().toISOString(),
    }
    // F1b: o ajuste vale na sessão; a v1 guardada fica intacta (a volta de versão ainda a lê).
    atual.current = prox
    setPrefs(prox)
    return Promise.resolve<ResultadoSalvar>('salvo')
  }, [])

  // A escolha fica na tela mesmo se salvar falhar, como as demais.
  const gravarMarcadores = useCallback(
    (m: MarcadoresOcultas) => {
      setMarcadores(m)
      return (fonte.salvarMarcadores?.(m) ?? Promise.resolve()).then(
        (): ResultadoSalvar => 'salvo',
        (): ResultadoSalvar => 'erro',
      )
    },
    [fonte],
  )

  // Uma ou mais gravações juntas: o estado final prioriza a falha, para o salvo de uma não apagar o aviso da outra.
  const concluir = useCallback((gravacoes: Promise<ResultadoSalvar>[]) => {
    void Promise.all(gravacoes).then((rs) =>
      setEstadoSalvar(rs.includes('erro') ? 'erro' : 'salvo'),
    )
  }, [])

  const valor = useMemo<PreferenciasValor>(() => {
    const salvos = (p: PainelComCartoes) => ocultosValidos(p, prefs.paineis[p]?.ocultar)
    return {
      pronto,
      origem: fonte.origem,
      estadoSalvar,
      marcadoresOcultas: marcadores,
      definirMarcadoresOcultas: (m) => concluir([gravarMarcadores(m)]),
      avisoMigracao,
      dispensarAvisoMigracao: () => {
        setAvisoMigracao(false)
        void (fonte.marcarAvisoMigracaoVisto?.() ?? Promise.resolve()).catch(() => undefined)
      },
      ocultosSalvos: salvos,
      ocultosNaVisita: (p) => visita[p] ?? salvos(p),
      definirSalvos: (p, ocultos) => {
        // Uma edição nova do perfil torna o desfazer antigo obsoleto: ele apagaria a edição.
        setRestauracao(null)
        concluir([
          gravar({ ...atual.current.paineis, [p]: { ocultar: ocultosValidos(p, ocultos) } }),
        ])
      },
      // "Mostrar tudo" inclui os complementares: a seção abre na visita (D-4), sem entrar no perfil.
      restaurarPadrao: () => {
        setRestauracao({
          paineis: atual.current.paineis,
          visita,
          abertas,
          marcadores,
          // Nomeia o que o Desfazer devolve: o que estava oculto na sessão e o ajuste da visita (ambos voltam).
          codigos: PAINEIS_COM_CARTOES.flatMap((p) => {
            const voltam = [...salvos(p), ...(visita[p] ?? [])]
            return cartoesDoPainel(p)
              .filter((c) => voltam.includes(c.id))
              .map((c) => nomeComCodigo(c.rotulo, c.codigo))
          }),
        })
        // K-518: o padrão também mostra os marcadores dos cartões ocultos; o Desfazer devolve a escolha de antes.
        concluir([gravar({}), ...(marcadores !== 'mostrar' ? [gravarMarcadores('mostrar')] : [])])
        setVisita({})
        setAbertas(Object.fromEntries(PAINEIS_COM_CARTOES.map((p) => [p, true])))
      },
      podeDesfazerRestaurar: restauracao !== null,
      codigosRestaurados: restauracao?.codigos ?? [],
      desfazerRestaurarPadrao: () => {
        if (!restauracao) return
        concluir([
          gravar(restauracao.paineis),
          ...(restauracao.marcadores !== marcadores
            ? [gravarMarcadores(restauracao.marcadores)]
            : []),
        ])
        setVisita(restauracao.visita)
        setAbertas(restauracao.abertas)
        setRestauracao(null)
      },
      secaoAberta: (p) => abertas[p] ?? false,
      definirSecaoAberta: (p, aberta) => {
        // Só uma mudança real invalida o Desfazer: reafirmar o valor atual não apaga nada.
        if ((abertas[p] ?? false) === aberta) return
        // Mudança feita depois do Restaurar: o Desfazer devolveria o estado velho por cima dela.
        setRestauracao(null)
        setAbertas((a) => ({ ...a, [p]: aberta }))
      },
      definirNaVisita: (p, ocultos) => {
        setRestauracao(null)
        setVisita((v) => {
          const prox = Object.fromEntries(Object.entries(v).filter(([k]) => k !== p))
          if (ocultos !== null) prox[p] = ocultosValidos(p, ocultos)
          return prox
        })
      },
    }
  }, [
    prefs,
    marcadores,
    pronto,
    avisoMigracao,
    estadoSalvar,
    visita,
    abertas,
    restauracao,
    fonte,
    gravar,
    gravarMarcadores,
    concluir,
  ])

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}
