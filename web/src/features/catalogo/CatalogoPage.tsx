import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { TabelaDados } from '@/components/ui'
import { fmtInteiro } from '@/lib/formatar'
import { linhasDoCatalogo } from './linhas'

const GRUPOS = ['Todos', 'Núcleo', 'Complementar'] as const

/**
 * Seção "Catálogo de métricas" da Ajuda (`/ajuda#catalogo`; o antigo `/metricas` redireciona para ela): o catálogo das métricas do briefing, das complementares e da percepção, com a espera invisível em uma linha por nível, com painel, grupo, fonte, status e link para o painel.
 * Dado estático do bundle (sem endpoint, sem dado pessoal). Nenhuma métrica é plotada aqui.
 */
export function SecaoCatalogo() {
  const todas = useMemo(() => linhasDoCatalogo(), [])
  const totalMetricas = new Set(todas.map((l) => l.codigo)).size
  const [grupo, setGrupo] = useState<(typeof GRUPOS)[number]>('Todos')
  const [painel, setPainel] = useState('todos')
  const paineis = [...new Map(todas.map((l) => [l.painel, l.painelRotulo]))]
  const linhas = todas.filter(
    (l) => (grupo === 'Todos' || l.grupo === grupo) && (painel === 'todos' || l.painel === painel),
  )
  return (
    <section
      id="catalogo"
      aria-labelledby="catalogo-titulo"
      tabIndex={-1}
      className="flex flex-col gap-4 outline-none"
    >
      <h2 id="catalogo-titulo" className="text-lg font-bold">
        Catálogo de métricas
      </h2>
      <p className="text-sm text-texto-2">
        Tudo o que existe no DSPD: {fmtInteiro(totalMetricas)} métricas (as do briefing, as
        complementares acrescentadas depois dele e a de percepção, a pesquisa de valor do serviço);
        a espera invisível aparece em uma linha por nível. As complementares ficam na seção "Mais
        métricas" da visão. A coluna "Dados" diz se a métrica já usa dado real ou ainda está sem
        dado real; nenhuma mostra número de exemplo.
      </p>
      <div className="flex flex-wrap items-end gap-4">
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
      <TabelaDados
        codigo="catalogo"
        legenda="Catálogo de métricas: código, nome, painel, grupo, fonte, granularidade e situação dos dados (real ou sem dado real)"
        colunas={[
          { chave: 'c', titulo: 'Código' },
          { chave: 'n', titulo: 'Métrica' },
          { chave: 'p', titulo: 'Painel' },
          { chave: 'g', titulo: 'Grupo' },
          { chave: 'f', titulo: 'Fonte' },
          { chave: 'gr', titulo: 'Granularidade' },
          { chave: 's', titulo: 'Dados' },
          { chave: 'a', titulo: 'Abrir' },
        ]}
        linhas={linhas.map((l) => ({
          c: l.codigo,
          n: l.anotacao ? (
            <>
              {l.nome}
              <span className="block text-xs text-texto-2">{l.anotacao}</span>
            </>
          ) : (
            l.nome
          ),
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
    </section>
  )
}
