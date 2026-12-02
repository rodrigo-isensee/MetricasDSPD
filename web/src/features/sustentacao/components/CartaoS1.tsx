import { Barras } from '@/components/charts'
import {
  CartaoMetrica,
  ModoTabelaContext,
  SeloAmostraPequena,
  StatusMeta,
  TabelaDados,
  celula as ord,
  useModoTabela,
} from '@/components/ui'
import type { FiltrosSustentacao, ResultadoS1 } from '@metricas-dspd/contratos'
import { entradaDoCatalogo } from '@/content/catalogo-metricas'
import { fmtInteiro, fmtNumero, fmtPct, plural } from '@/lib/formatar'
import { rotuloDoNivel } from '@/content/termos-base'
import { fmtPrazoNaUnidade } from '../formatar'
import { NOTAS_SUSTENTACAO } from '../notas'
import { TextoInsuficiente } from './comuns'
import { LeiaJunto } from '@/features/complementares/LeiaJunto'
import { useMetricaDoCartao } from '@/features/painel/useMetricaDoCartao'

type Linha = ResultadoS1['prioridades'][number]
type Classe = Linha['restauracao']
type Medida = 'primeiroAtendimento' | 'restauracao'

const MEDIDAS: { chave: Medida; titulo: string; sigla: string }[] = [
  { chave: 'primeiroAtendimento', titulo: 'Primeiro atendimento', sigla: 'MTTA' },
  { chave: 'restauracao', titulo: 'Restauração', sigla: 'MTTR' },
]

/**
 * Unidade da linha = a do alvo, a escrita no PROC 30.000.010 (decisão do dono Q-099-11): alvo, típico, P85, P95 e
 * média saem nela, com o relógio da célula. Sem valor arredondável, "menos de 0,01 <unidade>".
 */
function formatadorDaLinha(c: Classe, hd: number) {
  return (h: number) => fmtPrazoNaUnidade(h, c.exibirEm, c.unidade, hd)
}

const prazo = (c: Classe, h: number, hd: number) => formatadorDaLinha(c, hd)(h)

/** Regra 4a (resposta 11a): o valor é o do servidor, de 1 a 19 também (`estatistica.valor` no `insuficiente`); sem ele, "—". */
const celula = (c: Classe, campo: 'p50' | 'p85' | 'p95' | 'media', hd: number) =>
  c.estatistica.valor ? prazo(c, c.estatistica.valor[campo], hd) : '—'

const tempo = (c: Classe, campo: 'p50' | 'p85' | 'p95' | 'media', hd: number) =>
  ord(celula(c, campo, hd), c.estatistica.valor?.[campo] ?? null)

/** Veredito: o do `statusMeta`; com `sem-referencia` e amostra pequena, o do irmão (sempre com o selo). */
const statusDe = (c: Classe) =>
  c.statusMeta === 'sem-referencia' ? c.statusMetaAmostraPequena?.valor : c.statusMeta

/** Razão do servidor; de 1 a 19 chamados vem no irmão `...AmostraPequena` (regra 4a), que a barra mostra com o selo. */
const razaoDe = (c: Classe, campo: 'razaoMediana' | 'razaoP85') =>
  c[campo] ?? c[`${campo}AmostraPequena`]?.valor ?? null
const razaoPequena = (c: Classe) =>
  c.razaoMediana === null && c.razaoP85 === null
    ? (c.razaoMedianaAmostraPequena ?? c.razaoP85AmostraPequena)
    : undefined

/** Acima disso o eixo em % vira "vezes o alvo": 22.000% não se lê (K-709). */
const LIMITE_PERCENTUAL = 1000

