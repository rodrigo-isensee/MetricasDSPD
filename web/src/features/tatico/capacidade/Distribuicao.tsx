import {
  CATEGORIAS_SEM_HORAS_BUSINESSMAP,
  type CategoriaCapacidade,
  type InvestimentoCapacidade,
} from '@metricas-dspd/contratos'
import { useState } from 'react'
import { AlternarTabela, Secao } from '@/components/ui'
import type { ModoVisual } from '@/components/ui/ModoTabela'
import { BarraCelula } from '@/components/ui/BarraCelula'
import { fmtNumero, fmtPct } from '@/lib/formatar'
import { fmtHoras } from '@/features/apontamento/formatar'
import {
  COR_CATEGORIA,
  DISTRIBUICAO as T,
  LEGENDA_ADMINISTRATIVO,
  ROTULO_CATEGORIA,
  SEM_HORAS_SUSTENTACAO,
} from './textos'

type Categoria = InvestimentoCapacidade['categorias'][number]

const NAO_CLASSIFICADO = 'nao-classificado'

const semHoras = (id: string) =>
  (CATEGORIAS_SEM_HORAS_BUSINESSMAP as readonly string[]).includes(id)

/** Não classificado sempre por último, sem reordenar as demais (o front não calcula nada). Categoria sem horas nunca vira faixa nem %. */
const ordenar = (cs: Categoria[]): Categoria[] => {
  const comHoras = cs.filter((c) => !semHoras(c.categoria))
  return [
    ...comHoras.filter((c) => c.categoria !== NAO_CLASSIFICADO),
    ...comHoras.filter((c) => c.categoria === NAO_CLASSIFICADO),
  ]
}

/** A nota da Sustentação entra logo depois do Regulatório, achado pelo id (não por posição fixa); sem Regulatório no DTO, abre a lista. */
const ANTES_DA_NOTA = 'regulatorio'

const rotulo = (c: Categoria) => ROTULO_CATEGORIA[c.categoria]

/** Linha sem horas (Sustentação): sempre presente, sem barra, sem % e sem horas, só o texto da fonte. */
function LinhaSemHoras({ id }: { id: CategoriaCapacidade }) {
  return (
    <tr data-testid="linha-sem-horas">
      <th scope="row" className="text-left font-normal">
        {ROTULO_CATEGORIA[id]}
        <span className="block text-xs text-texto-2">{SEM_HORAS_SUSTENTACAO}</span>
      </th>
      <td>—</td>
      <td>—</td>
      <td>—</td>
    </tr>
  )
}

/** Limiar do protótipo: abaixo de 0,5 p.p. (em módulo) a variação é "estável" (═). */
const LIMIAR_PP = 0.5

const pp = (c: Categoria) =>
  c.variacaoPp === null
    ? T.semBase
    : `${c.variacaoPp >= LIMIAR_PP ? '+' : ''}${fmtNumero(c.variacaoPp, 1)} p.p.`

const seta = (v: number) => (v >= LIMIAR_PP ? '▲' : v <= -LIMIAR_PP ? '▼' : '═')

/** Escala do trilho do protótipo (bar com max 50): 50% enche o trilho. */
const ESCALA_TRILHO = 50
const larguraTrilho = (pct: number | null) =>
  `${Math.max(0, Math.min(100, ((pct ?? 0) / ESCALA_TRILHO) * 100))}%`

/** Linha do bloco visual: nome, trilho de 9 px com o %, e "x h · ▲ p.p. vs. base" (o front não calcula nada). */
function LinhaBarra({ c }: { c: Categoria }) {
  return (
    <div data-testid="linha-barra" className="flex flex-col gap-0.5">
      <div className="grid grid-cols-[minmax(120px,1fr)_minmax(60px,1.3fr)_85px] items-center gap-2.5 text-xs">
        <span>{rotulo(c)}</span>
        <div className="h-[9px] overflow-hidden rounded-full bg-borda" aria-hidden="true">
          <div
            className="h-full rounded-full"
            data-testid="trilho-preenchimento"
            style={{ width: larguraTrilho(c.pct), background: COR_CATEGORIA[c.categoria] }}
          />
        </div>
        <span className="text-right tabular-nums">{c.pct === null ? '—' : fmtPct(c.pct, 1)}</span>
      </div>
      <div className="text-right text-xs tabular-nums text-texto-2">
        {fmtHoras(c.segundos)} ·{' '}
        {c.variacaoPp === null ? (
          <span>{T.semBase}</span>
        ) : (
          <span>
            {seta(c.variacaoPp)} {pp(c)} {T.vsBase}
          </span>
        )}
      </div>
      {c.categoria === 'administrativo' && (
        <span className="text-xs text-texto-2" data-testid="legenda-administrativo">
          {LEGENDA_ADMINISTRATIVO}
        </span>
      )}
      {c.amostraPequena && <span className="text-xs text-alerta">{T.amostra(c.apontamentos)}</span>}
    </div>
  )
}

