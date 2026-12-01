import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { Barras } from '@/components/charts'
import { CartaoMetrica, NumeroGrande, SeloAmostraPequena, contagemDaAmostra } from '@/components/ui'
import { OUTROS_OBJETIVOS, planejarSeriesE2 } from '../seriesE2'
import { LeiaJunto } from '@/features/complementares/LeiaJunto'
import { propsCartao } from '@/features/painel/propsCartao'
import { fmtInteiro, fmtPct, fmtTrimestre } from '@/lib/formatar'
import { NOTAS_ESTRATEGICO } from '../notas'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

// Meta única do KPI: o rótulo e a leitura do semáforo leem a mesma constante.
const META_EVOLUCAO_PCT = 60

export function CartaoE2({ filtros }: { filtros: FiltrosFluxo }) {
  const q = useMetricaDoCartao('E2', filtros)
  const d = q.dados
  const tri = d?.trimestres ?? []
  const publicados = tri.filter(
    // O limiar de 20 itens é da biblioteca: o trimestre é publicado quando o DTO traz percentuais.
    (t) => t.evolucaoVinculada.status === 'ok' || t.segmentos.some((s) => s.pct !== null),
  )
  const ocultos = tri.filter((t) => !publicados.includes(t))
  const plano = planejarSeriesE2(publicados)
  const ev = d?.evolucaoVinculada
  // Regra 4a: com 1 a 19 itens o veredito da meta vem no irmão; a tela o mostra com o selo e o n do servidor.
  const pequena = d?.statusMeta === 'sem-referencia' ? d.statusMetaAmostraPequena : undefined
  const ultimo = [...publicados]
    .reverse()
    .find((t) => t.segmentos.some((s) => s.tipo === 'fora-de-objetivo' && s.pct !== null))
  const fora = ultimo?.segmentos.find((s) => s.tipo === 'fora-de-objetivo')
  // Com o irmão de amostra pequena nos segmentos, a lista mostra os percentuais: a leitura não pode negá-los.
  const nIrmao = ocultos.flatMap((t) => t.segmentos).find((s) => s.pctAmostraPequena)
    ?.pctAmostraPequena?.n
  const comIrmao = nIrmao !== undefined
  // K-986 (11a): com 1 a 19 itens e o irmão da taxa geral, o número grande mostra o percentual do servidor.
  const irmaoKpi = ev?.status === 'insuficiente' ? d?.evolucaoVinculadaAmostraPequena : undefined
  const leituraBase = ev
    ? ev.status === 'ok'
      ? `${fmtPct(ev.pct)} da capacidade de evolução está ligada a um objetivo${fora?.pct != null ? `; ${fmtPct(fora.pct)} está fora de qualquer objetivo` : ''}.`
      : comIrmao
        ? `Percentuais de amostra pequena, ${contagemDaAmostra(nIrmao, d.base.unidade)}: leia como indício.`
        : `Percentuais indisponíveis: amostra pequena, ${contagemDaAmostra(ev.n, d.base.unidade)}.`
    : undefined
  // O semáforo de amostra pequena aparece ao lado do "—": a leitura diz a que meta ele se refere.
  const leituraComIrmao =
    leituraBase && irmaoKpi && ev?.status === 'insuficiente' && d
      ? `Amostra pequena, ${contagemDaAmostra(irmaoKpi.n, d.base.unidade)}: ${fmtPct(irmaoKpi.valor)} da capacidade de evolução está ligada a um objetivo. Leia como indício.`
      : leituraBase
  const leitura =
    leituraComIrmao && pequena
      ? `${leituraComIrmao} O semáforo é de amostra pequena, sobre a meta de ${META_EVOLUCAO_PCT}%.`
      : leituraComIrmao
  return (
    <CartaoMetrica
      {...propsCartao('E2', q, NOTAS_ESTRATEGICO.E2)}
      {...(d && ev?.status === 'insuficiente' && !irmaoKpi
        ? { baseVariante: 'insuficiente' as const }
        : {})}
      {...(leitura ? { leitura } : {})}
      {...(d ? { statusMeta: pequena ? pequena.valor : d.statusMeta } : {})}
      className="lg:col-span-6"
    >
      {d && ev && (
        <div className="flex flex-col gap-3">
          {irmaoKpi && <SeloAmostraPequena n={irmaoKpi.n} unidade={d.base.unidade} />}
          {pequena && pequena.n !== irmaoKpi?.n && (
            <SeloAmostraPequena
              texto={`Semáforo da meta: amostra pequena, ${contagemDaAmostra(pequena.n, d.base.unidade)}.`}
            />
          )}
          <NumeroGrande
            data-testid="e2-kpi"
            valor={ev.status === 'ok' ? fmtPct(ev.pct) : irmaoKpi ? fmtPct(irmaoKpi.valor) : '—'}
            rotulo={`evolução vinculada a objetivo (meta ≥ ${META_EVOLUCAO_PCT}%)`}
            textoCompleto={
              ev.status === 'ok'
                ? `Evolução vinculada a objetivo: ${fmtPct(ev.pct)}`
                : irmaoKpi
                  ? `Evolução vinculada a objetivo: ${fmtPct(irmaoKpi.valor)} (amostra pequena: ${fmtInteiro(irmaoKpi.n)} ${irmaoKpi.n === 1 ? 'item' : 'itens'})`
                  : `Evolução vinculada indisponível: ${ev.k} de ${ev.n} itens`
            }
            complemento={`${fmtInteiro(ev.k)} de ${fmtInteiro(ev.n)} itens de evolução (Melhoria, Iniciativa e Dívida técnica)`}
          />
          {publicados.length > 0 && (
            <Barras
              descricao="Capacidade entregue por objetivo estratégico, por trimestre"
              orientacao="horizontal"
              modo="percentual"
              unidade="% da capacidade"
              unidadeTabela="itens"
              larguraRotulos={110}
              categorias={publicados.map((t) => {
                const v = plano.valores(t)
                return {
                  rotulo: fmtTrimestre(t.trimestre),
                  emAndamento: t.emAndamento,
                  valores: Object.fromEntries(plano.series.map((x) => [x.chave, v[x.chave] ?? 0])),
                }
              })}
              series={plano.series}
            />
          )}
          {publicados.length > 0 && plano.agrupados.length > 0 && (
            <p className="text-sm" data-testid="e2-outros-objetivos">
              {OUTROS_OBJETIVOS} reúne, em todos os trimestres publicados,{' '}
              {plano.agrupados.length === 1 ? 'o objetivo' : 'os objetivos'}:{' '}
              {plano.agrupados
                .map((a) => `${a.nome} (${fmtInteiro(a.n)} ${a.n === 1 ? 'item' : 'itens'})`)
                .join('; ')}
              .
            </p>
          )}
          {ocultos.length > 0 && (
            <ul className="text-sm" data-testid="e2-sem-percentual">
              {ocultos.map((t) => {
                const pcts = t.segmentos.filter(
                  (
                    s,
                  ): s is typeof s & {
                    pctAmostraPequena: NonNullable<typeof s.pctAmostraPequena>
                  } => Boolean(s.pctAmostraPequena),
                )
                return (
                  <li key={t.trimestre} className="flex flex-col items-start gap-1">
                    {pcts.length > 0 ? (
                      <>
                        <span>
                          {fmtTrimestre(t.trimestre)}:{' '}
                          {pcts
                            .map((s) => `${s.categoria} ${fmtPct(s.pctAmostraPequena.valor)}`)
                            .join('; ')}
                          .
                        </span>
                        <SeloAmostraPequena
                          n={pcts[0]?.pctAmostraPequena.n ?? t.n}
                          unidade={d.base.unidade}
                        />
                      </>
                    ) : (
                      <span>
                        {fmtTrimestre(t.trimestre)}: percentuais indisponíveis: amostra pequena,{' '}
                        {contagemDaAmostra(t.n, d.base.unidade)}.
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
          <LeiaJunto id="e2" />
        </div>
      )}
    </CartaoMetrica>
  )
}
