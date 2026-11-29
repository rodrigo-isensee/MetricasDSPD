import type { RespostaCapacidade } from '@metricas-dspd/contratos'
import { AvisoInformativo, BarraCelula, Secao } from '@/components/ui'
import { fmtHoras } from '@/features/apontamento/formatar'
import { fmtPct } from '@/lib/formatar'
import { Variacao } from './CartoesTopo'
import { avisoForaDaVigencia, BLOCO_CAPACIDADE as T, SEM_DADO_AINDA } from './textos'

/** Bloco Capacidade: seis barras na mesma escala (o maior valor), Disponibilidade e Indisponibilidade, e o aviso 4b. */
export function BlocoCapacidade({ dados }: { dados: RespostaCapacidade }) {
  const { total: t, base } = dados.businessmap.capacidade
  const barras = [
    [T.barras.nominal, t.nominal],
    [T.barras.ausencia, t.ausencia],
    [T.barras.disponivel, t.disponivel],
    [T.barras.extras, t.extras],
    [T.barras.trabalhadas, t.trabalhadas],
    [T.barras.apontadas, t.apontadas],
  ] as const
  const maximo = barras.reduce((m, [, v]) => (v > m ? v : m), 0)
  const pct = (v: number | null) => (v === null ? SEM_DADO_AINDA : fmtPct(v, 1))
  return (
    <Secao id="bloco-capacidade" titulo={T.titulo}>
      <div className="col-span-full flex flex-col gap-3" data-testid="bloco-capacidade">
        <dl className="flex flex-col gap-1">
          {barras.map(([rotulo, v]) => (
            <div key={rotulo} className="flex items-center justify-between gap-3 text-sm">
              <dt className="text-texto">{rotulo}</dt>
              <dd>
                <BarraCelula valor={v} maximo={maximo}>
                  {fmtHoras(v)}
                </BarraCelula>
              </dd>
            </div>
          ))}
        </dl>
        <dl className="flex flex-wrap gap-6 text-sm">
          <div>
            <dt className="font-semibold text-texto">{T.disponibilidade}</dt>
            <dd>
              {pct(t.disponibilidadePct)}{' '}
              <Variacao valor={base?.variacao.disponibilidadePp} unidade="p.p." />
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-texto">{T.indisponibilidade}</dt>
            <dd>
              {pct(t.indisponibilidadePct)}{' '}
              <Variacao valor={base?.variacao.indisponibilidadePp} unidade="p.p." />
            </dd>
          </div>
        </dl>
        {t.apontadasForaDaVigencia > 0 && (
          <AvisoInformativo testid="aviso-fora-vigencia">
            <p>{avisoForaDaVigencia(fmtHoras(t.apontadasForaDaVigencia))}</p>
          </AvisoInformativo>
        )}
      </div>
    </Secao>
  )
}
