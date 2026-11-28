import clsx from 'clsx'
import { marcasCriterioLigadas } from '@/lib/marcasCriterio'
import { Fragment, useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import {
  JANELA_PERCENTIS_PADRAO,
  NOTAS_FIXAS_DO_CARTAO,
  origemDaMetrica,
  TEXTO_NOTA_QUALQUER,
  type BaseAmostral,
  type CriteriosResultado,
  type MetricaId,
  type NotaCartaoId,
  type NotaMotivosId,
  type NotaS1Id,
  type NotaSustentacaoId,
  type Periodo,
  MOTIVO_FONTE_REAL_NAO_DEFINIDA,
} from '@metricas-dspd/contratos'
import { useMarcarSemDadoReal } from './SemDadoRealRegistro'
import type { FiltroFluxoChave } from '@metricas-dspd/contratos'

/** Filtros que podem atuar num cartão do fluxo: os do contrato e o Setor (097 L11; entra no contrato com o L10b). */
export type FiltroCartaoChave = FiltroFluxoChave | 'setor'
import { SemDadoRealErro } from '@/data/http/SemDadoRealErro'
import { fraseDoMotivo } from '@/lib/fraseDoMotivo'
import { fmtIntervalo } from '@/lib/formatar'
import { AlternarTabela } from './AlternarTabela'
import { AvisoCriterio } from './AvisoCriterio'
import { BadgeBase, contagemDaAmostra } from './BadgeBase'
import { ContextoCartaoLargo } from './CartaoLargo'
import { Botao } from './Botao'
import {
  ProvedorCartaoCalibracao,
  SeloCalibracao,
  useCalibracaoPronta,
  idDeMetrica,
  useEmCalibracao,
} from './Calibracao'
import {
  ChipFiltros,
  ChipFonte,
  ChipGranularidade,
  ChipMeta,
  type FonteDoCartao,
  type GranularidadeDoCartao,
} from './Chips'
import { useContextoPainel } from './ContextoPainel'
import { useCartaoVisivel, usePreferenciasPainel } from './PreferenciasPainel'
import { ALTURAS_ESQUELETO, ALTURAS_ESQUELETO_MOBILE } from './alturasEsqueleto'
import { ALTURA_ESQUELETO_PADRAO, EsqueletoCartao, useEsqueleto } from './EsqueletoCartao'
import { EstadoErro } from './EstadoErro'
import { SeloOrigem, useOrigemCartao } from './Ficticios'
import { EstadoSemDadoReal } from './EstadoSemDadoReal'
import { EstadoVazio } from './EstadoVazio'
import { Icone } from './Icone'
import { MarcadorOculto } from './MarcadorOculto'
import { ModoTabelaContext, type ModoVisual } from './ModoTabela'
import { BlocoNota, BotaoNota, type TextoNota } from './NotaMetodologica'
import { useRecolhido } from './Recolhidos'
import { SeloJanela } from './SeloJanela'
import { StatusMeta } from './StatusMeta'
import type { StatusMeta as Status } from '@metricas-dspd/contratos'

/** Trecho da leitura: texto (descreve o gráfico) ou controle (fora da descrição). */
export type LeituraParte = { texto: string } | { controle: ReactNode }

export type EstadoCartao = 'carregando' | 'erro' | 'vazio' | 'ok' | 'sem-dado-real'

export interface CartaoMetricaProps {
  /** Código da métrica (O2, T9, S1, EI). Vira o `id` (minúsculo) e o `data-testid` (`metrica-O2`). */
  codigo: string
  titulo: string
  /** A pergunta que o gráfico responde, em linguagem do dia a dia. */
  pergunta: string
  estado: EstadoCartao
  /** Mantém o conteúdo anterior enquanto busca novos dados; a demora (mais de 150 ms) aparece numa barra fina (6.1). */
  atualizando?: boolean
  base?: BaseAmostral
  /** `insuficiente`: a estatística principal não é publicada; `censo`: "k de n". */
  baseVariante?: 'ok' | 'insuficiente' | 'censo'
  baseK?: number
  /** Frase de leitura gerada a partir dos dados (princípio 4). */
  leitura?: ReactNode
  /** Leitura com controle no meio (ex.: dica de termo): só os trechos de texto descrevem o gráfico; o controle fica fora do aria-describedby. Tem prioridade sobre `leitura`. */
  leituraPartes?: readonly LeituraParte[]
  nota: TextoNota
  /** Texto da meta ("Reduzir o P85 em 20% no semestre"). */
  meta?: ReactNode
  /** Status da meta; só quando a meta é numérica (D10). */
  statusMeta?: Status | 'sem-meta'
  textoStatus?: string
  fonte: FonteDoCartao
  granularidade: GranularidadeDoCartao
  /** Filtros que atuam no cartão (tabela 2.2). Omitido = todos os ativos atuam (sustentação). */
  aplicaveis?: readonly FiltroCartaoChave[]
  criterios?: CriteriosResultado
  /**
   * Janela de percentis do resultado (`janelaPercentis` do DTO) e período escolhido: com os dois, o
   * cartão decide sozinho se mostra "Janela fixa: N semanas" (quando o período difere da janela).
   */
  janelaPercentis?: { unidade: 'semanas' | 'meses'; quantidade: number }
  periodo?: Periodo
  /** Selos extras. */
  selos?: ReactNode
  /** Notas que o resultado indica para o cartão (ex.: O3 com "SLE não definido", H-24); os textos vêm do contrato. */
  notasDoCartao?:
    readonly (NotaCartaoId | NotaSustentacaoId | NotaS1Id | NotaMotivosId)[] | undefined
  /** Controles do cabeçalho do cartão além de "Como ler" e "Ver como tabela". */
  acoes?: ReactNode
  /** Sem alternativa em tabela (listas que já são tabelas). */
  semTabela?: boolean
  variante?: 'padrao' | 'compacto'
  /** Mostra o botão "Recolher" (só dentro de um `ProvedorRecolhidos`); `false` nos cartões de número único (Q-8). */
  recolhivel?: boolean
  /** Linha do cartão recolhido quando há um total melhor que o padrão ("Recolhido. 24 projetos, ..."). Nunca por pessoa, equipe ou setor (CA-32). */
  resumoRecolhido?: string
  /** Linha do cartão recolhido sem dados, para retrato de hoje (sem período): troca "Sem dados no período." (K-692). */
  resumoRecolhidoVazio?: string
  onTentarDeNovo?: () => void
  erro?: Error | null
  className?: string
  /** Altura reservada para o esqueleto (padrão: gráfico + frase de leitura, sem salto de layout). */
  alturaEsqueleto?: number
  children?: ReactNode
  /** Ocupa a largura toda da grade (grid-column 1 / -1); acontece sozinho quando há tabela longa dentro (K-625). */
  largo?: boolean
  /** Texto junto do estado vazio (por exemplo, o que ficou fora da conta); só aparece no estado vazio. */
  complementoVazio?: ReactNode
}

/**
 * Cartão de métrica (anatomia 4.0): cabeçalho (código, título, nota, tabela, base), pergunta, frase
 * de leitura, corpo e rodapé. Trata os quatro estados; "amostra insuficiente" é por estatística,
 * dentro do corpo (use `AmostraInsuficiente`). Nenhum número é escrito aqui.
 */
/** Períodos que coincidem com a janela de percentis (em semanas): nestes o selo "Janela fixa" não aparece. */
const SEMANAS_DO_PERIODO: Partial<Record<Periodo['tipo'], number>> = { '4s': 4, '12s': 12 }

/**
 * Notas do cartão que o CONTRATO indica: as fixas da métrica (H-15, só com a métrica em dado real) e as que o
 * resultado traz (H-24). Os textos vivem em `contratos`; aqui só se escolhe quais mostrar, sem repetir.
 */
function notasDoCartaoVisiveis(
  codigo: string,
  doResultado: readonly (NotaCartaoId | NotaSustentacaoId | NotaS1Id | NotaMotivosId)[] | undefined,
): readonly (NotaCartaoId | NotaSustentacaoId | NotaS1Id | NotaMotivosId)[] {
  const id = idDeMetrica(codigo) as MetricaId
  const fixas = origemDaMetrica(id) === 'real' ? (NOTAS_FIXAS_DO_CARTAO[id] ?? []) : []
  return [...new Set([...fixas, ...(doResultado ?? [])])]
}

/** Mesmo texto no cartão recolhido e na barra do cartão aberto (K-497). */
const TEXTO_ATUALIZANDO = 'Atualizando...'

/** Linha do cartão recolhido: o estado (erro, carregando, sem dado real, vazio) nunca some atrás de um "Recolhido." calmo (M1, M2). */
function resumoDoRecolhido(
  estado: EstadoCartao,
  atualizando: boolean,
  resumoRecolhido: string | undefined,
  base: CartaoMetricaProps['base'],
  resumoVazio?: string,
): string {
  if (estado === 'erro') return 'Não foi possível carregar este cartão.'
  if (estado === 'carregando') return 'Recolhido. Carregando...'
  if (estado === 'sem-dado-real') return 'Recolhido. Sem dado real nesta fonte.'
  if (estado === 'vazio') return resumoVazio ?? 'Recolhido. Sem dados no período.'
  const total =
    resumoRecolhido ?? `Recolhido.${base ? ` ${contagemDaAmostra(base.n, base.unidade)}.` : ''}`
  return atualizando ? `${total} ${TEXTO_ATUALIZANDO}` : total
}

function CartaoMetricaVisivel(p: CartaoMetricaProps) {
  const [modo, setModo] = useState<ModoVisual>('grafico')
  const [notaAberta, setNotaAberta] = useState(false)
  const [tabelasLongas, setTabelasLongas] = useState(0)
  const registrarTabelaLonga = useCallback(() => {
    setTabelasLongas((n) => n + 1)
    return () => setTabelasLongas((n) => n - 1)
  }, [])
  const largo = !!p.largo || tabelasLongas > 0
  const idTitulo = useId()
  const idBase = useId()
  const partesLeitura = p.leituraPartes
  const idsPartes = (partesLeitura ?? []).flatMap((parte, i) =>
    'texto' in parte ? [`${idBase}-l${i}`] : [],
  )
  const idLeitura = partesLeitura ? idsPartes.join(' ') : idBase
  const idNota = useId()
  const idCorpo = useId()
  const recolher = useRecolhido(p.codigo, p.recolhivel !== false)
  const { filtrosAtivos, reportarAtualizando } = useContextoPainel()
  const prefs = usePreferenciasPainel()
  const id = p.codigo.toLowerCase()
  const origem = useOrigemCartao()(p.codigo)
  const calibrando = useEmCalibracao()(p.codigo)
  const notas = notasDoCartaoVisiveis(p.codigo, p.notasDoCartao)
  const calibracaoPronta = useCalibracaoPronta()
  // O tempo mínimo do esqueleto vive aqui, que continua montado quando os dados chegam (6.1).
  const esq = useEsqueleto(p.estado === 'carregando')
  // Só mostra o cartão quando já se sabe se está em calibração: nenhum Dentro/Fora aparece e some depois (CA-05).
  const estado = esq.mostrar || (p.estado === 'ok' && !calibracaoPronta) ? 'carregando' : p.estado
  const ok = estado === 'ok'
  const semDadoReal = estado === 'sem-dado-real'
  useMarcarSemDadoReal(p.codigo, semDadoReal)
  // O motivo é o da resposta da API; sem ele (cartão que não repassa o erro), o do mapa de origem do contrato.
  const motivoSemDadoReal =
    p.erro instanceof SemDadoRealErro
      ? p.erro.motivo
      : (origem.motivo ?? MOTIVO_FONTE_REAL_NAO_DEFINIDA)
  const alturaCorpo = p.alturaEsqueleto ?? ALTURAS_ESQUELETO[p.codigo] ?? ALTURA_ESQUELETO_PADRAO
  const alturaMobile = p.alturaEsqueleto ?? ALTURAS_ESQUELETO_MOBILE[p.codigo] ?? alturaCorpo
  const atualizando = ok && !!p.atualizando
  const recolhivel = recolher !== null && p.recolhivel !== false
  const recolhido = recolhivel && recolher.recolhido
  // B-2: o Tentar de novo some ao recarregar; o foco vai antes ao Recolher/Expandir do mesmo cartão.
  const botaoRecolher = useRef<HTMLButtonElement>(null)
  const resumo = resumoDoRecolhido(
    estado,
    atualizando,
    p.resumoRecolhido,
    p.base,
    p.resumoRecolhidoVazio,
  )

  useEffect(() => {
    reportarAtualizando(id, atualizando)
    return () => reportarAtualizando(id, false)
  }, [id, atualizando, reportarAtualizando])

  const atua = (chave: string) => !p.aplicaveis || p.aplicaveis.includes(chave as FiltroCartaoChave)
  const aplicados = filtrosAtivos.filter((f) => atua(f.chave))
  const naoAfetam = [...new Set(filtrosAtivos.filter((f) => !atua(f.chave)).map((f) => f.rotulo))]
  const textoAplicados = aplicados.map((f) => `${f.rotulo} ${f.valor}`)

  const j = p.base?.janela
  const janelaTxt = p.janelaPercentis ?? JANELA_PERCENTIS_PADRAO
  const semanasJanela = janelaTxt.unidade === 'semanas' ? janelaTxt.quantidade : null
  const janelaFixa =
    !!p.janelaPercentis &&
    !!p.periodo &&
    (semanasJanela === null || SEMANAS_DO_PERIODO[p.periodo.tipo] !== semanasJanela)
  const nesta = {
    janela: j ? fmtIntervalo(j.inicio, j.fim) : null,
    filtros: textoAplicados.length ? textoAplicados.join(' · ') : null,
    base: p.base ? contagemDaAmostra(p.base.n, p.base.unidade) : null,
  }
  // A barra de atualização só aparece se a demora passar de 150 ms (6.1): resposta rápida não faz o cartão piscar.
  const [demora, setDemora] = useState(false)
  useEffect(() => {
    if (!atualizando) return
    const t = setTimeout(() => setDemora(true), 150)
    return () => {
      clearTimeout(t)
      setDemora(false)
    }
  }, [atualizando])
  // Sem baixar a opacidade do corpo: texto esmaecido perde o contraste 4,5:1 (axe color-contrast, K-450). A
  // atualização lenta aparece como o selo "Atualizando..." flutuando sobre a borda superior do cartão (fora do fluxo,
  // sem vaga) e um trilho de 2 px fora do fluxo no topo do corpo; nenhum dos dois troca a cor de texto nem empurra o
  // conteúdo (K-497, K-537).

  return (
    <div
      id={id}
      role="group"
      data-testid={`metrica-${p.codigo}`}
      aria-labelledby={idTitulo}
      aria-busy={estado === 'carregando' || atualizando || undefined}
      data-estado={atualizando ? 'atualizando' : estado}
      data-largo={largo || undefined}
      style={largo ? { gridColumn: '1 / -1' } : undefined}
      className={clsx(
        'relative self-start rounded-lg bg-superficie text-texto',
        'border border-borda',
        p.variante === 'compacto' ? 'p-3' : 'p-4',
        p.className,
      )}
    >
      {/* Selo de estado do cartão (K-537): preso à borda superior, à direita, fora do fluxo: não ocupa vaga nem linha de botões.
          Metade da altura (cerca de 11 px) entra no cartão, abaixo do padding; aria-hidden, o anúncio é o aria-live do painel. */}
      {!recolhido && demora && (
        <span
          aria-hidden="true"
          data-testid={`atualizando-barra-${p.codigo}`}
          className={clsx(
            'pointer-events-none absolute top-0 z-10 -translate-y-1/2 whitespace-nowrap rounded border border-borda bg-superficie px-2 py-0.5 text-xs text-texto-2',
            p.variante === 'compacto' ? 'right-3' : 'right-4',
          )}
        >
          {TEXTO_ATUALIZANDO}
        </span>
      )}
      <header>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="rounded bg-acento-fundo px-2 py-0.5 text-xs font-bold text-acento">
              {p.codigo}
            </span>
            <h3 id={idTitulo} tabIndex={-1} data-cartao-titulo className="text-base font-semibold">
              {p.titulo}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!recolhido && (
              <BotaoNota
                aberta={notaAberta}
                onAlternar={() => setNotaAberta((a) => !a)}
                controla={idNota}
              />
            )}
            {!recolhido && p.acoes}
            {ok && !recolhido && !p.semTabela && (
              <AlternarTabela
                modo={modo}
                onAlternar={() => setModo((m) => (m === 'grafico' ? 'tabela' : 'grafico'))}
                codigo={p.codigo}
              />
            )}
            {recolhivel && (
              <button
                ref={botaoRecolher}
                type="button"
                onClick={recolher.alternar}
                aria-expanded={!recolhido}
                aria-controls={idCorpo}
                aria-label={`${recolhido ? 'Expandir' : 'Recolher'} cartão: ${p.titulo}`}
                data-testid={`recolher-${p.codigo}`}
                className="alvo inline-flex items-center gap-1 rounded border border-borda-controle px-2 text-sm text-texto hover:bg-superficie-2"
              >
                <Icone nome="chevron" className={clsx('size-4', !recolhido && 'rotate-180')} />
                {recolhido ? 'Expandir' : 'Recolher'}
              </button>
            )}
            {prefs?.cartoes.some((c) => c.id === id) && (
              <button
                type="button"
                onClick={() => prefs.ocultarCartao(id)}
                aria-label={`Ocultar esta métrica ${p.codigo}`}
                data-testid={`ocultar-${p.codigo}`}
                className="alvo inline-flex items-center gap-1 rounded border border-borda-controle px-2 text-sm text-texto hover:bg-superficie-2"
              >
                <Icone nome="olho-cortado" className="size-4" />
                Ocultar
              </button>
            )}
          </div>
        </div>
        {/* Base e selos na linha do título; a altura só é reservada quando há base (não salta ao carregar), sem faixa vazia.
            Sem esmaecer ao atualizar: a fonte mantém 4,5:1 (UX A2, K-440).
            Recolhido, ficam a fonte (K-436, sempre o primeiro item), a origem e a calibração: o cartão calmo não pode esconder "sem dado real" (M1). */}
        <div
          className={clsx(
            'mt-1 flex flex-wrap items-center gap-2',
            !recolhido && p.base && 'min-h-6',
          )}
          data-testid={`selos-${p.codigo}`}
        >
          <ChipFonte fonte={p.fonte} />
          {!recolhido && p.base && (
            <BadgeBase
              base={p.base}
              variante={p.baseVariante ?? 'ok'}
              {...(p.baseK !== undefined ? { k: p.baseK } : {})}
              data-testid={`base-${p.codigo}`}
            />
          )}
          {!recolhido && janelaFixa && <SeloJanela janela={janelaTxt} />}
          {calibrando && !semDadoReal && <SeloCalibracao />}
          {!recolhido && p.selos}
          <SeloOrigem origem={origem} />
        </div>
        {!recolhido && (
          <BlocoNota
            id={idNota}
            aberta={notaAberta}
            nota={p.nota}
            nestaTela={nesta}
            testid={`nota-${p.codigo}`}
          />
        )}
      </header>

      <ContextoCartaoLargo.Provider value={registrarTabelaLonga}>
        <div id={idCorpo}>
          {recolhido ? (
            <>
              <p
                role={estado === 'erro' ? 'status' : undefined}
                className="mt-2 text-sm text-texto-2"
                data-testid={`resumo-recolhido-${p.codigo}`}
              >
                {resumo}
              </p>
              {naoAfetam.length > 0 && (
                // K-681: recolhido o rodapé some; o aviso de que o filtro não atua segue visível.
                <div className="mt-2 flex flex-wrap gap-2" data-testid={`nao-afetado-${p.codigo}`}>
                  <ChipFiltros aplicados={[]} naoAfetam={naoAfetam} />
                </div>
              )}
              {estado === 'erro' && p.onTentarDeNovo && (
                <div className="mt-2">
                  <Botao
                    aria-label={`Tentar de novo: ${p.titulo}`}
                    onClick={() => {
                      botaoRecolher.current?.focus()
                      p.onTentarDeNovo?.()
                    }}
                  >
                    Tentar de novo
                  </Botao>
                </div>
              )}
            </>
          ) : (
            <>
              <p className="mt-2 text-sm text-texto-2">{p.pergunta}</p>
              {notas.length > 0 && (
                <ul
                  className="mt-1 flex flex-col gap-0.5 text-xs text-texto-2"
                  data-testid={`notas-cartao-${p.codigo}`}
                >
                  {notas.map((n) => (
                    <li key={n} className="flex items-start gap-1">
                      <Icone nome="info" className="mt-0.5 size-3.5 shrink-0" />
                      {TEXTO_NOTA_QUALQUER[n]}
                    </li>
                  ))}
                </ul>
              )}

              {estado === 'carregando' && (
                <div className="mt-3">
                  <EsqueletoCartao
                    codigo={p.codigo}
                    titulo={p.titulo}
                    altura={alturaCorpo}
                    alturaMobile={alturaMobile}
                    brilho={esq.brilho}
                  />
                </div>
              )}
              {estado === 'erro' && (
                <div className="mt-3">
                  <EstadoErro
                    codigo={p.codigo}
                    erro={p.erro ?? null}
                    {...(p.onTentarDeNovo ? { onTentarDeNovo: p.onTentarDeNovo } : {})}
                  />
                </div>
              )}
              {semDadoReal && (
                <div className="mt-3">
                  <EstadoSemDadoReal codigo={p.codigo} motivo={fraseDoMotivo(motivoSemDadoReal)} />
                </div>
              )}
              {estado === 'vazio' && (
                <div className="mt-3">
                  <EstadoVazio codigo={p.codigo} />
                  {p.complementoVazio && <div className="mt-2">{p.complementoVazio}</div>}
                </div>
              )}

              {ok && (
                <ModoTabelaContext.Provider
                  value={{
                    modo,
                    idLeitura,
                    legenda: `${p.codigo} ${p.titulo}. ${p.pergunta}`,
                    codigo: p.codigo,
                    titulo: p.titulo,
                  }}
                >
                  <ProvedorCartaoCalibracao ativo={calibrando}>
                    <div className="relative mt-1">
                      {demora && (
                        <div
                          aria-hidden="true"
                          data-testid={`atualizando-trilho-${p.codigo}`}
                          className="absolute inset-x-0 top-0 h-0.5 animate-pulse rounded-full bg-acento motion-reduce:animate-none"
                        />
                      )}
                      {(partesLeitura ?? p.leitura) && (
                        <p
                          {...(partesLeitura ? {} : { id: idLeitura })}
                          className="mt-2 text-sm font-medium [overflow-wrap:anywhere]"
                          data-testid={`leitura-${p.codigo}`}
                        >
                          {partesLeitura
                            ? partesLeitura.map((parte, i) =>
                                'texto' in parte ? (
                                  <span key={i} id={`${idBase}-l${i}`}>
                                    {parte.texto}
                                  </span>
                                ) : (
                                  <Fragment key={i}>{parte.controle}</Fragment>
                                ),
                              )
                            : p.leitura}
                        </p>
                      )}
                      {p.criterios && marcasCriterioLigadas() && (
                        <div className="mt-2 flex flex-col gap-2">
                          <AvisoCriterio marcacoes={p.criterios.serie} />
                          <AvisoCriterio
                            marcacoes={p.criterios.janela.filter(
                              (m) => !p.criterios?.serie.some((s) => s.id === m.id),
                            )}
                            tipo="janela"
                            janela={janelaTxt}
                          />
                        </div>
                      )}
                      <div className="relative mt-3">{p.children}</div>
                    </div>
                  </ProvedorCartaoCalibracao>
                </ModoTabelaContext.Provider>
              )}
            </>
          )}
        </div>
      </ContextoCartaoLargo.Provider>

      {!recolhido && (
        <footer className="mt-3 flex flex-wrap items-center gap-2">
          {p.meta && <ChipMeta>{p.meta}</ChipMeta>}
          {calibrando && ok && (
            <SeloCalibracao texto="Em calibração: sem avaliação de meta" testid="calibracao-meta" />
          )}
          {p.statusMeta && ok && !calibrando && (
            <StatusMeta
              status={p.statusMeta}
              {...(p.textoStatus ? { texto: p.textoStatus } : {})}
            />
          )}
          <ChipGranularidade granularidade={p.granularidade} />
          <ChipFiltros aplicados={textoAplicados} naoAfetam={naoAfetam} />
        </footer>
      )}
    </div>
  )
}

/** Métrica oculta pela pessoa vira um marcador no lugar (a consulta e os alertas seguem); fora de painel com preferências, sempre cartão. */
export function CartaoMetrica(p: CartaoMetricaProps) {
  const oculto = !useCartaoVisivel(p.codigo.toLowerCase())
  const marcadoresVisiveis = usePreferenciasPainel()?.marcadoresVisiveis !== false
  // Marcadores escondidos nas Preferências: a métrica oculta some; a faixa do topo segue contando (K-445).
  // A âncora fica (fora do fluxo da grade): o link direto `#o3` a uma métrica oculta rola até o lugar dela, e a faixa do topo
  // explica (UX A5 do K-445).
  if (oculto && !marcadoresVisiveis)
    return (
      <span id={p.codigo.toLowerCase()} aria-hidden="true" className="sr-only" data-ancora-oculta />
    )
  return oculto ? (
    <MarcadorOculto codigo={p.codigo} titulo={p.titulo} className={p.className} />
  ) : (
    <CartaoMetricaVisivel {...p} />
  )
}
