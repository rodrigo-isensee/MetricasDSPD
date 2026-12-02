import { useState } from 'react'
import {
  MOTIVO_FONTE_REAL_NAO_DEFINIDA,
  TEXTO_NOTA_S12,
  type FiltrosSustentacao,
} from '@metricas-dspd/contratos'
import { Barras, Histograma } from '@/components/charts'
import {
  AmostraInsuficiente,
  CelulaInsuficiente,
  EstadoSemDadoReal,
  SeloAmostraPequena,
  SeletorLocal,
  StatusMeta,
  ReguaPercentis,
  TabelaDados,
  celula as ord,
} from '@/components/ui'
import { rotuloDoNivel } from '@/content/termos-base'
import { useMetrica } from '@/data'
import { fraseDoMotivo } from '@/lib/fraseDoMotivo'
import { fmtInteiro, fmtMes, fmtPct, textoJanela } from '@/lib/formatar'
import { textoTaxa } from '@/features/painel/propsCartao'
import { fmtHU } from '@/features/sustentacao/formatar'
import { CartaoComplementar } from './CartaoComplementar'
import { NotaForaDoFluxo } from '@/features/sustentacao/components/comuns'
import { CampoSemFonte, Leia, ListaInsuficientes } from './comuns'

// Valor de ordenação de uma taxa: só com status ok; de 1 a 19 itens o percentual não ordena (CA-8).
const pctOrd = (t: Parameters<typeof textoTaxa>[0]) => (t.status === 'ok' ? (t.pct ?? null) : null)

interface P {
  filtros: FiltrosSustentacao
}

const UN_INCIDENTE: [string, string] = ['incidente', 'incidentes']
const UN_CHAMADO: [string, string] = ['chamado', 'chamados']
const plural = (n: number, um: string, varios: string) => (n === 1 ? um : varios)

/** Sem sistema informado (K-562/K-579): só contagem, em texto, fora das barras; 0 e campo ausente não aparecem. */
const TEXTO_SEM_SISTEMA_VAZIO = 'Nenhum sistema com nome no período.'
const foraDoGrafico = (n: number, unidade: [string, string]) =>
  `Fora do gráfico: ${fmtInteiro(n)} ${plural(n, unidade[0], unidade[1])} sem sistema informado.`
const foraDaLista = (n: number, unidade: [string, string]) =>
  `Fora desta lista: ${fmtInteiro(n)} ${plural(n, unidade[0], unidade[1])} sem sistema informado.`

/** Linha sob as barras; T só entra quando há sistema nomeado. */
function LinhaSemSistema({
  n,
  total,
  unidade,
  nomeado,
  testid = 's12-sem-sistema',
  totalDe = 'o total do período',
}: {
  n: number
  total: number
  unidade: [string, string]
  nomeado: boolean
  testid?: string
  totalDe?: string
}) {
  return (
    <p className="text-sm text-texto-2" data-testid={testid}>
      {`${SEM_SISTEMA_S12}: ${fmtInteiro(n)} ${plural(n, unidade[0], unidade[1])}.`}
      {nomeado &&
        ` Fora das barras; com eles, os sistemas somam ${totalDe} (${fmtInteiro(total)}).`}
    </p>
  )
}

