import type { RespostaCapacidade } from '@metricas-dspd/contratos'
import { Secao } from '@/components/ui'
import { fmtPct } from '@/lib/formatar'
import { LINHA_SECAO, TRANSVERSAIS as T } from './textos'

type Totais = RespostaCapacidade['businessmap']['capacidade']['total']

const pct = (v: number | null) => (v === null ? T.semDado : fmtPct(v, 1))

/** Cobertura, disponibilidade e indisponibilidade vêm prontas do DTO; custo por entrega não tem fonte ainda: nunca um número. */
export function Transversais({ totais }: { totais: Totais }) {
  const itens = [
    [T.cobertura, pct(totais.coberturaPct)],
    [T.disponibilidade, pct(totais.disponibilidadePct)],
    [T.indisponibilidade, pct(totais.indisponibilidadePct)],
    [T.custo, T.semDado],
  ] as const
  return (
    <Secao id="transversais" titulo={T.titulo} pergunta={LINHA_SECAO.transversais}>
      <dl
        className="col-span-full grid grid-cols-2 gap-3 md:grid-cols-4"
        data-testid="transversais"
      >
        {itens.map(([rotulo, valor]) => (
          <div key={rotulo} className="rounded-md border border-borda p-3">
            <dt className="text-sm text-texto-2">{rotulo}</dt>
            <dd className="text-lg font-semibold text-texto">{valor}</dd>
          </div>
        ))}
      </dl>
    </Secao>
  )
}
