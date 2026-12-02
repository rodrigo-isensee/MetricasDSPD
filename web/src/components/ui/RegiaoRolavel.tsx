import type { ReactNode, UIEvent } from 'react'

/**
 * Altura de legenda (2 rem: `text-xs` com linha de 1 rem mais `py-2`) + cabeçalho (2,25 rem) + `n` linhas (2,25 rem + 1 px de borda cada): `text-sm` tem 1,25 rem de
 * linha e as células têm `py-2`. A legenda rola junto; o cabeçalho fica fixo (`sticky top-0`).
 */
export const alturaParaLinhas = (n: number) => `calc(4.25rem + ${n} * (2.25rem + 1px))`

/**
 * Região com rolagem horizontal: rótulo, foco por teclado e sombra de borda quando há mais conteúdo.
 * `relative` é necessário: o texto `sr-only` (absolute) dentro da tabela só é recortado pelo overflow
 * se a região for seu bloco contêiner; sem isso ele alarga a página (MC-001).
 * `vertical`: tabela longa, com altura máxima e rolagem interna (cabeçalho fixo na tabela; K-625).
 * `linhasVisiveis` (K-651): em vez da altura padrão, a região mostra esse número de linhas e rola o resto.
 */
export function RegiaoRolavel({
  rotulo,
  testid,
  vertical = false,
  linhasVisiveis,
  alturaMaxima,
  onScroll,
  children,
}: {
  rotulo: string
  testid?: string | undefined
  vertical?: boolean
  linhasVisiveis?: number | undefined
  /** Altura própria (CSS) no lugar da calculada por `alturaParaLinhas`, para quem tem linha e cabeçalho de outro tamanho (mapa, K-722). */
  alturaMaxima?: string | undefined
  /** Só para quem desenha as linhas sob demanda (K-722); a região em si não faz nada com a rolagem. */
  onScroll?: ((e: UIEvent<HTMLDivElement>) => void) | undefined
  children: ReactNode
}) {
  const porLinhas = vertical && linhasVisiveis !== undefined
  return (
    <div
      role="region"
      aria-label={`${rotulo}, role para os lados${vertical ? ' e para baixo' : ''}`}
      tabIndex={0}
      className={`rolagem-sombra relative isolate max-w-full overflow-x-auto rounded-md border border-borda${vertical ? (porLinhas ? ' overflow-y-auto' : ' max-h-[min(28rem,70vh)] overflow-y-auto') : ''}`}
      style={
        porLinhas ? { maxHeight: alturaMaxima ?? alturaParaLinhas(linhasVisiveis) } : undefined
      }
      onScroll={onScroll}
      data-testid={testid}
      data-vertical={vertical || undefined}
      data-linhas-visiveis={porLinhas ? linhasVisiveis : undefined}
    >
      {children}
    </div>
  )
}
