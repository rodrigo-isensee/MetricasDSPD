import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { Barras } from '@/components/charts'
import { CartaoMetrica, NumeroGrande, SeloAmostraPequena, useCartaoVisivel } from '@/components/ui'
import { contagemDaAmostra } from '@/components/ui/BadgeBase'
import { fmtDataCurta, fmtInteiro, fmtMes, fmtNumero, plural } from '@/lib/formatar'
import { NOTAS_OPERACIONAL } from '../notas'
import { propsCartao, textoTaxa } from '@/features/painel/propsCartao'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

/** O18: entregas com e sem bug. Meses ainda dentro dos 30 dias de vínculo aparecem "em apuração", listrados. */
export function CartaoO18({ filtros }: { filtros: FiltrosFluxo }) {
  const o4Visivel = useCartaoVisivel('o4')
  const q = useMetricaDoCartao('O18', filtros)
  const d = q.dados
  const t = d?.totais
  // Regra 4a: de 1 a 19 cards o envelope "insuficiente" traz o valor; a tela o mostra com o selo e o n.
  type Dens = { status: 'ok' | 'insuficiente'; n: number; valor?: number }
  const dens = (e: Dens) => (e.valor !== undefined ? fmtNumero(e.valor, 2) : 'indisponível')
  const selo = (e: Dens) =>
    e.status === 'insuficiente' &&
    e.valor !== undefined && <SeloAmostraPequena n={e.n} unidade={d?.base.unidade} />
  // Sem valor (1 a 19 cards, sem irmão): o aviso diz o porquê, com o n, e o texto completo não lê "bugs por card".
  const semValor = (e: Dens, testid: string) =>
    e.status === 'insuficiente' &&
    e.valor === undefined && (
      <p className="text-xs text-texto-2" data-testid={testid}>
        Sem valor: amostra pequena, {contagemDaAmostra(e.n, d?.base.unidade)}.
      </p>
    )
  const textoDens = (rotulo: string, e: Dens) =>
    e.valor !== undefined
      ? `${rotulo}: ${dens(e)} bugs por card`
      : `${rotulo}: indisponível, amostra pequena`
  // Bugs do período que o cálculo não põe em nenhum mês (W5-12 D6): dizer quantos e por quê.
  const partesForaTodas: [number, string, string][] = [
    [
      t?.bugsForaDaJanela ?? 0,
      'apareceu depois dos 30 dias da entrega',
      'apareceram depois dos 30 dias da entrega',
    ],
    [
      t?.bugsEntregaNaoConcluida ?? 0,
      'é de entrega ainda não concluída',
      'são de entrega ainda não concluída',
    ],
    [
      t?.bugsEntregaForaDoRecorte ?? 0,
      'é de entrega de quadro que o painel não acompanha',
      'são de entrega de quadro que o painel não acompanha',
    ],
    [t?.bugsSemEntrega ?? 0, 'não tem entrega vinculada', 'não têm entrega vinculada'],
  ]
  const foraDasBarras = partesForaTodas.reduce((s, [n]) => s + n, 0)
  const partesFora = partesForaTodas
    .filter(([n]) => n > 0)
    .map(([n, um, varios]) => fmtInteiro(n) + ' ' + (n === 1 ? um : varios))
  const fechados = d ? [...d.meses].reverse().filter((m) => !m.emAndamento && !m.emApuracaoAte) : []
  const fechado = fechados.find((m) => m.taxaLimpa.pct !== undefined)
  // O rótulo "último mês fechado" só vale quando o mês mostrado é de fato o último fechado;
  // se esse não tinha percentual e o cartão recuou, o mês aparece sem o rótulo.
  const ehUltimoFechado = fechado !== undefined && fechado.mes === fechados[0]?.mes
  const leitura =
    d && t
      ? fechado
        ? `Em ${fmtMes(fechado.mes)}${ehUltimoFechado ? ' (último mês fechado)' : ''}, ${textoTaxa(fechado.taxaLimpa)} das entregas saíram sem bug.${fechado.densidadeGeral.valor !== undefined && fechado.densidadeAfetados.valor !== undefined ? ` A densidade foi de ${fmtNumero(fechado.densidadeGeral.valor, 2)} bug por card; entre os cards com bug, ${fmtNumero(fechado.densidadeAfetados.valor, 2)}${fechado.densidadeAfetados.status === 'ok' && fechado.densidadeGeral.status === 'ok' ? '' : ' (amostra pequena)'}.` : ''}`
        : `No período, ${fmtInteiro(t.comBug)} de ${fmtInteiro(t.entregues)} cards entregues tiveram bug vinculado.`
      : undefined
  return (
    <CartaoMetrica
      {...propsCartao('O18', q, NOTAS_OPERACIONAL.O18)}
      {...(leitura ? { leitura } : {})}
      className="lg:col-span-12 xl:col-span-6"
    >
      {d && t && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex flex-col gap-1">
              <NumeroGrande
                data-testid="o18-taxa-limpa"
                valor={textoTaxa(t.taxaLimpa)}
                rotulo={
                  t.taxaLimpa.pct !== undefined
                    ? 'taxa de entrega limpa'
                    : 'cards entregues (sem percentual: poucos cards)'
                }
                textoCompleto={`Taxa de entrega limpa: ${textoTaxa(t.taxaLimpa)}`}
              />
              {t.taxaLimpa.status === 'insuficiente' && t.taxaLimpa.pct !== undefined && (
                <SeloAmostraPequena n={t.taxaLimpa.n} unidade={d.base.unidade} />
              )}
            </div>
            <div className="flex flex-col gap-1">
              <NumeroGrande
                data-testid="o18-dens-geral"
                valor={dens(t.densidadeGeral)}
                rotulo="bugs por card, no geral"
                textoCompleto={textoDens('Densidade geral', t.densidadeGeral)}
              />
              {selo(t.densidadeGeral)}
              {semValor(t.densidadeGeral, 'o18-dens-geral-aviso')}
            </div>
            <div className="flex flex-col gap-1">
              <NumeroGrande
                data-testid="o18-dens-afetados"
                valor={dens(t.densidadeAfetados)}
                rotulo="bugs por card, entre os afetados"
                textoCompleto={textoDens('Densidade entre os cards afetados', t.densidadeAfetados)}
              />
              {selo(t.densidadeAfetados)}
              {semValor(t.densidadeAfetados, 'o18-dens-afetados-aviso')}
            </div>
          </div>
          {foraDasBarras > 0 && (
            <p className="text-sm text-texto-2" data-testid="o18-bugs-fora">
              {fmtInteiro(foraDasBarras)}{' '}
              {plural(foraDasBarras, 'bug do período não entra', 'bugs do período não entram')} nas
              barras: {partesFora.join(', ')}.
            </p>
          )}
          <Barras
            descricao="Entregas por mês, com e sem bug, e densidade de bugs"
            unidade="cards"
            modo="empilhado"
            somaTotal
            categorias={d.meses.map((m) => ({
              rotulo: m.emApuracaoAte
                ? `${fmtMes(m.mes)} (em apuração até ${fmtDataCurta(m.emApuracaoAte)})`
                : fmtMes(m.mes),
              emAndamento: m.emAndamento || m.emApuracaoAte !== null,
              valores: {
                semBug: m.semBug,
                comBug: m.comBug,
                densidade: m.densidadeGeral.valor ?? null,
              },
            }))}
            series={[
              { chave: 'semBug', rotulo: 'Entregas sem bug', cor: 1, padrao: 'liso' },
              { chave: 'comBug', rotulo: 'Entregas com bug', cor: 2, padrao: 'hachura' },
            ]}
            linha={{
              chave: 'densidade',
              rotulo: 'Bugs por card',
              unidade: 'bugs por card',
              formatar: (v) => fmtNumero(v, 2),
            }}
          />
          {o4Visivel && (
            <p className="text-sm">
              Leia junto com a vazão:{' '}
              <a href="#o4" className="alvo inline-flex items-center text-acento underline">
                Ver vazão (O4)
              </a>
            </p>
          )}
        </div>
      )}
    </CartaoMetrica>
  )
}
