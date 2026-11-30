import { Barras } from '@/components/charts'
import { CartaoMetrica, SeloAmostraPequena, TabelaDados } from '@/components/ui'
import { PRIORIDADES, type FiltrosSustentacao, type ResultadoS3 } from '@metricas-dspd/contratos'
import { entradaDoCatalogo } from '@/content/catalogo-metricas'
import { fmtInteiro, fmtMes, fmtPct, plural } from '@/lib/formatar'
import { useParametroLocal } from '@/features/filtros'
import { NOTAS_SUSTENTACAO } from '../notas'
import { LeiaJunto } from '@/features/complementares/LeiaJunto'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

const MODOS = ['absoluto', 'proporcao'] as const
const SEM_PRIORIDADE = 'Sem prioridade (P1 a P5)'
type Mes = ResultadoS3['meses'][number]
/** Regra 4a (11a): de 1 a 19 chamados no mês o percentual vem do irmão `AmostraPequena`; o `pct` segue null. Cada irmão por si. */
const p1p2De = (x: Mes) => x.p1p2Pct ?? x.p1p2PctAmostraPequena?.valor ?? null
const pctDe = (p: Mes['porPrioridade'][number]) => p.pct ?? p.pctAmostraPequena?.valor ?? null
const temIrmao = (x: Mes) =>
  x.p1p2Pct === null &&
  (x.p1p2PctAmostraPequena !== undefined || x.porPrioridade.some((p) => p.pctAmostraPequena))
/** "n chamados" do mês: o n do irmão do P1 + P2 (a base do percentual), ou o total quando só as prioridades têm irmão. */
const contagem = (x: Mes) => {
  const n = x.p1p2PctAmostraPequena?.n ?? x.total
  return `${fmtInteiro(n)} ${plural(n, 'chamado', 'chamados')}`
}
const soma = (x: { porPrioridade: readonly { n: number }[] }) =>
  x.porPrioridade.reduce((a, p) => a + p.n, 0)

