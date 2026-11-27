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
import { useInRouterContext, useLocation } from 'react-router'
import { z } from 'zod'
import { Botao } from './Botao'
import { cartaoGrande } from './alturasEsqueleto'

/** Chave da memória de "Recolher cartão" no navegador (pedido 097, E5). Só códigos de cartão; nada vai à URL nem ao servidor. */
export const CHAVE_RECOLHIDOS = 'metricas-dspd:recolhidos:v1'
/** Teto de códigos por painel na leitura: o que passar é descartado em silêncio. */
export const TETO_RECOLHIDOS = 100

export const CODIGO_CARTAO = /^[A-Z0-9-]{1,20}$/
const ID_PAINEL = /^[a-z0-9-]{1,30}$/

const memoriaSchema = z.object({
  versao: z.literal(1),
  paineis: z.record(z.string(), z.array(z.unknown())),
})

type Memoria = Record<string, string[]>

/** Lê e valida a memória inteira; JSON quebrado, forma inválida ou armazenamento indisponível = nada recolhido. */
function lerMemoria(): Memoria {
  try {
    const bruto = localStorage.getItem(CHAVE_RECOLHIDOS)
    const lida = memoriaSchema.safeParse(JSON.parse(bruto ?? 'null'))
    if (!lida.success) return {}
    const memoria: Memoria = {}
    for (const [painel, lista] of Object.entries(lida.data.paineis)) {
      const codigos = lista.filter(
        (c): c is string => typeof c === 'string' && CODIGO_CARTAO.test(c),
      )
      if (ID_PAINEL.test(painel) && codigos.length > 0) {
        memoria[painel] = [...new Set(codigos)].slice(0, TETO_RECOLHIDOS)
      }
    }
    return memoria
  } catch {
    return {}
  }
}

/** Grava a escolha de um painel, preservando os demais; lista vazia apaga a entrada do painel. */
function gravarPainel(painel: string, codigos: readonly string[]): void {
  const memoria = lerMemoria()
  const { [painel]: _antigo, ...outros } = memoria
  const proxima: Memoria =
    codigos.length > 0 ? { ...outros, [painel]: codigos.slice(0, TETO_RECOLHIDOS) } : outros
  try {
    if (Object.keys(proxima).length > 0) {
      localStorage.setItem(CHAVE_RECOLHIDOS, JSON.stringify({ versao: 1, paineis: proxima }))
    } else {
      localStorage.removeItem(CHAVE_RECOLHIDOS)
    }
  } catch {
    /* armazenamento indisponível: a escolha vale só para esta visita */
  }
}

interface ValorRecolhidos {
  recolhidos: ReadonlySet<string>
  alternar: (codigo: string) => void
  /** Cartões grandes abertos nesta visita: eles abrem sempre recolhidos e não usam a memória (P-110-41). */
  abertosGrandes: ReadonlySet<string>
  alternarGrande: (codigo: string) => void
  restaurar: () => void
  /** Códigos dos cartões hoje montados na tela (os ocultados por "Ocultar" não contam). */
  montados: ReadonlyMap<string, number>
  registrar: (codigo: string) => () => void
}

const Ctx = createContext<ValorRecolhidos | null>(null)

/** Memória de cartões recolhidos de UM painel (`painel` é o id da página: `resumo`, `operacional`...). */
export function ProvedorRecolhidos({ painel, children }: { painel: string; children: ReactNode }) {
  const [recolhidos, setRecolhidos] = useState<ReadonlySet<string>>(
    () => new Set(lerMemoria()[painel] ?? []),
  )
  const alternar = useCallback(
    (codigo: string) => {
      const proximo = new Set(recolhidos)
      if (!proximo.delete(codigo)) proximo.add(codigo)
      setRecolhidos(proximo)
      gravarPainel(painel, [...proximo])
    },
    [recolhidos, painel],
  )
  const [abertosGrandes, setAbertosGrandes] = useState<ReadonlySet<string>>(new Set())
  const alternarGrande = useCallback((codigo: string) => {
    setAbertosGrandes((atual) => {
      const proximo = new Set(atual)
      if (!proximo.delete(codigo)) proximo.add(codigo)
      return proximo
    })
  }, [])
  const restaurar = useCallback(() => {
    setRecolhidos(new Set())
    gravarPainel(painel, [])
  }, [painel])
  const [montados, setMontados] = useState<ReadonlyMap<string, number>>(new Map())
  const registrar = useCallback((codigo: string) => {
    const soma = (delta: number) =>
      setMontados((m) => {
        const proximo = new Map(m)
        const n = (proximo.get(codigo) ?? 0) + delta
        if (n > 0) proximo.set(codigo, n)
        else proximo.delete(codigo)
        return proximo
      })
    soma(1)
    return () => soma(-1)
  }, [])
  const valor = useMemo(
    () => ({
      recolhidos,
      alternar,
      abertosGrandes,
      alternarGrande,
      restaurar,
      montados,
      registrar,
    }),
    [recolhidos, alternar, abertosGrandes, alternarGrande, restaurar, montados, registrar],
  )
  return (
    <Ctx.Provider value={valor}>
      <AbrirGrandePorAncora />
      {children}
    </Ctx.Provider>
  )
}

