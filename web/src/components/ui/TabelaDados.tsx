import type { ReactNode } from 'react'
import { RegiaoRolavel } from './RegiaoRolavel'
import { TermoDica } from './TermoDica'

export interface ColunaTabela {
  chave: string
  titulo: string
  alinhar?: 'esquerda' | 'direita'
  /** Id do termo em `content/termos.ts`: mostra a dica "O que é P85?" ao lado do título (CA-1, CA-9). */
  termo?: string
}

export type LinhaTabela = Record<string, ReactNode>

export interface TabelaDadosProps {
  /** Vira o `caption` e o rótulo da região rolável. */
  legenda: string
  colunas: readonly ColunaTabela[]
  linhas: readonly LinhaTabela[]
  codigo?: string
  /** Texto exibido quando não há linhas. */
  vazio?: string
  /** Id do texto de apoio visível, ligado à tabela por `aria-describedby`. */
  descritoPor?: string | undefined
}

/**
 * Tabela de dados equivalente a um gráfico. A região rola na horizontal, tem rótulo e
 * `tabindex="0"` (critério 101). Primeira coluna como `th scope="row"`, fixa à esquerda (cabeçalho e linhas) quando a tabela rola.
 */
export function TabelaDados({
  legenda,
  colunas,
  linhas,
  codigo,
  vazio = 'Sem dados.',
  descritoPor,
}: TabelaDadosProps) {
  return (
    <RegiaoRolavel rotulo={`Tabela de ${legenda}`} testid={codigo ? `tabela-${codigo}` : undefined}>
      <table className="w-full border-collapse text-sm" aria-describedby={descritoPor}>
        <caption className="px-3 py-2 text-left text-xs text-texto-2">{legenda}</caption>
        <thead className="bg-superficie-2">
          <tr>
            {colunas.map((c, j) => (
              <th
                key={c.chave}
                scope="col"
                className={`px-3 py-2 font-semibold ${c.alinhar === 'direita' ? 'text-right' : 'text-left'}${j === 0 ? ' sticky left-0 z-10 bg-superficie-2' : ''}`}
              >
                {c.titulo}
                {c.termo && (
                  <span className="ml-1 inline-block align-middle font-normal">
                    <TermoDica id={c.termo} />
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.length === 0 && (
            <tr>
              <td colSpan={colunas.length} className="px-3 py-2 text-texto-2">
                {vazio}
              </td>
            </tr>
          )}
          {linhas.map((l, i) => (
            <tr key={i} className="border-t border-borda">
              {colunas.map((c, j) =>
                j === 0 ? (
                  <th
                    key={c.chave}
                    scope="row"
                    className="sticky left-0 min-w-32 bg-superficie px-3 py-2 text-left font-medium"
                  >
                    {l[c.chave]}
                  </th>
                ) : (
                  <td
                    key={c.chave}
                    className={`min-w-28 px-3 py-2 tabular-nums ${c.alinhar === 'direita' ? 'text-right' : ''}`}
                  >
                    {l[c.chave]}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </RegiaoRolavel>
  )
}
