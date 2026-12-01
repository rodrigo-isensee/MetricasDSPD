import { useEffect, useRef, useState } from 'react'
import { fmtData } from '@/lib/formatar'
import { Botao } from './Botao'
import { FaixaMarca } from './FaixaMarca'
import { Icone } from './Icone'

interface Props {
  titulo: string
  /** Pergunta central do painel. */
  pergunta: string
  /** Público e cadência: "Para times · diária e semanal". */
  publico?: string
  /** Data de corte (AAAA-MM-DD). */
  dataCorte?: string | undefined
  /** Fonte de dados do painel; omitida em páginas de texto (Ajuda). */
  fonte?: string
  slug: string
  /** "Compartilhar" (folha nativa) ou "Copiar link desta visão" (padrão: sim; páginas de texto não têm visão para copiar). */
  copiarLink?: boolean
  /** Frescor da fonte (selo, "Atualizado em", "Detalhes da coleta"), abaixo da pergunta central. */
  frescor?: React.ReactNode
  /** Conteúdo extra no cabeçalho (seletor de cadência, recorte). */
  children?: React.ReactNode
  /** Classes do `h1` e da pergunta no lugar das padrão (a aba Capacidade as usa na faixa índigo). */
  classeTitulo?: string
  classePergunta?: string
  /** K-988: com rótulo, título, "Dados até/Fonte", copiar link e pergunta saem na faixa índigo (F1 Operacional; F2 a F5 reaproveitam). */
  rotuloFaixa?: string
}

/**
 * `h1` do painel (recebe o foco ao trocar de rota), pergunta central, "Dados até" e "Copiar link".
 * Se a Clipboard API falhar, mostra o endereço selecionado num campo.
 */
export function CabecalhoPainel({
  titulo,
  pergunta,
  publico,
  dataCorte,
  fonte,
  slug,
  copiarLink = true,
  frescor,
  children,
  classeTitulo,
  classePergunta,
  rotuloFaixa,
}: Props) {
  const [aviso, setAviso] = useState('')
  // Cada cópia bem-sucedida soma 1: um segundo toque dentro dos 5 s reinicia o prazo e reanuncia (K-455).
  const [copias, setCopias] = useState(0)
  const [anuncio, setAnuncio] = useState('')
  const [manual, setManual] = useState<string | null>(null)
  const campo = useRef<HTMLInputElement>(null)
  const botaoCopiar = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!aviso) return undefined
    const t = setTimeout(() => setAviso(''), 5000)
    return () => clearTimeout(t)
  }, [aviso, copias])
  useEffect(() => {
    // A região de status já está montada e vazia; o texto chega depois (um texto que nasce junto com a região
    // pode não ser lido). Limpar o texto a cada cópia e pô-lo 100 ms depois faz o segundo toque ser anunciado de novo.
    if (copias === 0) return undefined
    const t = setTimeout(() => setAnuncio('Link copiado.'), 100)
    return () => clearTimeout(t)
  }, [copias])
  useEffect(() => {
    // iOS: select() não funciona em campo readOnly; foco + setSelectionRange seleciona o endereço.
    if (manual && campo.current) {
      campo.current.focus()
      campo.current.setSelectionRange(0, manual.length)
    }
  }, [manual])

  // "Compartilhar" só no toque (MOB-CA-22): navigator.share existe também em navegadores de desktop.
  const podeCompartilhar =
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    window.matchMedia('(pointer: coarse)').matches

  async function copiar() {
    // O parâmetro oculto `mock` nunca vai no link copiado nem no compartilhado (spec 6.6).
    const alvo = new URL(window.location.href)
    alvo.searchParams.delete('mock')
    const url = alvo.toString()
    if (podeCompartilhar) {
      try {
        await navigator.share({ title: titulo, url })
        setManual(null)
        return
      } catch (erro) {
        // Cancelar a folha nativa não é erro: nada a mostrar (MOB-CA-22).
        if (erro instanceof DOMException && erro.name === 'AbortError') return
        // Outra falha da folha: segue para "Copiar link", como sem `navigator.share`.
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setManual(null)
      setAviso('Link copiado.')
      setAnuncio('')
      setCopias((c) => c + 1)
    } catch {
      setManual(url)
      // Copiou há menos de 5 s e agora falhou: o "Link copiado" anterior não vale mais.
      setAviso('')
      setAnuncio('')
    }
  }

  const naFaixa = rotuloFaixa !== undefined
  const topo = (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1
            tabIndex={-1}
            data-foco-rota
            className={classeTitulo ?? (naFaixa ? 'faixa-marca-h1' : 'text-2xl font-bold')}
          >
            {titulo}
          </h1>
          <p className={naFaixa ? 'faixa-marca-meta min-h-5' : 'min-h-5 text-sm text-texto-2'}>
            {[
              dataCorte ? `Dados até ${fmtData(dataCorte)}` : null,
              fonte ? `Fonte: ${fonte}` : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
        {copiarLink && (
          <div
            role="group"
            aria-label="Ações do painel"
            className="flex flex-wrap items-center gap-2"
          >
            <Botao
              ref={botaoCopiar}
              onClick={() => void copiar()}
              data-testid="copiar-link"
              className="text-xs"
            >
              <Icone nome="link" />
              {aviso ? (
                'Link copiado'
              ) : podeCompartilhar ? (
                'Compartilhar'
              ) : (
                <>
                  Copiar link
                  <span className="sr-only sm:not-sr-only"> desta visão</span>
                </>
              )}
            </Botao>
          </div>
        )}
      </div>
      <p className={classePergunta ?? (naFaixa ? 'faixa-marca-titulo' : 'text-sm text-texto-2')}>
        {pergunta}
        {publico ? ` ${publico}` : ''}
      </p>
    </>
  )

  return (
    <div className="flex flex-col gap-2" data-testid={`painel-${slug}`}>
      {naFaixa ? <FaixaMarca rotulo={rotuloFaixa}>{topo}</FaixaMarca> : topo}
      {frescor}
      <p role="status" className={manual ? 'text-sm' : 'sr-only'}>
        {manual ? 'Não foi possível copiar. Copie o endereço abaixo.' : aviso ? anuncio : ''}
      </p>
      {manual && (
        <div className="flex flex-col gap-2 text-sm">
          <label className="flex flex-col gap-1">
            Copie o endereço desta visão:
            <input
              ref={campo}
              readOnly
              value={manual}
              className="w-full rounded-md border border-borda-controle bg-superficie px-2 py-1"
            />
          </label>
          <Botao
            onClick={() => {
              setManual(null)
              // O campo some com o foco dentro dele: devolve o foco ao botão que o abriu (WCAG 2.4.3).
              botaoCopiar.current?.focus()
            }}
            className="self-start text-xs"
          >
            Fechar
          </Botao>
        </div>
      )}
      {children}
    </div>
  )
}
