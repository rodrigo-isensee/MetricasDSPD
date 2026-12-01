import { MOTIVOS_ESCALACAO_PUBLICADOS, type FiltrosSustentacao } from '@metricas-dspd/contratos'
import { entradaDoCatalogo } from '@/content/catalogo-metricas'
import { fmtInteiro, fmtPct } from '@/lib/formatar'
import { NOTAS_SUSTENTACAO } from '../notas'
import { CartaoMotivos, semPercentual } from './CartaoMotivos'
import { NotaForaDoFluxo } from './comuns'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

const FOCO = 'Sem conhecimento técnico no N1'

export function CartaoS5({ filtros }: { filtros: FiltrosSustentacao }) {
  const m = entradaDoCatalogo('S5')
  const q = useMetricaDoCartao('S5', filtros)
  const d = q.dados
  const dois = d?.motivos.slice(0, 2)
  const leitura = d
    ? d.base.n >= 20 && dois && dois.length === 2 && dois[0]?.pct != null && dois[1]?.pct != null
      ? `Os dois motivos mais frequentes (${dois[0].motivo} e ${dois[1].motivo}) somam ${fmtPct(dois[0].pct + dois[1].pct, 0)} dos ${fmtInteiro(d.base.n)} chamados escalados.`
      : `${fmtInteiro(d.base.n)} ${d.base.n === 1 ? 'chamado escalado' : 'chamados escalados'}${
          d.base.n === 0 || d.base.n >= 20
            ? '.'
            : semPercentual(d.base.n, d.motivos)
              ? '; as contagens aparecem; o percentual não foi enviado.'
              : '; abaixo de 20 os percentuais vêm com o aviso de amostra pequena.'
        }`
    : undefined
  return (
    <CartaoMotivos
      chave="s5"
      dominio={MOTIVOS_ESCALACAO_PUBLICADOS}
      motivos={d?.motivos ?? []}
      evolucao={d?.evolucao ?? []}
      base={d?.base}
      total={d?.base.n ?? 0}
      {...(d ? { naoInformado: d.naoInformado } : {})}
      tituloEixo="% dos chamados escalados"
      foco={FOCO}
      extra={d && <NotaForaDoFluxo n={d.foraDoFluxo} testid="s5-fora-do-fluxo" />}
      estadoProps={{
        codigo: 'S5',
        titulo: m.nome,
        pergunta: m.pergunta,
        estado: q.estado,
        atualizando: q.atualizando,
        ...(d && d.foraDoFluxo > 0
          ? {
              complementoVazio: (
                <NotaForaDoFluxo n={d.foraDoFluxo} testid="s5-fora-do-fluxo" vazio />
              ),
            }
          : {}),
        ...(d ? { criterios: d.criterios, notasDoCartao: d.notas } : {}),
        ...(leitura ? { leitura } : {}),
        nota: NOTAS_SUSTENTACAO.S5 as NonNullable<(typeof NOTAS_SUSTENTACAO)[string]>,
        meta: m.meta,
        fonte: m.fonte,
        granularidade: m.granularidade,
        onTentarDeNovo: q.recarregar,
        erro: q.erro,
      }}
    />
  )
}
