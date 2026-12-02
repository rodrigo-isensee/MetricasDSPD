import { Barras } from '@/components/charts'
import { CartaoMetrica, SeloAmostraPequena, StatusMeta, TabelaDados, celula } from '@/components/ui'
import type { FiltrosSustentacao, ResultadoS2 } from '@metricas-dspd/contratos'
import { entradaDoCatalogo } from '@/content/catalogo-metricas'
import { fmtInteiro, fmtPct } from '@/lib/formatar'
import { NOTAS_SUSTENTACAO } from '../notas'
import { TextoInsuficiente } from './comuns'
import { LeiaJunto } from '@/features/complementares/LeiaJunto'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

type Celula = ResultadoS2['prioridades'][number]['restauracao']

function Resultado({ c }: { c: Celula }) {
  const t = c.taxa
  // Regra 4a: com n de 1 a 19 o `pct` e o veredito (irmão) chegam do servidor; sem eles, só "k de n" e o aviso.
  const status =
    c.statusMeta === 'sem-referencia' ? c.statusMetaAmostraPequena?.valor : c.statusMeta
  const pequena = t.status === 'insuficiente' && t.pct !== undefined
  return (
    <div className="flex flex-col items-end gap-1">
      <span>
        {t.pct !== undefined ? `${fmtPct(t.pct, pequena ? 0 : 1)} · ` : ''}
        {fmtInteiro(t.k)} de {fmtInteiro(t.n)}
      </span>
      {status && (
        <StatusMeta
          status={status}
          texto={status === 'dentro' ? 'Acima de 90%' : 'Abaixo de 90%'}
        />
      )}
      {pequena && <SeloAmostraPequena n={t.n} unidade="chamado" />}
      {!status && !pequena && <TextoInsuficiente n={t.n} />}
    </div>
  )
}

// Valor de ordenação: só com status ok; de 1 a 19 chamados o percentual não ordena (CA-8).
const valorOrd = (c: Celula) => (c.taxa.status === 'ok' ? c.taxa.pct : null)

