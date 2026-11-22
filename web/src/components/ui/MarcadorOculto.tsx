import clsx from 'clsx'
import { usePreferenciasPainel } from './PreferenciasPainel'

/** Texto depois do nome: o efeito, não o mecanismo. Gravado no padrão da pessoa, ou só o ajuste desta visita. */
const complementoOculta = (noPadrao: boolean) =>
  noPadrao ? '· fica assim nas próximas visitas' : 'só nesta visita'

/**
 * Marcador no lugar do cartão que a pessoa ocultou: mesma posição, uma linha de 40 px (44 px no toque), com o
 * nome, o código e o botão "Mostrar". Mantém o `id` do cartão, para o link continuar chegando ao lugar.
 */
export function MarcadorOculto({
  codigo,
  titulo,
  className,
}: {
  codigo: string
  titulo: string
  /** A classe de posição do cartão (ex.: `lg:col-span-6`): o marcador ocupa o mesmo espaço na grade. */
  className?: string | undefined
}) {
  const prefs = usePreferenciasPainel()
  const id = codigo.toLowerCase()
  return (
    <div
      id={id}
      data-testid={`marcador-oculta-${codigo}`}
      tabIndex={-1}
      className={clsx(
        'flex min-h-10 flex-wrap items-center justify-between gap-2 self-start rounded-lg border border-dashed border-borda-controle bg-superficie-2 px-3 py-1 text-sm text-texto [@media(any-pointer:coarse)]:min-h-11',
        className,
      )}
    >
      <h3 className="min-w-0 text-sm font-normal [overflow-wrap:anywhere]">
        {titulo} ({codigo}) · oculta{' '}
        {complementoOculta(prefs?.ocultoNoPadrao(codigo.toLowerCase()) ?? false)}
      </h3>
      <button
        type="button"
        data-marcador-mostrar
        onClick={() => prefs?.mostrarNoLugar(id)}
        aria-label={`Mostrar ${codigo}: ${titulo}`}
        className="alvo inline-flex items-center rounded text-acento underline [@media(any-pointer:coarse)]:min-h-11 [@media(any-pointer:coarse)]:min-w-11"
      >
        Mostrar
      </button>
    </div>
  )
}