function Bloco({
  medida,
  linhas,
  horasPorDiaUtil,
}: {
  medida: (typeof MEDIDAS)[number]
  linhas: readonly Linha[]
  horasPorDiaUtil: number
}) {
  const ctx = useModoTabela()
  const modo = ctx.modo
  const k = medida.sigla
  const razoes = linhas.flatMap((l) => {
    const c = l[medida.chave]
    return [razaoDe(c, 'razaoMediana'), razaoDe(c, 'razaoP85')].filter(
      (r): r is number => r !== null,
    )
  })
  const emVezes = razoes.some((r) => r * 100 >= LIMITE_PERCENTUAL)
  const escala = emVezes ? 1 : 100
  const vezes = (r: number | null) => (r === null ? null : r * escala)
  return (
    <ModoTabelaContext.Provider value={{ ...ctx, codigo: `S1-${k}` }}>
      <section aria-label={`${medida.titulo} (${k})`} data-testid={`s1-${k.toLowerCase()}`}>
        <h4 className="mb-1 text-sm font-semibold">
          {medida.titulo} ({k})
        </h4>
        <Barras
          orientacao="horizontal"
          descricao={`${medida.titulo}: tempo como proporção do prazo combinado de cada prioridade`}
          unidade={emVezes ? 'vezes o prazo combinado' : '% do prazo combinado'}
          formatar={(v) => (emVezes ? `${fmtNumero(v, v < 10 ? 1 : 0)}×` : fmtPct(v, 0))}
          larguraRotulos={170}
          altura={230}
          categorias={linhas.map((l) => {
            const c = l[medida.chave]
            return {
              rotulo: `${l.prioridade} · prazo ${prazo(c, c.alvoHoras, horasPorDiaUtil)}${razaoPequena(c) ? ' (amostra pequena)' : ''}`,
              valores: {
                p50: vezes(razaoDe(c, 'razaoMediana')),
                p85: vezes(razaoDe(c, 'razaoP85')),
              },
            }
          })}
          series={[
            { chave: 'p50', rotulo: rotuloDoNivel('p50'), cor: 1, padrao: 'liso' },
            { chave: 'p85', rotulo: rotuloDoNivel('p85'), cor: 2, padrao: 'liso' },
          ]}
          referencias={[
            { valor: escala, rotulo: emVezes ? 'Prazo combinado (1×)' : 'Prazo combinado (100%)' },
          ]}
        />
        {modo === 'grafico' && (
          <ul className="mt-1 text-sm">
            {linhas.map((l) => {
              const c = l[medida.chave]
              return c.estatistica.status === 'insuficiente' && !c.estatistica.valor ? (
                <li key={l.prioridade}>
                  {l.prioridade}:{' '}
                  <TextoInsuficiente
                    n={c.n}
                    testid={`s1-insuficiente-${k.toLowerCase()}-${l.prioridade.toLowerCase()}`}
                  />
                </li>
              ) : null
            })}
          </ul>
        )}
        <p className="mt-2 text-sm text-texto-2" data-testid={`s1-unidade-${k.toLowerCase()}`}>
          Cada prioridade usa a unidade do seu prazo combinado.
        </p>
        <div className="mt-2">
          <TabelaDados
            codigo={`S1-${k}-detalhe`}
            busca
            legenda={`${medida.titulo}: prazo combinado, ${rotuloDoNivel('p50')}, ${rotuloDoNivel('p85')}, ${rotuloDoNivel('p95')} e média por prioridade (a média nunca aparece sozinha)`}
            colunas={[
              { chave: 'p', titulo: 'Prioridade', ordenar: 'texto' },
              { chave: 'alvo', titulo: 'Prazo combinado', alinhar: 'direita', ordenar: 'numero' },
              {
                chave: 'p50',
                titulo: rotuloDoNivel('p50'),
                termo: 'p50',
                alinhar: 'direita',
                ordenar: 'numero',
              },
              {
                chave: 'p85',
                titulo: rotuloDoNivel('p85'),
                termo: 'p85',
                alinhar: 'direita',
                ordenar: 'numero',
              },
              {
                chave: 'p95',
                titulo: rotuloDoNivel('p95'),
                termo: 'p95',
                alinhar: 'direita',
                ordenar: 'numero',
              },
              {
                chave: 'media',
                titulo: 'Média (referência)',
                alinhar: 'direita',
                ordenar: 'numero',
              },
              { chave: 'base', titulo: 'Base', alinhar: 'direita', ordenar: 'numero' },
              { chave: 'status', titulo: 'Situação' },
            ]}
            amostraInsuficiente={(i) =>
              linhas[i]?.[medida.chave].estatistica.status === 'insuficiente'
            }
            linhas={linhas.map((l) => {
              const c = l[medida.chave]
              return {
                p: l.prioridade,
                alvo: ord(prazo(c, c.alvoHoras, horasPorDiaUtil), c.alvoHoras),
                p50: tempo(c, 'p50', horasPorDiaUtil),
                p85: tempo(c, 'p85', horasPorDiaUtil),
                p95: tempo(c, 'p95', horasPorDiaUtil),
                media: tempo(c, 'media', horasPorDiaUtil),
                base: ord(`${fmtInteiro(c.n)} ${plural(c.n, 'chamado', 'chamados')}`, c.n),
                status: <StatusDaLinha c={c} />,
              }
            })}
          />
        </div>
      </section>
    </ModoTabelaContext.Provider>
  )
}

function StatusDaLinha({ c }: { c: Classe }) {
  const status = statusDe(c)
  const pequena = c.estatistica.status === 'insuficiente' && c.estatistica.valor !== undefined
  if (!status && !pequena) return <TextoInsuficiente n={c.n} />
  return (
    <div className="flex flex-col items-start gap-1">
      {status && (
        <StatusMeta
          status={status}
          texto={
            status === 'dentro'
              ? 'Tempo típico dentro do prazo combinado'
              : 'Tempo típico acima do prazo combinado'
          }
        />
      )}
      {pequena && <SeloAmostraPequena n={c.estatistica.n} unidade="chamado" />}
    </div>
  )
}

type ForaDaMatriz = { outrasEscalas: number; semPrazo: number } | undefined