/** O17: causa raiz e concentração por sistema dos incidentes encerrados (Acelerato). */
export function CartaoO17({ filtros }: P) {
  const q = useMetrica('O17', filtros)
  const d = q.dados
  const topo = d?.porCausa?.reduce((a, b) => (b.n > a.n ? b : a), { causa: '', n: -1 })
  const semSistema = d?.semSistema ?? 0
  return (
    <CartaoComplementar
      id="O17"
      q={q}
      semFonteParcial
      leitura={
        topo && topo.n > 0
          ? `A causa raiz mais frequente é ${topo.causa}, com ${fmtInteiro(topo.n)} ${plural(topo.n, 'incidente', 'incidentes')}.`
          : undefined
      }
    >
      {(r) => (
        <div className="flex flex-col gap-3">
          <h4 className="text-sm font-semibold text-texto">Por causa raiz</h4>
          {r.porCausa === null ? (
            <EstadoSemDadoReal
              codigo="O17-causa-raiz"
              motivo={fraseDoMotivo(r.motivoCausaRaiz ?? MOTIVO_FONTE_REAL_NAO_DEFINIDA)}
            />
          ) : (
            <Barras
              descricao="Incidentes encerrados por causa raiz"
              orientacao="horizontal"
              unidade="incidentes"
              semLegenda
              larguraRotulos={140}
              agrupar={{ substantivo: 'causas', unidade: 'incidentes' }}
              categorias={r.porCausa.map((c) => ({ rotulo: c.causa, valores: { n: c.n } }))}
              series={[{ chave: 'n', rotulo: 'Incidentes' }]}
            />
          )}
          <h4 className="text-sm font-semibold text-texto">Por sistema</h4>
          {semSistema > 0 && r.porSistema.length === 0 ? (
            <p className="text-sm text-texto-2" data-testid="o17-barras-vazio">
              {TEXTO_SEM_SISTEMA_VAZIO}
            </p>
          ) : (
            <Barras
              descricao={`Incidentes encerrados por sistema${semSistema > 0 ? `. ${foraDoGrafico(semSistema, UN_INCIDENTE)}` : ''}`}
              orientacao="horizontal"
              unidade="incidentes"
              semLegenda
              larguraRotulos={140}
              agrupar={{ substantivo: 'sistemas', unidade: 'incidentes' }}
              categorias={r.porSistema.map((c) => ({ rotulo: c.sistema, valores: { n: c.n } }))}
              series={[{ chave: 'n', rotulo: 'Incidentes' }]}
            />
          )}
          {semSistema > 0 && (
            <LinhaSemSistema
              n={semSistema}
              total={r.base.n}
              unidade={UN_INCIDENTE}
              nomeado={r.porSistema.length > 0}
              testid="o17-sem-sistema"
              totalDe="os incidentes encerrados"
            />
          )}
          {r.porCausa !== null && <Leia>A lista de causas é uma proposta do time.</Leia>}
        </div>
      )}
    </CartaoComplementar>
  )
}

/** S8: quantos incidentes ficaram sem resposta à pergunta dos 90 dias (campo `semResposta`; sem ele, total menos com resposta). */
function textoSemResposta(r: {
  semResposta?: number | undefined
  cobertura: { n: number; total: number }
}): string {
  const sem = r.semResposta ?? r.cobertura.total - r.cobertura.n
  return `${fmtInteiro(sem)} ${sem === 1 ? 'incidente sem resposta' : 'incidentes sem resposta'} à pergunta dos 90 dias.`
}

