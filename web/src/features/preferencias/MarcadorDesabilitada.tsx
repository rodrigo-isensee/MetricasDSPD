import { nomeComCodigo } from '@/content/termos'

/**
 * O marcador sai da tela no clique e o cartão chega depois (monta e carrega): o foco vai ao título do cartão assim que
 * ele existe (WCAG 2.4.3). Desiste em 5 s, e então o foco fica onde o navegador o puser.
 */
export function focarQuandoAparecer(id: string) {
  const achar = () => document.querySelector<HTMLElement>(`[id="${id}"] [data-cartao-titulo]`)
  const observador = new MutationObserver(() => {
    const alvo = achar()
    if (!alvo) return
    observador.disconnect()
    clearTimeout(limite)
    alvo.focus()
  })
  const limite = setTimeout(() => observador.disconnect(), 5000)
  observador.observe(document.body, { childList: true, subtree: true })
}

/**
 * Marcador no lugar da métrica desabilitada para todos (P-122-G = 6a): sem dados, uma linha, com o botão "Mostrar nesta
 * visita" que a monta só até recarregar. Texto provisório: a UX revisa no F7a.
 */
export function MarcadorDesabilitada({
  codigo,
  rotulo,
  className,
  onMostrar,
}: {
  codigo: string
  rotulo: string
  className?: string
  onMostrar: () => void
}) {
  const nome = nomeComCodigo(rotulo, codigo)
  const id = codigo.toLowerCase()
  return (
    <div
      id={id}
      data-testid={`marcador-desabilitada-${codigo}`}
      className={`flex min-h-10 flex-wrap items-center justify-between gap-2 self-start rounded-lg border border-dashed border-borda-controle bg-superficie-2 px-3 py-1 text-sm text-texto lg:col-span-12 [@media(any-pointer:coarse)]:min-h-11 ${className ?? ''}`}
    >
      <h3 className="min-w-0 text-sm font-normal [overflow-wrap:anywhere]">
        {nome} · desabilitada para todos
      </h3>
      <button
        type="button"
        onClick={() => {
          onMostrar()
          focarQuandoAparecer(id)
        }}
        aria-label={`Mostrar nesta visita: ${nome}`}
        className="alvo inline-flex items-center rounded text-acento underline"
      >
        Mostrar nesta visita
      </button>
    </div>
  )
}
