import type { FiltrosFluxo } from '@metricas-dspd/contratos'
import { Barras, Dispersao, Histograma } from '@/components/charts'
import {
  AmostraInsuficiente,
  CartaoMetrica,
  NumeroGrande,
  SeloAmostraPequena,
  TabelaDados,
  TermoDica,
  celula,
} from '@/components/ui'
import { LegendaPercentis } from '@/components/ui/LegendaPercentis'
import { fmtDiasUteis, fmtInteiro, plural } from '@/lib/formatar'
import { situacaoDoItem } from '@/features/operacional/o2'
import { NOTAS_TATICO } from '../notas'
import { rotulosDeProjetos } from '../rotuloProjeto'
import { propsCartao } from '@/features/painel/propsCartao'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

/** `projetoId` da linha das frentes sem projeto (docs/architecture/118-varredura-de-sentido.md). */
const PROJETO_NAO_IDENTIFICADO = 'Projeto não identificado'
const SEM_PROJETO = '-'
const ehSemProjeto = (p: { projetoId: string; projeto: string }) =>
  p.projetoId === SEM_PROJETO || p.projeto === 'Sem projeto'

const TEXTO_SITUACAO = {
  'acima-p95': 'Acima do P95',
  'entre-p85-p95': 'Entre P85 e P95',
  dentro: 'Dentro do esperado',
  'sem-referencia': 'Sem referência',
}
/** Situação da frente; de 1 a 19 frentes entregues, a do irmão do servidor, marcada como amostra pequena. */
function textoSituacao(i: Parameters<typeof situacaoDoItem>[0]) {
  const { situacao, n } = situacaoDoItem(i)
  return `${TEXTO_SITUACAO[situacao]}${n === undefined ? '' : ` (amostra pequena, ${fmtInteiro(n)} ${plural(n, 'frente entregue', 'frentes entregues')})`}`
}