/** S8: taxa de reabertura de incidentes, com a referência do briefing. */
export function CartaoS8({ filtros }: P) {
  const q = useMetrica('S8', filtros)
  const d = q.dados
  const statusS8 = d && (d.total.status === 'ok' ? d.statusMeta : d.statusMetaAmostraPequena?.valor)
  return (
    <CartaoComplementar
      id="S8"
      q={q}
      avisoSemCampo={AVISO_S8_SEM_RESPOSTA}
      baseVariante={d?.total.status === 'ok' ? 'ok' : 'insuficiente'}
      complementoVazio={(r) =>
        (r.semResposta ?? r.cobertura.total - r.cobertura.n) > 0 && (
          <p className="text-sm" data-testid="s8-nota-vazio">
            Fora da conta: {textoSemResposta(r)}
          </p>
        )
      }
      leitura={
        d?.total.pct !== undefined
          ? `${textoTaxa(d.total)} dos incidentes com resposta à pergunta dos 90 dias são reincidentes. Sem resposta fica fora da conta.`
          : undefined
      }
    >
      {(r) => (
        <div className="flex flex-col gap-3">
          <Barras
            descricao="Taxa de reincidência de incidentes por mês, pelo mês de abertura"
            unidade="% reincidentes"
            semLegenda
            formatar={(v) => fmtPct(v, 1)}
            categorias={r.meses.map((m) => ({
              rotulo: fmtMes(m.mes),
              emAndamento: m.emAndamento,
              valores: { taxa: m.taxa.pct ?? null },
            }))}
            series={[{ chave: 'taxa', rotulo: '% reincidentes' }]}
            referencias={[
              { valor: r.metaMaxPct, rotulo: `Referência: abaixo de ${fmtPct(r.metaMaxPct)}` },
            ]}
          />
          {r.cobertura.n < r.cobertura.total && (
            <p className="text-sm text-atencao" data-testid="cobertura-S8">
              Com resposta em {fmtInteiro(r.cobertura.n)} de {fmtInteiro(r.cobertura.total)}{' '}
              incidentes. A taxa considera só os que têm resposta (sim ou não).{' '}
              <span data-testid="sem-resposta-S8">{textoSemResposta(r)}</span>
            </p>
          )}
          <TabelaDados
            codigo="S8-meses"
            ordemFixa
            legenda="Incidentes com resposta à pergunta dos 90 dias (denominador da taxa), por mês de abertura"
            colunas={[
              { chave: 'm', titulo: 'Mês' },
              { chave: 'i', titulo: 'Com resposta', alinhar: 'direita' },
              { chave: 'r', titulo: 'Reincidentes', alinhar: 'direita' },
              { chave: 't', titulo: 'Taxa', alinhar: 'direita' },
            ]}
            linhas={r.meses.map((m) => ({
              m: fmtMes(m.mes),
              i: fmtInteiro(m.informados),
              r: fmtInteiro(m.reabertos),
              t: textoTaxa(m.taxa),
            }))}
          />
          {r.total.pct !== undefined ? (
            <>
              {r.total.status === 'insuficiente' && (
                <SeloAmostraPequena n={r.total.n} unidade={r.base.unidade} />
              )}
              {statusS8 && (
                <StatusMeta
                  status={statusS8}
                  texto={statusS8 === 'dentro' ? 'Abaixo de 5%' : 'Acima de 5%'}
                />
              )}
            </>
          ) : (
            <AmostraInsuficiente
              n={r.total.n}
              unidade="chamados"
              codigo="S8"
              oQue="A taxa de reincidência"
              acoes={
                <span data-testid="s8-falta-campo">
                  Falta preencher no Acelerato o campo &quot;Este problema já ocorreu nos últimos 90
                  dias?&quot; dos incidentes. A taxa volta a ser publicada quando houver 20
                  incidentes com resposta (sim ou não).
                </span>
              }
            />
          )}
        </div>
      )}
    </CartaoComplementar>
  )
}

/** S9: tempo em pendência por motivo (horas úteis) e cumprimento da previsão de retorno. */
export function CartaoS9({ filtros }: P) {
  const q = useMetrica('S9', filtros)
  const d = q.dados
  const ok = d?.porMotivo.filter((m) => m.estatistica.status === 'ok') ?? []
  return (
    <CartaoComplementar
      id="S9"
      q={q}
      semTabela
      periodo={filtros.periodo}
      janelaPercentis={d?.janelaPercentis}
      baseVariante={ok.length === 0 ? 'insuficiente' : 'ok'}
      leitura={
        d
          ? `Retorno dentro da previsão em ${textoTaxa(d.cumprimentoPrevisao)} das pendências com previsão. Janela de ${textoJanela(d.janelaPercentis)}.`
          : undefined
      }
    >
      {(r) => (
        <div className="flex flex-col gap-3">
          <h4 className="text-sm font-semibold text-texto">
            Quanto tempo o chamado fica parado esperando alguém de fora, por motivo
          </h4>
          <TabelaDados
            codigo="S9"
            busca
            legenda="Horas úteis em Pendente, por motivo: P50, P85 e P95"
            colunas={[
              { chave: 'm', titulo: 'Motivo', ordenar: 'texto' },
              {
                chave: 'n',
                titulo: 'Pendências',
                alinhar: 'direita',
                ordenar: 'numero',
                barra: true,
              },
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
            ]}
            amostraInsuficiente={(i) => r.porMotivo[i]?.estatistica.status !== 'ok'}
            linhas={r.porMotivo.map((m) => {
              const v = m.estatistica.valor
              const c = (k: 'p50' | 'p85' | 'p95') =>
                ord(v ? fmtHU(v[k]) : <CelulaInsuficiente />, v ? v[k] : null)
              return {
                m: m.motivo,
                n: ord(fmtInteiro(m.n), m.n),
                p50: c('p50'),
                p85: c('p85'),
                p95: c('p95'),
              }
            })}
          />
          <ListaInsuficientes
            unidade={r.base.unidade}
            itens={r.porMotivo.flatMap((m) =>
              m.estatistica.status === 'insuficiente' && m.estatistica.valor
                ? [
                    {
                      rotulo: m.motivo,
                      n: m.estatistica.n,
                      valor: `P50 ${fmtHU(m.estatistica.valor.p50)}, P85 ${fmtHU(m.estatistica.valor.p85)}`,
                    },
                  ]
                : [],
            )}
          />
        </div>
      )}
    </CartaoComplementar>
  )
}

