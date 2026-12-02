import type { IndicadorPlacarBusinessMap, RespostaCapacidadeV2 } from '@metricas-dspd/contratos'
import { Secao } from '@/components/ui'
import { fmtPct } from '@/lib/formatar'
import { Variacao, fmtHM } from './CartoesTopo'
import { formatarValor } from './formatarUnidade'
import { LINHA_SECAO, PLACAR, TRANSVERSAIS as T, legendaCobertura } from './textos'

type Capacidade = RespostaCapacidadeV2['businessmap']['capacidade']
type Totais = Capacidade['total']
type Base = Capacidade['base']

const pct = (v: number | null) => (v === null ? T.semDado : fmtPct(v, 1))

/**
 * Cartões do desenho do protótipo: rótulo, valor, variação contra a linha de base e linha de fórmula.
 * Cobertura, disponibilidade e indisponibilidade vêm prontas do DTO. O custo por entrega lê o indicador
 * `custo-por-entrega` do Placar (o mesmo objeto, sem conta no front): sem indicador, `semDado` ou `atual` nulo mostra
 * "sem dado ainda", nunca 0. Abaixo do valor vai a linha de base do Placar (em R$, sem `Variacao`) e o aviso de amostra pequena.
 */
export function Transversais({
  totais,
  base,
  tetoSegundos,
  custo,
}: {
  totais: Totais
  base?: Base | undefined
  tetoSegundos: number
  custo?: IndicadorPlacarBusinessMap | undefined
}) {
  const custoSemDado = !custo || custo.semDado || custo.atual === null
  /** Como o Placar: com indicador e sem `semDado`, a base e o aviso aparecem mesmo se o valor vier nulo. */
  const custoDetalhe = custo && !custo.semDado ? custo : undefined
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
    [
      T.custo,
      // O `as number` é seguro: custoSemDado já cobre custo ausente, semDado e atual nulo, mas o TS não carrega esse
      // estreitamento por uma variável booleana dentro do literal.
      custoSemDado ? T.semDado : formatarValor('reais', custo.atual as number),
      false,
      T.formulaCusto,
    ],
  ] as const
  return (
    <Secao id="transversais" titulo={T.titulo} pergunta={LINHA_SECAO.transversais}>
      <dl
        className="col-span-full grid grid-cols-1 gap-3.5 min-[441px]:grid-cols-2 min-[851px]:grid-cols-4"
        data-testid="transversais"
      >
        {itens.map(([rotulo, valor, variacao, formula]) => {
          const ehCusto = rotulo === T.custo
          return (
            <div key={rotulo} className="flex flex-col gap-0.5">
              <dt className="text-xs font-semibold text-[color:var(--cap-suave,var(--texto-2))]">
                {rotulo}
              </dt>
              <dd
                className={
                  ehCusto && custoSemDado
                    ? 'text-sm font-normal text-[color:var(--cap-suave,var(--texto-2))]'
                    : 'text-[23px] font-bold tracking-tight tabular-nums text-texto min-[441px]:text-[29px]'
                }
                data-testid={ehCusto ? 'valor-custo' : undefined}
              >
                {valor}
              </dd>
              {ehCusto && custoDetalhe && (
                <dd className="text-xs text-[color:var(--cap-suave,var(--texto-2))]">
                  {PLACAR.base}:{' '}
                  {custoDetalhe.base === null
                    ? PLACAR.semBase
                    : formatarValor('reais', custoDetalhe.base)}
                </dd>
              )}
              {variacao !== false && (
                <dd data-testid="variacao-transversal">
                  <Variacao valor={variacao} unidade="p.p." />
                </dd>
              )}
              <dd className="text-xs text-[color:var(--cap-suave,var(--texto-2))]">{formula}</dd>
              {ehCusto && custoDetalhe?.aviso && (
                <dd className="text-xs text-alerta" data-testid="aviso-custo">
                  {custoDetalhe.aviso}
                </dd>
              )}
            </div>
          )
        })}
      </dl>
    </Secao>
  )
}
