import { useId } from 'react'

/** Quantas linhas a tabela abre mostrando (CA-3). */
export const LINHAS_PADRAO = 10
/** Acima disto a tabela ganha o seletor; com 5 ou menos ele some (CA-2). */
export const LINHAS_MINIMO_SELETOR = 5
export const OPCOES_LINHAS = [5, 10, 25, 50] as const

/** "Todas" é o valor `0` do seletor. */
export const TODAS = 0

export interface SeletorLinhasProps {
  escolha: number
  total: number
  aoEscolher: (n: number) => void
  /** Unidade no plural do rodapé "Mostrando 10 de 24 <unidade>"; padrão "itens". */
  unidade?: string
  /** Id do texto do rodapé, para o `aria-describedby` da tabela. */
  idTexto: string
  /** Id da tabela que o seletor controla (`aria-controls`). */
  idTabela: string
  /** Sufixo visual do rodapé, "ordem padrão"; o anúncio da ordem é da região `aria-live` da tabela. */
  ordem?: string | undefined
  codigo?: string | undefined
}

/** Seletor "Linhas visíveis" e rodapé "Mostrando N de T" da tabela comum (pedido 114, L1). */
export function SeletorLinhas({
  escolha,
  total,
  aoEscolher,
  unidade = 'itens',
  idTexto,
  idTabela,
  ordem,
  codigo,
}: SeletorLinhasProps) {
  const id = useId()
  const mostradas = escolha === TODAS ? total : Math.min(escolha, total)
  return (
    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-texto-2">
      <p id={idTexto} role="status" data-testid={codigo ? `contagem-linhas-${codigo}` : undefined}>
        Mostrando {mostradas} de {total} {unidade}
        {ordem && <span aria-hidden="true"> · {ordem}</span>}
      </p>
      <div className="flex items-center gap-2">
        <label htmlFor={id} className="font-medium">
          Linhas visíveis
        </label>
        <select
          id={id}
          aria-controls={idTabela}
          value={escolha}
          onChange={(e) => aoEscolher(Number(e.target.value))}
          className="alvo rounded-md border border-borda-controle bg-superficie px-2 py-1 text-texto"
          data-testid={codigo ? `linhas-visiveis-${codigo}` : undefined}
        >
          {OPCOES_LINHAS.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
          <option value={TODAS}>Todas ({total})</option>
        </select>
      </div>
    </div>
  )
}
