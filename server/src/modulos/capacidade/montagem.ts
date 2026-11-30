import {
  CATEGORIA_CAPACIDADE, CATEGORIAS_CAPACIDADE, LINHA_DO_INDICADOR_CRUZAMENTO, CATEGORIAS_SEM_HORAS_BUSINESSMAP, EQUIPE_TODAS, MAX_ROTULO, ROTULO_PESSOA_NAO_IDENTIFICADA, VERSAO_CONTRATO_CAPACIDADE,
  type CategoriaCapacidade, type EventoColeta, type FiltrosFluxo, type FiltrosSustentacao, type IndicadorPlacarAcelerato, type IndicadorPlacarBusinessMap, type PessoaRef, type RespostaCapacidade,
} from '@metricas-dspd/contratos';
import { calcularCapacidadeAC, indicadoresPlacarAC } from '@metricas-dspd/metricas/acelerato';
import {
  calcularCapacidadeTatico, juntarContasDaPessoa, calcularCruzamentos, calcularCusto, calcularGovernanca, calcularGrupos, calcularProvaReal, calcularIndicadoresCategoria, calcularInvestimento, calcularPlacar, calcularRetrabalho, calcularSerieCapacidade,
  entregasDoMes, indicadoresParaPlacar, itensEntregues, mesAnterior,
  type CategoriaDeCard, type DimCard, type PessoaCapacidadeEntrada, type ExtrasDoPlacar, type IndicadorDoCruzamento, type IndicadorEntrada, type IndicadorPlacar, type IndicadoresCategoria, type LinhaInvestimento,
  type ResultadoCapacidadeTatico, type ResultadoGovernanca, type ResultadoProvaReal, type ResultadoCruzamento, type ResultadoCusto, type ResultadoGrupos, type RetrabalhoRecorte,
} from '@metricas-dspd/metricas/businessmap';
import {
  CALENDARIO_PADRAO, criarCalendario, dataIso, isoDeDia, isoLocal, LIMITE_PROVA_REAL_SEGUNDOS, ordenarNeutro, PARAMETROS_CAPACIDADE_APONTAMENTO, PARAMETROS_COBERTURA_APONTAMENTO, PARAMETROS_PLACAR_V1, PARAMETROS_PLACAR_V2, seloFrescor, slug, VALOR_HORA_PADRAO_REAIS, VERSAO_CRITERIO_CAPACIDADE_CUSTO, VERSOES_DA_CAPACIDADE,
} from '@metricas-dspd/metricas/core';
import { AppError } from '../../plataforma/erros.js';
import type { Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';
import { CATEGORIAS, CATEGORIA_NAO_CLASSIFICADO, carregarRegrasCategoria, classificarCategoria, type CardParaCategoria, type RegraCategoria } from '../businessmap/index.js';
import type { ContextosDaCapacidade } from '../metricas/index.js';
import { lerCalendarioVigente } from '../referencia/index.js';
import {
  lerContasDaMesmaPessoa, lerDiasDasPessoas, lerHorasDaGovernanca, lerHorasDasEntregas, lerHorasPorMes, lerLinhasParaRetrabalho, lerNomes, lerNomesDeEquipe, lerPessoasDaLista, lerProvaReal, lerUltimasColetas, lerVigenciasRh,
  type ColetaLida, type LinhaHoraBruta, type VigenciaRhLida,
} from './repositorio.js';
import type { ConsultaCapacidade } from './schemas.js';

// Pedido 119 (L9, ADR 0020 R12-3, A3): ÚNICO arquivo do módulo que junta o cálculo dos dois lados (BusinessMap e Acelerato), só para montar o DTO `RespostaCapacidade`; nenhuma conta
// acontece aqui entre os blocos. Todo cálculo (investimento, Placar, indicadores por categoria, capacidade por pessoa, incidentes, MTTR e reincidência) é da biblioteca T2.5.
// Pessoa só pelo nome (ou "Pessoa n") em `businessmap.capacidade.pessoas[]`, sem chave nem id de origem (R12-4); o nome só é lido com `nomesReais` (R12-3).

export interface DepsMontagem {
  /** Pool do papel `dspd_api_capacidade` (ou dublê de teste): só o bloco do BusinessMap e a lista do RH. Nunca vai ao módulo `acelerato/` (A3). */
  db: Consultavel;
  S: Esquemas;
  agora: () => Date;
  /** `APONTAMENTO_NOMES` ligado e cliente na rede interna (R8-2): o nome é o real; senão, "Pessoa n" e a consulta nem seleciona o nome. */
  nomesReais: boolean;
  /** Contextos de BusinessMap e Acelerato lidos pelo pool do `dspd_api` (serviço de métricas): o bloco do Acelerato não passa pelo pool desta aba. */
  contextos: (agora: Date) => Promise<ContextosDaCapacidade>;
}

const RESULTADO = { sucesso: 'ok', parcial: 'parcial', falha: 'falha' } as const;
const EFEITO = { sucesso: 'aplicada', parcial: 'parcial-aplicada', falha: 'anteriores-mantidos' } as const;
const eventoDe = (c: ColetaLida): EventoColeta => ({
  id: `bm-apontamento-${c.id}`, inicio: isoLocal(c.iniciadoEm.getTime()), fim: isoLocal(c.finalizadoEm.getTime()),
  duracaoMs: c.finalizadoEm.getTime() - c.iniciadoEm.getTime(), resultado: RESULTADO[c.status], tipoErro: null, efeito: EFEITO[c.status], contagens: null,
});

const cortar = (rotulo: string): string => (rotulo.length > MAX_ROTULO ? rotulo.slice(0, MAX_ROTULO) : rotulo);
const menor = (a: string, b: string): string => (a < b ? a : b);
/** Último dia (AAAA-MM-DD) de um mês AAAA-MM. */
export const ultimoDiaDoMes = (mes: string): string =>
  `${mes}-${String(new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5, 7)), 0)).getUTCDate())}`;

/** Janelas do P-A5 da R12-3: a consulta já veio validada (teto de 366 dias); aqui só o que depende de "hoje". Mensagem fixa: nunca o valor recebido (B-4). */
export function janelaDaConsulta(c: ConsultaCapacidade, hoje: string): { periodo: { de: string; ate: string }; mes: string } {
  if (c.de > hoje) throw new AppError('VALIDATION_ERROR', 'Parâmetros inválidos.', 400, [{ caminho: 'de', mensagem: 'Início no futuro.' }]);
  // Dia ainda não vivido não é ausência: o período termina em hoje.
  const periodo = { de: c.de, ate: menor(c.ate, hoje) };
  const mes = c.mes ?? periodo.ate.slice(0, 7);
  if (mes > hoje.slice(0, 7)) throw new AppError('VALIDATION_ERROR', 'Parâmetros inválidos.', 400, [{ caminho: 'mes', mensagem: 'Mês no futuro.' }]);
  return { periodo, mes };
}

/* ---------- categoria de cada hora (P5, nota E1.69) ---------- */

/** Linha de hora com a categoria de investimento (regras do L4) e a do tipo do card pelo `mapa_tipos` (`bug_interno`, `defeito_producao`...; entra no retrabalho, L3). */
export interface LinhaDeHora extends LinhaInvestimento { categoriaTipo: string | null }

/**
 * Preenche a categoria de cada linha pelo card onde a hora foi apontada (a subtarefa segue o card dela, resolvido na leitura): a de investimento pela primeira regra que casa
 * (`classificarCategoria`, com a Finalidade já herdada dos cards acima pela leitura; sem regra = `nao-classificado`; a regra `tipo` compara o nome do tipo no BusinessMap, `tipoNome`, nunca `dim_card.tipo`) e a do tipo pela referência `mapa_tipos` (`ref_tipo_card`). Não muda as linhas recebidas.
 */
export function classificarLinhas(brutas: readonly LinhaHoraBruta[], regras: readonly RegraCategoria[]): LinhaDeHora[] {
  return brutas.map((l) => ({
    mes: l.mes,
    categoria: classificarCategoria({ objetivo: l.objetivo, tipo: l.tipoNome, finalidade: l.finalidade }, regras).categoria,
    categoriaTipo: l.categoriaTipo,
    segundos: l.segundos,
    apontamentos: l.apontamentos,
  }));
}

const PROFUNDIDADE_PAI = 20;
const camposDe = (c: DimCard): CardParaCategoria => ({ objetivo: c.objetivo_estrategico, tipo: c.tipo, ehSubtarefa: c.eh_subtarefa, pai: null });

/**
 * Classificador de categoria para o L6 (`CategoriaDeCard`): o mesmo `classificarCategoria` das horas, sobre o card do contexto (a subtarefa segue o card dela, pela cadeia `card_pai`).
 * Fica no servidor porque o pacote `metricas` não importa o servidor. Memoizado por card: o L6 o chama uma vez por categoria e por mês.
 */
export function classificadorDoContexto(porId: ReadonlyMap<string, DimCard>, regras: readonly RegraCategoria[]): CategoriaDeCard {
  const memo = new Map<string, string>();
  return (card) => {
    const lembrado = memo.get(card.card_id);
    if (lembrado !== undefined) return lembrado;
    const raiz = camposDe(card);
    let atual = raiz;
    let pai = card.eh_subtarefa ? card.card_pai : null;
    for (let i = 0; i < PROFUNDIDADE_PAI && pai !== null; i++) {
      const acima = porId.get(pai);
      if (acima === undefined) break;
      const campos = camposDe(acima);
      atual.pai = campos;
      atual = campos;
      pai = acima.eh_subtarefa ? acima.card_pai : null;
    }
    const categoria = classificarCategoria(raiz, regras).categoria;
    memo.set(card.card_id, categoria);
    return categoria;
  };
}

/* ---------- categoria no tipo do contrato ---------- */

/** A biblioteca devolve a categoria como texto; o contrato pede `CategoriaCapacidade`. Valida pela lista do contrato (sem literal novo) e falha se vier fora dela. */
export function categoriaDoContrato(c: string): CategoriaCapacidade {
  const achada = CATEGORIAS_CAPACIDADE.find((x) => x === c);
  if (achada === undefined) throw new AppError('INTERNAL_ERROR', 'Categoria fora do contrato.', 500);
  return achada;
}

/* ---------- indicadores do L6 na forma do contrato ---------- */

/**
 * Indicadores por categoria (L6) na forma do contrato `strict`: a janela só com início e fim, `entregas.itens` é a soma das semanas do O4, `prazos` leva `acordos` e `vencidos` do O12
 * e o ciclo só P50, P85 e P95. Nada é recalculado.
 */
export function indicadoresDoContrato(i: IndicadoresCategoria): RespostaCapacidade['businessmap']['indicadores'] {
  return {
    janela: { inicio: i.janela.inicio, fim: i.janela.fim },
    categorias: i.categorias.map((x) => ({
      categoria: categoriaDoContrato(x.categoria),
      entregas: { itens: itensEntregues(x) },
      prazos: { acordos: x.prazos.totais.acordos, vencidos: x.prazos.totais.vencidos },
      n: x.n,
      amostraPequena: x.amostraPequena,
      aviso: x.aviso,
      ciclo: x.ciclo === null ? null : { p50: x.ciclo.p50, p85: x.ciclo.p85, p95: x.ciclo.p95 },
      estoqueDividaTecnica: x.estoqueDividaTecnica,
    })),
    regulatorioNoPrazo: i.regulatorioNoPrazo,
    obrigacaoLegal: i.obrigacaoLegal,
  };
}

/* ---------- capacidade por pessoa (L2) ---------- */

const refDe = (ref: string): PessoaRef => `p${ref}` as PessoaRef;

/**
 * Contas da mesma pessoa juntas (pedido 123, B3b): uma entrada por pessoa, a junção é da biblioteca (`juntarContasDaPessoa`). `contas` é a lista mais as contas dos grupos; `mes` (AAAA-MM) corta os dias
 * para a série mensal. Sem grupo (`grupos` vazio), cada conta segue como está.
 */
export function entradasPorPessoa(
  contas: readonly string[], grupos: ReadonlyMap<string, string>, vigencias: ReadonlyMap<string, VigenciaRhLida[]>, dias: ReadonlyMap<string, { data: string; segundos: number }[]>, mes?: string,
): PessoaCapacidadeEntrada[] {
  const principalDe = new Map([...grupos].map(([c, p]) => [refDe(c), refDe(p)]));
  return juntarContasDaPessoa(
    contas.map((ref) => ({ pessoaRef: refDe(ref), dias: (dias.get(ref) ?? []).filter((x) => mes === undefined || x.data.startsWith(mes)), vigencias: vigencias.get(ref) ?? [] })),
    principalDe,
  );
}

/** Contas da lista mais as dos grupos, e as principais (uma por pessoa), nesta ordem. */
export function contasEPrincipais(refs: readonly string[], grupos: ReadonlyMap<string, string>): { contas: string[]; principais: string[] } {
  const contas = [...new Set([...refs, ...grupos.keys()])];
  return { contas, principais: [...new Set(contas.map((c) => grupos.get(c) ?? c))] };
}

type TotaisBm = ResultadoCapacidadeTatico['time'];
type PessoaDoContrato = RespostaCapacidade['businessmap']['capacidade']['pessoas'][number];

/** Totais da pessoa na forma do contrato (F = B, G10): só a projeção dos campos da biblioteca (L2), sem conta. */
export const totaisDaPessoa = (t: TotaisBm): PessoaDoContrato['totais'] => ({
  nominal: t.nominal, apontadas: t.apontadas, extras: t.extras, ausencia: t.ausencia, disponivel: t.disponivel,
  disponibilidadePct: t.disponibilidadePct, coberturaPct: t.coberturaPct, diasNominais: t.diasNominais, amostraPequena: t.amostraPequena,
});

/** Total do time na forma do contrato: projeção dos campos da biblioteca (L2, com a cobertura do K-920); `apontadasForaDoRh` é o `apontadasForaDaVigencia` do contrato (4b). */
export const totalDoTime = (t: TotaisBm): RespostaCapacidade['businessmap']['capacidade']['total'] => ({
  ...totaisDaPessoa(t), trabalhadas: t.trabalhadas, apontadasForaDaVigencia: t.apontadasForaDoRh, indisponibilidadePct: t.indisponibilidadePct, apontadasParaCobertura: t.apontadasParaCobertura,
});

/** Pessoa da lista sem total no cálculo da biblioteca: erro tipado (vira 500 genérico na rota), nunca um `undefined` na validação da resposta (A6 do review). */
export class PessoaSemTotalError extends Error {
  constructor() { super('Pessoa da lista sem total no cálculo da capacidade.'); this.name = 'PessoaSemTotalError'; }
}

/**
 * Pessoas do contrato, sem chave nem id de origem. Com o nome ligado, ordem alfabética do nome; desligado, ordem de `pessoa_ref` e "Pessoa n" pela posição nessa ordem (R12-4, A1):
 * nunca ordem por total (seria ranking) nem alfabética sem ler o nome. Nunca leva custo (segurança do L9).
 */
export function pessoasDoContrato(refs: readonly string[], nomes: ReadonlyMap<string, string>, nomesReais: boolean, calculo: ResultadoCapacidadeTatico): RespostaCapacidade['businessmap']['capacidade']['pessoas'] {
  const totais = new Map(calculo.porPessoa.map((p) => [p.pessoaRef as string, p.total]));
  const itens = refs.map((ref) => ({ ref, nome: cortar(nomes.get(ref) ?? '') }));
  const ordenadas = nomesReais
    ? ordenarNeutro(itens, (i) => [i.nome === '' ? ROTULO_PESSOA_NAO_IDENTIFICADA : i.nome, Number(i.ref)])
    : [...itens].sort((a, b) => Number(a.ref) - Number(b.ref));
  return ordenadas.map((i, pos) => {
    const total = totais.get(refDe(i.ref));
    if (total === undefined) throw new PessoaSemTotalError();
    return { nome: nomesReais ? (i.nome === '' ? ROTULO_PESSOA_NAO_IDENTIFICADA : i.nome) : `Pessoa ${String(pos + 1)}`, totais: totaisDaPessoa(total) };
  });
}

/* ---------- montagem ---------- */

/** O bloco `businessmap` só leva indicador de origem BusinessMap (o literal é preso ao bloco); os do Acelerato vão para o bloco dele. */
const soBusinessMap = (i: IndicadorPlacar): i is IndicadorPlacarBusinessMap => i.origem === 'businessmap';

/* ---------- Acelerato ao lado: cruzamentos (Q-B = b, P4) ---------- */

/** Indicador do BusinessMap na forma de entrada do cruzamento: projeção dos campos já calculados (sem fonte = `semDado`; direção só quando há melhor e pior). */
export const doBusinessMapParaCruzamento = (e: IndicadorEntrada | undefined): IndicadorDoCruzamento | undefined =>
  e === undefined ? undefined : {
    id: e.id, semDado: e.semFonte === true, atual: e.atual, base: e.base, unidade: e.unidade, ...(e.n === undefined ? {} : { n: e.n }), ...(e.direcao === 'contexto' ? {} : { direcao: e.direcao }),
  };

/** Indicador do Acelerato na forma de entrada do cruzamento: o `n` é o dos incidentes do mês (a contagem é o próprio valor); sem fonte = `semDado`. */
export const doAceleratoParaCruzamento = (i: IndicadorPlacarAcelerato | undefined, n: number | undefined): IndicadorDoCruzamento | undefined =>
  i === undefined ? undefined : { id: i.id, semDado: i.semDado, atual: i.atual, base: i.base, unidade: i.unidade, ...(n === undefined ? {} : { n }) };

/** Os sete cruzamentos (L5c e BK3) na forma do contrato: só o bloco e o id do indicador testado, nunca o valor. */
const cruzamentosDoContrato = (r: readonly ResultadoCruzamento[]): NonNullable<RespostaCapacidade['cruzamentos']> =>
  r.map((c) => ({ id: c.id, categoria: categoriaDoContrato(c.categoria), indicador: c.indicador, estado: c.estado }));

/** Os grupos (L5b) de um ponto da série, pelo mês: a biblioteca devolve os quatro ids em cada mês da `serie` do investimento. */
const gruposDoMes = (g: ResultadoGrupos, mes: string): ResultadoGrupos['grupos'] => {
  const ponto = g.serie.find((p) => p.mes === mes);
  if (ponto === undefined) throw new Error(`Grupos sem o mês ${mes} da série do investimento.`);
  return ponto.grupos;
};

/** Prova real no contrato: `cardId` em texto (A2 da GV-0b) e o título só quando existe, cortado ao máximo do rótulo; a ordem (neutra, por id) e o limite são da biblioteca. */
const provaRealDoContrato = (r: ResultadoProvaReal): NonNullable<NonNullable<RespostaCapacidade['businessmap']['investimento']['governanca']>['provaReal']> => ({
  limiteSegundos: r.limiteSegundos,
  projetos: r.projetos.map((p) => ({
    cardId: String(p.cardId), ...(p.titulo === undefined ? {} : { titulo: cortar(p.titulo) }), segundosMes: p.segundosMes, segundosAcumulados: p.segundosAcumulados, abaixoDoLimite: p.abaixoDoLimite,
  })),
});

const semHoras = (r: ReturnType<typeof calcularInvestimento>, g: ResultadoGrupos, governanca: ResultadoGovernanca, provaReal: ResultadoProvaReal): RespostaCapacidade['businessmap']['investimento'] => ({
  ...r,
  total: { segundos: r.total.segundos, apontamentos: r.total.apontamentos },
  categorias: r.categorias.map((c) => ({
    categoria: categoriaDoContrato(c.categoria), segundos: c.segundos, apontamentos: c.apontamentos, participacao: c.participacao, pct: c.pct, amostraPequena: c.amostraPequena, baseAmostraPequena: c.baseAmostraPequena,
    basePct: c.basePct, variacaoPp: c.variacaoPp, movimento: c.movimento,
  })),
  grupos: g.grupos,
  // o contrato exige que toda linha tenha a mesma categoria na distribuição; categoria sem regra (e sem hora) não está lá e a linha dela seria de 0 s: fica de fora, sem mexer em nenhum total
  governanca: { ...governanca, linhas: governanca.linhas.filter((l) => r.categorias.some((c) => c.categoria === l.categoria)).map((l) => ({ ...l, categoria: categoriaDoContrato(l.categoria) })), provaReal: provaRealDoContrato(provaReal) },
  serie: r.serie.map((p) => ({
    mes: p.mes, parcial: p.parcial, segundos: p.segundos, apontamentos: p.apontamentos, amostraPequena: p.amostraPequena,
    grupos: gruposDoMes(g, p.mes),
    categorias: p.categorias.map((c) => ({ categoria: categoriaDoContrato(c.categoria), segundos: c.segundos, pct: c.pct, amostraPequena: c.amostraPequena })),
  })),
});

/** Segundos de uma categoria num mês da série do investimento (leitura do que a biblioteca já somou; mês sem horas ou categoria ausente = 0). */
const segundosDaCategoria = (r: ReturnType<typeof calcularInvestimento>, mes: string, categoria: string): number =>
  r.serie.find((p) => p.mes === mes)?.categorias.find((c) => c.categoria === categoria)?.segundos ?? 0;

export async function montarCapacidade(d: DepsMontagem, c: ConsultaCapacidade): Promise<RespostaCapacidade> {
  const { db, S } = d;
  const agora = d.agora();
  const hoje = dataIso(agora.getTime(), CALENDARIO_PADRAO);
  const { periodo, mes } = janelaDaConsulta(c, hoje);

  // G3: `equipe` ausente ou `todas` = total do departamento (sem filtro de equipe, um valor só); um slug vira o(s) nome(s) de `dim_card.equipe`; slug que não resolve dá recorte vazio,
  // nunca "todas as equipes"
  const todas = c.equipe === undefined || c.equipe === EQUIPE_TODAS;
  const nomesDaEquipe = todas ? [] : (await lerNomesDeEquipe(db, S)).filter((n) => slug(n) === c.equipe).sort();
  const equipes: readonly string[] | null = todas ? null : nomesDaEquipe;
  const recorte: RespostaCapacidade['recorte'] = todas || c.equipe === undefined ? { equipe: EQUIPE_TODAS } : { equipe: c.equipe, rotulo: cortar(nomesDaEquipe[0] ?? c.equipe) };
  const regras = await carregarRegrasCategoria(db, S);
  const { ultima, ultimaOk } = await lerUltimasColetas(db, S);
  const fimOk = ultimaOk?.finalizadoEm.getTime() ?? null;

  // investimento (L5): do primeiro mês da base ao mês escolhido, só horas do BusinessMap
  const mesesDaJanela = PARAMETROS_PLACAR_V1.mesesBaseMax; // a linha de base é de até N meses anteriores, da versão do critério (P12)
  const inicioBase = `${mesAnterior(mes, mesesDaJanela)}-01`;
  const fimMes = ultimoDiaDoMes(mes);
  const linhas = classificarLinhas(await lerHorasPorMes(db, S, inicioBase, fimMes, equipes), regras);
  const dataDoCorte = fimOk === null ? hoje : menor(hoje, dataIso(fimOk, CALENDARIO_PADRAO));
  const mesesParciais = Array.from({ length: mesesDaJanela + 1 }, (_, k) => mesAnterior(mes, k)).filter((m) => ultimoDiaDoMes(m) > dataDoCorte);
  const categoriasDasRegras = CATEGORIAS.filter((cat) => cat !== CATEGORIA_NAO_CLASSIFICADO && regras.some((r) => r.categoria === cat));
  const investimento = calcularInvestimento({ linhas, categorias: categoriasDasRegras, mes, mesesParciais });
  const categoriasDoPlacar = investimento.categorias.map((x) => x.categoria).filter((x) => x !== CATEGORIA_NAO_CLASSIFICADO);

  // indicadores por categoria (L6) no mês escolhido e nos meses da base, pelo contexto lido com o `dspd_api`
  const ctx = await d.contextos(agora);
  const categoriaDe = classificadorDoContexto(ctx.bm.idx.porId, regras);
  const corteDia = ctx.bm.hojeIso.slice(0, 10);
  // Mês que começa depois da última coleta (a coleta de ontem, hoje dia 1): a janela fica no último dia coletado, nunca no futuro.
  const doMes = (m: string): IndicadoresCategoria => {
    const ate = menor(ultimoDiaDoMes(m), corteDia);
    const f: FiltrosFluxo = { equipe: todas || c.equipe === undefined ? [] : [c.equipe], tipo: [], sistema: [], periodo: { tipo: 'custom', de: menor(`${m}-01`, ate), ate } };
    return calcularIndicadoresCategoria(ctx.bm, f, categoriaDe, categoriasDoPlacar);
  };
  const indAtual = doMes(mes);
  const indBases = investimento.mesesDaBase.map((b) => doMes(b.mes));
  // L9b-1, linhas do Placar fora do L6 (L6b): retrabalho (L3) e custo (K-914) do mês e de cada mês da base, do departamento ou da equipe filtrada, nunca por pessoa; a conta é toda da biblioteca
  const linhasRetrabalho = (await lerLinhasParaRetrabalho(db, S, inicioBase, fimMes, equipes)).map((l) => ({
    data: l.data, segundos: l.segundos, categoria: l.categoriaTipo ?? '', equipe: { id: recorte.equipe, rotulo: recorte.equipe },
  }));
  const retrabalhoDe = (m: string): RetrabalhoRecorte => calcularRetrabalho({ linhas: linhasRetrabalho, periodo: { de: `${m}-01`, ate: ultimoDiaDoMes(m) } }).total;
  // Valor médio da hora (decisão de 28/11 13:33): R$ 140 por hora, um só e vigente desde a data da versão do critério do custo; nunca por pessoa nem por equipe.
  const valorHora = { reais: VALOR_HORA_PADRAO_REAIS, vigenteDesde: VERSAO_CRITERIO_CAPACIDADE_CUSTO.data };
  // Custo por entrega (CPE-2, decisão do dono de 30/11 06:33): as stories entregues no mês (CPE-1, mesma seleção do O4, equipe do filtro) com todas as horas do card e das subtarefas até o dia da
  // entrega, lidas numa consulta só para o mês e os meses da base. Story sem hora não entra (P-CPE1 = 1a, provisório); sem entrega com hora o custo por entrega sai nulo, nunca 0. O custo
  // administrativo é das horas da categoria `administrativo` do mês, lidas da série do investimento.
  const filtroEntrega: FiltrosFluxo = { equipe: todas || c.equipe === undefined ? [] : [c.equipe], tipo: [], sistema: [], periodo: { tipo: 'custom', de: `${mes}-01`, ate: fimMes } };
  const entregasDe = new Map([mes, ...investimento.mesesDaBase.map((b) => b.mes)].map((m) => [m, entregasDoMes(ctx.bm, filtroEntrega, m)]));
  const horasDasEntregas = await lerHorasDasEntregas(db, S, [...entregasDe.values()].flat().map((e) => ({ cardId: e.cardId, ate: isoDeDia(e.ateDia) })));
  const custoDe = (m: string): ResultadoCusto =>
    calcularCusto({
      valorHoraReais: valorHora.reais,
      entregas: (entregasDe.get(m) ?? []).flatMap((e) => { const segundos = horasDasEntregas.get(e.cardId); return segundos === undefined ? [] : [{ cardId: Number(e.cardId), segundos }]; }),
      administrativoSegundos: segundosDaCategoria(investimento, m, CATEGORIA_CAPACIDADE.administrativo),
    });
  const extras: ExtrasDoPlacar = {
    retrabalho: { atual: retrabalhoDe(mes), bases: investimento.mesesDaBase.map((b) => retrabalhoDe(b.mes)) },
    custo: { atual: custoDe(mes), bases: investimento.mesesDaBase.map((b) => custoDe(b.mes)) },
  };
  const entradasDoPlacar = indicadoresParaPlacar(indAtual, indBases, categoriasDoPlacar, extras);
  // BK2b-m: a Sustentação não tem horas no BusinessMap; a linha sai sempre (pct nulo, frase `semHoras` da versão vigente do Placar), os indicadores dela são do bloco `acelerato`
  const placar = calcularPlacar({
    investimento, indicadores: entradasDoPlacar, linhasSemHoras: CATEGORIAS_SEM_HORAS_BUSINESSMAP, parametros: PARAMETROS_PLACAR_V2,
  });
  const grupos = calcularGrupos(investimento);
  // B-GOV2: Governança do mês escolhido, mesma equipe e mesma classificação das horas; a conta é toda da biblioteca (GV-B1), sem conta própria na rota
  const horasDoMes = await lerHorasDaGovernanca(db, S, `${mes}-01`, fimMes, equipes);
  const governanca = calcularGovernanca(classificarLinhas(horasDoMes, regras).map((l, k) => ({ categoria: l.categoria, segundos: l.segundos, iniciativaCardId: horasDoMes[k]!.iniciativaCardId })));
  // GV-B3b (P-GV-E e P-GV-T): prova real, só comparação; projetos com hora da equipe no mês, acumulado do projeto inteiro. Fora do `total` e do `projetoPpm`; id numérico só para a ordem neutra
  const provaReal = calcularProvaReal(
    (await lerProvaReal(db, S, fimMes, equipes)).map((l) => ({ cardId: Number(l.cardId), ...(l.titulo === null || l.titulo.trim() === '' ? {} : { titulo: l.titulo }), segundosMes: l.segundosMes, segundosAcumulados: l.segundosAcumulados })),
    LIMITE_PROVA_REAL_SEGUNDOS,
  );

  // capacidade por pessoa (L2, decisão H): lista do RH com vigência no período, ligada à equipe (ou toda a lista, sem equipe), mesmo sem hora (zero); as horas da pessoa são todas as dela
  const calRef = await lerCalendarioVigente(db, S, 'businessmap', 'apontamento');
  const calendario = calRef === null ? criarCalendario({ feriados: new Set<string>() }) : criarCalendario({ feriados: new Set(calRef.feriados), offsetMinutos: calRef.offsetMinutos });
  const refsLista = await lerPessoasDaLista(db, S, periodo.de, periodo.ate, equipes);
  const contasDoGrupo = await lerContasDaMesmaPessoa(db, S, refsLista, periodo.de, periodo.ate);
  const { contas, principais: refs } = contasEPrincipais(refsLista, contasDoGrupo);
  const vigencias = await lerVigenciasRh(db, S, contas);
  const dias = await lerDiasDasPessoas(db, S, contas, periodo.de, periodo.ate);
  // teto de 8 h 48 por dia útil (decisão 4, K-920): parâmetro da versão do critério, aplicado pela biblioteca
  const teto = PARAMETROS_COBERTURA_APONTAMENTO.tetoApontadasPorDiaSegundos;
  const calculo = calcularCapacidadeTatico({
    pessoas: entradasPorPessoa(contas, contasDoGrupo, vigencias, dias),
    calendario, periodo, parametros: { tetoApontadasPorDiaSegundos: teto },
  });
  // um nome só por pessoa: o da conta principal (regra do plano, provisória até a P-RHC2)
  const nomes = d.nomesReais ? await lerNomes(db, S, refs) : new Map<string, string>();
  const pessoas = pessoasDoContrato(refs, nomes, d.nomesReais, calculo);

  // série mensal e linha de base da capacidade (L2c, P1 e P2): a mesma janela de meses do investimento, a partir de `mes` (não de `de`); o total do time de cada mês sai do mesmo
  // `calcularCapacidadeTatico`, sobre a lista do RH com vigência na janela; mês ainda em curso termina em hoje (dia não vivido não é ausência) e sai marcado como parcial
  const janelaSerie = { de: inicioBase, ate: menor(fimMes, hoje) };
  const refsListaSerie = await lerPessoasDaLista(db, S, janelaSerie.de, janelaSerie.ate, equipes);
  const gruposSerie = await lerContasDaMesmaPessoa(db, S, refsListaSerie, janelaSerie.de, janelaSerie.ate);
  const contasSerie = contasEPrincipais(refsListaSerie, gruposSerie).contas;
  const vigenciasSerie = await lerVigenciasRh(db, S, contasSerie);
  const diasSerie = await lerDiasDasPessoas(db, S, contasSerie, janelaSerie.de, janelaSerie.ate);
  const totaisDoMes = (m: string): ResultadoCapacidadeTatico['time'] => calcularCapacidadeTatico({
    pessoas: entradasPorPessoa(contasSerie, gruposSerie, vigenciasSerie, diasSerie, m),
    calendario, periodo: { de: `${m}-01`, ate: menor(ultimoDiaDoMes(m), hoje) }, parametros: { tetoApontadasPorDiaSegundos: teto },
  }).time;
  const serieCapacidade = calcularSerieCapacidade({
    meses: Array.from({ length: mesesDaJanela + 1 }, (_, k) => mesAnterior(mes, mesesDaJanela - k)).map((m) => ({ mes: m, totais: totaisDoMes(m) })),
    mes, mesesParciais, parametros: PARAMETROS_PLACAR_V2,
  });
  // uma regra de base só na aba (P1): se os meses com horas das pessoas não são os do investimento (mês com hora só sem pessoa da lista do RH), a base da capacidade não sai, nunca com meses diferentes
  const base = serieCapacidade.base !== null && JSON.stringify(serieCapacidade.base.mesesDaBase) === JSON.stringify(investimento.mesesDaBase) ? serieCapacidade.base : null;

  // Acelerato (L7): só o que a S1 e a S8 já publicam, pelo contexto do `dspd_api`; sem categoria e sem pessoa
  const fAC: FiltrosSustentacao = { equipe: [], prioridade: [], periodo: { tipo: 'custom', de: periodo.de, ate: periodo.ate } };
  const ac = calcularCapacidadeAC(ctx.ac, fAC, ctx.extensaoAC);
  // L9b-2 (L7b): indicadores do Acelerato do Placar, sem filtro de equipe; só os de uma linha que existe no Placar (O6: `linhaPlacar` aponta uma linha da tela)
  const linhasDoPlacar = new Set(placar.linhas.map((l) => l.categoria));
  const indicadoresAc = indicadoresPlacarAC(ac).filter((i) => linhasDoPlacar.has(i.linhaPlacar));
  const doAc = (id: string): IndicadorPlacarAcelerato | undefined => indicadoresAc.find((i) => i.id === id);
  const incidentes = ac.incidentesDoMes?.n;
  // Q-B = b, A1 do review: a rota não decide quais indicadores do Acelerato entram na frase; a frase é a do Placar do BusinessMap e a lista de ids vai vazia (a regra espera decisão do dono)
  const leitura = placar.linhas.map((l) => ({ categoria: categoriaDoContrato(l.categoria), frase: l.leitura, indicadoresAcelerato: [] as string[] }));
  // Cruzamentos (L5c e BK3): a biblioteca recebe só números, a variação das horas por categoria e o indicador que cada cruzamento testa (C1, C2 e C3 do Acelerato; C4 e C5 do BusinessMap)
  const cruzamentos = calcularCruzamentos({
    horas: Object.fromEntries(investimento.categorias.map((x) => [x.categoria, x.variacaoPp])),
    indicadores: {
      'sustentacao-incidentes-alta': doAceleratoParaCruzamento(doAc('incidentes-contexto'), incidentes),
      'sustentacao-incidentes-estaveis': doAceleratoParaCruzamento(doAc('incidentes-contexto'), incidentes),
      'saude-incidentes-queda': doAceleratoParaCruzamento(doAc('incidentes-mes'), incidentes),
      'capacitacao-sem-evolucao': doBusinessMapParaCruzamento(entradasDoPlacar[CATEGORIA_CAPACIDADE.capacitacao]?.find((i) => i.id === 'avaliacoes-com-evolucao')),
      'administrativo-sem-melhora': doBusinessMapParaCruzamento(entradasDoPlacar[LINHA_DO_INDICADOR_CRUZAMENTO['administrativo-sem-melhora']]?.find((i) => i.id === 'prazos-cumpridos')),
    },
    linhasSemHoras: CATEGORIAS_SEM_HORAS_BUSINESSMAP, parametros: PARAMETROS_PLACAR_V2,
  });

  const criterios = ordenarNeutro(
    VERSOES_DA_CAPACIDADE.map((v) => ({ id: `${v.familia}-${v.id}`, data: v.data, descricao: v.descricao })),
    (v) => [v.data, v.id],
  );

  return {
    versaoContrato: VERSAO_CONTRATO_CAPACIDADE,
    periodo,
    mes,
    recorte,
    criterios,
    businessmap: {
      frescor: { selo: seloFrescor(ultimaOk === null ? null : eventoDe(ultimaOk), ultima === null ? null : eventoDe(ultima), agora.getTime()), ultimaColetaOk: fimOk === null ? null : isoLocal(fimOk) },
      investimento: semHoras(investimento, grupos, governanca, provaReal),
      placar: { mes: placar.mes, mesesBase: placar.mesesBase, baseIncompleta: placar.baseIncompleta, linhas: placar.linhas.map((l) => ({ categoria: categoriaDoContrato(l.categoria), pct: l.pct, variacaoPp: l.variacaoPp, movimento: l.movimento, indicadores: l.indicadores.filter(soBusinessMap) })) },
      indicadores: indicadoresDoContrato(indAtual),
      capacidade: {
        jornadaSegundos: PARAMETROS_CAPACIDADE_APONTAMENTO.jornadaSegundos,
        nomesReais: d.nomesReais,
        tetoApontadasPorDiaSegundos: teto,
        pessoas,
        total: totalDoTime(calculo.time),
        ...(base === null ? {} : { base }),
        serie: serieCapacidade.serie,
      },
      custo: { valorHoraReais: valorHora.reais, vigenteDesde: valorHora.vigenteDesde },
    },
    acelerato: { frescor: ctx.frescorAC, escopo: 'departamento', ...ac, indicadores: indicadoresAc },
    // Q-B = b: leitura e cruzamentos são os dois únicos campos que citam as duas fontes (por id, nunca o valor); a frase é a do Placar do BusinessMap e `indicadoresAcelerato` sai vazio até a decisão do dono (P-R2)
    leitura: { linhas: leitura },
    cruzamentos: cruzamentosDoContrato(cruzamentos),
  };
}
