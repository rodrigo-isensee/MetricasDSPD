import { TIPOS_CARD, type FiltrosFluxo } from '@metricas-dspd/contratos'
import { SerieLinhas } from '@/components/charts'
import {
  AmostraInsuficiente,
  CartaoMetrica,
  CelulaInsuficiente,
  NumeroGrande,
  SeloAmostraPequena,
  SeletorLocal,
  TabelaDados,
  celula,
  contagemDaAmostra,
} from '@/components/ui'
import { NIVEIS_PERCENTIL, fraseDeCada100, leituraPercentil } from '@/content/termos-base'
import { useParametroLocal } from '@/features/filtros'
import { fmtData, fmtDataCurta, fmtInteiro } from '@/lib/formatar'
import { NOTAS_OPERACIONAL } from '../notas'
import { fmtDiasTempo, fmtTempo, valorExibidoTempo } from '../tempo'
import { propsCartao, slug } from '@/features/painel/propsCartao'
import { LeiaJunto } from '@/features/complementares/LeiaJunto'
import { tipoPredominante } from '../resumo/modelo'
import { HistogramaO3 } from './HistogramaO3'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

const VALORES = TIPOS_CARD.map(slug)
const unidadeDias = (n: number) => (valorExibidoTempo(n) === 1 ? 'dia útil' : 'dias úteis')

/** Dois prazos e o sentido da mudança, em palavras (menos dias é melhor). Sem os dois prazos, nada a dizer. */
const textoVariacao = (anterior: number, atual: number): string => {
  // Compara os números exibidos (uma casa abaixo de 5 dias), para o sentido bater com o que se lê.
  const a = valorExibidoTempo(anterior)
  const h = valorExibidoTempo(atual)
  const sentido = h < a ? 'melhorou' : h > a ? 'piorou' : 'ficou igual'
  return `${fmtDiasTempo(anterior)} antes, ${fmtDiasTempo(atual)} agora: o prazo seguro ${sentido}.`
}