const NIVEIS = ['p50', 'p85', 'p95'] as const

/** S10: fila de atribuição por prioridade (percentis, histograma e % aceito em até 15 min). */
export function CartaoS10({ filtros }: P) {
  const q = useMetrica('S10', filtros)
  const [prioridade, setPrioridade] = useState<string | null>(null)
  const d = q.dados
  const atual =
    d?.prioridades.find((p) => p.prioridade === prioridade) ??
    d?.prioridades.find((p) => p.n > 0) ??
    d?.prioridades[0]
  const algumaOk = !!d?.prioridades.some((p) => p.estatistica.status === 'ok')
  const valorOk = atual?.estatistica.valor ?? null
  const faixas = atual?.histograma ?? atual?.histogramaAmostraPequena?.valor ?? null
  const aceitos = atual && (
    <p className="text-sm">Aceitos em até 15 minutos: {textoTaxa(atual.aceitosEm15min)}.</p>
  )
  return (
    <CartaoComplementar
      id="S10"
      q={q}
      periodo={filtros.periodo}
      janelaPercentis={d?.janelaPercentis}
      baseVariante={algumaOk ? 'ok' : 'insuficiente'}
    >
      {(r) =>
        atual && (
          <>
            <p className="text-sm" data-testid="resumo-S10">
              Incidente raramente passa pela fila de atribuição. Passaram por ela:{' '}
              {r.prioridades.map((p) => `${p.prioridade} ${fmtInteiro(p.n)}`).join(' · ')}.
            </p>
            <SeletorLocal
              codigo="S10"
              rotulo="Prioridade"
              valor={atual.prioridade}
              onChange={setPrioridade}
              itens={r.prioridades.map((p) => ({
                valor: p.prioridade,
                rotulo: p.prioridade,
                contagem: p.n,
                insuficiente: p.estatistica.status === 'insuficiente',
              }))}
            >
              <div className="mt-3 flex flex-col gap-3">
                {valorOk ? (
                  <>
                    <p className="text-sm" data-testid="frase-S10">
                      Em {atual.prioridade}, o chamado típico espera {fmtHU(valorOk.p50)} na fila de
                      atribuição antes de alguém aceitar; 85 de cada 100 esperam até{' '}
                      {fmtHU(valorOk.p85)}.
                    </p>
                    {aceitos}
                    <ReguaPercentis
                      unidade=""
                      formatar={fmtHU}
                      texto={{ substantivo: 'chamados', verbo: 'ficaram' }}
                      valores={NIVEIS.map((nivel) => ({ nivel, valor: valorOk[nivel] }))}
                    />
                    {atual.estatistica.status === 'insuficiente' && (
                      <SeloAmostraPequena n={atual.estatistica.n} unidade={r.base.unidade} />
                    )}
                    {faixas && (
                      <Histograma
                        faixas={faixas}
                        unidadeX="horas úteis"
                        unidadeY="chamados"
                        descricao={`Horas úteis em Aguardando atribuição, ${atual.prioridade}`}
                      />
                    )}
                  </>
                ) : (
                  <>
                    <AmostraInsuficiente
                      n={atual.n}
                      unidade="chamados"
                      codigo="S10"
                      oQue="Percentis e histograma"
                    />
                    {aceitos}
                  </>
                )}
              </div>
            </SeletorLocal>
          </>
        )
      }
    </CartaoComplementar>
  )
}

