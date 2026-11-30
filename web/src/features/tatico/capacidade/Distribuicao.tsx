import {
  CATEGORIAS_SEM_HORAS_BUSINESSMAP,
  type CategoriaCapacidade,
  type InvestimentoCapacidade,
} from '@metricas-dspd/contratos'
import { Secao } from '@/components/ui'
import { BarraCelula } from '@/components/ui/BarraCelula'
import { fmtNumero, fmtPct } from '@/lib/formatar'
import { fmtHoras } from '@/features/apontamento/formatar'
import {
  DISTRIBUICAO as T,
  LEGENDA_ADMINISTRATIVO,
  ROTULO_CATEGORIA,
  SEM_HORAS_SUSTENTACAO,
} from './textos'

type Categoria = InvestimentoCapacidade['categorias'][number]

const NAO_CLASSIFICADO = 'nao-classificado'
const CORES = [
  '#4f46e5',
  '#0891b2',
  '#059669',
  '#ca8a04',
  '#ea580c',
  '#db2777',
  '#7c3aed',
  '#0d9488',
  '#64748b',
]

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

const pp = (c: Categoria) =>
  c.variacaoPp === null
    ? T.semBase
    : `${c.variacaoPp > 0 ? '+' : ''}${fmtNumero(c.variacaoPp, 1)} p.p.`

/** Barra empilhada de 100% com a tabela equivalente (mesmos números do DTO) e uma linha por categoria. */
export function Distribuicao({ investimento }: { investimento: InvestimentoCapacidade }) {
  const categorias = ordenar(investimento.categorias)
  const maximo = categorias.reduce((m, c) => Math.max(m, c.pct ?? 0), 0)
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
        <div role="img" aria-label={T.barra} className="flex h-4 w-full overflow-hidden rounded">
          {categorias.map((c, i) => (
            <span
              key={c.categoria}
              data-testid="faixa-categoria"
              style={{ width: `${c.pct ?? 0}%`, background: CORES[i] ?? '#94a3b8' }}
            />
          ))}
        </div>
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
      </div>
    </Secao>
  )
}
