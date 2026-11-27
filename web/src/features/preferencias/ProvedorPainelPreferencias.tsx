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
import { nomeComCodigo } from '@/content/termos'
import { usePreferencias } from './ProvedorPreferencias'

type Foco =
  | { tipo: 'mostrar'; id: string; anuncio?: string; escondido?: boolean }
  | { tipo: 'id'; id: string }
  | { tipo: 'visita'; id: string; de?: 'faixa' }
  | { tipo: 'secao'; ids: readonly string[]; cabecalho: HTMLElement | null }

const doDom = (seletor: string) => document.querySelector<HTMLElement>(seletor)

function focar(f: Foco) {
  // Sem o destino na tela, o foco vai ao h1 em vez de se perder no body (WCAG 2.4.3).
  const h1 = () => doDom('h1')
  const titulo = (id: string) => doDom(`[id="${id}"] [data-cartao-titulo]`)
  let alvo: HTMLElement | null
  if (f.tipo === 'mostrar')
    // Ao ocultar, o foco vai ao Mostrar do marcador; se a seção esvaziou, ao Mostrar métricas da seção; com os marcadores
    // escondidos e a seção ainda com cartões, ao "Mostrar todas" da faixa, a saída que o anúncio indica (UX A3 do K-445).
    alvo =
      doDom(`[id="${f.id}"] [data-marcador-mostrar]`) ??
      doDom(`[data-secao-cartoes~="${f.id}"]`) ??
      doDom('[data-testid="faixa-ocultas"] [data-mostrar-todas]') ??
      h1()
  else if (f.tipo === 'id') alvo = titulo(f.id) ?? h1()
  // Mostrar nesta visita: o título do cartão que voltou ou, no Resumo, o rótulo do número (seletor próprio).
  // Na faixa "Pede atenção" o botão vira o link "Ver {código}" do mesmo item: o foco fica nele (K-516).
  else if (f.tipo === 'visita')
    alvo =
      (f.de === 'faixa' ? doDom(`[data-atencao-ver="${f.id}"]`) : null) ??
      titulo(f.id) ??
      doDom(`[data-numero-cartao="${f.id}"]`) ??
      h1()
  else {
    const primeiro = f.ids.map(titulo).find((t) => t !== null) ?? null
    alvo = primeiro ?? (f.cabecalho?.isConnected ? f.cabecalho : null) ?? h1()
  }
  alvo?.focus()
}

/**
 * Frase final do anúncio, com o nome do botão que a pessoa tem na tela para voltar: o do marcador ou o da seção que
 * esvaziou. Com os marcadores escondidos e a seção ainda com cartões, o caminho de volta é a faixa do topo.
 */
function fraseParaVoltar(id: string, escondido: boolean): string {
  const marcador = doDom(`[id="${id}"] [data-marcador-mostrar]`)
  const secao = marcador ? null : doDom(`[data-secao-cartoes~="${id}"]`)?.textContent.trim()
  if (secao) return `Use ${secao} para voltar.`
  if (escondido) return 'Use a faixa de métricas ocultas no topo do painel para voltar.'
  return 'Use Mostrar no lugar do cartão para voltar.'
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
    // O anúncio nomeia o botão que ficou na tela, só conhecido depois da renderização: o texto muda uma vez.
    if (f.tipo === 'mostrar' && f.anuncio)
      setAnuncio(`${f.anuncio} ${fraseParaVoltar(f.id, f.escondido === true)}`)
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

  // O hash `#mais-metricas` (o do índice) só abre a seção, sem alvo: o navegador já rola até ela.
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
    if (id === 'mais-metricas') definirSecaoAberta(painel, true)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    else if (c?.grupo === 'complementar') irParaComplementar(id)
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
      // O contador é do grupo do cartão: núcleo e complementares nunca se somam.
      // A pesquisa de percepção é um cartão à parte: não entra em nenhum dos dois contadores.
      const doGrupo = c.grupo === 'nucleo' ? nucleo : compl
      const restantes = doGrupo.filter((n) => !ocultos.has(n.id) && n.id !== id).length
      const qual = c.grupo === 'nucleo' ? 'métricas' : 'complementares'
      const resumo =
        c.grupo === 'percepcao'
          ? `${nomeComCodigo(c.rotulo, c.codigo)} oculta.`
          : `${nomeComCodigo(c.rotulo, c.codigo)} oculta. ${restantes} de ${doGrupo.length} ${qual} visíveis.`
      const base = `${resumo} Fica assim nas próximas visitas.`
      foco.current = {
        tipo: 'mostrar',
        id,
        anuncio: base,
        escondido: prefs.marcadoresOcultas === 'esconder',
      }
      persistirId(id, true)
    }
    const mostrar = (id: CartaoId) => definir(lista.filter((x) => x !== id))
    // Mostrar nesta visita (clique no botão que sai da tela): o foco tem destino. `alternar` não move o foco.
    const mostrarNestaVisita = (id: CartaoId, de?: 'faixa') => {
      if (ocultos.has(id)) foco.current = de ? { tipo: 'visita', id, de } : { tipo: 'visita', id }
      // Limpa o anúncio: ocultar de novo o mesmo cartão repete o texto, e o leitor de tela só relê quando ele muda.
      // Antes do `mostrar`, que pode pôr o aviso de que o Desfazer saiu.
      setAnuncio('')
      mostrar(id)
    }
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
      mostrar: mostrarNestaVisita,
      mostrarNoLugar,
      mostrarVarios: (ids) => {
        // O cabeçalho da seção continua no DOM depois que o botão sai: guarda-se agora, para o foco cair nele.
        const cabecalho = doDom(`[data-secao-cartoes="${ids.join(' ')}"]`)
          ?.closest('section')
          ?.querySelector<HTMLElement>('[data-cartao-titulo]')
        foco.current = { tipo: 'secao', ids, cabecalho: cabecalho ?? null }
        definir(lista.filter((x) => !ids.includes(x)))
      },
      alternar: (id, visivel) => (visivel ? mostrar(id) : definir([...ocultos, id])),
      mostrarTodas: () => {
        if (ocultos.size === 0) return
        definir([])
        // Depois do `definir`, que solta o snapshot anterior: este é o novo.
        setMostrouTodas({
          visitaAntes: divergeDoPadrao(lista, salvos) ? [...lista] : null,
          codigos: cartoes
            .filter((c) => ocultos.has(c.id))
            .map((c) => nomeComCodigo(c.rotulo, c.codigo)),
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
