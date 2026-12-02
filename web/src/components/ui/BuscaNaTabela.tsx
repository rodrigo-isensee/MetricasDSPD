import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Botao } from './Botao'
import { Icone } from './Icone'

export interface BuscaNaTabelaProps {
  /** Texto digitado (estado do `TabelaDados`). */
  valor: string
  aoMudar: (valor: string) => void
  /** Id da tabela filtrada (`aria-controls`). */
  idTabela: string
  /** Legenda curta: completa o rótulo acessível quando há várias tabelas na página. */
  legenda: string
  /** Linhas que casam com o termo já aplicado, e o total da tabela. */
  encontradas: number
  total: number
  /** Apoio ao lado da contagem (decisão P3, "buscando nas N linhas carregadas de M"). */
  aviso?: string
}

const ATRASO_ANUNCIO_MS = 500

/**
 * Campo de busca de uma tabela (E1.733, P0): filtra enquanto se digita, sem botão "Buscar" e sem rede.
 * O estado é do `TabelaDados`; aqui ficam o rótulo, a contagem, o "Limpar busca" e o anúncio.
 */
export function BuscaNaTabela({
  valor,
  aoMudar,
  idTabela,
  legenda,
  encontradas,
  total,
  aviso,
}: BuscaNaTabelaProps) {
  const campo = useRef<HTMLInputElement>(null)
  const [anuncio, setAnuncio] = useState('')
  const termo = valor.trim()
  // CA-5: anuncia o resultado uma vez por pausa de 500 ms; sem termo não há o que anunciar.
  useEffect(() => {
    if (termo === '') return
    const t = setTimeout(
      () =>
        setAnuncio(
          encontradas === 0
            ? `Nenhuma linha encontrada para '${termo}'`
            : `${encontradas} de ${total} linhas`,
        ),
      ATRASO_ANUNCIO_MS,
    )
    return () => clearTimeout(t)
  }, [termo, encontradas, total])
  const limpar = () => {
    aoMudar('')
    setAnuncio(`Busca limpa, ${total} linhas`)
    campo.current?.focus()
  }
  const aoTeclar = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') e.preventDefault()
    if (e.key === 'Escape' && valor !== '') {
      e.preventDefault()
      limpar()
    }
  }
  return (
    <div className="mb-2 flex flex-wrap items-end gap-3">
      <label className="flex min-w-0 flex-col gap-1 text-sm font-medium max-sm:w-full sm:w-72">
        <span>
          Buscar nesta tabela<span className="sr-only">: {legenda}</span>
        </span>
        <span className="relative block">
          <Icone
            nome="busca"
            aria-hidden="true"
            className="pointer-events-none absolute left-2 top-1/2 size-4 -translate-y-1/2 text-texto-2"
          />
          <input
            ref={campo}
            type="search"
            value={valor}
            onChange={(e) => {
              aoMudar(e.target.value)
              if (e.target.value.trim() === '') setAnuncio('')
            }}
            onKeyDown={aoTeclar}
            autoComplete="off"
            placeholder="Digite para filtrar as linhas"
            aria-controls={idTabela}
            className="alvo w-full rounded-md border border-borda-controle bg-superficie pl-8 pr-2 font-normal [&::-webkit-search-cancel-button]:appearance-none"
          />
        </span>
      </label>
      {valor !== '' && (
        <Botao onClick={limpar} className="alvo">
          Limpar busca
        </Botao>
      )}
      {termo !== '' && (
        <p className="text-sm text-texto-2" data-testid="busca-contagem">
          {encontradas} de {total} linhas
        </p>
      )}
      {aviso && <p className="text-sm text-texto-2">{aviso}</p>}
      <p role="status" className="sr-only" data-testid="busca-anuncio">
        {anuncio}
      </p>
    </div>
  )
}
