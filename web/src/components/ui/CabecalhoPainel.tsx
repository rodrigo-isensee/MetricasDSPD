import { useEffect, useRef, useState } from 'react'
import { fmtData } from '@/lib/formatar'
import { Botao } from './Botao'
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
}: Props) {
  const [aviso, setAviso] = useState('')
  const [manual, setManual] = useState<string | null>(null)
  const campo = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!aviso) return undefined
    const t = setTimeout(() => setAviso(''), 5000)
    return () => clearTimeout(t)
  }, [aviso])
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
    } catch {
      setManual(url)
    }
  }

  return (
    <div className="flex flex-col gap-2" data-testid={`painel-${slug}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 tabIndex={-1} data-foco-rota className="text-2xl font-bold">
            {titulo}
          </h1>
          <p className="min-h-5 text-sm text-texto-2">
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
            <Botao onClick={() => void copiar()} data-testid="copiar-link" className="text-xs">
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
      <p className="text-sm text-texto-2">
        {pergunta}
        {publico ? ` ${publico}` : ''}
      </p>
      {frescor}
      <div role="status" className="sr-only">
        {aviso}
      </div>
      {manual && (
        <div className="flex flex-col gap-2 text-sm">
          <p role="status">Não foi possível copiar. Copie o endereço abaixo.</p>
          <label className="flex flex-col gap-1">
            Copie o endereço desta visão:
            <input
              ref={campo}
              readOnly
              value={manual}
              className="w-full rounded-md border border-borda-controle bg-superficie px-2 py-1"
            />
          </label>
          <Botao onClick={() => setManual(null)} className="self-start text-xs">
            Fechar
          </Botao>
        </div>
      )}
      {children}
    </div>
  )
}