const textoAvaliacoes = (n: number) => `${fmtInteiro(n)} ${n === 1 ? 'avaliação' : 'avaliações'}`

/** S11: avaliação de Problema em P1, P2 e encerrados por contorno. */
export function CartaoS11({ filtros }: P) {
  const q = useMetrica('S11', filtros)
  const d = q.dados
  const celula = (t: Parameters<typeof textoTaxa>[0]) => textoTaxa(t)
  return (
    <CartaoComplementar
      id="S11"
      q={q}
      semTabela
      baseVariante={d?.escopo.status === 'ok' ? 'ok' : 'insuficiente'}
      complementoVazio={(r) =>
        r.semFluxo > 0 ? (
          <NotaForaDoFluxo n={r.semFluxo} testid="s11-fora-do-fluxo" variante="sem-fluxo" vazio />
        ) : null
      }
      leitura={
        d
          ? `${textoTaxa(d.escopo)} dos chamados P1, P2 e encerrados por contorno têm avaliação de Problema.`
          : undefined
      }
    >
      {(r) => {
        const conversao = r.conversao
        const fora = r.foraDaConversao ?? 0
        return (
          <div className="flex flex-col gap-3">
            <TabelaDados
              codigo="S11"
              busca
              legenda="Chamados com avaliação de Problema registrada, por grupo (os grupos se sobrepõem)"
              colunas={[
                { chave: 'g', titulo: 'Grupo', ordenar: 'texto' },
                { chave: 't', titulo: 'Com avaliação', alinhar: 'direita', ordenar: 'numero' },
              ]}
              linhas={r.porGrupo.map((g) => ({
                g: g.grupo === 'Contorno' ? 'Encerrados por contorno' : g.grupo,
                t: ord(celula(g.taxa), pctOrd(g.taxa)),
              }))}
            />
            <Leia>
              Um chamado pode estar em mais de um grupo; o total do escopo conta cada um uma vez.
            </Leia>
            {conversao === null && r.motivoConversao !== null && (
              <Leia>{`Avaliações que viraram Registro de Problema: sem dado real. ${r.motivoConversao}`}</Leia>
            )}
            {conversao !== null && (
              <div className="flex flex-col gap-1" data-testid="s11-conversao">
                <p className="text-sm font-medium">
                  Avaliações que viraram Registro de Problema:{' '}
                  {conversao.status === 'ok' || conversao.pct !== undefined
                    ? textoTaxa(conversao)
                    : `Amostra pequena (${textoAvaliacoes(conversao.n)}), sem percentual`}
                </p>
                <Leia>
                  {conversao.status === 'ok'
                    ? `Mostra quantas avaliações de Problema terminaram em Registro de Problema aberto, pela decisão registrada no chamado. "Não aplicável" entra no total, mas não conta como aberto. Base: ${textoAvaliacoes(conversao.n)}.`
                    : conversao.pct !== undefined
                      ? `Amostra pequena: ${textoAvaliacoes(conversao.n)} registradas; use o percentual com cuidado, ele muda muito com poucas avaliações. Base: ${textoAvaliacoes(conversao.n)}.`
                      : `A conversão ainda não tem percentual: há ${textoAvaliacoes(conversao.n)} registradas, amostra pequena. Isto não significa zero.`}
                  {fora > 0 &&
                    ` ${textoAvaliacoes(fora)} ${fora === 1 ? 'ficou fora da conversão: esse chamado não tem' : 'ficaram fora da conversão: esses chamados não têm'} decisão registrada no campo.`}
                </Leia>
              </div>
            )}
            <NotaForaDoFluxo n={r.semFluxo} testid="s11-fora-do-fluxo" variante="sem-fluxo" />
          </div>
        )
      }}
    </CartaoComplementar>
  )
}

type R12 = NonNullable<ReturnType<typeof useMetrica<'S12'>>['dados']>

