import { NIVEIS_PRIORIDADE_BM, type FiltrosFluxo, type ResultadoT4 } from '@metricas-dspd/contratos'
import { SerieLinhas } from '@/components/charts'
import {
  AmostraInsuficiente,
  CartaoMetrica,
  contagemDaAmostra,
  SemPrioridade,
  SeletorLocal,
  SeloAmostraPequena,
  StatusMeta,
  TabelaDados,
  celula,
} from '@/components/ui'
import { fmtDataCurta, fmtInteiro, fmtNumero } from '@/lib/formatar'
import { useParametroLocal } from '@/features/filtros/useParametroLocal'
import { NOTAS_TATICO } from '../notas'
import { propsCartao, slug } from '@/features/painel/propsCartao'
import { LeiaJunto } from '@/features/complementares/LeiaJunto'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

const VALORES = NIVEIS_PRIORIDADE_BM.map(slug)

/** Plural pelo valor exibido (uma casa decimal): "chega 1 item", "chegam 1,5 itens". */
const verboChegar = (v: number) => (fmtNumero(v) === '1' ? 'chega' : 'chegam')
const verboSair = (v: number) => (fmtNumero(v) === '1' ? 'sai' : 'saem')

const FILA_CRESCE = 'A fila cresce: chegam mais itens do que saem'
const FILA_ESTAVEL = 'A fila fica estável: chegam tantos itens quanto saem'

/** Derivado do contrato (ResultadoT4): a fonte única do enum, sem cópia à mão. */
type SituacaoFila = Extract<
  ResultadoT4['classes'][number]['estatistica'],
  { status: 'ok' }
>['valor']['situacaoFila']

const CELULA_CRESCE = 'Não zera: a fila cresce'
const CELULA_ESTAVEL = 'Não zera: a fila está estável'

/** Só a fila que diminui tem semanas para zerar; cresce e estável não dizem que a fila zera. */
function fraseLeituraFila(situacao: SituacaoFila, semanas: number | null): string {
  if (situacao === 'cresce') return `${FILA_CRESCE}.`
  if (situacao === 'estavel') return `${FILA_ESTAVEL}.`
  return semanas === null ? 'A fila diminui.' : `Semanas para zerar a fila: ${fmtNumero(semanas)}.`
}

/** Sempre duas casas (1,00; 0,85), como pede a UX (K-948). */
const RAZAO = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** A razão chega com 2 casas: 1,00 que não é "estável" diz para que lado a conta pende (K-693). */
function textoRazao(razao: number, situacao: SituacaoFila): string {
  const t = RAZAO.format(razao)
  if (t !== '1,00') return t
  if (situacao === 'cresce') return '1,00 (chega um pouco mais do que sai)'
  if (situacao === 'diminui') return '1,00 (sai um pouco mais do que chega)'
  return t
}

function celulaZerar(situacao: SituacaoFila, semanas: number | null): string {
  if (situacao === 'cresce') return CELULA_CRESCE
  if (situacao === 'estavel') return CELULA_ESTAVEL
  return semanas === null ? '—' : fmtNumero(semanas)
}

type ClasseT4 = ResultadoT4['classes'][number]

/** K-658 L4a (4a/11a): o valor de 1 a 19 chega no envelope `insuficiente`; vale com o selo e o n. */
const valorDe = (c: ClasseT4) => c.estatistica.valor
const pequenaDe = (c: ClasseT4) => c.estatistica.status === 'insuficiente' && !!c.estatistica.valor
/** O semáforo de 1 a 19 vem no irmão `statusMetaAmostraPequena`; sem ele, fica "sem referência". */
const statusDe = (c: ClasseT4) =>
  c.statusMeta === 'sem-referencia' && c.statusMetaAmostraPequena
    ? c.statusMetaAmostraPequena.valor
    : c.statusMeta

