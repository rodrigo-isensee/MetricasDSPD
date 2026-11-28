import { useState } from 'react'
import { TIPOS_CARD, type FiltrosFluxo } from '@metricas-dspd/contratos'
import { Barras, Histograma } from '@/components/charts'
import {
  AmostraInsuficiente,
  CartaoMetrica,
  SeletorLocal,
  SeloAmostraPequena,
  TabelaDados,
  contagemDaAmostra,
} from '@/components/ui'
import { useParametroLocal } from '@/features/filtros'
import { fmtMes } from '@/lib/formatar'
import { LeiaJunto } from '@/features/complementares/LeiaJunto'
import { fraseDeCada100, rotuloDoNivel } from '@/content/termos-base'
import { NOTAS_OPERACIONAL } from '../notas'
import {
  MARCA_EM_ANDAMENTO,
  distanciaExibidaO9,
  fmtDiasTempo,
  fmtTempo,
  fraseDistanciaO9,
  textoDistanciaO9,
  mesEmAndamento,
} from '../tempo'
import { propsCartao, slug } from '@/features/painel/propsCartao'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

const VALORES = TIPOS_CARD.map(slug)
const RELOGIOS = [
  { chave: 'cliente', curto: 'Do pedido', rotulo: 'Do pedido à entrega (Cliente)' },
  {
    chave: 'equipe',
    curto: 'Da saída da fila',
    rotulo: 'Da saída da fila (backlog) à entrega (Equipe)',
  },
  {
    chave: 'ciclo',
    curto: 'Do compromisso',
    rotulo: 'Do compromisso à entrega (Ciclo)',
  },
] as const
type Chave = (typeof RELOGIOS)[number]['chave']
type Par = { p50: number; p85: number }
/** Mês do O9: o valor normal; sem ele, o irmão de amostra pequena (regra 4a), com o n escrito na célula. */
function celulaMensal(
  m: Record<Chave, Par | null> &
    Partial<Record<`${Chave}AmostraPequena`, { n: number; valor: Par } | undefined>>,
  chave: Chave,
  nivel: 'p50' | 'p85',
  unidade: string,
): string {
  const normal = m[chave]
  if (normal) return fmtTempo(normal[nivel])
  const pequena = m[`${chave}AmostraPequena`]
  if (!pequena) return '-'
  return `${fmtTempo(pequena.valor[nivel])} (amostra pequena: ${contagemDaAmostra(pequena.n, unidade)})`
}
const dias = fmtDiasTempo
/** "tempo típico (P50)": o rótulo compartilhado em minúscula, para entrar no meio da frase (A1 e A2 da UX do W2-F8). */
const nivelP50 = rotuloDoNivel('p50').replace(/^./, (l) => l.toLowerCase())