/** S1: o que ficou fora da conta (outras escalas e sem prazo); a nota vale no corpo e no estado vazio (K-373). */
function notaForaDaMatriz(f: ForaDaMatriz, vazio = false) {
  return (
    <p className="text-sm text-texto-2" data-testid="s1-fora-da-matriz">
      {f !== undefined && vazio
        ? `Fora da conta: ${fmtInteiro(f.outrasEscalas)} de outras escalas (DSPD-*, SSSC-*, com prazos próprios) e ${fmtInteiro(f.semPrazo)} sem prazo. Mede só os chamados da escala P1 a P5 da matriz.`
        : f === undefined
          ? 'Mede só os chamados da escala P1 a P5 da matriz.'
          : `Mede só os chamados da escala P1 a P5 da matriz. Fora da conta: ${fmtInteiro(f.outrasEscalas)} de outras escalas (DSPD-*, SSSC-*, com prazos próprios) e ${fmtInteiro(f.semPrazo)} sem prazo.`}
    </p>
  )
}

export function CartaoS1({ filtros }: { filtros: FiltrosSustentacao }) {
  const m = entradaDoCatalogo('S1')
  const q = useMetricaDoCartao('S1', filtros)
  const d = q.dados
  const primeira = d?.prioridades.find((l) => l.restauracao.estatistica.status === 'ok')
  const e = primeira?.restauracao.estatistica
  const leitura =
    d &&
    (primeira && e?.status === 'ok'
      ? `${primeira.prioridade}: 50 de cada 100 chamados restauram em até ${prazo(primeira.restauracao, e.valor.p50, d.horasPorDiaUtil)} (prazo combinado: ${prazo(primeira.restauracao, primeira.restauracao.alvoHoras, d.horasPorDiaUtil)}); 85 de cada 100, em até ${prazo(primeira.restauracao, e.valor.p85, d.horasPorDiaUtil)}.`
      : d.prioridades.some(
            (l) =>
              l.restauracao.estatistica.status === 'insuficiente' &&
              l.restauracao.estatistica.valor !== undefined,
          )
        ? 'Nenhuma prioridade chegou a 20 chamados no período. Os tempos de 1 a 19 chamados aparecem na tabela com o aviso de amostra pequena.'
        : 'Sem tempos para mostrar neste período: as prioridades têm poucos chamados e o servidor não devolveu o cálculo.')
  const todasInsuf = d?.prioridades.every(
    (l) => l.restauracao.estatistica.status === 'insuficiente',
  )
  return (
    <CartaoMetrica
      codigo="S1"
      titulo={m.nome}
      pergunta={m.pergunta}
      estado={q.estado}
      atualizando={q.atualizando}
      {...(d
        ? {
            base: d.base,
            criterios: d.criterios,
            baseVariante: todasInsuf ? ('insuficiente' as const) : ('ok' as const),
            janelaPercentis: {
              unidade: d.janelaPercentis.unidade,
              quantidade: d.janelaPercentis.quantidade,
            },
            periodo: filtros.periodo,
          }
        : {})}
      {...(leitura ? { leitura } : {})}
      notasDoCartao={d?.notas}
      nota={NOTAS_SUSTENTACAO.S1 as NonNullable<(typeof NOTAS_SUSTENTACAO)[string]>}
      meta={m.meta}
      fonte={m.fonte}
      granularidade={m.granularidade}
      onTentarDeNovo={q.recarregar}
      erro={q.erro}
      className="lg:col-span-12"
      {...(d?.foraDaMatriz && d.foraDaMatriz.outrasEscalas + d.foraDaMatriz.semPrazo > 0
        ? { complementoVazio: notaForaDaMatriz(d.foraDaMatriz, true) }
        : {})}
    >
      {d && (
        <div className="flex flex-col gap-6">
          <p className="text-sm text-texto-2" data-testid="s1-excecoes">
            {d.excecoesForaDaApuracao === 0
              ? 'Nenhum chamado ficou de fora do cálculo por ter sido registrado depois do atendimento (o Acelerato hoje não informa essa marca).'
              : `${fmtInteiro(d.excecoesForaDaApuracao)} ${plural(d.excecoesForaDaApuracao, 'chamado registrado', 'chamados registrados')} depois do atendimento ${plural(d.excecoesForaDaApuracao, 'ficou', 'ficaram')} de fora do cálculo.`}
          </p>
          {notaForaDaMatriz(d.foraDaMatriz)}
          <p className="text-sm text-texto-2" data-testid="s1-dia-util">
            Dia útil da Sustentação: {fmtNumero(d.horasPorDiaUtil, 2)} horas.
          </p>
          {MEDIDAS.map((medida) => (
            <Bloco
              key={medida.chave}
              medida={medida}
              linhas={d.prioridades}
              horasPorDiaUtil={d.horasPorDiaUtil}
            />
          ))}
          <LeiaJunto id="s1" />
        </div>
      )}
    </CartaoMetrica>
  )
}