export function CartaoT4({ filtros }: { filtros: FiltrosFluxo }) {
  const q = useMetricaDoCartao('T4', filtros)
  const d = q.dados
  const [aba, setAba] = useParametroLocal('t4', VALORES, 'media')
  const classes = d?.classes ?? []
  const sel = classes.find((c) => slug(c.classe) === aba)
  const e = sel?.estatistica
  const v = sel ? valorDe(sel) : undefined
  const selPequena = sel ? pequenaDe(sel) : false
  const mediaChegada = v?.chegada.media
  const mediaVazao = v?.vazao.media
  const temMedia = Number.isFinite(mediaChegada) && Number.isFinite(mediaVazao)
  const leitura =
    sel && e && v
      ? `${temMedia ? `${sel.classe}: ${verboChegar(mediaChegada as number)} ${fmtNumero(mediaChegada as number)} ${fmtNumero(mediaChegada as number) === '1' ? 'item' : 'itens'} por semana e ${verboSair(mediaVazao as number)} ${fmtNumero(mediaVazao as number)} (média das semanas completas).` : `${sel.classe}: média semanal de chegada e saída indisponível.`} ${fraseLeituraFila(v.situacaoFila, v.semanasParaZerar)}${selPequena ? ` Amostra pequena, ${contagemDaAmostra(e.n, d?.base.unidade)}: leia como indício.` : ''}`
      : sel && e
        ? `${sel.classe}: razão, faixas e semanas para zerar indisponíveis: amostra pequena, ${contagemDaAmostra(e.n, d?.base.unidade)}.`
        : undefined
  const faixa = (f: { min: number; max: number; mediana: number }) =>
    `${fmtNumero(f.min)} a ${fmtNumero(f.max)} (mediana ${fmtNumero(f.mediana)})`
  return (
    <CartaoMetrica
      {...propsCartao('T4', q, NOTAS_TATICO.T4)}
      {...(leitura ? { leitura } : {})}
      className="lg:col-span-6"
    >
      {d && (
        <div className="flex flex-col gap-3">
          <SeletorLocal
            codigo="t4"
            rotulo="Prioridade (uma por vez)"
            valor={sel ? aba : 'media'}
            onChange={setAba}
            itens={classes.map((c) => ({
              valor: slug(c.classe),
              rotulo: c.classe,
              contagem: c.estatistica.n,
              insuficiente: c.estatistica.status === 'insuficiente',
            }))}
          >
            {sel && v ? (
              <SerieLinhas
                descricao={`Chegada e vazão por semana, prioridade ${sel.classe}`}
                unidade="itens por semana"
                periodo="semana"
                formatarX={fmtDataCurta}
                pontos={sel.semanas.map((w) => ({
                  x: w.semana,
                  emAndamento: w.emAndamento,
                  valores: { chegada: w.chegada, vazao: w.vazao },
                }))}
                series={[
                  {
                    chave: 'chegada',
                    rotulo: 'Chegada (pedidos novos por semana)',
                    cor: 2,
                    traco: 'tracejado',
                  },
                  {
                    chave: 'vazao',
                    rotulo: 'Vazão (entregas por semana)',
                    cor: 1,
                    traco: 'solido',
                  },
                ]}
                faixas={[
                  {
                    de: 'vazao',
                    ate: 'chegada',
                    rotulo: 'A fila cresce (chegada acima da vazão)',
                    papel: 'alerta',
                    somenteAcima: true,
                  },
                ]}
              />
            ) : sel ? (
              <AmostraInsuficiente
                n={sel.estatistica.n}
                unidade={d.base.unidade}
                codigo="T4"
                oQue="Razão e faixas"
              />
            ) : null}
          </SeletorLocal>
          <TabelaDados
            codigo="T4-classes"
            unidade="prioridades"
            busca
            legenda="Demanda × capacidade por prioridade (itens por semana)"
            colunas={[
              { chave: 'classe', titulo: 'Prioridade' },
              { chave: 'chegada', titulo: 'Chegada por semana' },
              { chave: 'vazao', titulo: 'Vazão por semana' },
              {
                chave: 'razao',
                titulo: 'Razão chegada/vazão',
                alinhar: 'direita',
                ordenar: 'numero',
              },
              { chave: 'backlog', titulo: 'Backlog', alinhar: 'direita', ordenar: 'numero' },
              { chave: 'zerar', titulo: 'Semanas para zerar' },
              { chave: 'status', titulo: 'Meta 0,9 a 1,0' },
            ]}
            amostraInsuficiente={(i) => classes[i]?.estatistica.status === 'insuficiente'}
            linhas={classes.map((c) => {
              const v = valorDe(c)
              if (!v)
                return {
                  classe: c.classe,
                  chegada: `Chegadas: ${fmtInteiro(c.totais.chegadas)}`,
                  vazao: `Saídas: ${fmtInteiro(c.totais.saidas)}`,
                  razao: celula('—', null),
                  backlog: celula('—', null),
                  zerar: `amostra pequena, ${contagemDaAmostra(c.estatistica.n, d.base.unidade)}`,
                  status: '—',
                }
              return {
                classe: pequenaDe(c) ? (
                  <span className="flex flex-col items-start gap-1">
                    {c.classe}
                    <SeloAmostraPequena
                      n={c.estatistica.n}
                      unidade={d.base.unidade}
                      efeito="A razão e as faixas podem mudar muito com poucos itens."
                    />
                  </span>
                ) : (
                  c.classe
                ),
                chegada: faixa(v.chegada),
                vazao: faixa(v.vazao),
                razao:
                  v.razao === null
                    ? celula('Indefinida (sem chegadas)', null)
                    : celula(textoRazao(v.razao, v.situacaoFila), v.razao),
                backlog: celula(fmtInteiro(v.backlog), v.backlog),
                zerar: celulaZerar(v.situacaoFila, v.semanasParaZerar),
                status: <StatusMeta status={statusDe(c)} />,
              }
            })}
          />
          <SemPrioridade
            {...d.semPrioridade}
            universo="cartões com chegada ou entrega no período"
            codigo="T4"
            complemento="A base conta os itens concluídos no período; as chegadas seguem na tabela e na razão, mas não entram no número da base."
          />
          <p className="text-sm">
            <a className="alvo inline-flex items-center text-acento underline" href="#t1">
              Veja o lead time (T1)
            </a>
          </p>
          <LeiaJunto id="t4" />
        </div>
      )}
    </CartaoMetrica>
  )
}