/** O9: os três relógios, UM tipo por vez, mesma escala. Percentis e histogramas só com 20 itens ou mais. */
export function CartaoO9({ filtros }: { filtros: FiltrosFluxo }) {
  const q = useMetricaDoCartao('O9', filtros)
  const d = q.dados
  const maior = d ? [...d.classes].sort((a, b) => b.n - a.n)[0]?.tipo : undefined
  const [aba, setAba] = useParametroLocal('o9', VALORES, slug(maior ?? TIPOS_CARD[0]))
  const [qual, setQual] = useState<Chave>('ciclo')
  const c = d?.classes.find((x) => slug(x.tipo) === aba)
  // Regra 4a: de 1 a 19 itens o servidor pode mandar o valor no envelope "insuficiente"; o front mostra com o selo.
  const r = c?.relogios.valor
  const h = c?.histogramas.valor
  const pequena = c?.relogios.status === 'insuficiente' && r !== undefined
  const leitura =
    c && r
      ? `No ${nivelP50} de ${c.tipo}, o pedido leva ${dias(r.cliente.p50)} do pedido à entrega; ${fmtTempo(r.equipe.p50)} desde que o item saiu da fila (backlog); ${fmtTempo(r.ciclo.p50)} desde que a equipe se comprometeu. Ou seja, ${fraseDistanciaO9(r.cliente.p50, r.ciclo.p50)}.${pequena ? ` Amostra pequena: ${contagemDaAmostra(c.relogios.n, d?.base.unidade)}.` : ''}`
      : c
        ? `${c.tipo}: amostra pequena, ${contagemDaAmostra(c.n, d?.base.unidade)}. Use com cuidado; os relógios ainda não aparecem.`
        : undefined
  return (
    <CartaoMetrica
      {...propsCartao('O9', q, NOTAS_OPERACIONAL.O9)}
      {...(d && c?.relogios.status === 'insuficiente' && !r
        ? { baseVariante: 'insuficiente' as const }
        : {})}
      {...(leitura ? { leitura } : {})}
      {...(d ? { janelaPercentis: d.janelaPercentis, periodo: filtros.periodo } : {})}
      {...(r
        ? {
            selos: (
              <span className="rounded-full border border-borda bg-superficie-2 px-2 py-0.5 text-sm">
                Antes do compromisso, no {nivelP50}: {textoDistanciaO9(r.cliente.p50, r.ciclo.p50)}{' '}
                {distanciaExibidaO9(r.cliente.p50, r.ciclo.p50) === 1 ? 'dia útil' : 'dias úteis'}
                {pequena ? ' (amostra pequena)' : ''}
              </span>
            ),
          }
        : {})}
      className="lg:col-span-12"
    >
      {d && (
        <SeletorLocal
          codigo="O9"
          rotulo="Ver por tipo"
          valor={aba}
          onChange={setAba}
          itens={d.classes.map((x) => ({
            valor: slug(x.tipo),
            rotulo: x.tipo,
            contagem: x.n,
            insuficiente: x.relogios.status === 'insuficiente' && !x.relogios.valor,
          }))}
        >
          {c && (
            <div className="flex flex-col gap-4">
              {pequena && c.relogios.status === 'insuficiente' && (
                <SeloAmostraPequena n={c.relogios.n} unidade={d.base.unidade} />
              )}
              {r ? (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <Barras
                    descricao={`Os três relógios, ${rotuloDoNivel('p50')} e ${rotuloDoNivel('p85')}, mesma escala (${c.tipo})`}
                    orientacao="horizontal"
                    unidade="dias úteis"
                    altura={170}
                    larguraRotulos={150}
                    categorias={RELOGIOS.map((x) => ({
                      rotulo: x.curto,
                      valores: { p50: r[x.chave].p50, p85: r[x.chave].p85 },
                    }))}
                    series={[
                      { chave: 'p50', rotulo: rotuloDoNivel('p50'), cor: 1, padrao: 'liso' },
                      { chave: 'p85', rotulo: rotuloDoNivel('p85'), cor: 2, padrao: 'liso' },
                    ]}
                  />
                  <TabelaDados
                    codigo="O9-relogios"
                    ordemFixa
                    legenda={`Tempos dos três relógios (${c.tipo})`}
                    colunas={[
                      { chave: 'rel', titulo: 'Relógio' },
                      {
                        chave: 'p50',
                        titulo: `${rotuloDoNivel('p50')} (dias úteis)`,
                        termo: 'p50',
                        alinhar: 'direita',
                      },
                      {
                        chave: 'p85',
                        titulo: `${rotuloDoNivel('p85')} (dias úteis)`,
                        termo: 'p85',
                        alinhar: 'direita',
                      },
                      {
                        chave: 'p95',
                        titulo: `${rotuloDoNivel('p95')} (dias úteis)`,
                        termo: 'p95',
                        alinhar: 'direita',
                      },
                    ]}
                    linhas={RELOGIOS.map((x) => ({
                      rel: x.rotulo,
                      p50: fmtTempo(r[x.chave].p50),
                      p85: fmtTempo(r[x.chave].p85),
                      p95: fmtTempo(r[x.chave].p95),
                    }))}
                  />
                </div>
              ) : (
                c.relogios.status === 'insuficiente' && (
                  <AmostraInsuficiente
                    n={c.relogios.n}
                    unidade={d.base.unidade}
                    codigo="O9"
                    oQue="Percentis e histogramas"
                  />
                )
              )}
              {h && r && (
                <details className="text-sm" data-testid="o9-detalhes">
                  <summary className="alvo cursor-pointer text-acento underline">
                    Ver detalhes
                  </summary>
                  <label className="mt-2 flex flex-wrap items-center gap-2">
                    Ver o histograma de:
                    <select
                      className="alvo rounded border border-borda bg-superficie px-2"
                      value={qual}
                      onChange={(e) => setQual(e.target.value as Chave)}
                    >
                      {RELOGIOS.map((x) => (
                        <option key={x.chave} value={x.chave}>
                          {x.curto.toLowerCase()}
                        </option>
                      ))}
                    </select>
                  </label>
                  <h4 className="mt-2 text-sm font-semibold">
                    {RELOGIOS.find((x) => x.chave === qual)?.rotulo}
                  </h4>
                  <p className="text-texto-2">{fraseDeCada100('p85', dias(r[qual].p85))}.</p>
                  <Histograma
                    faixas={h[qual]}
                    unidadeX="dias úteis"
                    descricao={`Histograma de ${RELOGIOS.find((x) => x.chave === qual)?.rotulo} (${c.tipo})`}
                    altura={150}
                  />
                </details>
              )}
              <TabelaDados
                codigo="O9-mensal"
                ordemFixa
                legenda={`${rotuloDoNivel('p50')} e ${rotuloDoNivel('p85')} por mês (${c.tipo})`}
                colunas={[
                  { chave: 'mes', titulo: 'Mês' },
                  ...RELOGIOS.flatMap((x) =>
                    (['p50', 'p85'] as const).map((n) => ({
                      chave: `${x.chave}${n}`,
                      titulo: `${x.curto}, ${rotuloDoNivel(n)}`,
                      alinhar: 'direita' as const,
                    })),
                  ),
                ]}
                linhas={c.serieMensal.map((m) => ({
                  mes:
                    fmtMes(m.mes) +
                    (mesEmAndamento(m.mes, d.janelaPercentis.fim) ? MARCA_EM_ANDAMENTO : ''),
                  ...Object.fromEntries(
                    RELOGIOS.flatMap((x) =>
                      (['p50', 'p85'] as const).map((n) => [
                        `${x.chave}${n}`,
                        celulaMensal(m, x.chave, n, d.base.unidade),
                      ]),
                    ),
                  ),
                }))}
              />
            </div>
          )}
        </SeletorLocal>
      )}
      <LeiaJunto id="o9" />
    </CartaoMetrica>
  )
}