export function CartaoT7({ filtros }: { filtros: FiltrosFluxo }) {
  const q = useMetricaDoCartao('T7', filtros)
  const d = q.dados
  const ref = d?.referencia
  const hist = d?.histograma
  // K-658 L4b (4b/11a): de 1 a 19 frentes o servidor manda o valor no envelope `insuficiente`; aparece com selo e n.
  // Sem o valor (sem irmão), só o aviso. Nada é calculado aqui.
  // A frase "N acima do P85" só com status ok: de 1 a 19 `situacao` vem 'sem-referencia' e contaria 0 (review A1, até o L15).
  const semRef = ref?.status === 'insuficiente' && !ref.valor
  const semHist = hist?.status === 'insuficiente' && !hist.valor
  const sem = semRef || semHist
  const refValor = ref?.valor
  const histValor = hist?.valor
  const refPequena = ref?.status === 'insuficiente' && !!ref.valor
  const histPequena = hist?.status === 'insuficiente' && !!hist.valor
  const projetos = d
    ? [...d.porProjeto].sort(
        (a, b) => b.abertas - a.abertas || a.projeto.localeCompare(b.projeto, 'pt-BR'),
      )
    : []
  // Ordem temporal (aging): da frente mais velha para a mais nova.
  const idades = d ? [...d.idades].sort((a, b) => b.idadeDiasUteis - a.idadeDiasUteis) : []
  const acima = idades.filter(
    (i) => i.situacao === 'acima-p95' || i.situacao === 'entre-p85-p95',
  ).length
  const nProjetos = d?.kpis.projetosComFrentes ?? 0
  const nFrentes = d?.kpis.frentesEmAndamento ?? 0
  const leitura = d
    ? `${fmtInteiro(nProjetos)} ${plural(nProjetos, 'projeto tem', 'projetos têm')} ${plural(nFrentes, 'frente', 'frentes')} em andamento (${fmtInteiro(nFrentes)} ${plural(nFrentes, 'aberta', 'abertas')}).${refValor && !refPequena ? ` ${fmtInteiro(acima)} ${plural(acima, 'está', 'estão')} acima do P85 (limite que 85 de cada 100 entregues respeitaram).` : ''}${refPequena ? ' Referência com amostra pequena: leia como indício.' : ''}`
    : undefined
  const rotulo = rotulosDeProjetos(projetos)
  // Uma coluna por projeto (não por título): dois projetos de mesmo título ficam em colunas distintas,
  // desambiguadas pelo rótulo. A frente acha a coluna pelo projetoId; sem ele (campo opcional), pelo título.
  // Com id desconhecido ou sem id e sem título conhecido, a frente não vai a um projeto sem relação:
  // cai na coluna "Projeto não identificado", criada só quando há frente assim.
  const colunaDe = (i: { projeto: string; projetoId?: string | undefined }) => {
    const porId =
      i.projetoId === undefined ? -1 : projetos.findIndex((p) => p.projetoId === i.projetoId)
    return porId >= 0 ? porId : projetos.findIndex((p) => p.projeto === i.projeto)
  }
  const haNaoIdentificada = idades.some((i) => colunaDe(i) < 0)
  const colunasProjetos = [
    ...projetos.map(rotulo),
    ...(haNaoIdentificada ? [PROJETO_NAO_IDENTIFICADO] : []),
  ]
  // Mesmo rótulo no gráfico e na tabela (ex.: "Alfa (p1)").
  const colunaOuUltima = (i: { projeto: string; projetoId?: string | undefined }) => {
    const c = colunaDe(i)
    return c >= 0 ? c : projetos.length
  }
  return (
    <CartaoMetrica
      {...propsCartao('T7', q, NOTAS_TATICO.T7)}
      {...(d
        ? {
            base: ref?.status === 'insuficiente' ? { ...d.base, n: ref.n } : d.base,
            baseVariante: sem ? ('insuficiente' as const) : ('ok' as const),
            janelaPercentis: d.janelaPercentis,
            periodo: filtros.periodo,
          }
        : {})}
      {...(leitura ? { leitura } : {})}
      textoStatus="Sem limite de frentes"
      statusMeta="sem-meta"
      className="lg:col-span-6"
    >
      {d && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <NumeroGrande
              valor={fmtInteiro(d.kpis.frentesEmAndamento)}
              rotulo={nFrentes === 1 ? 'frente em andamento' : 'frentes em andamento'}
              textoCompleto={`${nFrentes} ${nFrentes === 1 ? 'frente em andamento' : 'frentes em andamento'}`}
            />
            <NumeroGrande
              valor={fmtInteiro(d.kpis.projetosComFrentes)}
              rotulo={
                nProjetos === 1
                  ? 'projeto com frentes em andamento'
                  : 'projetos com frentes em andamento'
              }
              textoCompleto={`${nProjetos} ${nProjetos === 1 ? 'projeto com frentes em andamento' : 'projetos com frentes em andamento'}`}
            />
          </div>
          {projetos.length > 0 && (
            <Barras
              descricao="Frentes abertas por projeto"
              orientacao="horizontal"
              unidade="frentes"
              categorias={projetos.map((p) => ({
                rotulo: rotulo(p),
                valores: { abertas: p.abertas },
                // "Sem projeto" não é projeto: fica no fim e fora dos 10 maiores (K-695, 118 K-703).
                ...(ehSemProjeto(p) ? { fixaNoFim: true } : {}),
              }))}
              series={[{ chave: 'abertas', rotulo: 'Frentes abertas', cor: 1 }]}
              agrupar={{ substantivo: 'projetos', unidade: 'frentes', fixasForaDaFrase: true }}
              larguraRotulos={150}
              semLegenda
            />
          )}
          {idades.length > 0 && (
            <Dispersao
              descricao="Idade das frentes abertas por projeto, em dias úteis"
              rotuloY="Idade (dias úteis)"
              {...(ref && semRef ? { poucosItens: ref.n } : {})}
              eixoX={{ tipo: 'categorias', categorias: colunasProjetos }}
              pontos={idades.map((i) => ({
                id: i.cardId,
                rotulo: i.titulo,
                x: colunaOuUltima(i),
                y: i.idadeDiasUteis,
                forma:
                  situacaoDoItem(i).situacao === 'acima-p95'
                    ? 'triangulo'
                    : situacaoDoItem(i).situacao === 'entre-p85-p95'
                      ? 'losango'
                      : 'circulo',
              }))}
              legendaFormas={{
                triangulo: (
                  <>
                    Acima do P95 <TermoDica id="acima-p95" />
                  </>
                ),
                losango: (
                  <>
                    Entre P85 e P95 <TermoDica id="entre-p85-p95" />
                  </>
                ),
              }}
              {...(refValor
                ? {
                    referencias: [
                      { valor: refValor.p50, rotulo: 'P50', traco: 'pontilhado' as const },
                      { valor: refValor.p85, rotulo: 'P85', traco: 'tracejado' as const },
                      { valor: refValor.p95, rotulo: 'P95', traco: 'solido' as const },
                    ],
                  }
                : {})}
            />
          )}
          {idades.length > 0 && refValor && (
            <LegendaPercentis percentis={['p50', 'p85', 'p95']} janela={d.janelaPercentis} />
          )}
          {refPequena && (
            <SeloAmostraPequena
              n={ref.n}
              unidade="frente"
              efeito="As linhas de referência podem mudar muito com poucas frentes."
            />
          )}
          <TabelaDados
            unidade="frentes"
            legenda="Frentes abertas; Ordem inicial: da mais antiga para a mais nova"
            ordemPadrao="Ordem inicial: da mais antiga para a mais nova"
            colunas={[
              { chave: 'frente', titulo: 'Frente', ordenar: 'texto' },
              { chave: 'projeto', titulo: 'Projeto', ordenar: 'texto' },
              ...(refValor
                ? [{ chave: 'situacao', titulo: 'Situação', ordenar: 'texto' as const }]
                : []),
              {
                chave: 'idade',
                titulo: 'Idade',
                alinhar: 'direita',
                ordenar: 'numero',
                barra: true,
              },
            ]}
            linhas={idades.map((i) => ({
              frente: i.titulo,
              projeto: colunasProjetos[colunaOuUltima(i)] ?? i.projeto,
              idade: celula(fmtDiasUteis(i.idadeDiasUteis, 0), i.idadeDiasUteis),
              situacao: textoSituacao(i),
            }))}
            vazio="Nenhuma frente aberta."
          />
          {sem && (semRef ? ref : hist) && (
            <AmostraInsuficiente
              variante="lenta"
              entidade="frentes"
              n={(semRef ? ref : hist)?.n ?? 0}
              unidade={d.base.unidade}
              codigo="T7"
              janela={d.janelaPercentis}
            />
          )}
          {histValor && (
            <Histograma
              descricao="Tempo de ciclo das frentes concluídas"
              unidadeX="dias úteis"
              unidadeY="frentes"
              faixas={histValor.faixas}
            />
          )}
          {histPequena && (
            <SeloAmostraPequena
              n={hist.n}
              unidade="frente"
              efeito="O histograma pode mudar muito com poucas frentes."
            />
          )}
        </div>
      )}
    </CartaoMetrica>
  )
}
