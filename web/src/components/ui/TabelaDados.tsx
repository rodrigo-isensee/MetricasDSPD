import { useId, type ReactNode } from 'react'
import { ContextoNota, NotaAmostraTabela, useNotaDaTabela } from './NotaAmostraTabela'
import { RodapeExpandir, useCorteDeLinhas } from './ExpandirLinhas'
import { LINHAS_TABELA_LONGA, useMarcarCartaoLargo } from './CartaoLargo'
import { RegiaoRolavel } from './RegiaoRolavel'
import { TermoDica } from './TermoDica'

export interface ColunaTabela {
  chave: string
  titulo: string
  alinhar?: 'esquerda' | 'direita'
  /** Id do termo em `content/termos.ts`: mostra a dica "O que é P85?" ao lado do título (CA-1, CA-9). */
  termo?: string
}

export { LINHAS_TABELA_LONGA }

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
  /** Corta a exibição neste número de linhas, com "Expandir"; sem ele, mostra todas (séries e matrizes). */
  limite?: number
  /** K-651: número de linhas visíveis; havendo mais, a região rola por dentro (cabeçalho fixo). Sem ele vale a altura padrão. */
  linhasVisiveis?: number
  /** Unidade no plural do texto "Mostrando 5 de 24 <unidade>"; padrão "itens". */
  unidade?: string
  /** Sufixo do testid do botão quando o cartão tem mais de uma região cortável. */
  regiao?: string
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
  limite,
  linhasVisiveis,
  unidade,
  regiao,
}: TabelaDadosProps) {
  const idTabela = useId()
  const idTexto = useId()
  const idNota = useId()
  const { registro, temNota } = useNotaDaTabela()
  const corte = useCorteDeLinhas(linhas.length, limite)
  const visiveis = limite === undefined ? linhas : linhas.slice(0, corte.quantas)
  const cortada = limite !== undefined && corte.cortavel
  // A rolagem interna vale para as linhas desenhadas; a largura do cartão, para o total (igual ao expandir e nos dois modos).
  const longa = visiveis.length > (linhasVisiveis ?? LINHAS_TABELA_LONGA)
  useMarcarCartaoLargo(linhas.length)
  const descrito = [descritoPor, cortada ? idTexto : undefined, temNota ? idNota : undefined]
    .filter(Boolean)
    .join(' ')
  return (
    <ContextoNota.Provider value={registro}>
      <RegiaoRolavel
        rotulo={`Tabela de ${legenda}`}
        testid={codigo ? `tabela-${codigo}` : undefined}
        vertical={longa}
        linhasVisiveis={linhasVisiveis}
      >
        <table
          id={idTabela}
          className="w-full border-collapse text-sm"
          aria-describedby={descrito || undefined}
        >
          <caption className="px-3 py-2 text-left text-xs text-texto-2">{legenda}</caption>
          <thead>
            <tr>
              {colunas.map((c, j) => (
                <th
                  key={c.chave}
                  scope="col"
                  className={`bg-superficie-2 px-3 py-2 font-semibold ${c.alinhar === 'direita' ? 'text-right' : 'text-left'}${j === 0 ? ' sticky left-0 top-0 z-20' : ' sticky top-0 z-10'}`}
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
            {visiveis.map((l, i) => (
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
      {temNota && <NotaAmostraTabela id={idNota} />}
      {cortada && (
        <RodapeExpandir
          total={linhas.length}
          limite={limite}
          expandido={corte.expandido}
          aoAlternar={corte.alternar}
          idRegiao={idTabela}
          idTexto={idTexto}
          legenda={legenda}
          {...(codigo ? { codigo } : {})}
          {...(unidade ? { unidade } : {})}
          {...(regiao ? { regiao } : {})}
        />
      )}
    </ContextoNota.Provider>
  )
}
