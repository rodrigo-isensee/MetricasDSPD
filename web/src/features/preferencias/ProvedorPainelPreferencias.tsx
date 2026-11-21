import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  cartaoPorId,
  cartoesDoPainel,
  type CartaoId,
  type PainelComCartoes,
} from '@metricas-dspd/contratos'
import { useLocation } from 'react-router'
import {
  ContextoPreferenciasPainel as Ctx,
  type PreferenciasPainel,
} from '@/components/ui/PreferenciasPainel'
import { usePreferencias } from './ProvedorPreferencias'

type Foco = { tipo: 'mostrar'; id: string } | { tipo: 'id'; id: string }

function focar(f: Foco) {
  // Ao ocultar, o foco vai ao "Mostrar" do marcador; ao mostrar, volta ao título do cartão.
  const seletor = f.tipo === 'mostrar' ? '[data-marcador-mostrar]' : '[data-cartao-titulo]'
  // Sem o marcador na tela (cartão que não o desenha), o foco vai ao h1 em vez de se perder.
  // Ocultou o último da seção: os cartões somem e fica "Mostrar métricas da seção"; o foco vai a esse botão.
  const alvo =
    document.querySelector<HTMLElement>(`[id="${f.id}"] ${seletor}`) ??
    (f.tipo === 'mostrar'
      ? (document.querySelector<HTMLElement>(`[data-secao-cartoes~="${f.id}"]`) ??
        document.querySelector<HTMLElement>('h1'))
      : null)
  alvo?.focus()
}

/** Há ajuste da visita quando a lista efetiva difere do padrão da pessoa. */
const divergeDoPadrao = (lista: readonly CartaoId[], salvos: readonly CartaoId[]) =>
  lista.length !== salvos.length || lista.some((x) => !salvos.includes(x))

/**
 * Preferências de UM painel: recorte efetivo da visita, ocultar/mostrar, anúncio em
 * `aria-live` e gestão de foco. O recorte vale só na renderização (a faixa "Pede atenção", os
 * avisos e o payload nunca dependem dele).
 */
