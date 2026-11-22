import {
  JANELA_PERCENTIS_PADRAO,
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

/**
 * Tendência dos 6 últimos meses fechados da Sustentação: prioridades fora do alvo ("k de m avaliadas", por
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
          titulo="Prioridades com aderência ao SLA abaixo de 90%, últimos 6 meses"
          subtitulo={`Cada ponto: janela de ${JANELA} até o fim do mês; k de m prioridades avaliadas (20 chamados ou mais)`}
          unidade="prioridades"
          forma="linha"
          vazio="Ainda não há histórico suficiente: nenhuma prioridade teve 20 chamados ou mais em nenhum dos últimos 6 meses."
          vazioJanela="Ainda não há histórico suficiente: nenhuma prioridade teve 20 chamados ou mais, com a janela de 12 semanas completa, em nenhum dos últimos 6 meses."
          pontos={sla}
          notas={comNota ? [TEXTO_NOTA_QUALQUER['excecao-sla-sem-fonte']] : []}
          notasTestid="notas-tendencia-sla"
          marcacoes={marcacoesUnicas(t.criterios)}
          frase={fraseDaSerieSla(sla)}
          colunaValor="Fora do alvo (k de m avaliadas)"
          eixoMax={5}
        />
      )}
      {verVolume && (
        <SerieMensal
          id="tendencia-sustentacao-volume"
          titulo="Chamados abertos por mês, últimos 6 meses"
          subtitulo="Contagem do mês-calendário, pela data de abertura (a base do S3)"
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