const totaisPorSistema = (d: R12): [string, number][] => {
  const totais = new Map<string, number>()
  for (const m of d.meses)
    for (const x of m.porSistema) {
      const nome = x.sistema.trim()
      totais.set(nome, (totais.get(nome) ?? 0) + x.n)
    }
  return [...totais.entries()].sort((a, b) => b[1] - a[1])
}

/** Rótulo do grupo de chamados sem nome de sistema no dado: nenhum chamado muda de sistema, só ganha nome. */
export const SEM_SISTEMA_S12 = 'Sem sistema informado'

/**
 * Nome vazio no dado nunca abre a frase quebrada: ela diz que o maior grupo é o dos chamados sem sistema.
 * Exceção de SLA sem dado mostra "sem dado" (padrão do painel), nunca 0%.
 */
export const leituraS12 = (d: R12, [sistema, n]: [string, number]) =>
  `${sistema.trim() ? `${sistema.trim()} é o sistema com mais chamados no período` : 'O maior grupo de chamados no período não tem sistema informado no dado'}: ${fmtInteiro(n)}. Chamados abertos no sistema depois do atendimento: ${d.excecaoSla ? textoTaxa(d.excecaoSla) : 'sem dado (hoje essa marca não vem do Acelerato)'}.${semSistemaS12(d) > 0 ? ` ${foraDaLista(semSistemaS12(d), UN_CHAMADO)}` : ''}`

const semSistemaS12 = (d: R12) => d.meses.reduce((a, m) => a + (m.semSistema ?? 0), 0)

const leituraS12SemNome = (n: number) =>
  `Nenhum chamado do período tem sistema informado. ${foraDaLista(n, UN_CHAMADO)}`

const TITULO_CAMPO_SEM_RESPOSTA = 'Sem resposta no período'

const TEXTO_S12_REINCIDENCIA_SEM_FONTE =
  'Reincidência: sem dado. Nenhum chamado do período tem resposta à pergunta "Este problema já ocorreu nos últimos 90 dias?", por isso a proporção não é publicada. Isto não significa zero. O volume por sistema acima é dado real.'

const AVISO_S8_SEM_RESPOSTA = {
  titulo: TITULO_CAMPO_SEM_RESPOSTA,
  texto:
    'Nenhum incidente do período tem resposta à pergunta "Este problema já ocorreu nos últimos 90 dias?", por isso a taxa não é publicada. Isto não significa zero: significa que ainda não sabemos.',
}

/** Linha da janela de reincidência: só contagem; sem o campo respondido, nem informados nem reincidentes (viriam 0). */
function linhaJanela(r: R12) {
  const j = r.semSistemaJanela
  if (!j || j.chamados <= 0) return null
  const n = `${fmtInteiro(j.chamados)} ${plural(j.chamados, 'chamado', 'chamados')}`
  const detalhe = r.campoDisponivel
    ? `, ${fmtInteiro(j.informados)} com campo informado, ${fmtInteiro(j.reincidentes)} ${plural(j.reincidentes, 'reincidente', 'reincidentes')}`
    : ''
  return (
    <p className="text-sm text-texto-2" data-testid="s12-sem-sistema-janela">
      {`${SEM_SISTEMA_S12} na janela de ${fmtInteiro(r.parametros.janelaSemanas)} semanas: ${n}${detalhe}. Fora da tabela.`}
    </p>
  )
}