export function ProvedorPainelPreferencias({
  painel,
  children,
}: {
  painel: PainelComCartoes
  children: ReactNode
}) {
  const prefs = usePreferencias()
  const cartoes = useMemo(() => cartoesDoPainel(painel), [painel])
  const lista = prefs.ocultosNaVisita(painel)
  const ocultos = useMemo(() => new Set(lista), [lista])
  const [anuncio, setAnuncio] = useState('')
  const [alvo, setAlvo] = useState<string | null>(null)
  const [mostrouTodas, setMostrouTodas] = useState<{
    visitaAntes: readonly CartaoId[] | null
    codigos: readonly string[]
    padrao: string
  } | null>(null)
  const { hash } = useLocation()
  const foco = useRef<Foco | null>(null)
  const { definirNaVisita, definirSecaoAberta, definirSalvos } = prefs
  const salvos = prefs.ocultosSalvos(painel)

  useEffect(() => {
    const f = foco.current
    if (!f) return
    foco.current = null
    focar(f)
  }, [ocultos])

  // O Desfazer do "Mostrar todas" vale enquanto nada mais mudou: tudo visível e o mesmo padrão da pessoa.
  const podeDesfazer =
    mostrouTodas !== null && lista.length === 0 && mostrouTodas.padrao === salvos.join()

  // Qualquer mudança de recorte por outro caminho solta o Desfazer (ele não volta se a pessoa
  // retornar a "tudo visível") e, se ele estava na tela, o sumiço é anunciado.
  const definir = useCallback(
    (prox: readonly CartaoId[]) => {
      setMostrouTodas(null)
      if (podeDesfazer) setAnuncio('O botão Desfazer saiu porque o recorte mudou.')
      definirNaVisita(painel, prox)
    },
    [definirNaVisita, painel, podeDesfazer],
  )

  // "Ocultar" e "Mostrar" do marcador mudam só o id clicado: no padrão da pessoa (a partir de `salvos`)
  // e, se houver ajuste da visita, no ajuste da visita. Nunca promovem ao padrão o que só a visita escondeu,
  // nem apagam dele o que só a visita mostrou.
  const persistirId = useCallback(
    (id: CartaoId, oculto: boolean) => {
      const com = (base: readonly CartaoId[]) =>
        oculto ? (base.includes(id) ? [...base] : [...base, id]) : base.filter((x) => x !== id)
      setMostrouTodas(null)
      definirSalvos(painel, com(salvos))
      definirNaVisita(painel, divergeDoPadrao(lista, salvos) ? com(lista) : null)
    },
    [definirSalvos, definirNaVisita, painel, lista, salvos],
  )

  const irParaComplementar = useCallback(
    (id: CartaoId) => {
      // Se a pessoa ocultou o cartão, pedir para ir até ele o mostra nesta visita.
      if (ocultos.has(id)) definir(lista.filter((x) => x !== id))
      definirSecaoAberta(painel, true)
      setAlvo(id)
    },
    [ocultos, lista, definir, definirSecaoAberta, painel],
  )

  // Link direto (`/operacional#o5`, vindo do catálogo): abre a seção e leva ao cartão. O hash de uma seção de
  // complementares (`#compl-sust-qualidade`, também o destino do redirecionador da antiga `/sustentacao`) abre a
  // seção e leva ao primeiro cartão dela.
  useEffect(() => {
    const id = hash.slice(1).toLowerCase()
    const c = cartaoPorId(painel, id)
    const secaoDeComplementares = cartoes.some(
      (x) => x.grupo === 'complementar' && `compl-${x.secao}` === id,
    )
    // Sincroniza com a URL (sistema externo): abrir a seção é a reação ao hash.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (c?.grupo === 'complementar') irParaComplementar(id)
    else if (secaoDeComplementares) {
      definirSecaoAberta(painel, true)
      setAlvo(id)
    }
    // Só o hash dispara; `irParaComplementar` muda a cada recorte e reabriria a seção à toa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash, painel])

  const valor = useMemo<PreferenciasPainel>(() => {
    const nucleo = cartoes.filter((c) => c.grupo === 'nucleo')
    const compl = cartoes.filter((c) => c.grupo === 'complementar')
    const total = nucleo.length
    const ocultar = (id: CartaoId) => {
      const c = cartaoPorId(painel, id)
      if (!c || ocultos.has(id)) return
      foco.current = { tipo: 'mostrar', id }
      // O contador é do grupo do cartão: núcleo e complementares nunca se somam.
      // A pesquisa de percepção é um cartão à parte: não entra em nenhum dos dois contadores.
      const doGrupo = c.grupo === 'nucleo' ? nucleo : compl
      const restantes = doGrupo.filter((n) => !ocultos.has(n.id) && n.id !== id).length
      const qual = c.grupo === 'nucleo' ? 'métricas' : 'complementares'
      const resumo =
        c.grupo === 'percepcao'
          ? `${c.codigo} oculta.`
          : `${c.codigo} oculta. ${restantes} de ${doGrupo.length} ${qual} visíveis.`
      setAnuncio(
        prefs.marcadoresOcultas === 'esconder'
          ? `${resumo} Fica assim nas próximas visitas. Use a faixa de métricas ocultas no topo do painel para voltar.`
          : `${resumo} Fica assim nas próximas visitas. Use Mostrar no lugar do cartão para voltar.`,
      )
      persistirId(id, true)
    }
    const mostrar = (id: CartaoId) => definir(lista.filter((x) => x !== id))
    const mostrarNoLugar = (id: CartaoId) => {
      foco.current = { tipo: 'id', id }
      // Limpa o anúncio: ocultar de novo o mesmo cartão repete o texto, e o leitor de tela só
      // relê a região role=status quando o conteúdo muda.
      setAnuncio('')
      persistirId(id, false)
    }
    return {
      painel,
      cartoes,
      ocultos,
      marcadoresVisiveis: prefs.marcadoresOcultas !== 'esconder',
      visiveis: nucleo.filter((c) => !ocultos.has(c.id)).length,
      total,
      complementaresVisiveis: compl.filter((c) => !ocultos.has(c.id)).length,
      complementaresTotal: compl.length,
      tudoOculto: ocultos.size === cartoes.length,
      secaoAberta: prefs.secaoAberta(painel),
      definirSecaoAberta: (aberta) => definirSecaoAberta(painel, aberta),
      alvoComplementar: alvo,
      irParaComplementar,
      alvoAtendido: () => setAlvo(null),
      estaOculto: (id) => ocultos.has(id),
      ocultoNoPadrao: (id) => salvos.includes(id),
      ocultarCartao: ocultar,
      mostrar,
      mostrarNoLugar,
      mostrarVarios: (ids) => definir(lista.filter((x) => !ids.includes(x))),
      alternar: (id, visivel) => (visivel ? mostrar(id) : definir([...ocultos, id])),
      mostrarTodas: () => {
        if (ocultos.size === 0) return
        definir([])
        // Depois do `definir`, que solta o snapshot anterior: este é o novo.
        setMostrouTodas({
          visitaAntes: divergeDoPadrao(lista, salvos) ? [...lista] : null,
          codigos: cartoes.filter((c) => ocultos.has(c.id)).map((c) => c.codigo),
          padrao: salvos.join(),
        })
      },
      podeDesfazerMostrarTodas: podeDesfazer,
      codigosDoMostrarTodas: mostrouTodas?.codigos ?? [],
      desfazerMostrarTodas: () => {
        if (!mostrouTodas) return
        definirNaVisita(painel, mostrouTodas.visitaAntes)
        setMostrouTodas(null)
        setAnuncio(`Voltaram a ficar ocultas: ${mostrouTodas.codigos.join(', ')}.`)
      },
      usarMinhas: () => {
        setMostrouTodas(null)
        definirNaVisita(painel, null)
      },
    }
  }, [
    painel,
    cartoes,
    ocultos,
    lista,
    salvos,
    definir,
    persistirId,
    definirNaVisita,
    definirSecaoAberta,
    prefs,
    alvo,
    irParaComplementar,
    mostrouTodas,
    podeDesfazer,
  ])

  return (
    <Ctx.Provider value={valor}>
      {children}
      {/* Região única e permanente: o texto muda e o leitor de tela anuncia (CA-5). */}
      <div role="status" aria-live="polite" className="sr-only" data-testid="anuncio-preferencias">
        {anuncio}
      </div>
    </Ctx.Provider>
  )
}
