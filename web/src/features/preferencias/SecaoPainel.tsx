import { useRef, type ReactNode } from 'react'
import { Botao } from '@/components/ui/Botao'
import { Secao } from '@/components/ui/Secao'
import { usePreferenciasPainel } from '@/components/ui/PreferenciasPainel'
import { useGradeSemVazios } from '@/components/ui/useGradeSemVazios'

/**
 * `Secao` que conhece o recorte: com todos os cartões dela ocultos mostra a orientação para voltar;
 * com o painel inteiro oculto some (o estado vazio é do painel). Sem `titulo`, é só o grupo de cartões.
 */
export function SecaoPainel({
  cartoes,
  titulo,
  children,
  ...resto
}: {
  cartoes: readonly string[]
  titulo?: string
  pergunta?: string
  id?: string
  children: ReactNode
}) {
  const p = usePreferenciasPainel()
  const grade = useRef<HTMLDivElement>(null)
  useGradeSemVazios(grade)
  if (p?.tudoOculto) return null
  const vazia = !!p && cartoes.every((c) => p.estaOculto(c))
  const corpo = vazia ? (
    <div
      className="flex flex-wrap items-center gap-3 text-sm lg:col-span-12"
      data-testid="secao-oculta"
    >
      <p>Todas as métricas desta seção estão ocultas.</p>
      <Botao
        className="[@media(any-pointer:coarse)]:min-h-11 [@media(any-pointer:coarse)]:min-w-11"
        aria-label={titulo ? `Mostrar métricas da seção ${titulo}` : undefined}
        data-secao-cartoes={cartoes.join(' ')}
        onClick={() => p.mostrarVarios(cartoes)}
      >
        {titulo ? 'Mostrar métricas da seção' : 'Mostrar métricas'}
      </Botao>
    </div>
  ) : (
    children
  )
  if (!titulo)
    return (
      <div ref={grade} className="grade-sem-vazios grid grid-cols-1 gap-4 lg:grid-cols-12">
        {corpo}
      </div>
    )
  // F1b: N de M visíveis no título da seção, em texto, só quando algo dela está oculto.
  const naSecao = p ? cartoes.filter((c) => !p.estaOculto(c)).length : cartoes.length
  const resumo =
    p && naSecao < cartoes.length ? `${naSecao} de ${cartoes.length} visíveis` : undefined
  return (
    <Secao titulo={titulo} {...(resumo ? { resumo } : {})} {...resto}>
      {corpo}
    </Secao>
  )
}