/** Barra empilhada de 100% e uma linha por categoria; a tabela equivalente (mesmos números do DTO) fica em "Ver como tabela". */
export function Distribuicao({ investimento }: { investimento: InvestimentoCapacidade }) {
  const [modo, setModo] = useState<ModoVisual>('grafico')
  const categorias = ordenar(investimento.categorias)
  const maximo = categorias.reduce((m, c) => Math.max(m, c.pct ?? 0), 0)
  const visuais = categorias.filter((c) => c.categoria !== NAO_CLASSIFICADO)
  const corteNota = visuais.findIndex((c) => c.categoria === ANTES_DA_NOTA) + 1
  const linhasVisuais = visuais.map((c) => <LinhaBarra key={c.categoria} c={c} />)
  const linha = (c: Categoria) => (
    <tr key={c.categoria} data-testid="linha-categoria">
      <th scope="row" className="text-left font-normal">
        {rotulo(c)}
        {c.categoria === 'administrativo' && (
          <span className="block text-xs text-texto-2" data-testid="legenda-administrativo">
            {LEGENDA_ADMINISTRATIVO}
          </span>
        )}
        {c.amostraPequena && (
          <span className="block text-xs text-alerta">{T.amostra(c.apontamentos)}</span>
        )}
      </th>
      <td>
        {c.pct === null ? (
          '—'
        ) : (
          <BarraCelula valor={c.pct} maximo={maximo}>
            {fmtPct(c.pct, 1)}
          </BarraCelula>
        )}
      </td>
      <td>{fmtHoras(c.segundos)}</td>
      <td>{pp(c)}</td>
    </tr>
  )
  return (
    <Secao id="distribuicao" titulo={T.titulo}>
      <div className="col-span-full flex flex-col gap-3" data-testid="distribuicao-capacidade">
        <p className="text-sm text-texto-2">{T.legenda}</p>
        <div className="flex justify-end">
          <AlternarTabela
            modo={modo}
            onAlternar={() => setModo(modo === 'tabela' ? 'grafico' : 'tabela')}
          />
        </div>
        {modo === 'grafico' ? (
          <>
            <div
              role="img"
              aria-label={T.barra}
              className="flex h-[22px] w-full overflow-hidden rounded-md bg-borda"
            >
              {categorias.map((c) => (
                <span
                  key={c.categoria}
                  data-testid="faixa-categoria"
                  className="h-full"
                  style={{ width: `${c.pct ?? 0}%`, background: COR_CATEGORIA[c.categoria] }}
                />
              ))}
            </div>
            <div className="grid gap-3">
              {linhasVisuais.slice(0, corteNota)}
              {CATEGORIAS_SEM_HORAS_BUSINESSMAP.map((id) => (
                <p key={id} className="text-xs text-texto-2" data-testid="nota-sem-horas">
                  {SEM_HORAS_SUSTENTACAO}
                </p>
              ))}
              {linhasVisuais.slice(corteNota)}
              {categorias
                .filter((c) => c.categoria === NAO_CLASSIFICADO)
                .map((c) => (
                  <LinhaBarra key={c.categoria} c={c} />
                ))}
            </div>
          </>
        ) : (
          <table className="w-full text-sm" aria-label={T.tabela}>
            <thead>
              <tr>
                {T.colunas.map((h) => (
                  <th key={h} scope="col" className="text-left font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {categorias.filter((c) => c.categoria !== NAO_CLASSIFICADO).map(linha)}
              {CATEGORIAS_SEM_HORAS_BUSINESSMAP.map((id) => (
                <LinhaSemHoras key={id} id={id} />
              ))}
              {categorias.filter((c) => c.categoria === NAO_CLASSIFICADO).map(linha)}
            </tbody>
          </table>
        )}
      </div>
    </Secao>
  )
}