/** S12: volume por sistema, reincidência e exceção de SLA por registro posterior. */
export function CartaoS12({ filtros }: P) {
  const q = useMetrica('S12', filtros)
  const d = q.dados
  const ordenados = d ? totaisPorSistema(d) : []
  const semSistema = d ? semSistemaS12(d) : 0
  const nomeado = ordenados.length > 0
  const leitura =
    d && ordenados[0]
      ? leituraS12(d, ordenados[0])
      : d && semSistema > 0
        ? leituraS12SemNome(semSistema)
        : undefined
  return (
    <CartaoComplementar id="S12" q={q} leitura={leitura} semFonteParcial>
      {(r) => (
        <div className="flex flex-col gap-3">
          {!nomeado && semSistema > 0 ? (
            <p className="text-sm text-texto-2" data-testid="s12-barras-vazio">
              {TEXTO_SEM_SISTEMA_VAZIO}
            </p>
          ) : (
            <Barras
              descricao={`Chamados por sistema no período (soma dos meses)${semSistema > 0 ? `. ${foraDoGrafico(semSistema, UN_CHAMADO)}` : ''}`}
              orientacao="horizontal"
              unidade="chamados"
              semLegenda
              larguraRotulos={140}
              agrupar={{ substantivo: 'sistemas', unidade: 'chamados' }}
              categorias={ordenados.map(([sistema, n]) => ({
                rotulo: sistema || SEM_SISTEMA_S12,
                valores: { n },
              }))}
              series={[{ chave: 'n', rotulo: 'Chamados' }]}
            />
          )}
          {semSistema > 0 && (
            <LinhaSemSistema
              n={semSistema}
              total={r.meses.reduce((a, m) => a + m.total, 0)}
              unidade={UN_CHAMADO}
              nomeado={nomeado}
            />
          )}
          {r.campoDisponivel ? (
            <>
              <TabelaDados
                codigo="S12-reincidencia"
                busca
                legenda={`Reincidência por sistema nas últimas ${fmtInteiro(r.parametros.janelaSemanas)} semanas`}
                vazio="Nenhum chamado na janela."
                unidade="sistemas"
                colunas={[
                  { chave: 's', titulo: 'Sistema', ordenar: 'texto' },
                  {
                    chave: 'n',
                    titulo: 'Chamados',
                    alinhar: 'direita',
                    ordenar: 'numero',
                    barra: true,
                  },
                  { chave: 'i', titulo: 'Com resposta', alinhar: 'direita', ordenar: 'numero' },
                  { chave: 'r', titulo: 'Reincidentes', alinhar: 'direita', ordenar: 'numero' },
                  { chave: 'p', titulo: 'Proporção', alinhar: 'direita', ordenar: 'numero' },
                ]}
                linhas={r.reincidencia.map((x) => ({
                  s: x.sistema.trim() || SEM_SISTEMA_S12,
                  n: ord(fmtInteiro(x.chamados), x.chamados),
                  i: ord(fmtInteiro(x.informados), x.informados),
                  r: ord(fmtInteiro(x.reincidentes), x.reincidentes),
                  p: ord(textoTaxa(x.proporcao), pctOrd(x.proporcao)),
                }))}
              />
              <ListaInsuficientes
                unidade={r.base.unidade}
                itens={r.reincidencia.flatMap((x) =>
                  x.proporcao.status === 'insuficiente' &&
                  x.proporcao.pct !== undefined &&
                  x.proporcao.n > 0
                    ? [
                        {
                          rotulo: x.sistema.trim() || SEM_SISTEMA_S12,
                          n: x.proporcao.n,
                          valor: fmtPct(x.proporcao.pct, 1),
                        },
                      ]
                    : [],
                )}
              />
              {linhaJanela(r)}
              {r.cobertura.n < r.cobertura.total && (
                <p className="text-sm text-atencao" data-testid="cobertura-S12">
                  Respondida em {fmtInteiro(r.cobertura.n)} de {fmtInteiro(r.cobertura.total)}{' '}
                  chamados. A proporção considera só o que foi informado.
                </p>
              )}
            </>
          ) : (
            <>
              <CampoSemFonte
                codigo="S12"
                titulo={TITULO_CAMPO_SEM_RESPOSTA}
                texto={TEXTO_S12_REINCIDENCIA_SEM_FONTE}
              />
              {linhaJanela(r)}
            </>
          )}
          {r.excecaoSla === null && (
            <p className="text-sm text-texto-2" data-testid="nota-S12-excecao-sla">
              {(r.notas?.length ? r.notas : (['excecao-sla-s12-sem-fonte'] as const))
                .map((id) => TEXTO_NOTA_S12[id])
                .join(' ')}
            </p>
          )}
          <Leia>
            Por sistema, nunca por pessoa. Reincidente é o chamado com ticket anterior informado.
          </Leia>
        </div>
      )}
    </CartaoComplementar>
  )
}