export function CartaoS3({ filtros }: { filtros: FiltrosSustentacao }) {
  const m = entradaDoCatalogo('S3')
  const q = useMetricaDoCartao('S3', filtros)
  const [modo, setModo] = useParametroLocal('s3', MODOS, 'absoluto')
  const d = q.dados
  const prop = modo === 'proporcao'
  const ultimo = d && [...d.meses].reverse().find((x) => !x.emAndamento && x.total > 0)
  const nasBarras = ultimo ? soma(ultimo) : 0
  const foraDaEscala = ultimo ? Math.max(0, ultimo.total - nasBarras) : 0
  const p1p2 = ultimo
    ? ultimo.porPrioridade
        .filter((x) => x.prioridade === 'P1' || x.prioridade === 'P2')
        .reduce((a, x) => a + x.n, 0)
    : 0
  const pequena = ultimo?.p1p2PctAmostraPequena
  const leitura = d
    ? ultimo
      ? `Em ${fmtMes(ultimo.mes)} ${plural(ultimo.total, 'entrou', 'entraram')} ${fmtInteiro(ultimo.total)} ${plural(ultimo.total, 'chamado', 'chamados')}${ultimo.p1p2Pct !== null ? `; ${fmtInteiro(p1p2)} (${fmtPct(ultimo.p1p2Pct, 0)}) ${plural(p1p2, 'foi', 'foram')} P1 ou P2.` : pequena ? `; ${fmtInteiro(p1p2)} (${fmtPct(pequena.valor, 0)}, amostra pequena: ${fmtInteiro(pequena.n)} ${plural(pequena.n, 'chamado', 'chamados')}) ${plural(p1p2, 'foi', 'foram')} P1 ou P2.` : '; a proporção de P1 e P2 deste mês não foi calculada.'}${foraDaEscala > 0 ? ` ${fmtInteiro(foraDaEscala)} ${plural(foraDaEscala, 'chamado não tem', 'chamados não têm')} prioridade de P1 a P5.` : ''}`
      : 'Sem mês fechado com chamados no período.'
    : undefined
  const comAviso = d?.meses.filter(temIrmao) ?? []
  // Mês sem chamado não tem o que calcular e não sugere falha do servidor; com 20 ou mais e sem valor, entra na lista.
  const semProporcao =
    d?.meses.filter((x) => x.total > 0 && x.p1p2Pct === null && !temIrmao(x)) ?? []
  const semP1p2 = comAviso.filter((x) => x.p1p2PctAmostraPequena === undefined)
  return (
    <CartaoMetrica
      codigo="S3"
      titulo={m.nome}
      pergunta={m.pergunta}
      estado={q.estado}
      atualizando={q.atualizando}
      {...(d ? { base: d.base, criterios: d.criterios } : {})}
      {...(leitura ? { leitura } : {})}
      notasDoCartao={d?.notas}
      nota={NOTAS_SUSTENTACAO.S3 as NonNullable<(typeof NOTAS_SUSTENTACAO)[string]>}
      meta={m.meta}
      fonte={m.fonte}
      granularidade={m.granularidade}
      onTentarDeNovo={q.recarregar}
      erro={q.erro}
      className="lg:col-span-12"
      acoes={
        <div role="group" aria-label="Visão do volume" className="flex flex-wrap gap-1 text-xs">
          {MODOS.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={modo === v}
              onClick={() => setModo(v)}
              className={`alvo rounded border px-2 ${modo === v ? 'border-acento bg-acento-fundo font-semibold' : 'border-borda-controle'}`}
            >
              {v === 'absoluto' ? 'Absoluto' : 'Proporção'}
            </button>
          ))}
        </div>
      }
    >
      {d && (
        <div className="flex flex-col gap-3">
          <Barras
            descricao={
              prop
                ? 'Proporção de chamados por prioridade, por mês'
                : 'Chamados por prioridade, por mês'
            }
            unidade={prop ? '%' : 'chamados'}
            formatar={prop ? (v) => fmtPct(v, 0) : fmtInteiro}
            modo="empilhado"
            somaTotal={!prop}
            categorias={d.meses.map((x) => ({
              rotulo: fmtMes(x.mes),
              emAndamento: x.emAndamento,
              valores: {
                ...Object.fromEntries(
                  x.porPrioridade.map((p) => [p.prioridade, prop ? pctDe(p) : p.n]),
                ),
                ...(!prop && x.total > soma(x) ? { [SEM_PRIORIDADE]: x.total - soma(x) } : {}),
                ...(prop ? { p1p2: p1p2De(x) } : {}),
              },
            }))}
            series={[
              ...PRIORIDADES.map((p) => ({ chave: p, rotulo: p })),
              ...(prop ? [] : [{ chave: SEM_PRIORIDADE, rotulo: SEM_PRIORIDADE, cor: 7 as const }]),
            ]}
            {...(prop
              ? {
                  linha: {
                    chave: 'p1p2',
                    rotulo: 'P1 + P2',
                    unidade: '%',
                    formatar: (v: number) => fmtPct(v, 0),
                  },
                }
              : {})}
          />
          {prop && comAviso.length > 0 && (
            <p className="text-sm text-texto-2" data-testid="s3-amostra-pequena">
              Amostra pequena (menos de 20 chamados no mês;{' '}
              {semP1p2.length === comAviso.length
                ? 'as proporções por prioridade vêm com o aviso'
                : 'a proporção vem com o aviso'}
              ): {comAviso.map((x) => `${fmtMes(x.mes)} (${contagem(x)})`).join(', ')}.
              {semP1p2.length > 0 &&
                ` A proporção de P1 + P2 não foi calculada em: ${semP1p2.map((x) => fmtMes(x.mes)).join(', ')}.`}
            </p>
          )}
          {prop && semProporcao.length > 0 && (
            <p className="text-sm text-texto-2" data-testid="s3-sem-proporcao">
              Sem proporção (o servidor não devolveu o cálculo; o absoluto permanece):{' '}
              {semProporcao.map((x) => fmtMes(x.mes)).join(', ')}.
            </p>
          )}
          <TabelaDados
            codigo="S3-resumo"
            ordemFixa
            legenda="Chamados por mês, proporção de P1 e P2 e ajustes manuais de prioridade no mês (cruzamento com S7)"
            colunas={[
              { chave: 'mes', titulo: 'Mês' },
              { chave: 'total', titulo: 'Chamados', alinhar: 'direita' },
              { chave: 'p1p2', titulo: 'P1 + P2', alinhar: 'direita' },
              {
                chave: 'aj',
                titulo: 'Ajustes manuais de prioridade no mês (S7)',
                alinhar: 'direita',
              },
            ]}
            linhas={d.meses.map((x) => ({
              mes: x.emAndamento ? `${fmtMes(x.mes)} (em andamento)` : fmtMes(x.mes),
              total: fmtInteiro(x.total),
              p1p2:
                x.p1p2Pct !== null ? (
                  fmtPct(x.p1p2Pct, 0)
                ) : x.p1p2PctAmostraPequena ? (
                  <div className="flex flex-col items-end gap-1">
                    {fmtPct(x.p1p2PctAmostraPequena.valor, 0)}
                    <SeloAmostraPequena n={x.p1p2PctAmostraPequena.n} unidade="chamado" />
                  </div>
                ) : (
                  '— sem percentual neste mês'
                ),
              aj: x.ajustesManuais === null ? 'sem dado' : fmtInteiro(x.ajustesManuais),
            }))}
          />
          <LeiaJunto id="s3" />
        </div>
      )}
    </CartaoMetrica>
  )
}
