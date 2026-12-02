import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { TabelaDados, celula } from '@/components/ui'
import { fmtInteiro } from '@/lib/formatar'
import { useMediaQuery } from '@/lib/useMediaQuery'
import { TITULO_SECAO } from './estilos'
import { linhasDoCatalogo } from './linhas'

const GRUPOS = ['Todos', 'Núcleo', 'Complementar'] as const

/** Abaixo de 640 px (T10) cada métrica vira cartão de lista, no lugar da tabela. */
const CONSULTA_CELULAR = '(max-width: 639px)'

/** Minúsculas e sem acento, para a busca achar "ciclo" em "Tempo de ciclo" e "Previsão" em "previsao". */
const normalizar = (t: string): string =>
  t
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()

/**
 * Seção "Catálogo de métricas" da Ajuda (`/ajuda#catalogo`; o antigo `/metricas` redireciona para ela): o catálogo das métricas do briefing, das complementares e da percepção, com a espera invisível em uma linha por nível, com painel, grupo, fonte, status e link para o painel.
 * Dado estático do bundle (sem endpoint, sem dado pessoal). Nenhuma métrica é plotada aqui.
 */
export function SecaoCatalogo() {
  const todas = useMemo(() => linhasDoCatalogo(), [])
  const totalMetricas = new Set(todas.map((l) => l.codigo)).size
  const [grupo, setGrupo] = useState<(typeof GRUPOS)[number]>('Todos')
  const [painel, setPainel] = useState('todos')
  const [busca, setBusca] = useState('')
  const campoBusca = useRef<HTMLInputElement>(null)
  const celular = useMediaQuery(CONSULTA_CELULAR)
  const termo = normalizar(busca)
  const paineis = [...new Map(todas.map((l) => [l.painel, l.painelRotulo]))]
  const linhas = todas.filter(
    (l) =>
      (grupo === 'Todos' || l.grupo === grupo) &&
      (painel === 'todos' || l.painel === painel) &&
      (termo === '' || normalizar(`${l.nome} ${l.pergunta}`).includes(termo)),
  )
  return (
    <section
      id="catalogo"
      aria-labelledby="catalogo-titulo"
      tabIndex={-1}
      className="flex flex-col gap-4 rounded-lg border border-borda bg-superficie p-4 outline-none"
    >
      <h2 id="catalogo-titulo" className={TITULO_SECAO}>
        Catálogo de métricas
      </h2>
      <p className="max-w-[960px] text-sm text-texto-2">
        Tudo o que existe no DSPD: {fmtInteiro(totalMetricas)} métricas (as do briefing, as
        complementares acrescentadas depois dele e a de percepção, a pesquisa de valor do serviço);
        a espera invisível aparece em uma linha por nível. As complementares ficam na seção "Mais
        métricas" da visão. A coluna "Dados" diz se a métrica já usa dado real ou ainda está sem
        dado real; nenhuma mostra número de exemplo.
      </p>
      <div className="flex flex-wrap items-end gap-4">
        <label className="flex min-w-0 flex-col gap-1 text-sm font-medium max-sm:w-full sm:w-72">
          Buscar por nome ou pergunta
          <input
            ref={campoBusca}
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            autoComplete="off"
            className="alvo rounded-md border border-borda-controle bg-superficie px-2 font-normal"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Painel
          <select
            value={painel}
            onChange={(e) => setPainel(e.target.value)}
            className="alvo rounded-md border border-borda-controle bg-superficie px-2"
          >
            <option value="todos">Todos</option>
            {paineis.map(([id, nome]) => (
              <option key={id} value={id}>
                {nome}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Grupo
          <select
            value={grupo}
            onChange={(e) => setGrupo(e.target.value as (typeof GRUPOS)[number])}
            className="alvo rounded-md border border-borda-controle bg-superficie px-2"
          >
            {GRUPOS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>
        <p className="text-sm text-texto-2" role="status" data-testid="contagem-catalogo">
          {fmtInteiro(linhas.length)} de {fmtInteiro(todas.length)} linhas
        </p>
      </div>
      {linhas.length === 0 ? (
        <div className="flex flex-col items-start gap-2 text-sm" data-testid="catalogo-vazio">
          <p>
            Nenhuma métrica encontrada
            {busca.trim() !== '' ? ` para "${busca.trim()}"` : ' com estes filtros'}. Confira a
            grafia, busque por uma palavra do nome ou da pergunta, ou limpe a busca e os filtros.
          </p>
          <button
            type="button"
            onClick={() => {
              setBusca('')
              setGrupo('Todos')
              setPainel('todos')
              campoBusca.current?.focus()
            }}
            className="alvo rounded-md border border-borda-controle bg-superficie px-3"
          >
            Limpar busca e filtros
          </button>
        </div>
      ) : celular ? (
        <ul
          className="flex flex-col gap-3"
          aria-label="Catálogo de métricas"
          data-testid="catalogo-lista"
        >
          {linhas.map((l) => (
            <li
              key={`${l.codigo}-${l.destino}`}
              className="flex flex-col gap-1 rounded-md border border-borda p-3 text-sm"
              data-testid="catalogo-cartao"
            >
              <p className="font-semibold">
                {l.nome} <span className="font-normal text-texto-2">({l.codigo})</span>
              </p>
              {l.anotacao ? <p className="text-xs text-texto-2">{l.anotacao}</p> : null}
              <p className="text-texto-2">{l.pergunta}</p>
              <p className="text-xs text-texto-2">
                {l.painelRotulo} · {l.grupo} · {l.fonte} · {l.dados}
              </p>
              <Link
                to={l.destino}
                className="alvo inline-flex items-center self-start text-acento underline"
              >
                Ir ao painel{' '}
                <span className="sr-only">
                  de {l.nome}, código {l.codigo}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <TabelaDados
          codigo="catalogo"
          linhasVisiveis={25}
          legenda="Catálogo de métricas: código, nome, pergunta, painel, grupo, fonte, granularidade e situação dos dados (real ou sem dado real)"
          colunas={[
            { chave: 'c', titulo: 'Código', ordenar: 'texto' },
            { chave: 'n', titulo: 'Métrica', ordenar: 'texto' },
            { chave: 'q', titulo: 'Pergunta', ordenar: 'texto' },
            { chave: 'p', titulo: 'Painel', ordenar: 'texto' },
            { chave: 'g', titulo: 'Grupo', ordenar: 'texto' },
            { chave: 'f', titulo: 'Fonte', ordenar: 'texto' },
            { chave: 'gr', titulo: 'Granularidade', ordenar: 'texto' },
            { chave: 's', titulo: 'Dados', ordenar: 'texto' },
            { chave: 'a', titulo: 'Abrir' },
          ]}
          linhas={linhas.map((l) => ({
            c: l.codigo,
            n: celula(
              l.anotacao ? (
                <>
                  <span className="block min-w-[16ch]">{l.nome}</span>
                  <span className="block text-xs text-texto-2">{l.anotacao}</span>
                </>
              ) : (
                <span className="block min-w-[16ch]">{l.nome}</span>
              ),
              l.nome,
            ),
            q: celula(<span className="block min-w-[28ch]">{l.pergunta}</span>, l.pergunta),
            p: l.painelRotulo,
            g: l.grupo,
            f: l.fonte,
            gr: l.granularidade,
            s: l.dados,
            a: (
              <Link to={l.destino} className="alvo inline-flex items-center text-acento underline">
                Ir ao painel{' '}
                <span className="sr-only">
                  de {l.nome}, código {l.codigo}
                </span>
              </Link>
            ),
          }))}
        />
      )}
    </section>
  )
}
