import { Barras } from '@/components/charts'
import {
  CartaoMetrica,
  SeletorLocal,
  SeloAmostraPequena,
  TabelaDados,
  celula,
} from '@/components/ui'
import { PRIORIDADES, type FiltrosSustentacao } from '@metricas-dspd/contratos'
import { entradaDoCatalogo } from '@/content/catalogo-metricas'
import { fmtInteiro, fmtPct, plural } from '@/lib/formatar'
import { useParametroLocal } from '@/features/filtros'
import { fmtHU, minusculo } from '../formatar'
import { NOTAS_SUSTENTACAO } from '../notas'
import { TextoInsuficiente } from './comuns'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

const VALORES = PRIORIDADES.map(minusculo)

export function CartaoS4({ filtros }: { filtros: FiltrosSustentacao }) {
  const m = entradaDoCatalogo('S4')
  const q = useMetricaDoCartao('S4', filtros)
  const [aba, setAba] = useParametroLocal('s4', VALORES, 'p1')
  const d = q.dados
  const ativa =
    d && (d.prioridades.find((p) => minusculo(p.prioridade) === aba) ?? d.prioridades[0])
  const maior = ativa?.niveis.find((x) => x.pct !== null && x.nivel === 'N1')
  // Regra 4a: com 1 a 19 chamados na prioridade o percentual do N1 vem do irmão, com o aviso e o n dele.
  const pequena = ativa?.niveis.find((x) => x.nivel === 'N1')?.pctAmostraPequena
  const leitura = ativa
    ? maior?.pct != null
      ? `${ativa.prioridade}: o N1 resolveu ${fmtPct(maior.pct, 0)} dos ${fmtInteiro(ativa.n)} chamados fechados.`
      : pequena
        ? `${ativa.prioridade}: o N1 resolveu ${fmtPct(pequena.valor, 0)} ${pequena.n === 1 ? 'do único chamado fechado' : `dos ${fmtInteiro(pequena.n)} chamados fechados`} (amostra pequena).`
        : ativa.n === 0
          ? `${ativa.prioridade}: nenhum chamado fechado no período.`
          : `${ativa.prioridade}: ${fmtInteiro(ativa.n)} ${plural(ativa.n, 'chamado fechado', 'chamados fechados')}; o servidor não devolveu o percentual do N1.`
    : undefined
  return (
    <CartaoMetrica
      codigo="S4"
      titulo={m.nome}
      pergunta={m.pergunta}
      estado={q.estado}
      atualizando={q.atualizando}
      {...(d ? { base: d.base, criterios: d.criterios } : {})}
      {...(leitura ? { leitura } : {})}
      nota={NOTAS_SUSTENTACAO.S4 as NonNullable<(typeof NOTAS_SUSTENTACAO)[string]>}
      meta="Sem meta isolada"
      fonte={m.fonte}
      granularidade={m.granularidade}
      onTentarDeNovo={q.recarregar}
      erro={q.erro}
      className="lg:col-span-12"
    >
      {d && ativa && (
        <SeletorLocal
          codigo="S4"
          rotulo="Prioridade"
          valor={minusculo(ativa.prioridade)}
          onChange={setAba}
          itens={d.prioridades.map((p) => ({
            valor: minusculo(p.prioridade),
            rotulo: p.prioridade,
            contagem: p.n,
            insuficiente: p.n < 20,
          }))}
        >
          <div className="flex flex-col gap-3" data-testid={`s4-${minusculo(ativa.prioridade)}`}>
            <p className="text-sm text-texto-2">
              Leia ao lado de S1 (tempo) e da reabertura; sem meta isolada.
            </p>
            <Barras
              orientacao="horizontal"
              descricao={`Chamados ${ativa.prioridade} resolvidos por nível`}
              unidade="chamados"
              larguraRotulos={90}
              altura={200}
              semLegenda
              categorias={ativa.niveis.map((x) => ({ rotulo: x.nivel, valores: { n: x.n } }))}
              series={[{ chave: 'n', rotulo: 'Chamados resolvidos', cor: 7 }]}
            />
            <TabelaDados
              codigo="S4-detalhe"
              busca
              legenda={`Chamados ${ativa.prioridade} por nível de resolução: volume, percentual da prioridade e tempo na etapa de atendimento (o tempo usa as últimas 12 semanas, por isso o seu número de chamados pode diferir do da linha)`}
              colunas={[
                { chave: 'nivel', titulo: 'Nível', ordenar: 'texto' },
                {
                  chave: 'n',
                  titulo: 'Chamados',
                  alinhar: 'direita',
                  ordenar: 'numero',
                  barra: true,
                },
                {
                  chave: 'pct',
                  titulo: `% de ${ativa.prioridade}`,
                  alinhar: 'direita',
                  ordenar: 'numero',
                },
                {
                  chave: 'p50',
                  titulo: 'Etapa: mediana',
                  termo: 'p50',
                  alinhar: 'direita',
                  ordenar: 'numero',
                },
                {
                  chave: 'p85',
                  titulo: 'Etapa: P85',
                  termo: 'p85',
                  alinhar: 'direita',
                  ordenar: 'numero',
                },
              ]}
              linhas={ativa.niveis.map((x) => {
                const t = x.tempoEtapa
                return {
                  nivel: x.nivel,
                  n: celula(fmtInteiro(x.n), x.n),
                  pct: celula(
                    x.pct !== null ? (
                      fmtPct(x.pct, 0)
                    ) : x.pctAmostraPequena ? (
                      <div className="flex flex-col items-end gap-1">
                        {fmtPct(x.pctAmostraPequena.valor, 0)}
                        <SeloAmostraPequena
                          n={x.pctAmostraPequena.n}
                          unidade="chamado"
                          efeito="Percentual sobre a prioridade inteira."
                        />
                      </div>
                    ) : (
                      '—'
                    ),
                    x.pct ?? x.pctAmostraPequena?.valor ?? null,
                  ),
                  p50: celula(
                    t === null ? (
                      'não se aplica'
                    ) : t.status === 'ok' ? (
                      fmtHU(t.valor.p50)
                    ) : (
                      <TextoInsuficiente n={t.n} />
                    ),
                    t?.status === 'ok' ? t.valor.p50 : null,
                  ),
                  p85: celula(
                    t === null ? 'não se aplica' : t.status === 'ok' ? fmtHU(t.valor.p85) : '—',
                    t?.status === 'ok' ? t.valor.p85 : null,
                  ),
                }
              })}
            />
            {ativa.n < 20 && (
              <p className="text-sm" data-testid="s4-insuficiente">
                <TextoInsuficiente n={ativa.n} /> ·{' '}
                {ativa.n === 0
                  ? 'sem chamados fechados nesta prioridade'
                  : ativa.niveis.some((x) => x.pctAmostraPequena)
                    ? 'os percentuais vêm com o aviso de amostra pequena'
                    : 'o servidor não devolveu os percentuais'}
                ; as contagens permanecem.
              </p>
            )}
          </div>
        </SeletorLocal>
      )}
    </CartaoMetrica>
  )
}
