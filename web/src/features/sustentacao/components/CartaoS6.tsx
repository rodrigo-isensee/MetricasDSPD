import { NumeroGrande, contagemDaAmostra } from '@/components/ui'
import { MOTIVOS_ENCERRAMENTO_PUBLICADOS, type FiltrosSustentacao } from '@metricas-dspd/contratos'
import { entradaDoCatalogo } from '@/content/catalogo-metricas'
import { fmtInteiro, fmtPct } from '@/lib/formatar'
import { NOTAS_SUSTENTACAO } from '../notas'
import { CartaoMotivos } from './CartaoMotivos'
import { NotaForaDoFluxo, TextoInsuficiente } from './comuns'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

export function CartaoS6({ filtros }: { filtros: FiltrosSustentacao }) {
  const m = entradaDoCatalogo('S6')
  const q = useMetricaDoCartao('S6', filtros)
  const d = q.dados
  const t = d?.taxaContorno
  const leitura = d
    ? d.taxaContorno.status === 'ok'
      ? `${fmtPct(d.taxaContorno.pct, 0)} dos encerramentos foram por contorno (${fmtInteiro(d.taxaContorno.k)} de ${fmtInteiro(d.taxaContorno.n)}): cada um é candidato a Registro de Problema.`
      : d.taxaContorno.pct !== undefined
        ? `Taxa de contorno em amostra pequena: ${fmtPct(d.taxaContorno.pct, 0)}, ${fmtInteiro(d.taxaContorno.k)} por contorno em ${contagemDaAmostra(d.taxaContorno.n, d.base.unidade)}.`
        : `Taxa de contorno indisponível: amostra pequena, ${contagemDaAmostra(d.taxaContorno.n, d.base.unidade)} (${fmtInteiro(d.taxaContorno.k)} por contorno).`
    : undefined
  return (
    <CartaoMotivos
      chave="s6"
      dominio={MOTIVOS_ENCERRAMENTO_PUBLICADOS}
      motivos={d?.motivos ?? []}
      evolucao={d?.evolucao ?? []}
      base={d?.base}
      total={d?.base.n ?? 0}
      {...(d ? { naoInformado: d.naoInformado } : {})}
      tituloEixo="% dos encerramentos"
      extra={
        t && (
          <>
            <NotaForaDoFluxo n={d.foraDoFluxo} testid="s6-fora-do-fluxo" />
            <NumeroGrande
              data-testid="s6-taxa-contorno"
              valor={t.pct !== undefined ? fmtPct(t.pct, 0) : '—'}
              rotulo="Taxa de contorno"
              textoCompleto={
                t.pct !== undefined
                  ? `Taxa de contorno${t.status === 'ok' ? '' : ' (amostra pequena)'}: ${fmtPct(t.pct, 0)}, ${t.k} de ${t.n} ${t.n === 1 ? 'encerramento' : 'encerramentos'}`
                  : `Taxa de contorno indisponível: ${t.k} de ${t.n}, abaixo de 20`
              }
              complemento={
                t.pct !== undefined ? (
                  `${fmtInteiro(t.k)} de ${fmtInteiro(t.n)}`
                ) : (
                  <TextoInsuficiente n={t.n} />
                )
              }
              className="w-fit"
            />
          </>
        )
      }
      estadoProps={{
        codigo: 'S6',
        titulo: m.nome,
        pergunta: m.pergunta,
        estado: q.estado,
        atualizando: q.atualizando,
        ...(d && d.foraDoFluxo > 0
          ? {
              complementoVazio: (
                <NotaForaDoFluxo n={d.foraDoFluxo} testid="s6-fora-do-fluxo" vazio />
              ),
            }
          : {}),
        ...(d ? { criterios: d.criterios } : {}),
        ...(leitura ? { leitura } : {}),
        nota: NOTAS_SUSTENTACAO.S6 as NonNullable<(typeof NOTAS_SUSTENTACAO)[string]>,
        meta: m.meta,
        fonte: m.fonte,
        granularidade: m.granularidade,
        onTentarDeNovo: q.recarregar,
        erro: q.erro,
      }}
    />
  )
}
