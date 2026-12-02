import type { RespostaCapacidadeV2 } from '@metricas-dspd/contratos'
import { Secao } from '@/components/ui'
import { fmtPct } from '@/lib/formatar'
import { Variacao, fmtHM } from './CartoesTopo'
import { LINHA_SECAO, TRANSVERSAIS as T, legendaCobertura } from './textos'

type Capacidade = RespostaCapacidadeV2['businessmap']['capacidade']
type Totais = Capacidade['total']
type Base = Capacidade['base']

const pct = (v: number | null) => (v === null ? T.semDado : fmtPct(v, 1))

/**
 * Cartões do desenho do protótipo: rótulo, valor, variação contra a linha de base e linha de fórmula.
 * Cobertura, disponibilidade e indisponibilidade vêm prontas do DTO; o custo por entrega não tem fonte no contrato
 * (só `custo.valorHoraReais`, que não é custo por entrega): nunca um número, e sem linha de variação (não há base para ele).
 */
export function Transversais({
  totais,
  base,
  tetoSegundos,
}: {
  totais: Totais
  base?: Base | undefined
  tetoSegundos: number
}) {
  const v = base?.variacao
  const itens = [
    [T.cobertura, pct(totais.coberturaPct), v?.coberturaPp, legendaCobertura(fmtHM(tetoSegundos))],
    [
      T.disponibilidade,
      pct(totais.disponibilidadePct),
      v?.disponibilidadePp,
      T.formulaDisponibilidade,
    ],
    [
      T.indisponibilidade,
      pct(totais.indisponibilidadePct),
      v?.indisponibilidadePp,
      T.formulaIndisponibilidade,
    ],
    [T.custo, T.semDado, false, T.formulaCusto],
  ] as const
  return (
    <Secao id="transversais" titulo={T.titulo} pergunta={LINHA_SECAO.transversais}>
      <dl
        className="col-span-full grid grid-cols-1 gap-3.5 min-[441px]:grid-cols-2 min-[851px]:grid-cols-4"
        data-testid="transversais"
      >
        {itens.map(([rotulo, valor, variacao, formula]) => (
          <div key={rotulo} className="flex flex-col gap-0.5">
            <dt className="text-xs font-semibold text-[color:var(--cap-suave,var(--texto-2))]">
              {rotulo}
            </dt>
            <dd className="text-[23px] font-bold tracking-tight tabular-nums text-texto min-[441px]:text-[29px]">
              {valor}
            </dd>
            {variacao !== false && (
              <dd data-testid="variacao-transversal">
                <Variacao valor={variacao} unidade="p.p." />
              </dd>
            )}
            <dd className="text-xs text-[color:var(--cap-suave,var(--texto-2))]">{formula}</dd>
          </div>
        ))}
      </dl>
    </Secao>
  )
}
