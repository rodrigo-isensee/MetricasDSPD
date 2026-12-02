import type { RespostaCapacidadeV2 } from '@metricas-dspd/contratos'
import { AvisoInformativo, Secao } from '@/components/ui'
import { fmtHoras } from '@/features/apontamento/formatar'
import { fmtPct } from '@/lib/formatar'
import { avisoForaDaVigencia, BLOCO_CAPACIDADE as T, SEM_DADO_AINDA } from './textos'

/** Cor de cada barra, do protótipo do dono. O índigo vem da variável da casca (no escuro vira o acento). */
const INDIGO = 'var(--cap-indigo)'
const COR = {
  nominal: INDIGO,
  ausencia: '#9aa3af',
  disponivel: INDIGO,
  extras: '#2b8cc4',
  trabalhadas: INDIGO,
  apontadas: '#4f7a16',
} as const

/** Barra larga: rótulo, trilho com a cor da barra e o valor escrito (a barra é decoração). */
function Barra({
  rotulo,
  valor,
  maximo,
  cor,
}: {
  rotulo: string
  valor: number
  maximo: number
  cor: string
}) {
  const pct = maximo > 0 ? Math.min(100, Math.max(0, (valor / maximo) * 100)) : 0
  return (
    <div
      className="grid items-center gap-[10px] text-xs"
      style={{ gridTemplateColumns: 'minmax(120px,1fr) minmax(155px,2.3fr)' }}
      data-testid="barra-celula"
    >
      <dt>{rotulo}</dt>
      <dd className="m-0 flex items-center gap-[10px]">
        <div
          aria-hidden="true"
          className="h-[9px] min-w-[60px] flex-1 overflow-hidden rounded-[10px]"
          style={{ background: 'var(--cap-linha)' }}
        >
          <div
            className="h-full rounded-[10px]"
            style={{ width: `${pct}%`, background: cor }}
            data-testid="barra-preenchimento"
          />
        </div>
        <span className="w-[85px] shrink-0 whitespace-nowrap text-right tabular-nums">
          {fmtHoras(valor)}
        </span>
      </dd>
    </div>
  )
}

/** Bloco Capacidade: seis barras largas na mesma escala (o maior valor), Disponibilidade · Indisponibilidade numa linha e o aviso 4b. As variações ficam só nos transversais. */
export function BlocoCapacidade({ dados }: { dados: RespostaCapacidadeV2 }) {
  const { total: t } = dados.businessmap.capacidade
  const barras = [
    [T.barras.nominal, t.nominal, COR.nominal],
    [T.barras.ausencia, t.ausencia, COR.ausencia],
    [T.barras.disponivel, t.disponivel, COR.disponivel],
    [T.barras.extras, t.extras, COR.extras],
    [T.barras.trabalhadas, t.trabalhadas, COR.trabalhadas],
    [T.barras.apontadas, t.apontadas, COR.apontadas],
  ] as const
  const maximo = barras.reduce((m, [, v]) => (v > m ? v : m), 0)
  const pct = (v: number | null) => (v === null ? SEM_DADO_AINDA : fmtPct(v, 1))
  return (
    <Secao id="bloco-capacidade" titulo={T.titulo} pergunta={T.explicacao}>
      <div className="col-span-full flex flex-col gap-3" data-testid="bloco-capacidade">
        <dl className="m-0 grid gap-3">
          {barras.map(([rotulo, v, cor]) => (
            <Barra key={rotulo} rotulo={rotulo} valor={v} maximo={maximo} cor={cor} />
          ))}
        </dl>
        <p className="m-0 mt-1 text-xs" data-testid="linha-disponibilidade">
          <b>{T.disponibilidade}</b>: {pct(t.disponibilidadePct)} · <b>{T.indisponibilidade}</b>:{' '}
          {pct(t.indisponibilidadePct)}
        </p>
        {t.apontadasForaDaVigencia > 0 && (
          <AvisoInformativo testid="aviso-fora-vigencia">
            <p>{avisoForaDaVigencia(fmtHoras(t.apontadasForaDaVigencia))}</p>
          </AvisoInformativo>
        )}
      </div>
    </Secao>
  )
}
