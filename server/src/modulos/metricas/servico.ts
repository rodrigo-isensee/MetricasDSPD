import {
  AJUSTE_PRIORIDADE_COM_FONTE, BLOQUEIOS_COM_DADO_REAL, CATALOGO_CARTOES, METRICA_IDS, MOTIVO_ALVOS_NAO_CARREGADOS, MOTIVO_ESCALA_NAO_PROJETADA, MOTIVO_FLUXOS_PROC_NAO_CARREGADOS, MOTIVO_O22_AGUARDANDO_CARGA, corpoSemDadoReal, fonteDaMetrica, origemDaMetrica, type FiltrosFluxo, type FiltrosSustentacao, type ItemCardO10, type ItemCardO12, type ListaCardsId, type MetricaId, type VersaoCriterio,
} from '@metricas-dspd/contratos';
import {
  acelerato, businessmap, calcularMetrica, CALENDARIO_PADRAO, criarCalendario, dataIso, isoLocal, pesquisa, type Calendario, type ContextosMetricas, type ExtensoesMetricas,
} from '@metricas-dspd/metricas';
import { EXTENSAO_AC_VAZIA, type BaseAC, type ContextoAC, type ExtensaoAC } from '@metricas-dspd/metricas/acelerato';
import { EXTENSAO_BM_VAZIA, EXTENSAO_TAMBEM_BM_VAZIA, cortarBloqueiosNoCorte, entradasSazonaisDeCards, type ContextoBM, type ExtensaoBM, type ExtensaoTambemBM } from '@metricas-dspd/metricas/businessmap';
import { AppError } from '../../plataforma/erros.js';
import type { Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';
import { resolverTipoDasTransicoes, VERSAO_COLETOR } from '../businessmap/index.js';
import { estadoColeta, lerVersoes, marcaDagua } from '../operacao/index.js';
import { dataCivil, lerCalendarioVigente, lerEquipesBM, lerSetoresAC, lerSetoresBM, lerTurnosVigentes, lerSistemasBM, lerTimesAtivos, lerVersaoCriterioVigente } from '../referencia/index.js';
import {
  comCorteDaSerieO1, comNotaExcecaoSlaSemFonte, comNotaS12SemFonte, semExcecaoSlaS12, comNotaS1PrimeiroAtendimento, comNotaS5SemRisco, comNotaAjusteNaoIgualVazio, semParteDeAjusteDePrioridade, semParteDeBloqueio,
} from './parte-sem-dado.js';
import type { FontePesquisa } from './fonte-pesquisa.js';
import { NOTA_T12_NA_RESPOSTA, comGuardaDaNotaT12 } from './guarda-t12.js';
import { linkDoCard } from '../../plataforma/link-card.js';
import { datasProjetoDeVersoes, extensaoSprints, extensaoPassagens, extensaoVinculos, extrasAC, montarBaseAC, montarBaseBM, type ExtrasAC, type RefBM } from './mapa.js';
import {
  lerAlocacao, lerAlvos, lerBloqueios, lerCards, lerChamados, lerColunas, lerColunasReais, lerDominio, lerEtapas, lerFichas, lerFluxosProc, lerCargaToqueConcluida, lerHistoricoDesdeBM, lerUltimoToqueGravado, lerLimiteFrentes, lerPessoasPorTime,
  lerLimitesWip, lerPassagens, lerPrazosDosProjetos, lerSle, lerSprintFilhos, lerSprints, lerToques, lerToquesForaDoCalculo, toqueForaDeLinhas, primeiroToqueDeLinhas, lerTransicoes,
  lerVersoesColuna, lerVinculos,
} from './repositorio.js';

export type FiltrosMetrica = FiltrosFluxo | FiltrosSustentacao | Record<string, never>;
export type Dom = 'businessmap' | 'acelerato';
export type OpcoesCalculo = { dataReferencia?: string };
export type Calculo = {
  resultado: unknown; dataReferencia: string; versaoCriterio: string; chave: string;
  /** Pedido 060 (P3): `true` = a métrica está fora do mapa real e o `resultado` é o corpo "sem dado real" (motivo, sem número). */
  semDadoReal?: true;
};

/** Lista de cards do O10 e do O12 (K-620): os itens inteiros e ordenados (a rota pagina), ou o corpo "sem dado real". */
export type ListaCards =
  | { semDadoReal: true; resultado: unknown; dataReferencia: string; versaoCriterio: string; chave: string }
  | { semDadoReal: false; itens: (ItemCardO10 | ItemCardO12)[]; dataReferencia: string; versaoCriterio: string; chave: string };

/** Releitura da marca d'água da coleta (versão de carga): a cada 60 s. */
export const TTL_VERSAO_MS = 60_000;
/** Limite de resultados guardados por chave de versão (descarta os mais antigos). */
export const MAX_RESULTADOS = 500;
/**
 * Métricas que leem `config.alvos` (prazos por prioridade); sem a referência o cálculo não tem o que comparar. Só vale no modo mock: no padrão,
 * o portão do mapa real responde antes ("sem dado real" com o motivo, nunca este 503; pedido 060, Q4). A V1 da Visão geral revê esta lista (V-1).
 */
const METRICAS_COM_ALVOS: readonly MetricaId[] = ['S1', 'VISAO_GERAL'];
/** Métricas de SLA que não contam os chamados sem agente (D-9 do plano 056): a biblioteca recebe a base sem eles. */
const METRICAS_SEM_AGENTE: readonly MetricaId[] = ['S2', 'TENDENCIA_SUST'];
/** Pedido 069 (L9-a) e 077 (L6a): métricas que levam a parte sem dado do ajuste de prioridade; o S3 só enquanto `AJUSTE_PRIORIDADE_COM_FONTE` for falso. */
const METRICAS_COM_AJUSTE_DE_PRIORIDADE: readonly MetricaId[] = ['S3'];
/** Pedido 105 (D2, P1 = B; D6a): métricas que leem a lista dos cinco fluxos do PROC (o S11 para escolher a regra pelo fluxo); sem a lista na base real o estado é "sem dado real" com o motivo. */
const METRICAS_COM_FLUXOS_PROC: readonly MetricaId[] = ['S5', 'S6', 'S7', 'S11'];
/** Por base carregada: a base sem os chamados sem agente (D-9) e a extensão do S8 (D-10). Só da fonte real; a base semeada tem tudo com agente. */
const EXTRAS_AC = new WeakMap<BaseAC, ExtrasAC>();
/**
 * Calendário do domínio (pedido 069, L7-b; ADR 0027): o vigente da referência para a classe; sem linha, `CALENDARIO_PADRAO` (o comportamento anterior).
 * Turnos (Decisão 13, pedido 099 D3b): só o domínio Acelerato os lê (`ref_calendario_turno`); o BusinessMap fica nos turnos padrão. Sem calendário na
 * referência, o Acelerato usa `CALENDARIO_SUSTENTACAO_PADRAO` (528 min); com calendário sem turnos gravados, turnos padrão da biblioteca. A construção é da
 * biblioteca (T2.5): aqui só se entregam os feriados, o deslocamento e os turnos.
 */
async function calendarioDaReferencia(db: Consultavel, S: Esquemas | undefined, dominio: Dom, classe: string): Promise<Calendario> {
  const ref = await lerCalendarioVigente(db, S, dominio, classe);
  if (ref === null) return dominio === 'acelerato' ? acelerato.CALENDARIO_SUSTENTACAO_PADRAO : CALENDARIO_PADRAO;
  if (dominio === 'businessmap') return criarCalendario({ feriados: new Set(ref.feriados), offsetMinutos: ref.offsetMinutos });
  const gravados = await lerTurnosVigentes(db, S, dominio, classe);
  return criarCalendario({ feriados: new Set(ref.feriados), offsetMinutos: ref.offsetMinutos, turnos: gravados.length > 0 ? gravados : acelerato.TURNOS_SUSTENTACAO });
}
const BASE_AC_VAZIA: BaseAC = { chamados: [], etapas: [], config: { alvos: [], criterios: [] } };
/** Pedido 105 (K-375): base de fallback do BusinessMap; sem limite de frentes (`null`), nunca 0. */
export const BASE_BM_VAZIA = { cards: [], transicoes: [], bloqueios: [], colunas: [], fichas: [], config: {
  limite_wip_fluxo: {}, limite_frentes: null, sle: [], alocacao: [], objetivos: [], criterios: [], equipes: [], sistemas: [], areas_internas: [],
} };

type Marca = { versao: string; finalizadoEm: Date | null };
type Carga<B> = { versao: string; base: B; finalizadoEm: Date | null; inicio: string | null; cal: Calendario; sleDefinido?: boolean;
  /** Pedido 077 (L3a): início do histórico carregado (menor `inicio_carga` das cargas iniciais do BusinessMap); ausente = sem carga inicial válida. */
  historicoDesde?: string;
  /** Pedido 105 (E7.499): sprints e filhos da base real (só o BusinessMap; vazia no modo mock); o T8 e o T15 (E7.504) são as únicas métricas que os lêem. Só a carga do BusinessMap a preenche. */
  extSprints?: ExtensaoBM;
  /** Pedido 105 (O22, B8): o primeiro toque lido de `dim_card` (só na base real; o O22 é a única métrica que o lê). */
  primeiroToque?: Record<string, number | null>;
  /** O22 (P2 = A): cards fora da conta por leitura incompleta ou autor pendente. */
  toqueFora?: Record<string, 'leitura_incompleta' | 'autor_pendente'>;
  /** K-545: a carga do passado do primeiro toque terminou (só lida na base real). */
  cargaToqueConcluida?: boolean };
type Entrada<B> = { lidoEm: number; carga: Promise<Carga<B>> | null; atual: Carga<B> | null };

/** Fonte de dados da métrica: `fonteDaMetrica` é o ponto único (a PV1 é `pesquisa`, nunca BusinessMap nem Acelerato). */
const dominioDe = fonteDaMetrica;

/** Chave normalizada: listas ordenadas, ordem das propriedades fixa. */
export function normalizar(f: FiltrosMetrica): string {
  const o = f as Partial<FiltrosFluxo & FiltrosSustentacao>;
  const lista = (l: readonly string[] | undefined): string => [...new Set(l ?? [])].sort().join(',');
  return JSON.stringify([lista(o.equipe), lista(o.tipo), lista(o.sistema), lista(o.prioridade), o.periodo ?? null, lista(o.setor)]);
}

/** Métricas complementares (catálogo de cartões): as únicas que leem as extensões (dados fictícios até a coleta real). */
const COMPLEMENTARES = new Set<MetricaId>(CATALOGO_CARTOES.filter((c) => c.grupo === 'complementar').flatMap((c) => c.metricas));

/** Métricas do pedido 011 que leem a extensão separada `ExtensaoTambemBM` (T11 da fase 1; O22, O26, T13, E6, E8 e T14 da fase 2). */
const COM_EXTENSAO_TAMBEM = new Set<MetricaId>(['T11', 'O22', 'O26', 'T13', 'E6', 'E8', 'T14']);

/**
 * Pedido 119 (L9, ADR 0020 R12-3): o que a aba Capacidade lê do pool do `dspd_api` e das cargas em memória do serviço: o contexto do BusinessMap (indicadores por categoria, L6), o do
 * Acelerato (incidentes, MTTR e reincidência, L7), a extensão real do S8 e o frescor do Acelerato. Nenhum campo de pessoa passa por aqui (o `dspd_api` não lê coluna de pessoa).
 */
export type ContextosDaCapacidade = {
  bm: ContextoBM; ac: ContextoAC; extensaoAC: ExtensaoAC | undefined;
  frescorAC: { selo: 'atual' | 'atrasado' | 'falha' | 'sem-coleta'; ultimaColetaOk: string | null };
};

export type DepsServico = {
  db: Consultavel; S?: Esquemas; maxResultados?: number;
  /** Fonte das extensões das métricas complementares (hoje só o mock; vira tabelas em T1.3/T1.4/T4.2). Sem ela, o cálculo devolve vazio/insuficiente. */
  extensoes?: () => ExtensoesMetricas;
  /** Extensão do pedido 011 (T11 e as seis da fase 2), só de mock e lazy: chamada só quando uma dessas métricas é pedida. Sem ela, elas devolvem vazio ou insuficiente. */
  extensaoTambem?: () => ExtensaoTambemBM;
  /** Fonte da pesquisa de percepção (PV1): mock agora; no B4, as tabelas `pesq_*`. Sem ela, a PV1 devolve `sem-pesquisa`. */
  pesquisa?: FontePesquisa;
  /**
   * Modo mock explícito (pedido 060, P2): `S` é a base semeada, lida como mock (sem o portão do mapa real), e as extensões acima valem.
   * Ausente (padrão): `S` é a base real e a métrica fora de `METRICAS_ORIGEM_REAL` responde "sem dado real", sem ler nada.
   */
  modoMock?: boolean;
  /** Modelo do endereço do card no BusinessMap (variável de configuração do link do card, validada no boot). Ausente = `link: null` na lista de cards. */
  urlCard?: string;
  /** Registro estruturado (só números e nomes de campo, nunca valor de card). */
  log?: (contexto: Record<string, unknown>, mensagem: string) => void;
};

/**
 * Serviço de métricas: lê as projeções do banco, monta `BaseBM`/`BaseAC` e calcula SÓ pela biblioteca
 * (`calcularMetrica`). A base fica em memória por versão de carga (marca d'água da coleta, relida a cada 60 s) e o
 * resultado é guardado por (métrica, filtros, dataReferencia, versão de carga, versão de critério).
 * Os dois domínios têm carga, versão e cache próprios; só a VISAO_GERAL usa os dois, e só dentro da biblioteca.
 */
export class ServicoMetricas {
  /** Uma carga por domínio (`businessmap`, `acelerato`), sempre da base única configurada em `S`. */
  private readonly cargas = new Map<string, Entrada<unknown>>();
  private readonly resultados = new Map<string, Map<string, unknown>>();
  private readonly criterios = new Map<string, string>();
  private criteriosEm = -Infinity;

  constructor(private readonly deps: DepsServico) {}

  /** Leitura da base real (padrão) ou da base semeada lida como mock (modo mock explícito). Uma só por processo: nunca as duas. */
  private get real(): boolean {
    return this.deps.modoMock !== true;
  }

  /** Versão de critério mais recente já vigente em `data`; relida junto com as marcas (60 s). */
  private async versaoCriterio(data: string, agora: number): Promise<string> {
    if (agora - this.criteriosEm >= TTL_VERSAO_MS) {
      this.criterios.clear();
      this.criteriosEm = agora;
    }
    const memo = this.criterios.get(data);
    if (memo !== undefined) return memo;
    const v = (await lerVersaoCriterioVigente(this.deps.db, data, this.deps.S)) ?? '0';
    this.criterios.set(data, v);
    return v;
  }

  /** Versão de carga: coleta + versão de critério mais recente (nova versão também invalida). Lida ANTES da leitura. */
  private async marca(dom: Dom): Promise<Marca> {
    const S = this.deps.S;
    const m = await marcaDagua(this.deps.db, dom, S);
    const v = await lerVersaoCriterioVigente(this.deps.db, '9999-12-31', S);
    // O22 (fix 113): a leitura do toque (`carga_toque`) não está entre as tarefas da marca d'água, mas muda o dado do O22; entra na versão só no BusinessMap real.
    const t = dom === 'businessmap' && this.real ? `:t${await lerUltimoToqueGravado(this.deps.db, S)}` : '';
    return { versao: `${m?.coletaId ?? '0'}:${v ?? '0'}${t}`, finalizadoEm: m?.finalizadoEm ?? null };
  }

  private async carregarBM({ versao, finalizadoEm }: Marca): Promise<Carga<ReturnType<typeof montarBaseBM>>> {
    const { db, S } = this.deps;
    const real = this.real;
    const [cards, bloqueiosLidos] = [await lerCards(db, S), await lerBloqueios(db, VERSAO_COLETOR, S)];
    const bloqueios = bloqueiosLidos.linhas;
    // Base real (A4 da E2.67): o tipo da coluna de cada transição é o da versão vigente no dia, resolvido aqui na leitura (o fato não é reescrito).
    const transicoes = real
      ? resolverTipoDasTransicoes(await lerTransicoes(db, S, { tipoResolvidoNaLeitura: true }), await lerVersoesColuna(db, S), new Map(cards.map((c) => [c.card_id, c.quadro_id ?? ''])))
      : await lerTransicoes(db, S);
    const colunas = real ? await lerColunasReais(db, S) : await lerColunas(db, S);
    const ref: RefBM = {
      equipes: real ? await lerTimesAtivos(db, S) : await lerEquipesBM(db, S), sistemas: (await lerSistemasBM(db, S)).map((x) => ({ codigo: x.id, rotulo: x.nome })), limitesWip: await lerLimitesWip(db, S),
      limiteFrentes: await lerLimiteFrentes(db, S), sle: await lerSle(db, S), alocacao: await lerAlocacao(db, S),
      objetivos: await lerDominio(db, 'objetivo_estrategico', S), areasInternas: await lerDominio(db, 'area_interna', S),
      fichas: await lerFichas(db, S), criterios: await lerVersoes(db, 'businessmap', S),
      // L10b do 097: setor de cada quadro (dicionário versionado, sem sobrenome); nunca o nome do quadro no BusinessMap.
      setores: await lerSetoresBM(db, S),
      // 118 (K-621 e K-670, decisões 12a e 20a): pessoas por time nas últimas 4 semanas, só a contagem (view agregada); só na base real, a semeada não tem apontamento.
      ...(real ? { pessoasPorTime: await lerPessoasPorTime(db, S) } : {}),
    };
    const montada = montarBaseBM({ cards, transicoes, bloqueios, colunas, ref, real }, {
      aoDescartarTipo: (quantos) => this.deps.log?.({ cardsForaDoContrato: quantos }, 'cards sem tipo ficaram fora do contexto'),
    });
    const cal = await calendarioDaReferencia(db, S, 'businessmap', 'fluxo');
    // K-757 L4 (A1, E1.629): o corte de 01/11/2026 é da biblioteca (T2.5) e só vale na fonte `tempos`, que traz bloqueios desde 2025.
    const base = bloqueiosLidos.fonte === 'tempos' ? { ...montada, bloqueios: cortarBloqueiosNoCorte(montada.bloqueios, cal) } : montada;
    const primeiro = cards.reduce<number | null>((a, c) => (a === null || c.criado_em.getTime() < a ? c.criado_em.getTime() : a), null);
    const { desde, ignoradas } = await lerHistoricoDesdeBM(db, S);
    if (ignoradas > 0) this.deps.log?.({ cargasIgnoradas: ignoradas }, 'carga inicial com parâmetros inválidos ficou fora do início do histórico');
    return {
      versao, base, finalizadoEm, inicio: primeiro === null ? null : dataIso(primeiro, CALENDARIO_PADRAO), cal, sleDefinido: ref.sle.length > 0,
      ...(desde !== undefined ? { historicoDesde: desde } : {}),
      extSprints: real ? extensaoSprints(await lerSprints(db, S), await lerSprintFilhos(db, S), cal) : EXTENSAO_BM_VAZIA,
      primeiroToque: real ? primeiroToqueDeLinhas(await lerToques(db, S)) : {},
      toqueFora: real ? toqueForaDeLinhas(await lerToquesForaDoCalculo(db, S)) : {},
      ...(real ? { cargaToqueConcluida: await lerCargaToqueConcluida(db, S) } : {}),
    };
  }

  private async carregarAC({ versao, finalizadoEm }: Marca): Promise<Carga<BaseAC>> {
    const { db, S } = this.deps;
    const chamados = await lerChamados(db, S);
    const base = montarBaseAC({
      chamados, etapas: await lerEtapas(db, S), alvos: await lerAlvos(db, S), criterios: await lerVersoes(db, 'acelerato', S), fluxosProc: await lerFluxosProc(db, S),
      setoresEquipe: await lerSetoresAC(db, S),
    });
    EXTRAS_AC.set(base, extrasAC(base, chamados));
    const cal = await calendarioDaReferencia(db, S, 'acelerato', 'sustentacao');
    const primeiro = chamados.reduce<number | null>((a, c) => (a === null || (c.aberto_em as Date).getTime() < a ? (c.aberto_em as Date).getTime() : a), null);
    return { versao, base, finalizadoEm, inicio: primeiro === null ? null : dataIso(primeiro, CALENDARIO_PADRAO), cal };
  }

  /** Carga de um domínio: reaproveita a base enquanto a marca d'água não muda; recarrega e descarta o cache quando muda. */
  private async carga(dom: 'businessmap', agora: number): Promise<Carga<ReturnType<typeof montarBaseBM>>>;
  private async carga(dom: 'acelerato', agora: number): Promise<Carga<BaseAC>>;
  private async carga(dom: Dom, agora: number): Promise<Carga<unknown>> {
    const chave = dom;
    const e = this.cargas.get(chave) ?? { lidoEm: -Infinity, carga: null, atual: null };
    this.cargas.set(chave, e);
    if (e.carga !== null) return e.carga;
    if (e.atual !== null && agora - e.lidoEm < TTL_VERSAO_MS) return e.atual;
    const pendente = (async (): Promise<Carga<unknown>> => {
      const marca = await this.marca(dom);
      if (e.atual !== null && e.atual.versao === marca.versao) return e.atual;
      this.resultados.delete(chave);
      this.resultados.delete('ambos');
      return dom === 'businessmap' ? this.carregarBM(marca) : this.carregarAC(marca);
    })();
    e.carga = pendente;
    try {
      e.atual = await pendente;
      e.lidoEm = agora;
      return e.atual;
    } finally {
      e.carga = null;
    }
  }

  /** PV1: fonte própria (carga, versão de critério e cache próprios); não lê BusinessMap nem Acelerato. Sem fonte configurada: `sem-pesquisa`. */
  private async calcularPesquisa(id: MetricaId, dataReferencia: string): Promise<Calculo> {
    const leitura = this.deps.pesquisa === undefined ? null : await this.deps.pesquisa.ler();
    const vigentes = (leitura?.base.criterios ?? []).filter((c) => c.data <= dataReferencia)
      .sort((x, y) => `${x.data}|${x.id}`.localeCompare(`${y.data}|${y.id}`));
    const versaoCriterio = vigentes.at(-1)?.id ?? '0';
    const chave = `${id}|${leitura?.versao ?? '0'}|${versaoCriterio}|${dataReferencia}`;
    let mapa = this.resultados.get('pesquisa');
    if (mapa === undefined) {
      mapa = new Map();
      this.resultados.set('pesquisa', mapa);
    }
    const pronto = mapa.get(chave);
    if (pronto !== undefined) return { resultado: pronto, dataReferencia, versaoCriterio, chave };
    const ctx: ContextosMetricas = {
      bm: businessmap.criarContextoBM(BASE_BM_VAZIA, dataReferencia, CALENDARIO_PADRAO),
      ac: acelerato.criarContextoAC(BASE_AC_VAZIA, dataReferencia, CALENDARIO_PADRAO),
      ...(leitura === null ? {} : { pesq: pesquisa.criarContextoPesquisa(leitura.base, dataReferencia) }),
    };
    const resultado = (calcularMetrica as (i: MetricaId, f: unknown, c: ContextosMetricas) => unknown)(id, {}, ctx);
    mapa.set(chave, resultado);
    if (mapa.size > (this.deps.maxResultados ?? MAX_RESULTADOS)) mapa.delete(mapa.keys().next().value as string);
    return { resultado, dataReferencia, versaoCriterio, chave };
  }

  /**
   * Aquecimento (SNO-005): carrega as duas bases em memória e roda uma vez cada métrica de fluxo e de sustentação (filtros
   * padrão), para que a primeira consulta depois de subir não pague a leitura do banco, a indexação nem a compilação a
   * quente do código. Chamado antes de a API aceitar requisições. Falha de uma métrica não impede a subida: a classe do erro (sem mensagem) volta
   * na lista e a consulta real o trata como sempre.
   */
  async aquecer(agoraDate: Date, filtrosPadrao: (id: MetricaId) => FiltrosMetrica): Promise<{ metricas: number; falhas: { id: MetricaId; erro: string }[] }> {
    const agora = agoraDate.getTime();
    await Promise.all([this.carga('businessmap', agora), this.carga('acelerato', agora)]);
    const falhas: { id: MetricaId; erro: string }[] = [];
    let metricas = 0;
    for (const id of METRICA_IDS) {
      if (dominioDe(id) === 'pesquisa' || this.semDadoReal(id, agoraDate)) continue;
      try {
        await this.calcular(id, filtrosPadrao(id), {}, agoraDate);
        metricas += 1;
      } catch (e) {
        falhas.push({ id, erro: (e as Error).constructor.name });
      }
    }
    return { metricas, falhas };
  }

  /** `true` = a métrica não tem dado real hoje: fora de `METRICAS_ORIGEM_REAL` e sem o modo mock explícito. */
  private semDadoReal(id: MetricaId, agora: Date): boolean {
    // K-549 F1d: só o O26 depende do instante (a virada de início do histórico + 84 dias, decidida em `contratos`); as demais ignoram o corte.
    return this.deps.modoMock !== true && origemDaMetrica(id, agora) !== 'real';
  }

  /** Data de referência futura: 400 (o mesmo erro do cálculo e da lista de cards). */
  private exigirDataNaoFutura(op: OpcoesCalculo, hoje: string): void {
    if (op.dataReferencia !== undefined && op.dataReferencia > hoje) {
      throw new AppError('VALIDATION_ERROR', 'Parâmetros inválidos.', 400, [{ caminho: 'dataReferencia', mensagem: 'Data futura.' }]);
    }
  }

  /** Corte, período e versão de critério do cálculo; a chave de cache é a do resultado (a lista de cards a reaproveita na ETag). */
  private async corteDoCalculo(
    id: MetricaId, filtros: FiltrosMetrica, op: OpcoesCalculo, agoraDate: Date,
    bm: Carga<ReturnType<typeof montarBaseBM>> | null, ac: Carga<BaseAC> | null,
  ): Promise<{ corte: string; dataReferencia: string; versaoCriterio: string; chave: string }> {
    const agora = agoraDate.getTime();
    // Data de corte (S-a): a informada (fim do dia) ou a da última coleta bem-sucedida; sem coleta, agora. Os dois domínios da
    // Visão geral usam o mesmo corte (o mais antigo dos dois: nenhum painel mostra dado além da própria coleta).
    const corteDe = (c: Carga<unknown> | null): string | null =>
      c === null ? null : op.dataReferencia !== undefined ? `${op.dataReferencia}T23:59:59-03:00` : isoLocal((c.finalizadoEm ?? agoraDate).getTime());
    const cortes = [corteDe(bm), corteDe(ac)].filter((x): x is string => x !== null).sort();
    const corte = cortes[0] as string;
    const dataReferencia = corte.slice(0, 10);
    const per = (filtros as Partial<FiltrosFluxo>).periodo;
    if (per?.tipo === 'custom') {
      const inicio = (bm ?? ac)?.inicio ?? dataReferencia;
      if (per.de > per.ate || per.de < inicio || per.ate > dataReferencia) {
        throw new AppError('PERIODO_FORA_DO_HISTORICO', 'Período fora do histórico.', 422, [{ caminho: 'periodo', mensagem: `Use datas entre ${inicio} e ${dataReferencia}, com de <= ate.` }]);
      }
    }
    const versaoCriterio = await this.versaoCriterio(dataReferencia, agora);
    const versoes = [bm?.versao, ac?.versao].filter((x): x is string => x !== undefined).join('|');
    const chave = `${id}|${versoes}|${versaoCriterio}|${dataReferencia}|${normalizar(filtros)}`;
    return { corte, dataReferencia, versaoCriterio, chave };
  }

  /** Contexto da biblioteca para o BusinessMap na data de corte (cálculo e lista de cards). */
  private contextoBM(bm: Carga<ReturnType<typeof montarBaseBM>> | null, corte: string) {
    return {
      ...businessmap.criarContextoBM(bm?.base ?? BASE_BM_VAZIA, corte, bm?.cal ?? CALENDARIO_PADRAO),
      // Pedido 077 (L3a): só a fonte do BusinessMap entrega o início do histórico (só a TENDENCIA_FLUXO o lê; o contexto do Acelerato nunca o recebe).
      ...(bm?.historicoDesde !== undefined ? { historicoDesde: bm.historicoDesde } : {}),
    };
  }

  /**
   * Lista de cards do O10 (visão do time) e do O12 (vencidos), K-620: a mesma seleção do cartão (a biblioteca, T2.5), recalculada a cada
   * chamada e fora do cache de resultados (a lista do O10 de todos os times pode ter milhares de itens). Devolve a lista inteira ordenada
   * (a rota pagina) e o `link` do card montado aqui; a biblioteca não conhece URL. Sem dado real: o mesmo portão do cálculo.
   */
  async listarCards(id: ListaCardsId, filtros: FiltrosFluxo, op: OpcoesCalculo, agoraDate: Date): Promise<ListaCards> {
    const agora = agoraDate.getTime();
    const hoje = dataCivil(agoraDate);
    this.exigirDataNaoFutura(op, hoje);
    if (this.semDadoReal(id, agoraDate)) return { semDadoReal: true, resultado: corpoSemDadoReal(id), dataReferencia: op.dataReferencia ?? hoje, versaoCriterio: '0', chave: `${id}|sem-dado-real` };
    const bm = await this.carga('businessmap', agora);
    const { corte, dataReferencia, versaoCriterio, chave } = await this.corteDoCalculo(id, filtros, op, agoraDate, bm, null);
    const ctx = this.contextoBM(bm, corte);
    const itens = (id === 'O10' ? businessmap.listarCardsO10(ctx, filtros) : businessmap.listarCardsO12(ctx, filtros))
      .map(({ quadroId, ...resto }) => ({ ...resto, link: linkDoCard(this.deps.urlCard, quadroId, resto.cardId) }));
    return { semDadoReal: false, itens, dataReferencia, versaoCriterio, chave: `lista|${chave}` };
  }

  /**
   * Pedido 119 (L9, R12-3): contextos do BusinessMap e do Acelerato para a aba Capacidade, os mesmos que as métricas usam (mesma carga em memória, mesma marca d'água), cortados na
   * última coleta de cada fonte. A aba pede os dois por requisição; o cálculo é da biblioteca (T2.5) e a montagem é do módulo `capacidade`, que nunca recebe um pool daqui.
   */
  async contextosDaCapacidade(agoraDate: Date): Promise<ContextosDaCapacidade> {
    const agora = agoraDate.getTime();
    const bm = await this.carga('businessmap', agora);
    const ac = await this.carga('acelerato', agora);
    const corteDe = (c: Carga<unknown>): string => isoLocal((c.finalizadoEm ?? agoraDate).getTime());
    // Mesmos portões da S1 (ver `calcular`): sem alvos de prioridade ou sem a escala P1 a P5 projetada, o MTTR não se calcula (a biblioteca não presume); a aba responde 503 e não inventa o bloco.
    if (ac.base.config.alvos.length === 0) throw new AppError('REFERENCIA_AUSENTE', 'Referência não carregada: alvos de prioridade (ref_alvo_prioridade).', 503);
    if (this.deps.modoMock !== true && ac.base.chamados.some((c) => c.prioridade !== undefined && c.escala_p === undefined)) throw new AppError('REFERENCIA_AUSENTE', 'Referência não projetada: escala de prioridade dos chamados.', 503);
    const estado = await estadoColeta(this.deps.db, 'acelerato', agoraDate, this.deps.S);
    return {
      bm: this.contextoBM(bm, corteDe(bm)),
      ac: acelerato.criarContextoAC(ac.base, corteDe(ac), ac.cal),
      extensaoAC: EXTRAS_AC.get(ac.base)?.extensao,
      frescorAC: { selo: estado.selo, ultimaColetaOk: estado.ultimaOk?.fim ?? null },
    };
  }

  async calcular(id: MetricaId, filtros: FiltrosMetrica, op: OpcoesCalculo, agoraDate: Date): Promise<Calculo> {
    const agora = agoraDate.getTime();
    const dom = dominioDe(id);
    const hoje = dataCivil(agoraDate);
    this.exigirDataNaoFutura(op, hoje);
    // Pedido 060 (P3): o mapa de origem é um portão. Fora dele (e fora do modo mock explícito) nada é lido nem calculado: responde o estado
    // "sem dado real" com o motivo, sem número.
    const semDado = (): Calculo => ({ resultado: corpoSemDadoReal(id), dataReferencia: op.dataReferencia ?? hoje, versaoCriterio: '0', chave: `${id}|sem-dado-real`, semDadoReal: true });
    if (this.semDadoReal(id, agoraDate)) return semDado();
    const real = this.real;
    if (dom === 'pesquisa') return this.calcularPesquisa(id, op.dataReferencia ?? hoje);
    const bm = dom === 'acelerato' ? null : await this.carga('businessmap', agora);
    const ac = dom === 'businessmap' ? null : await this.carga('acelerato', agora);
    // Pedido 077 (L5, A14): a tendência do fluxo sem carga inicial com sucesso não tem início de histórico; sem ele não se publica a série.
    if (id === 'TENDENCIA_FLUXO' && this.deps.modoMock !== true && bm?.historicoDesde === undefined) return semDado();
    // K-545 (decisão 2): o O22 sem a carga do passado concluída (carga_toque tipo carga, sucesso, pendentes = 0) não publica número; o modo mock não é barrado.
    if (id === 'O22' && this.deps.modoMock !== true && bm?.cargaToqueConcluida !== true) {
      return { ...semDado(), resultado: { ...corpoSemDadoReal(id), motivo: MOTIVO_O22_AGUARDANDO_CARGA }, chave: `${id}|aguardando-carga` };
    }
    if (ac !== null && ac.base.config.alvos.length === 0 && METRICAS_COM_ALVOS.includes(id)) {
      // L18 (dono, 15/11, E3.298): na API padrão o S1 sem alvos responde "sem dado real" com o motivo; o 503 fica só no modo mock explícito.
      if (this.deps.modoMock !== true) return { ...semDado(), resultado: { ...corpoSemDadoReal(id), motivo: MOTIVO_ALVOS_NAO_CARREGADOS }, chave: `${id}|sem-alvos` };
      throw new AppError('REFERENCIA_AUSENTE', 'Referência não carregada: alvos de prioridade (ref_alvo_prioridade).', 503);
    }
    // Pedido 105 (E7.238, S1 B do dono): o S1 mede só a escala P1 a P5; chamado com prioridade e sem `escala_p` (reprojeção pendente) = sem dado real, nada presumido.
    if (ac !== null && this.deps.modoMock !== true && id === 'S1' && ac.base.chamados.some((c) => c.prioridade !== undefined && c.escala_p === undefined)) {
      return { ...semDado(), resultado: { ...corpoSemDadoReal(id), motivo: MOTIVO_ESCALA_NAO_PROJETADA }, chave: `${id}|sem-escala-p` };
    }
    // Pedido 105 (D2, P1 = B): S5, S6 e S7 valem só para os cinco fluxos do PROC; sem a lista na base real nada é presumido.
    if (ac !== null && this.deps.modoMock !== true && ac.base.config.fluxos_proc === undefined && METRICAS_COM_FLUXOS_PROC.includes(id)) {
      return { ...semDado(), resultado: { ...corpoSemDadoReal(id), motivo: MOTIVO_FLUXOS_PROC_NAO_CARREGADOS }, chave: `${id}|sem-fluxos-proc` };
    }
    const { corte, dataReferencia, versaoCriterio, chave } = await this.corteDoCalculo(id, filtros, op, agoraDate, bm, ac);
    // K-549 F1d (D-1, review A1): o portão pelo relógio acima fica; a origem do O26 também se checa pelo corte da consulta (dataReferencia ou fim da última coleta), nunca só pelo relógio.
    if (this.deps.modoMock !== true && origemDaMetrica(id, new Date(corte)) !== 'real') return semDado();
    const cacheKey = dom === 'ambos' ? 'ambos' : dom;
    let mapa = this.resultados.get(cacheKey);
    if (mapa === undefined) {
      mapa = new Map();
      this.resultados.set(cacheKey, mapa);
    }
    const pronto = mapa.get(chave);
    if (pronto !== undefined) return { resultado: pronto, dataReferencia, versaoCriterio, chave };
    const extras = ac === null ? undefined : EXTRAS_AC.get(ac.base);
    const baseAC = ac === null ? BASE_AC_VAZIA : METRICAS_SEM_AGENTE.includes(id) && extras !== undefined ? extras.semAgenteFora : ac.base;
    // S8 e S12 na fonte real (D-10, K-711): o campo dos 90 dias vira a extensão da biblioteca; com o modo mock explícito e extensões mockadas vale o mock.
    const extReal: ExtensaoAC | undefined = (id === 'S8' || id === 'S12') && (real || this.deps.extensoes === undefined) ? extras?.extensao : undefined;
    const ctxBM = this.contextoBM(bm, corte);
    const ctx: ContextosMetricas = {
      bm: ctxBM,
      ...(id === 'VISAO_GERAL' && this.deps.modoMock !== true ? { soDadoReal: true } : {}),
      // 110 E2.330 (A1, S1 B do dono): a Visão geral real também não presume a escala; sem `escala_p` o S1 sai da Visão geral com o motivo.
      ...(id === 'VISAO_GERAL' && this.deps.modoMock !== true && ac !== null && ac.base.chamados.some((c) => c.prioridade !== undefined && c.escala_p === undefined) ? { s1SemEscala: MOTIVO_ESCALA_NAO_PROJETADA } : {}),
      ac: acelerato.criarContextoAC(baseAC, corte, ac?.cal ?? CALENDARIO_PADRAO),
      ...(extReal !== undefined ? { ext: { bm: EXTENSAO_BM_VAZIA, ac: extReal } } : {}),
      ...(COMPLEMENTARES.has(id) && this.deps.extensoes && !real ? { ext: this.deps.extensoes() } : {}),
      ...(COM_EXTENSAO_TAMBEM.has(id) && this.deps.extensaoTambem && !real ? { tambem: this.deps.extensaoTambem() } : {}),
      // Pedido 105 (E7.499): na base real o T8 e o T15 (E7.504, mesma janela) leem as sprints (janela de execução do card Sprint) e o vínculo dos filhos; só o BusinessMap, nunca misturado com o Acelerato.
      ...((id === 'T8' || id === 'T15') && real ? { ext: { bm: (bm as NonNullable<typeof bm>).extSprints as ExtensaoBM, ac: EXTENSAO_AC_VAZIA } } : {}),
      // Pedido 110 (L7, Q-12): na base real o T13 lê `fato_vinculo` (só `predecessor`, ids e instantes); a regra de contar o vínculo anterior à coleta é da biblioteca. Só o BusinessMap.
      ...(id === 'T13' && real ? { tambem: extensaoVinculos(await lerVinculos(this.deps.db, this.deps.S)) } : {}),
      // K-549 F1d (plano 112 §8): na base real (e depois da virada, decidida pela origem) o O26 lê `dim_card.passagens` (inteiro por card, nunca quem); card com `passagens` nulo fica de fora e sai em `semDado`, nunca "0 passagens". Só o BusinessMap.
      ...(id === 'O26' && real ? { tambem: extensaoPassagens(await lerPassagens(this.deps.db, this.deps.S)) } : {}),
      // Pedido 105 (E7.64): na base real o T11 lê `dim_card` (a regra de chegada é da biblioteca); as outras da extensão seguem sem dado real.
      // Pedido 105 (O22, B8): na base real o O22 lê o primeiro toque projetado em `dim_card`; card não lido, com autor pendente ou leitura incompleta fica ausente (sem dado), nunca "sem toque".
      ...(id === 'O22' && real ? { tambem: { ...EXTENSAO_TAMBEM_BM_VAZIA, primeiroToque: (bm as NonNullable<typeof bm>).primeiroToque as Record<string, number | null>, toqueForaDoCalculo: (bm as NonNullable<typeof bm>).toqueFora as Record<string, 'leitura_incompleta' | 'autor_pendente'> } } : {}),
      ...(id === 'T11' && real ? { tambem: { ...EXTENSAO_TAMBEM_BM_VAZIA, entradasSazonais: entradasSazonaisDeCards(ctxBM), dadoReal: true } } : {}),
      // Pedido 110 (L6, Q-10 refeita e Q-16): na base real o E6 recebe o histórico do prazo (versões de `dim_card_versao`) dos projetos; o server só lê, e a biblioteca escolhe o instante do compromisso, a versão vigente e os replanejamentos. Lido só quando o resultado não está no cache.
      ...(id === 'E6' && real ? { tambem: { ...EXTENSAO_TAMBEM_BM_VAZIA, datasProjeto: datasProjetoDeVersoes(await lerPrazosDosProjetos(this.deps.db, this.deps.S)) } } : {}),
    };
    let resultado = (calcularMetrica as (i: MetricaId, f: unknown, c: ContextosMetricas) => unknown)(id, filtros, ctx);
    // H-24: o SLE do O3 vem da governança (Q-7c); sem ele na base real o O3 sai com os percentis e a nota "SLE não definido".
    if (id === 'O3' && real && (bm as NonNullable<typeof bm>).sleDefinido !== true) resultado = { ...(resultado as object), notas: ['sle-nao-definido'] };
    // Pedido 065 (K-205): com o interruptor desligado a parte de bloqueio do O1 sai `null`, nunca zero (sem nota desde o 9b). Ligado no pedido 075 (lote 6b), o ramo não roda e o corte da série do O1 (abaixo) é o único que anula. Só publicação.
    if (real && !BLOQUEIOS_COM_DADO_REAL) resultado = semParteDeBloqueio(id, resultado);
    // Pedido 075, lotes 6a e 6b: com o interruptor ligado, a série do O1 não traz bloqueio antes da data da versão de critério (2026-11-01).
    if (real) resultado = comCorteDaSerieO1(id, resultado, BLOQUEIOS_COM_DADO_REAL);
    // Pedido 069, L9-a (K-220): sem a fonte de `prioridade_ajustada_manualmente`, o S3 publica `null` com nota e o S2 a nota da exceção de SLA. Só publicação.
    if (real && !AJUSTE_PRIORIDADE_COM_FONTE && METRICAS_COM_AJUSTE_DE_PRIORIDADE.includes(id)) resultado = semParteDeAjusteDePrioridade(id, resultado);
    // Pedido 069 (L9-a) e 077 (L6a): a exceção de SLA por registro posterior segue sem fonte; a nota do S2 e da tendência não depende do ajuste de prioridade.
    if (real) resultado = comNotaExcecaoSlaSemFonte(id, resultado);
    // Pedido 105 (D2): notas só de publicação do S5 (Risco de estouro de SLA sem fonte) e do S3 e S7 ("Não" e campo vazio não se separam).
    if (real) resultado = comNotaAjusteNaoIgualVazio(id, comNotaS5SemRisco(id, resultado));
    // Pedido 099 (D9): o S12 real sem a fonte da exceção de SLA sai `excecaoSla: null` da biblioteca; aqui só a nota. Só publicação.
    if (real) resultado = comNotaS12SemFonte(id, semExcecaoSlaS12(id, resultado));
    // Pedido 099 (D4, Q-099-5b = A): o S1 real traz a nota de que o primeiro atendimento inclui resposta automática. Só publicação.
    if (real) resultado = comNotaS1PrimeiroAtendimento(id, resultado);
    // Pedido 113 (E18.188): guarda do T12, nos dois modos e antes do cache; sem a chave `notas` até o front fixar os contratos 0.7.0.
    resultado = comGuardaDaNotaT12(id, resultado, NOTA_T12_NA_RESPOSTA);
    mapa.set(chave, resultado);
    if (mapa.size > (this.deps.maxResultados ?? MAX_RESULTADOS)) mapa.delete(mapa.keys().next().value as string);
    return { resultado, dataReferencia, versaoCriterio, chave };
  }
}

export type { VersaoCriterio };