export function CartaoS2({ filtros }: { filtros: FiltrosSustentacao }) {
  const m = entradaDoCatalogo('S2')
  const q = useMetricaDoCartao('S2', filtros)
  const d = q.dados
  const ok = (c: Celula) => c.taxa.status === 'ok'
  const pequena = (c: Celula) => c.taxa.status === 'insuficiente' && c.taxa.pct !== undefined
  const ref = d?.prioridades.find((p) => ok(p.primeiroAtendimento) && ok(p.restauracao))
  // K-859: uma prioridade com só uma das medidas em 20 chamados ou mais também tem número a dizer.
  const meia = d?.prioridades.find((p) => ok(p.primeiroAtendimento) !== ok(p.restauracao))
  const frase = (rotulo: string, c: Celula) =>
    c.taxa.status === 'ok'
      ? `${rotulo} no prazo em ${fmtPct(c.taxa.pct, 1)} dos chamados (${fmtInteiro(c.taxa.k)} de ${fmtInteiro(c.taxa.n)})`
      : c.taxa.pct !== undefined
        ? `${rotulo} no prazo em ${fmtPct(c.taxa.pct, 0)} dos chamados (${fmtInteiro(c.taxa.k)} de ${fmtInteiro(c.taxa.n)}, amostra pequena)`
        : `${rotulo} com amostra pequena (${fmtInteiro(c.taxa.k)} de ${fmtInteiro(c.taxa.n)}), sem percentual`
  const leitura = d
    ? ref
      ? `${ref.prioridade}: ${frase('primeiro atendimento', ref.primeiroAtendimento)}; ${frase('restauração', ref.restauracao)}.`
      : meia
        ? `${meia.prioridade}: ${frase('primeiro atendimento', meia.primeiroAtendimento)}; ${frase('restauração', meia.restauracao)}. Só uma das duas medidas chegou a 20 chamados nesta prioridade.`
        : d.prioridades.some((p) => pequena(p.primeiroAtendimento) || pequena(p.restauracao))
          ? 'Nenhuma prioridade chegou a 20 chamados no período. Os percentuais de 1 a 19 chamados aparecem no gráfico e na tabela, com o aviso de amostra pequena.'
          : 'Sem percentual para mostrar neste período: as prioridades têm poucos chamados e a tabela traz só o k de n.'
    : undefined
  const rotuloDaCategoria = (p: ResultadoS2['prioridades'][number]) => {
    const quais = [
      pequena(p.primeiroAtendimento) ? 'primeiro atendimento' : null,
      pequena(p.restauracao) ? 'restauração' : null,
    ].filter((x) => x !== null)
    return quais.length ? `${p.prioridade} (${quais.join(' e ')}: amostra pequena)` : p.prioridade
  }
  // A casa decimal é decidida pela célula (prioridade e medida), não pelo valor: uma barra ok com o mesmo
  // percentual de uma pequena (3/7 e 9/21) mantém a casa.
  const celulaPequena = new Set(
    (d?.prioridades ?? []).flatMap((p) =>
      (
        [
          ['pa', p.primeiroAtendimento],
          ['re', p.restauracao],
        ] as const
      )
        .filter(([, c]) => pequena(c))
        .map(([chave]) => `${rotuloDaCategoria(p)}|${chave}`),
    ),
  )
  const pct = (c: Celula) => (c.taxa.pct === undefined ? null : c.taxa.pct)
  const insuficientes = (d?.prioridades ?? []).flatMap((p) =>
    (
      [
        ['Primeiro atendimento', p.primeiroAtendimento],
        ['Restauração', p.restauracao],
      ] as const
    )
      .filter(([, c]) => c.taxa.status === 'insuficiente' && c.taxa.pct === undefined)
      .map(([rotulo, c]) => ({
        chave: `${p.prioridade}-${rotulo}`,
        p: p.prioridade,
        rotulo,
        n: c.taxa.n,
      })),
  )
  return (
    <CartaoMetrica
      codigo="S2"
      titulo={m.nome}
      pergunta={m.pergunta}
      estado={q.estado}
      atualizando={q.atualizando}
      {...(d
        ? {
            base: d.base,
            criterios: d.criterios,
            baseVariante: d.prioridades.every(
              (p) => p.primeiroAtendimento.taxa.status === 'insuficiente',
            )
              ? ('insuficiente' as const)
              : ('ok' as const),
          }
        : {})}
      {...(leitura ? { leitura } : {})}
      notasDoCartao={d?.notas}
      nota={NOTAS_SUSTENTACAO.S2 as NonNullable<(typeof NOTAS_SUSTENTACAO)[string]>}
      meta={m.meta}
      fonte={m.fonte}
      granularidade={m.granularidade}
      onTentarDeNovo={q.recarregar}
      erro={q.erro}
      className="lg:col-span-12"
    >
      {d && (
        <div className="flex flex-col gap-3">
          <Barras
            descricao="Chamados dentro do prazo, por prioridade, primeiro atendimento e restauração"
            unidade="% dentro do prazo"
            formatar={(v) => fmtPct(v, 1)}
            formatarCelula={(v, chave, rotulo) =>
              fmtPct(v, celulaPequena.has(`${rotulo}|${chave}`) ? 0 : 1)
            }
            categorias={d.prioridades.map((p) => ({
              rotulo: rotuloDaCategoria(p),
              valores: { pa: pct(p.primeiroAtendimento), re: pct(p.restauracao) },
            }))}
            series={[
              { chave: 'pa', rotulo: 'Primeiro atendimento' },
              { chave: 're', rotulo: 'Restauração' },
            ]}
            referencias={[{ valor: 90, rotulo: 'Meta: acima de 90%' }]}
          />
          {insuficientes.length > 0 && (
            <ul className="text-sm" data-testid="s2-insuficientes">
              {insuficientes.map((x) => (
                <li key={x.chave}>
                  {x.p}, {x.rotulo.toLowerCase()}:{' '}
                  <TextoInsuficiente
                    n={x.n}
                    testid={`s2-insuficiente-${x.p.toLowerCase()}-${x.rotulo === 'Restauração' ? 're' : 'pa'}`}
                  />
                </li>
              ))}
            </ul>
          )}
          <TabelaDados
            codigo="S2-detalhe"
            busca
            legenda="Chamados dentro do prazo (k de n) por prioridade; de 1 a 19 chamados o percentual vem com o aviso de amostra pequena"
            colunas={[
              { chave: 'p', titulo: 'Prioridade', ordenar: 'texto' },
              {
                chave: 'pa',
                titulo: 'Primeiro atendimento',
                alinhar: 'direita',
                ordenar: 'numero',
              },
              { chave: 're', titulo: 'Restauração', alinhar: 'direita', ordenar: 'numero' },
            ]}
            linhas={d.prioridades.map((p) => ({
              p: p.prioridade,
              pa: celula(<Resultado c={p.primeiroAtendimento} />, valorOrd(p.primeiroAtendimento)),
              re: celula(<Resultado c={p.restauracao} />, valorOrd(p.restauracao)),
            }))}
          />
          <LeiaJunto id="s2" />
        </div>
      )}
    </CartaoMetrica>
  )
}
