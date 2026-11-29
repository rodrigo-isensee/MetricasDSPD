import { NIVEIS_PRIORIDADE_BM, type FiltrosFluxo, type ResultadoT4 } from '@metricas-dspd/contratos'
import { SerieLinhas } from '@/components/charts'
import {
  AmostraInsuficiente,
  CartaoMetrica,
  contagemDaAmostra,
  SemPrioridade,
  SeletorLocal,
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

export function CartaoT4({ filtros }: { filtros: FiltrosFluxo }) {
  const q = useMetricaDoCartao('T4', filtros)
  const d = q.dados
  const [aba, setAba] = useParametroLocal('t4', VALORES, 'media')
  const classes = d?.classes ?? []
  const sel = classes.find((c) => slug(c.classe) === aba)
  const e = sel?.estatistica
  const mediaChegada = e?.status === 'ok' ? e.valor.chegada.media : undefined
  const mediaVazao = e?.status === 'ok' ? e.valor.vazao.media : undefined
  const temMedia = Number.isFinite(mediaChegada) && Number.isFinite(mediaVazao)
  const leitura =
    sel && e?.status === 'ok'
      ? temMedia
        ? `${sel.classe}: ${verboChegar(mediaChegada as number)} ${fmtNumero(mediaChegada as number)} ${fmtNumero(mediaChegada as number) === '1' ? 'item' : 'itens'} por semana e ${verboSair(mediaVazao as number)} ${fmtNumero(mediaVazao as number)} (média das semanas completas). ${fraseLeituraFila(e.valor.situacaoFila, e.valor.semanasParaZerar)}`
        : `${sel.classe}: média semanal de chegada e saída indisponível. ${fraseLeituraFila(e.valor.situacaoFila, e.valor.semanasParaZerar)}`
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
          <TabelaDados
            codigo="T4-classes"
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
              const v = c.estatistica
              if (v.status === 'insuficiente')
                return {
                  classe: c.classe,
                  chegada: `Chegadas: ${fmtInteiro(c.totais.chegadas)}`,
                  vazao: `Saídas: ${fmtInteiro(c.totais.saidas)}`,
                  razao: celula('—', null),
                  backlog: celula('—', null),
                  zerar: `amostra pequena, ${contagemDaAmostra(v.n, d.base.unidade)}`,
                  status: '—',
                }
              return {
                classe: c.classe,
                chegada: faixa(v.valor.chegada),
                vazao: faixa(v.valor.vazao),
                razao:
                  v.valor.razao === null
                    ? celula('Indefinida (sem chegadas)', null)
                    : celula(textoRazao(v.valor.razao, v.valor.situacaoFila), v.valor.razao),
                backlog: celula(fmtInteiro(v.valor.backlog), v.valor.backlog),
                zerar: celulaZerar(v.valor.situacaoFila, v.valor.semanasParaZerar),
                status: <StatusMeta status={c.statusMeta} />,
              }
            })}
          />
          <SemPrioridade
            {...d.semPrioridade}
            universo="cartões com chegada ou entrega no período"
            codigo="T4"
            complemento="A base conta os itens concluídos no período; as chegadas seguem na tabela e na razão, mas não entram no número da base."
          />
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
            {sel && sel.estatistica.status === 'ok' ? (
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
                  { chave: 'chegada', rotulo: 'Chegada', cor: 2, traco: 'tracejado' },
                  { chave: 'vazao', rotulo: 'Vazão', cor: 1, traco: 'solido' },
                ]}
                faixas={[
                  { de: 'chegada', ate: 'vazao', rotulo: 'Diferença entre chegada e vazão' },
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