/**
 * Chegar por uma ancora (#s1) a um cartao grande, que abre recolhido, abre o cartao e rola ate ele (K-715):
 * o link do Resumo para o prazo por prioridade nao pode cair num "Recolhido." sem o conteudo prometido.
 * Fora de um roteador (testes isolados) nao faz nada.
 */
function AbrirGrandePorAncora() {
  return useInRouterContext() ? <AbrirPorHash /> : null
}

function AbrirPorHash() {
  const { hash, key, pathname, search } = useLocation()
  const v = useContext(Ctx)
  const alternarGrande = v?.alternarGrande
  const codigo = hash.replace(/^#/, '').toUpperCase()
  const alvo = CODIGO_CARTAO.test(codigo) && cartaoGrande(codigo) ? codigo : null
  const montado = alvo !== null && !!v?.montados.has(alvo)
  const jaAberto = alvo !== null && !!v?.abertosGrandes.has(alvo)
  const tratado = useRef<string | null>(null)
  const anterior = useRef<{ destino: string; hash: string } | null>(null)
  useEffect(() => {
    if (!alvo) anterior.current = null // saiu de âncora de cartão grande: a volta a uma é chegada nova
    if (!alvo || !montado) return
    // Três casos (A1): hash diferente do anterior é chegada nova (abre, rola, foca); endereço inteiro igual com
    // nova entrada é clique repetido (reabre); só o search muda com o mesmo hash (filtro ou aba) não reabre,
    // não rola e não tira o foco do controle.
    const destino = pathname + search + hash
    const antes = anterior.current
    const primeiro = tratado.current === null
    const chegadaNova = antes === null || antes.hash !== hash
    const repetido = antes?.destino === destino && tratado.current !== key
    anterior.current = { destino, hash }
    if (tratado.current === key || !(primeiro || chegadaNova || repetido)) {
      tratado.current = key
      return
    }
    tratado.current = key
    if (!jaAberto) alternarGrande?.(alvo)
    // K-749: a mesma âncora clicada de novo (nova entrada, mesmo hash) reabre o cartão e o foco acompanha (WCAG 2.4.3).
    const cartao = document.getElementById(alvo.toLowerCase())
    cartao?.scrollIntoView({ block: 'start' })
    cartao?.querySelector<HTMLElement>('[data-cartao-titulo]')?.focus({ preventScroll: true })
  }, [alvo, montado, jaAberto, key, pathname, search, hash, alternarGrande])
  return null
}

export interface EstadoRecolhido {
  recolhido: boolean
  alternar: () => void
}

/** `null` fora de um provedor: o cartão não mostra o botão (testes isolados, Visão geral). */
export function useRecolhido(codigo: string, ativo = true): EstadoRecolhido | null {
  const v = useContext(Ctx)
  const registrar = v?.registrar
  // Cartão que não recolhe não entra em `montados`: a memória dele não faz o "Restaurar" aparecer.
  useEffect(() => (ativo ? registrar?.(codigo) : undefined), [registrar, codigo, ativo])
  if (!v) return null
  // Cartão grande: abre recolhido a cada carga da página, ignorando a memória do navegador (P-110-41).
  if (cartaoGrande(codigo)) {
    return {
      recolhido: !v.abertosGrandes.has(codigo),
      alternar: () => v.alternarGrande(codigo),
    }
  }
  return { recolhido: v.recolhidos.has(codigo), alternar: () => v.alternar(codigo) }
}

/** "Restaurar cartões recolhidos": só com ao menos um recolhido; expande todos, apaga a memória e leva o foco ao primeiro título (CA-30). */
export function RestaurarRecolhidos() {
  const v = useContext(Ctx)
  const [aviso, setAviso] = useState('')
  if (!v) return null
  // Só conta o que está na tela: código de cartão oculto ou fora do painel não faz o botão aparecer (B2).
  const visiveis = [...v.recolhidos].filter((c) => v.montados.has(c)).length
  const restaurar = () => {
    v.restaurar()
    setAviso('Cartões restaurados.')
    document.querySelector<HTMLElement>('main [data-cartao-titulo]')?.focus()
  }
  // O aviso só vale enquanto nada está recolhido: ao recolher de novo ele some, e a segunda restauração anuncia de novo (B1).
  return (
    <div data-testid="restaurar-recolhidos">
      {visiveis > 0 && <Botao onClick={restaurar}>Restaurar cartões recolhidos</Botao>}
      <p role="status" className="sr-only">
        {v.recolhidos.size === 0 ? aviso : ''}
      </p>
    </div>
  )
}
