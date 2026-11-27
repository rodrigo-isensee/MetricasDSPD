import {
  JANELA_PERCENTIS_PADRAO,
  META_RAZAO_MIN,
  TEXTO_NOTA_QUALQUER,
  type ResultadoDe,
} from '@metricas-dspd/contratos'
import { EstadoSemDadoReal, usePreferenciasPainel } from '@/components/ui'
import { fraseDoMotivo } from '@/lib/fraseDoMotivo'
import { motivoSemDadoReal, type MetricaQuery } from '@/data'
import { textoJanela } from '@/lib/formatar'
import { fraseDaSerie, fraseDaSerieSla, marcacoesUnicas, serieSla, serieVolume } from './modelo'
import { SerieMensal } from './SerieMensal'
import { EsqueletoTendencia, ErroTendencia } from './TendenciaFluxo'

const JANELA = textoJanela(JANELA_PERCENTIS_PADRAO)
const META_PCT = `${Math.round(META_RAZAO_MIN * 100)}%`

/**
 * Tendência dos 6 últimos meses fechados da Sustentação: prioridades fora do prazo ("k de m prioridades", por
 * prioridade, nunca agregadas) e chamados abertos no mês (a base do S3). A série de uma métrica oculta some.
 */
export function TendenciaSustentacao({ q }: { q: MetricaQuery<ResultadoDe<'TENDENCIA_SUST'>> }) {
  const prefs = usePreferenciasPainel()
  const id = 'tendencia-sustentacao'
  const verSla = !prefs?.estaOculto('s2')
  const verVolume = !prefs?.estaOculto('s3')
  if (!verSla && !verVolume) return null
  if (q.estado === 'carregando')
    return <EsqueletoTendencia id={id} series={verSla && verVolume ? 2 : 1} />
  if (q.estado === 'sem-dado-real')
    return (
      <div id={id} data-testid={`${id}-sem-dado-real`}>
        <EstadoSemDadoReal codigo="TENDENCIA" motivo={fraseDoMotivo(motivoSemDadoReal(q.erro))} />
      </div>
    )
  if (q.estado === 'erro') return <ErroTendencia id={id} onTentarDeNovo={q.recarregar} />
  const t = q.dados as ResultadoDe<'TENDENCIA_SUST'>
  const sla = serieSla(t)
  const volume = serieVolume(t)
  const comNota = t.notas?.includes('excecao-sla-sem-fonte') && sla.some((p) => p.valor !== null)
  return (
    <div
      id={id}
      className="flex flex-col gap-4"
      role="group"
      aria-label="Tendência mês a mês, últimos 6 meses"
      data-testid={id}
    >
      {verSla && (
        <SerieMensal
          id="tendencia-sustentacao-sla"
          titulo={`Prioridades em que menos de ${META_PCT} dos chamados cumprem o prazo, mês a mês (últimos 6 meses)`}
          subtitulo={`Cada ponto usa as ${JANELA} até o fim do mês e conta as prioridades que tiveram chamados resolvidos; as de poucos chamados (menos de 20) entram com o aviso de amostra pequena. Quanto menor, melhor.`}
          unidade="prioridades"
          forma="linha"
          vazio={`Ainda não há histórico suficiente: em nenhum dos últimos 6 meses uma prioridade teve chamado resolvido.`}
          vazioJanela={`Ainda não há histórico suficiente: em nenhum dos últimos 6 meses uma prioridade teve chamado resolvido com as ${JANELA} completas.`}
          pontos={sla}
          notas={comNota ? [TEXTO_NOTA_QUALQUER['excecao-sla-sem-fonte']] : []}
          notasTestid="notas-tendencia-sla"
          marcacoes={marcacoesUnicas(t.criterios)}
          frase={fraseDaSerieSla(sla)}
          colunaValor="Prioridades fora do prazo (de quantas avaliadas)"
          eixoMax={5}
        />
      )}
      {verVolume && (
        <SerieMensal
          id="tendencia-sustentacao-volume"
          titulo="Chamados abertos por mês (últimos 6 meses)"
          subtitulo="Conta os chamados abertos em cada mês, do dia 1 ao último dia."
          unidade="chamados"
          forma="barras"
          pontos={volume}
          marcacoes={t.criterios.serie}
          frase={fraseDaSerie(volume, true)}
          colunaValor="Chamados abertos"
        />
      )}
    </div>
  )
}