/** O3: tempo de ciclo, UM tipo por vez. Com 20 itens ou mais, percentis normais; de 1 a 19, só com o valor do servidor e o selo de amostra pequena; sem valor, o aviso. Média nunca é exibida. */
export function CartaoO3({ filtros }: { filtros: FiltrosFluxo }) {
  const q = useMetricaDoCartao('O3', filtros)
  const d = q.dados
  const maior = d ? tipoPredominante(d)?.tipo : undefined
  const [aba, setAba] = useParametroLocal('o3', VALORES, slug(maior ?? TIPOS_CARD[0]))
  const c = d?.classes.find((x) => slug(x.tipo) === aba)
  const est = c?.estatistica
  // Decisão 11a: de 1 a 19 itens o servidor pode mandar o valor junto (com o selo); sem ele, segue o aviso.
  const p = est?.valor
  const frase = (n: 'p50' | 'p85', v: number) =>
    fraseDeCada100(n, fmtDiasTempo(v), { verbo: 'ficam prontos' })
  const leitura =
    c && p
      ? `${c.tipo}: ${frase('p50', p.p50)}; ${frase('p85', p.p85)}.`
      : c
        ? `${c.tipo}: percentis indisponíveis: amostra pequena, ${contagemDaAmostra(c.n, d?.base.unidade)}.`
        : undefined
  const v = c?.variacaoP85
  return (
    <CartaoMetrica
      {...propsCartao('O3', q, NOTAS_OPERACIONAL.O3)}
      notasDoCartao={d?.notas}
      {...(d && est?.status === 'insuficiente' && !p
        ? { baseVariante: 'insuficiente' as const }
        : {})}
      {...(leitura ? { leitura } : {})}
      {...(d ? { janelaPercentis: d.janelaPercentis, periodo: filtros.periodo } : {})}
      className="lg:col-span-12"
    >
      {d && (
        <div className="flex flex-col gap-4">
          <TabelaDados
            busca
            codigo="O3-resumo"
            legenda="Resumo por tipo: itens e percentis do tempo de ciclo"
            colunas={[
              { chave: 'tipo', titulo: 'Tipo', ordenar: 'texto' },
              { chave: 'n', titulo: 'Itens', alinhar: 'direita', ordenar: 'numero', barra: true },
              {
                chave: 'p50',
                titulo: 'P50 (dias úteis)',
                termo: 'p50',
                alinhar: 'direita',
                ordenar: 'numero',
              },
              {
                chave: 'p85',
                titulo: 'P85 (dias úteis)',
                termo: 'p85',
                alinhar: 'direita',
                ordenar: 'numero',
              },
              {
                chave: 'p95',
                titulo: 'P95 (dias úteis)',
                termo: 'p95',
                alinhar: 'direita',
                ordenar: 'numero',
              },
            ]}
            amostraInsuficiente={(i) => d.classes[i]?.estatistica.status !== 'ok'}
            linhas={d.classes.map((x) => {
              const e = x.estatistica
              return {
                tipo: x.tipo,
                n: celula(fmtInteiro(x.n), x.n),
                p50:
                  e.status === 'ok'
                    ? celula(fmtTempo(e.valor.p50), e.valor.p50)
                    : celula(<CelulaInsuficiente />, null),
                p85:
                  e.status === 'ok'
                    ? celula(fmtTempo(e.valor.p85), e.valor.p85)
                    : celula(<CelulaInsuficiente />, null),
                p95:
                  e.status === 'ok'
                    ? celula(fmtTempo(e.valor.p95), e.valor.p95)
                    : celula(<CelulaInsuficiente />, null),
              }
            })}
          />
          <SeletorLocal
            codigo="O3"
            rotulo="Ver por tipo"
            valor={aba}
            onChange={(x) => setAba(x)}
            itens={d.classes.map((x) => ({
              valor: slug(x.tipo),
              rotulo: x.tipo,
              contagem: x.n,
              insuficiente: x.estatistica.status === 'insuficiente',
            }))}
          >
            {c && (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                  <div className="lg:col-span-8">
                    <HistogramaO3 classe={c} valor={p} unidade={d.base.unidade} />
                  </div>
                  <div className="flex flex-col gap-2 lg:col-span-4">
                    {p ? (
                      <>
                        {est.status === 'insuficiente' && (
                          <SeloAmostraPequena
                            n={c.faixasDiasAmostraPequena?.n ?? est.n}
                            unidade={d.base.unidade}
                          />
                        )}
                        <NumeroGrande
                          valor={fmtTempo(p.p50)}
                          rotulo={`${NIVEIS_PERCENTIL.p50.nome} · ${unidadeDias(p.p50)}`}
                          complemento={frase('p50', p.p50)}
                          termo="p50"
                          textoCompleto={leituraPercentil('p50', fmtDiasTempo(p.p50))}
                        />
                        <NumeroGrande
                          valor={fmtTempo(p.p85)}
                          rotulo={`${NIVEIS_PERCENTIL.p85.nome} · ${unidadeDias(p.p85)}`}
                          complemento={frase('p85', p.p85)}
                          termo="p85"
                          textoCompleto={leituraPercentil('p85', fmtDiasTempo(p.p85))}
                        />
                      </>
                    ) : (
                      est?.status === 'insuficiente' && (
                        <AmostraInsuficiente
                          n={est.n}
                          unidade={d.base.unidade}
                          codigo="O3"
                          oQue="Percentis"
                        />
                      )
                    )}
                  </div>
                </div>
                {v && (
                  <p className="text-sm" data-testid="o3-variacao">
                    {v.status === 'ok' &&
                    v.variacaoPct !== null &&
                    v.atual !== null &&
                    v.anterior !== null
                      ? `Mesma janela, seis meses antes (${fmtData(v.janelaAnterior.inicio)} a ${fmtData(v.janelaAnterior.fim)}): ${textoVariacao(v.anterior, v.atual)}`
                      : 'Comparação indisponível: amostra insuficiente em uma das janelas.'}
                  </p>
                )}
                <SerieLinhas
                  descricao={`Como o prazo seguro evoluiu (${c.tipo})`}
                  unidade="dias úteis"
                  formatarX={(x) => fmtDataCurta(x)}
                  pontos={c.serieP85.map((s) => ({ x: s.semana, valores: { p85: s.p85 } }))}
                  series={[{ chave: 'p85', rotulo: 'P85 (janela móvel)', cor: 1, traco: 'solido' }]}
                  marcacoes={d.criterios.serie}
                  altura={200}
                />
              </div>
            )}
          </SeletorLocal>
          <LeiaJunto id="o3" />
        </div>
      )}
    </CartaoMetrica>
  )
}
