import { AmostraInsuficiente, Icone, NumeroGrande } from '@/components/ui'
import { fmtInteiro, fmtNumero } from '@/lib/formatar'
import { useDadosAba } from '../dados'
import { fmtApontamentos, fmtHoras } from '../formatar'
import { ANOMALIA, CARTOES, COMPLETO, INCOMPLETO } from '../textos'
import type { RespostaApontamento } from '../types'
import { NotaKpisIncompleto, temIncompleto } from './AvisoRegistroIncompleto'
import { CartaoApontamento } from './CartaoApontamento'

function Kpis({ r }: { r: RespostaApontamento }) {
  const { kpis } = r
  const { completos } = kpis
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <NumeroGrande
          valor={fmtHoras(kpis.segundos)}
          rotulo="horas apontadas"
          textoCompleto={`Horas apontadas: ${fmtHoras(kpis.segundos)}`}
          data-testid="kpi-horas"
        />
        <NumeroGrande
          valor={fmtInteiro(kpis.apontamentos)}
          rotulo="apontamentos"
          textoCompleto={`Apontamentos: ${fmtInteiro(kpis.apontamentos)}`}
          data-testid="kpi-apontamentos"
        />
        <NumeroGrande
          valor={fmtInteiro(kpis.pessoasAtivas)}
          rotulo="pessoas que apontaram"
          textoCompleto={`Pessoas que apontaram no período: ${fmtInteiro(kpis.pessoasAtivas)}`}
          data-testid="kpi-pessoas"
        />
        {completos.n === 0 ? (
          <NumeroGrande
            valor="—"
            rotulo="apontamentos completos"
            textoCompleto={`Apontamentos completos: ${COMPLETO.kpiNenhum}`}
            complemento={COMPLETO.kpiNenhum}
            data-testid="kpi-completos"
          />
        ) : completos.status === 'ok' ? (
          <NumeroGrande
            valor={`${fmtNumero(completos.pct, 0)}%`}
            rotulo="apontamentos completos"
            textoCompleto={`Apontamentos completos: ${fmtNumero(completos.pct, 0)}%, ${fmtInteiro(completos.k)} de ${fmtInteiro(completos.n)} ${COMPLETO.comIniciativa}`}
            complemento={`${fmtInteiro(completos.k)} de ${fmtInteiro(completos.n)} ${COMPLETO.comIniciativa}`}
            data-testid="kpi-completos"
          />
        ) : (
          <NumeroGrande
            valor={`${fmtInteiro(completos.k)} de ${fmtInteiro(completos.n)}`}
            rotulo="apontamentos completos"
            textoCompleto={`Apontamentos completos: ${fmtInteiro(completos.k)} de ${fmtInteiro(completos.n)} ${COMPLETO.comIniciativa}; percentual não publicado`}
            complemento={COMPLETO.comIniciativa}
            data-testid="kpi-completos"
          />
        )}
        <NumeroGrande
          valor={fmtInteiro(kpis.atipicos)}
          rotulo={ANOMALIA.marca}
          textoCompleto={`${ANOMALIA.marca}: ${fmtApontamentos(kpis.atipicos)}`}
          complemento={
            kpis.atipicos > 0 ? (
              <span className="inline-flex items-center gap-1">
                <Icone nome="alerta" className="size-3" /> marcados para conferência
              </span>
            ) : undefined
          }
          data-testid="kpi-atipicos"
        />
      </div>
      {temIncompleto(r.registroIncompleto) && <NotaKpisIncompleto />}
      {completos.status === 'insuficiente' && completos.n > 0 && (
        <AmostraInsuficiente
          n={completos.n}
          unidade={COMPLETO.base}
          codigo="AP-KPIS"
          oQue="O percentual de completos"
        />
      )}
    </div>
  )
}

export function CartaoKpis() {
  const { resposta } = useDadosAba()
  const k = resposta?.kpis
  const leitura = k
    ? `${fmtHoras(k.segundos)} apontadas em ${fmtApontamentos(k.apontamentos)} por ${fmtInteiro(k.pessoasAtivas)} ${k.pessoasAtivas === 1 ? 'pessoa' : 'pessoas'}.`
    : undefined
  return (
    <CartaoApontamento
      codigo="AP-KPIS"
      titulo="KPIs"
      texto={CARTOES.kpis}
      leitura={leitura}
      comoLerExtra={temIncompleto(resposta?.registroIncompleto) ? INCOMPLETO.comoLer : undefined}
      base={k ? { n: k.apontamentos, unidade: 'apontamentos' } : undefined}
      baseInsuficiente={k?.completos.status === 'insuficiente'}
      criterios={(resposta?.criterios ?? []).filter((c) => c.id.startsWith('qualidade'))}
      semTabela
      recolhivel={false}
      className="lg:col-span-12"
    >
      {(r) => <Kpis r={r} />}
    </CartaoApontamento>
  )
}
