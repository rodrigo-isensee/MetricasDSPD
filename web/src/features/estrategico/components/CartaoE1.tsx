import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { Barras, Dispersao } from '@/components/charts'
import { AmostraInsuficiente, CartaoMetrica, NumeroGrande } from '@/components/ui'
import { LegendaPercentis } from '@/components/ui/LegendaPercentis'
import { leituraPercentil } from '@/content/termos-base'
import { propsCartao } from '@/features/painel/propsCartao'
import { fmtDiasUteis, fmtInteiro, fmtPct, fmtTrimestre, textoJanela } from '@/lib/formatar'
import { NOTAS_ESTRATEGICO } from '../notas'
import { LeiaJunto } from '@/features/complementares/LeiaJunto'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

export function CartaoE1({ filtros }: { filtros: FiltrosFluxo }) {
  const q = useMetricaDoCartao('E1', filtros)
  const d = q.dados
  // Q-5: segmento único com todos os projetos; sem seletor de tipo. Link antigo com ?e1= é ignorado.
  const seg = d?.segmentos[0]
  const e = seg?.estatistica
  const trimestres = seg ? [...new Set(seg.pontos.map((p) => p.trimestre))].sort() : []
  const variacao = seg?.variacaoMediana
  const leitura =
    !seg || !e
      ? undefined
      : e.status === 'ok'
        ? `A mediana do lead time dos projetos concluídos é ${fmtDiasUteis(e.valor.total.p50, 0)}. ${fmtPct(e.valor.fracaoAntesPct)} desse tempo passa antes de o trabalho começar. Todos os tipos de projeto estão juntos.`
        : `Foram concluídos ${fmtInteiro(e.n)} projetos nas últimas ${textoJanela(d.janelaPercentis)}. Abaixo de 20 não publicamos mediana nem P85 (o prazo em que 85 de cada 100 projetos terminaram); cada projeto aparece como ponto. Todos os tipos de projeto estão juntos até haver 20 concluídos de cada tipo.`
  return (
    <CartaoMetrica
      {...propsCartao('E1', q, NOTAS_ESTRATEGICO.E1)}
      {...(d
        ? {
            base: e?.status === 'insuficiente' ? { ...d.base, n: e.n } : d.base,
            // O selo "Amostra insuficiente" fica só no bloco explicativo e na barra (K-046).
            baseVariante: 'ok' as const,
            janelaPercentis: d.janelaPercentis,
            periodo: filtros.periodo,
          }
        : {})}
      {...(leitura ? { leitura } : {})}
      className="lg:col-span-12"
    >
      {d && (
        <>
          {seg && e && (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-texto-2" data-testid="e1-bases">
                Pontos: {fmtInteiro(seg.pontos.length)} projetos concluídos no período · Percentis:{' '}
                {fmtInteiro(e.n)}{' '}
                {e.status === 'insuficiente' ? 'de 20 projetos mínimos' : 'projetos'} nas últimas{' '}
                {textoJanela(d.janelaPercentis)}
              </p>
              {seg.pontos.length > 0 && (
                <Dispersao
                  descricao="Lead time de cada projeto concluído, todos os tipos, por trimestre"
                  rotuloY="Lead time (dias úteis)"
                  {...(e.status === 'insuficiente' ? { poucosItens: e.n } : {})}
                  eixoX={{ tipo: 'categorias', categorias: trimestres.map(fmtTrimestre) }}
                  pontos={seg.pontos.map((p) => ({
                    id: p.cardId,
                    rotulo: p.titulo,
                    x: trimestres.indexOf(p.trimestre),
                    y: p.leadTimeDiasUteis,
                  }))}
                  {...(e.status === 'ok'
                    ? {
                        referencias: [
                          {
                            valor: e.valor.total.p50,
                            rotulo: 'P50 (mediana)',
                            traco: 'pontilhado' as const,
                          },
                          {
                            valor: e.valor.total.p85,
                            rotulo: 'P85',
                            traco: 'tracejado' as const,
                          },
                        ],
                      }
                    : {})}
                />
              )}
              {seg.pontos.length > 0 && e.status === 'ok' && (
                <LegendaPercentis percentis={['p50', 'p85']} janela={d.janelaPercentis} />
              )}
              {e.status === 'ok' ? (
                <>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <NumeroGrande
                      valor={fmtInteiro(e.valor.total.p50)}
                      rotulo="mediana, dias úteis"
                      termo="mediana"
                      textoCompleto={`Mediana: ${fmtDiasUteis(e.valor.total.p50, 0)}`}
                    />
                    <NumeroGrande
                      valor={fmtInteiro(e.valor.total.p85)}
                      rotulo="P85, dias úteis"
                      termo="p85"
                      textoCompleto={leituraPercentil('p85', fmtDiasUteis(e.valor.total.p85, 0))}
                    />
                    <NumeroGrande
                      valor={fmtPct(e.valor.fracaoAntesPct)}
                      rotulo="fração antes do início"
                      textoCompleto={`Fração antes do início: ${fmtPct(e.valor.fracaoAntesPct)}`}
                    />
                  </div>
                  <Barras
                    descricao="Mediana do tempo antes do início e na execução"
                    orientacao="horizontal"
                    unidade="dias úteis"
                    categorias={[
                      {
                        rotulo: 'Todos os projetos',
                        valores: {
                          antes: e.valor.medianaAntesDoInicio,
                          exec: e.valor.medianaExecucao,
                        },
                      },
                    ]}
                    series={[
                      { chave: 'antes', rotulo: 'Antes do início' },
                      { chave: 'exec', rotulo: 'Execução' },
                    ]}
                    altura={140}
                  />
                </>
              ) : (
                <AmostraInsuficiente
                  variante="lenta"
                  entidade="projetos"
                  n={e.n}
                  unidade={d.base.unidade}
                  codigo="E1"
                  janela={d.janelaPercentis}
                />
              )}
              <p className="text-sm" data-testid="e1-variacao">
                {variacao?.status === 'ok' && variacao.variacaoPct !== null
                  ? `Variação da mediana: ${variacao.variacaoPct > 0 ? '+' : ''}${fmtPct(variacao.variacaoPct)} contra a janela anterior (meta −25% ao ano).`
                  : 'Comparação indisponível: amostra insuficiente em uma das janelas.'}
              </p>
            </div>
          )}
          <LeiaJunto id="e1" />
        </>
      )}
    </CartaoMetrica>
  )
}
