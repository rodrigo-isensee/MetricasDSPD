import { Barras } from '@/components/charts'
import {
  CartaoMetrica,
  NumeroGrande,
  SeloAmostraPequena,
  StatusMeta,
  TabelaDados,
} from '@/components/ui'
import type { FiltrosSustentacao, ResultadoS7 } from '@metricas-dspd/contratos'
import { entradaDoCatalogo } from '@/content/catalogo-metricas'
import { fmtInteiro, fmtMes, fmtPct, plural } from '@/lib/formatar'
import { NOTAS_SUSTENTACAO } from '../notas'
import { NotaForaDoFluxo, TextoInsuficiente } from './comuns'
import { LeiaJunto } from '@/features/complementares/LeiaJunto'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

type Bloco = ResultadoS7['reclassificacaoDeTipo']

function BlocoMensal({
  id,
  titulo,
  bloco,
  complemento,
}: {
  id: string
  titulo: string
  bloco: Bloco
  complemento?: React.ReactNode
}) {
  return (
    <section aria-label={titulo} data-testid={`s7-${id}`} className="flex min-w-0 flex-col gap-2">
      <h4 className="text-sm font-semibold">{titulo}</h4>
      <NumeroGrande
        className="w-fit"
        valor={fmtInteiro(bloco.totais.ocorrencias)}
        rotulo={`em ${fmtInteiro(bloco.totais.total)} ${plural(bloco.totais.total, 'chamado', 'chamados')}`}
        textoCompleto={`${titulo}: ${bloco.totais.ocorrencias} em ${bloco.totais.total} ${plural(bloco.totais.total, 'chamado', 'chamados')}`}
        data-testid={`s7-${id}-total`}
      />
      {complemento}
      <Barras
        descricao={`${titulo}: chamados por mês`}
        unidade="chamados"
        semLegenda
        altura={200}
        categorias={bloco.meses.map((m) => ({
          rotulo: fmtMes(m.mes),
          emAndamento: m.emAndamento,
          valores: { n: m.ocorrencias },
        }))}
        series={[{ chave: 'n', rotulo: titulo, cor: id === 'prioridade' ? 1 : 2 }]}
      />
      <TabelaDados
        codigo={`S7-${id}`}
        ordemFixa
        legenda={`${titulo}: contagem e % dos chamados do mês (com menos de 20 chamados no mês a % vem com o aviso de amostra pequena)`}
        colunas={[
          { chave: 'mes', titulo: 'Mês' },
          { chave: 'n', titulo: 'Ocorrências', alinhar: 'direita' },
          { chave: 'total', titulo: 'Chamados do mês', alinhar: 'direita' },
          { chave: 'pct', titulo: '% dos chamados', alinhar: 'direita' },
        ]}
        linhas={bloco.meses.map((m) => ({
          mes: m.emAndamento ? `${fmtMes(m.mes)} (em andamento)` : fmtMes(m.mes),
          n: fmtInteiro(m.ocorrencias),
          total: fmtInteiro(m.total),
          pct:
            m.pct.status === 'ok' ? (
              fmtPct(m.pct.pct, 1)
            ) : m.pct.pct !== undefined ? (
              <div className="flex flex-col items-end gap-1">
                {fmtPct(m.pct.pct, 1)}
                <SeloAmostraPequena n={m.pct.n} unidade="chamado" />
              </div>
            ) : (
              <TextoInsuficiente n={m.pct.n} />
            ),
        }))}
      />
    </section>
  )
}

export function CartaoS7({ filtros }: { filtros: FiltrosSustentacao }) {
  const m = entradaDoCatalogo('S7')
  const q = useMetricaDoCartao('S7', filtros)
  const d = q.dados
  const j = d?.ajusteDePrioridade.justificados
  const oA = d?.ajusteDePrioridade.totais.ocorrencias ?? 0
  const oR = d?.reclassificacaoDeTipo.totais.ocorrencias ?? 0
  const leitura = d
    ? `${fmtInteiro(oA)} ${plural(oA, 'chamado teve', 'chamados tiveram')} a prioridade ajustada manualmente (${fmtInteiro(d.ajusteDePrioridade.justificados.k)} de ${fmtInteiro(d.ajusteDePrioridade.justificados.n)} ${plural(d.ajusteDePrioridade.justificados.n, 'justificado', 'justificados')}) e ${fmtInteiro(oR)} ${plural(oR, 'foi encerrado', 'foram encerrados')} como "Reclassificado, não é incidente".`
    : undefined
  return (
    <CartaoMetrica
      codigo="S7"
      titulo={m.nome}
      pergunta={m.pergunta}
      estado={q.estado}
      atualizando={q.atualizando}
      {...(d ? { base: d.base, criterios: d.criterios, notasDoCartao: d.notas } : {})}
      {...(leitura ? { leitura } : {})}
      nota={NOTAS_SUSTENTACAO.S7 as NonNullable<(typeof NOTAS_SUSTENTACAO)[string]>}
      meta={m.meta}
      fonte={m.fonte}
      granularidade={m.granularidade}
      onTentarDeNovo={q.recarregar}
      erro={q.erro}
      className="lg:col-span-12"
      {...(d && d.foraDoFluxo > 0
        ? {
            complementoVazio: (
              <NotaForaDoFluxo n={d.foraDoFluxo} testid="s7-fora-do-fluxo" variante="s7" vazio />
            ),
          }
        : {})}
    >
      {d && <NotaForaDoFluxo n={d.foraDoFluxo} testid="s7-fora-do-fluxo" variante="s7" />}
      {d && j && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <BlocoMensal
            id="prioridade"
            titulo="Ajuste manual de prioridade"
            bloco={d.ajusteDePrioridade}
            complemento={
              <p
                className="flex flex-wrap items-center gap-2 text-sm"
                data-testid="s7-justificados"
              >
                Justificados: {fmtInteiro(j.k)} de {fmtInteiro(j.n)}
                <StatusMeta
                  status={j.k === j.n ? 'dentro' : 'fora'}
                  texto={j.k === j.n ? 'Todos justificados' : 'Há ajustes sem justificativa'}
                />
              </p>
            }
          />
          <BlocoMensal
            id="tipo"
            titulo="Reclassificado, não é incidente"
            bloco={d.reclassificacaoDeTipo}
            complemento={
              <p className="text-sm text-texto-2" data-testid="s7-tipo-diferenca-s6">
                Aqui contam chamados de todas as naturezas; no S6 o mesmo motivo conta só
                incidentes, por isso os números podem diferir.
              </p>
            }
          />
          <LeiaJunto id="s7" />
        </div>
      )}
    </CartaoMetrica>
  )
}
