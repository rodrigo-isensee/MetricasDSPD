import { unidadeEmPalavras } from './unidades'

interface Item {
  name?: string | number | undefined
  value?: unknown
  color?: string | undefined
  dataKey?: unknown
}

interface Props {
  active?: boolean | undefined
  payload?: readonly Item[] | undefined
  label?: string | number | undefined
  formatar?: ((v: number, chave: string, rotulo?: string | number) => string) | undefined
  rotuloX?: ((x: string | number) => string) | undefined
  /**
   * Total da coluna das barras empilhadas: única linha em negrito da dica, no lugar do cabeçalho (o rótulo já
   * vai dentro do texto do total), antes dos valores por série.
   */
  total?: ((rotulo: string | number) => string | undefined) | undefined
  /** Unidade dita após o valor de cada linha por série (com `total`). */
  unidade?: string | undefined
  /** Cor da série por chave, para a amostra de cor antes do nome (com `total`). */
  cores?: Readonly<Record<string, string>> | undefined
  /** Frase extra sob os valores (ex.: "Outros: 14 sistemas, 118 chamados. A lista está em Ver como tabela."). */
  nota?: ((rotulo: string | number) => string | undefined) | undefined
  /** Linha "<rótulo>: <valor>" depois das séries (número sobre a coluna, K-605 L6a). */
  depois?: ((rotulo: string | number) => string | undefined) | undefined
}

/**
 * Tooltip do tema: repete os valores em texto (WCAG 1.4.13: dispensável, persistente e legível).
 * Sem `role="status"`: o leitor de tela falaria a cada passagem do ponteiro; a tabela equivalente é a alternativa.
 */
export function TooltipTema({
  active,
  payload,
  label,
  formatar,
  rotuloX,
  total,
  unidade,
  cores,
  nota,
  depois,
}: Props) {
  if (!active || !payload || payload.length === 0) return null
  return (
    <div className="rounded-md border border-borda-controle bg-superficie px-3 py-2 text-xs text-texto shadow-lg">
      {label !== undefined && !total?.(label) && (
        <p className="mb-1 font-semibold">{rotuloX ? rotuloX(label) : String(label)}</p>
      )}
      {label !== undefined && total?.(label) && (
        <p className="mb-1 font-semibold" data-testid="tooltip-total">
          {total(label)}
        </p>
      )}
      <ul className="m-0 list-none p-0">
        {payload
          .filter(
            (p) => p.value !== null && p.value !== undefined && !String(p.dataKey).startsWith('__'),
          )
          .map((p, i) => {
            const v = Array.isArray(p.value) ? undefined : p.value
            return (
              <li key={i} className={cores ? 'flex items-center gap-1.5' : undefined}>
                {cores && cores[String(p.dataKey)] && (
                  <span
                    aria-hidden="true"
                    data-testid="tooltip-amostra"
                    className="inline-block h-3 w-3 shrink-0 rounded-sm"
                    style={{ backgroundColor: cores[String(p.dataKey)] }}
                  />
                )}
                {String(p.name)}:{' '}
                {typeof v === 'number'
                  ? formatar
                    ? formatar(v, String(p.dataKey), label)
                    : String(v)
                  : typeof v === 'string'
                    ? v
                    : ''}
                {unidade && cores?.[String(p.dataKey)] && typeof v === 'number'
                  ? ` ${unidadeEmPalavras(unidade)}`
                  : ''}
              </li>
            )
          })}
        {label !== undefined && depois?.(label) && <li>{depois(label)}</li>}
      </ul>
      {label !== undefined && nota?.(label) && <p className="mt-1 text-texto-2">{nota(label)}</p>}
    </div>
  )
}
