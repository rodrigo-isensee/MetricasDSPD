import { ETAPAS_DETECCAO, MOTIVO_NAO_CLASSIFICADO, MOTIVOS_BLOQUEIO, NIVEIS_PRIORIDADE_BM, ORIGENS_DEMANDA, ORIGENS_DEMANDA_CAMPO49, type EtapaDeteccao, type NivelPrioridadeBM, type OrigemDemanda, type OrigemDemandaCampo49, type VersaoCriterio } from '@metricas-dspd/contratos';
import { CALENDARIO_PADRAO, dataIso, diaDeIso, fimDoExpediente, type Calendario } from '@metricas-dspd/metricas/core';
import type { BaseAC, Chamado, EtapaChamado, ExtensaoAC, UnidadeExibicao, UnidadePrazo } from '@metricas-dspd/metricas/acelerato';
import {
  EXTENSAO_TAMBEM_BM_VAZIA,
  type BaseBM, type ConfigBM, type DatasProjeto, type ExtensaoBM, type ExtensaoTambemBM, type DimCard, type DimColuna, type FatoBloqueio, type FatoTransicao, type FichaResultado,
  type VersaoPrazo,
} from '@metricas-dspd/metricas/businessmap';
import type {
  LinhaAlvo, LinhaBloqueio, LinhaCard, LinhaChamado, LinhaColuna, LinhaColunaReal, LinhaDominio, LinhaEtapa, LinhaFicha, LinhaGlobal,
  LinhaPassagens, LinhaSprint, LinhaSprintFilho, LinhaTransicao, LinhaVersaoPrazo, LinhaVinculo,
} from './repositorio.js';

/**
 * Linhas das projeções -> base em memória da biblioteca (`@metricas-dspd/metricas`). Mapeamento puro, sem regra de
 * cálculo. Pessoa nunca entra: `responsaveis = []` e `usuario = ''` (as colunas nem são lidas).
 * Colunas de referência viram rótulos pelo `ref_coluna` vigente, por id (o modelo da biblioteca usa o nome da coluna como chave).
 */
const ms = (d: Date | null): number | null => (d === null ? null : d.getTime());
/** `data_acordada` é data civil (coluna `date`): vale até o fim do expediente desse dia (calendário padrão, P2). */
const fimDoDia = (iso: string | null): number | null =>
  iso === null ? null : fimDoExpediente(diaDeIso(iso), CALENDARIO_PADRAO);
const campo = <T>(v: string | null): T => v as T;
/** K-623b: a etapa lida do banco só passa se é uma do contrato (valor fora do enum, de uma carga futura ou errada, vira sem etapa; o O15 nunca mostra etapa inventada). */
const etapaDoBanco = (v: string | null): EtapaDeteccao | null => (v !== null && (ETAPAS_DETECCAO as readonly string[]).includes(v) ? (v as EtapaDeteccao) : null);
/** E7.203: só as 5 origens de falha do contrato entram no O14; "Demanda nova" (a sexta opção do campo 49) é demanda de valor, vira `null` (sem falha). */
/** E2.398: as 6 opções do campo 49 (O14); nulo ou valor fora da lista = sem origem informada, nunca inferido. */
const origemDoCampo49 = (v: string | null): OrigemDemandaCampo49 | null =>
  ORIGENS_DEMANDA_CAMPO49.some((o) => o.codigo === v) ? (v as OrigemDemandaCampo49) : null;
const origemDeFalha = (v: string | null): OrigemDemanda | null => ((ORIGENS_DEMANDA as readonly string[]).includes(v ?? '') ? (v as OrigemDemanda) : null);
/** Defesa de leitura: valor fora dos quatro níveis vira nulo (sem prioridade); o texto lido nunca sai. */
const nivelDePrioridade = (v: string | null): NivelPrioridadeBM | null =>
  (NIVEIS_PRIORIDADE_BM as readonly string[]).includes(v ?? '') ? (v as NivelPrioridadeBM) : null;

export type NomesColuna = Map<string, string>;
/**
 * Identidade por id (ADR 0016): a chave de cada coluna é `quadro|coluna_id`, e o rótulo que a biblioteca usa como nome é o nome da
 * coluna quando ele é único no quadro; nome repetido no mesmo quadro (workflows diferentes com "Backlog" ou "Concluído") ganha o número de
 * ordem (1), (2), nunca o id interno, para duas colunas nunca virarem uma. Sem repetição o rótulo é o nome de sempre, e as métricas não mudam.
 */
export function nomesDeColuna(colunas: LinhaColuna[]): NomesColuna {
  // K-762 (decisão do dono de 2026-11-27): o id interno nunca aparece no rótulo; o nome repetido no quadro ganha o número de ordem (1), (2), na
  // ordem crescente do id da coluna (que nunca muda), para o rótulo não trocar de coluna quando a ordem de leitura ou do quadro muda.
  const grupos = new Map<string, LinhaColuna[]>();
  for (const c of colunas) grupos.set(`${c.quadro_id}|${c.nome}`, [...(grupos.get(`${c.quadro_id}|${c.nome}`) ?? []), c]);
  const rotulos = new Map<string, string>();
  for (const g of grupos.values()) {
    const ordenado = [...g].sort((x, y) => x.coluna_id.localeCompare(y.coluna_id, 'en', { numeric: true }));
    ordenado.forEach((c, i) => rotulos.set(`${c.quadro_id}|${c.coluna_id}`, g.length > 1 ? `${c.nome} (${i + 1})` : c.nome));
  }
  return rotulos;
}
/** Id sem `ref_coluna` vigente fica como está (o nome é a única referência que sobrou). */
const nome = (nomes: NomesColuna, quadro: string | null, id: string | null): string | null =>
  id === null ? null : (nomes.get(`${quadro ?? ''}|${id}`) ?? id);

export function cardDe(l: LinhaCard, nomes: NomesColuna): DimCard {
  return {
    card_id: l.card_id, titulo: l.titulo ?? '', tipo: campo(l.tipo), classe_servico: campo(l.classe_servico),
    sistema: l.sistema ?? '', area_solicitante: l.area_solicitante ?? '', fornecedor: l.fornecedor,
    objetivo_estrategico: l.objetivo_estrategico, card_pai: l.card_pai, criado_em: l.criado_em.getTime(),
    comprometido_em: ms(l.comprometido_em), iniciado_em: ms(l.iniciado_em), saiu_backlog_em: ms(l.saiu_backlog_em), concluido_em: ms(l.concluido_em),
    arquivado_em: ms(l.arquivado_em), motivo_descarte: l.motivo_descarte, responsaveis: [],
    tamanho_declarado: campo(l.tamanho_declarado), granularidade: campo(l.granularidade), equipe: l.equipe ?? '',
    quadro_id: l.quadro_id ?? '', coluna_atual: nome(nomes, l.quadro_id, l.coluna_atual_id), excluido_em: ms(l.excluido_em),
    eh_subtarefa: l.eh_subtarefa === true, data_acordada: fimDoDia(l.data_acordada),
    responsabilidade_atraso: campo(l.responsabilidade_atraso), origem_demanda: origemDeFalha(l.origem_demanda), origem_campo49: origemDoCampo49(l.origem_demanda),
    fase_deteccao: campo(l.fase_deteccao), etapa_deteccao: etapaDoBanco(l.etapa_deteccao), severidade: campo(l.severidade),
    // 105 (E7.100): a prioridade nativa do BusinessMap é a mesma coluna projetada (`severidade`), no estado atual do card; nula = sem prioridade (nunca Média por omissão)
    prioridade: nivelDePrioridade(l.severidade), origem_bug: l.origem_bug, causa_raiz: l.causa_raiz,
    adicionado_apos_inicio_pai: l.adicionado_apos_inicio_pai === true,
  };
}

export function transicaoDe(l: LinhaTransicao, nomes: NomesColuna, quadros: Map<string, string>): FatoTransicao {
  const q = l.quadro_id ?? quadros.get(l.card_id) ?? null;
  return {
    card_id: l.card_id, coluna_origem: nome(nomes, q, l.coluna_origem_id), coluna_destino: nome(nomes, q, l.coluna_destino_id) as string,
    tipo_coluna: campo(l.tipo_coluna), usuario: '', timestamp: l.ocorrido_em, direcao: campo(l.direcao),
    ...(q !== null ? { quadro_id: q } : {}),
  };
}

/** Defesa de leitura (controle 2, 075): motivo fora do domínio do BusinessMap vira "não classificado"; o texto lido nunca sai. */
const motivoPublicado = (v: string | null): FatoBloqueio['motivo'] =>
  (MOTIVOS_BLOQUEIO as readonly string[]).includes(v ?? '') ? (v as FatoBloqueio['motivo']) : MOTIVO_NAO_CLASSIFICADO;

export function bloqueioDe(l: LinhaBloqueio, nomes: NomesColuna, quadros: Map<string, string>): FatoBloqueio {
  return {
    card_id: l.card_id, motivo: motivoPublicado(l.motivo),
    coluna_em_que_bloqueou: nome(nomes, quadros.get(l.card_id) ?? null, l.coluna_em_que_bloqueou) ?? '',
    fornecedor: l.fornecedor, inicio: l.inicio.getTime(), fim: ms(l.fim),
    duracao_horas_uteis: l.duracao_horas_uteis === null ? null : Number(l.duracao_horas_uteis),
  };
}

const PAPEIS: readonly string[] = ['backlog', 'compromisso', 'trabalho', 'homologacao', 'entrega'];
/**
 * Coluna sem tipo ou papel conhecido não entra em `colunas` (não se infere o papel). Base real (`real`, H-12): `limite_wip` 0 = coluna sem
 * limite (`null`) e a coluna leva o time do workflow dela (quando a leitura o trouxe).
 */
export const colunasDe = (ls: (LinhaColuna | LinhaColunaReal)[], real = false): DimColuna[] => {
  const rotulos = nomesDeColuna(ls);
  return ls.filter((c) => (c.tipo_coluna === 'fila' || c.tipo_coluna === 'execucao') && c.papel !== null && PAPEIS.includes(c.papel))
    .map((c) => {
      const equipe = (c as Partial<LinhaColunaReal>).equipe;
      return {
        quadro_id: c.quadro_id, coluna: rotulos.get(`${c.quadro_id}|${c.coluna_id}`)!, tipo_coluna: campo<DimColuna['tipo_coluna']>(c.tipo_coluna),
        papel: campo<DimColuna['papel']>(c.papel), ordem: c.ordem, limite_wip: real && c.limite_wip === 0 ? null : c.limite_wip,
        ...(real && equipe != null ? { equipe } : {}),
      };
    });
};

/** Papéis cujo limite de WIP conta no limite do time (as colunas de trabalho e de homologação, as mesmas do detalhe por coluna do O1). */
const PAPEIS_COM_LIMITE: readonly string[] = ['trabalho', 'homologacao'];
/** H-12: limite de WIP do time na base real = soma dos `limite_wip` maiores que 0 das colunas de trabalho e homologação dele; sem nenhum, o time fica sem limite. */
export function limitesDosTimes(colunas: readonly DimColuna[]): Record<string, number> {
  const por: Record<string, number> = {};
  for (const c of colunas) {
    if (c.equipe === undefined || !PAPEIS_COM_LIMITE.includes(c.papel) || c.limite_wip === null || c.limite_wip <= 0) continue;
    por[c.equipe] = (por[c.equipe] ?? 0) + c.limite_wip;
  }
  return por;
}

export type RefBM = {
  equipes: string[]; sistemas: LinhaDominio[]; limitesWip: { equipe: string; limite: number }[]; limiteFrentes: number | null;
  sle: LinhaGlobal[]; alocacao: LinhaGlobal[]; objetivos: LinhaDominio[]; areasInternas: LinhaDominio[];
  fichas: LinhaFicha[]; criterios: VersaoCriterio[];
  /** Setor de cada quadro (L10b do 097): `id` = quadro, `nome` = rótulo do dicionário, já sem sobrenome. Ausente = nenhum. */
  setores?: { id: string; nome: string }[];
  /** Decisões 12a e 20a (pedido 113): pessoas distintas por time com horas nas últimas 4 semanas (só a contagem). Ausente = ainda não lida (sem limite por pessoa). */
  pessoasPorTime?: Record<string, number>;
};

/**
 * Pedido 105 (E7.499, D-T8 "A"): linhas de `dim_sprint` e `fato_sprint_filho` -> extensão do T8 da biblioteca. As datas viram dia civil no calendário da fonte; a Sprint sem data fica com
 * `null` (a biblioteca a conta em "sem datas"). O nome é "Sprint <id>": o título do card nunca é lido (nem guardado). `ligado_em` é sempre `null`: a data do vínculo não existe na base
 * (a revisão não a guarda), e a biblioteca usa a criação do filho.
 */
export function extensaoSprints(sprints: readonly LinhaSprint[], filhos: readonly LinhaSprintFilho[], cal: Calendario): ExtensaoBM {
  return {
    sprints: sprints.map((s) => ({
      sprint_id: s.sprint_id, nome: `Sprint ${s.sprint_id}`,
      inicio: s.inicio_em === null ? null : dataIso(s.inicio_em.getTime(), cal), fim: s.fim_em === null ? null : dataIso(s.fim_em.getTime(), cal),
    })),
    sprintCards: filhos.map((f) => ({ card_id: f.filho_id, sprint_id: f.sprint_id, ligado_em: null })),
    sprintsDadoReal: true,
  };
}

/**
 * Pedido 110, L6: as versões do prazo dos projetos (`dim_card_versao`) viram o `datasProjeto` da biblioteca, agrupadas por card e sem escolher nada: nem o instante do
 * compromisso, nem a versão vigente, nem o replanejamento (tudo isso é do `calcularE6`). Projeto sem versão não aparece no mapa.
 */
export function datasProjetoDeVersoes(linhas: readonly LinhaVersaoPrazo[]): Record<string, DatasProjeto> {
  const por = new Map<string, VersaoPrazo[]>();
  for (const l of linhas) {
    const versao: VersaoPrazo = { vigente_desde: l.vigente_de, data_acordada: l.data_acordada };
    const lista = por.get(l.card_id);
    if (lista === undefined) por.set(l.card_id, [versao]);
    else lista.push(versao);
  }
  return Object.fromEntries([...por].map(([id, versoes]) => [id, { versoes }]));
}

/** K-549 F1d: `passagens` por card do O26 (só os não nulos; nulo = sem dado, ausente do mapa). */
export function extensaoPassagens(linhas: readonly LinhaPassagens[]): ExtensaoTambemBM {
  return { ...EXTENSAO_TAMBEM_BM_VAZIA, passagens: Object.fromEntries(linhas.map((l) => [l.card_id, l.passagens])) };
}

/**
 * Pedido 110 (L7, Q-12): linhas de `fato_vinculo` -> extensão do T13 da biblioteca (só `vinculos`; as demais partes seguem vazias). Os instantes viram milissegundos, como os marcos dos
 * cards; `anterior_a_coleta` segue como veio (a regra de contar é da biblioteca) e nenhum dado do outro quadro além do booleano chega à extensão.
 */
export function extensaoVinculos(linhas: readonly LinhaVinculo[]): ExtensaoTambemBM {
  return {
    ...EXTENSAO_TAMBEM_BM_VAZIA,
    vinculos: linhas.map((l) => ({
      card_id: l.card_id, relacionado_id: l.card_relacionado_id, tipo: 'predecessor' as const, outro_quadro: l.outro_quadro,
      criado_em: l.criado_em.getTime(), anterior_a_coleta: l.anterior_a_coleta, removido_em: ms(l.removido_em),
    })),
  };
}

export const fichaDe = (l: LinhaFicha): FichaResultado => ({ ...(l.ficha as Omit<FichaResultado, 'card_id'>), card_id: l.card_id });

/**
 * Piso de pessoas por time para o limite de 2 por pessoa do O1 (K-737, decisão do dono P-K621-1 = 1a): time com menos de 2 pessoas sai do mapa, fica sem limite
 * calculado e a resposta do O1 traz o aviso (`avisoPisoTime`).
 */
export const PISO_PESSOAS_POR_TIME = 2;
export const comPisoDePessoas = (por: Record<string, number>, piso: number = PISO_PESSOAS_POR_TIME): Record<string, number> =>
  Object.fromEntries(Object.entries(por).filter(([, n]) => n >= piso));

export function configBM(r: RefBM, colunasReais?: readonly DimColuna[]): ConfigBM {
  return {
    ...(colunasReais === undefined ? {} : { limite_wip_por_coluna: true }),
    limite_wip_fluxo: colunasReais === undefined ? Object.fromEntries(r.limitesWip.map((x) => [x.equipe, x.limite])) : limitesDosTimes(colunasReais),
    ...(r.pessoasPorTime === undefined ? {} : {
      pessoas_por_time: comPisoDePessoas(r.pessoasPorTime),
      piso_pessoas_por_time: PISO_PESSOAS_POR_TIME,
      ...(Object.keys(r.pessoasPorTime).length === 0 ? { horas_sem_fonte: true } : {}),
    }),
    limite_frentes: r.limiteFrentes,
    sle: r.sle.map((x) => ({ classe: campo(x.classe), dias_uteis: Number(x.valor), publicado_em: x.desde })),
    alocacao: r.alocacao.map((x) => ({ natureza: campo(x.classe), pct: Number(x.valor) })),
    objetivos: r.objetivos.map((x) => x.rotulo), criterios: r.criterios,
    equipes: r.equipes.map((n) => ({ nome: n, sistemas: [] })), sistemas: r.sistemas.map((x) => x.codigo),
    areas_internas: r.areasInternas.map((x) => x.rotulo),
  };
}

export type LinhasBM = {
  cards: LinhaCard[]; transicoes: LinhaTransicao[]; bloqueios: LinhaBloqueio[]; colunas: (LinhaColuna | LinhaColunaReal)[]; ref: RefBM;
  /** Base real (F6 do 052): limite de WIP pelas colunas (H-12). Ausente = base semeada. */
  real?: boolean;
};
export type OpcoesMontagem = { aoDescartarTipo?: (quantos: number) => void };

/**
 * ADR 0024 e pedido 113 (E13.20): card sem `tipo` (rótulo fixo ou nome real do tipo do BusinessMap) não entra no contexto (nunca um cast cego do tipo); só a contagem sai, por `aoDescartarTipo`.
 */
export function montarBaseBM(l: LinhasBM, o: OpcoesMontagem = {}): BaseBM {
  const nomes = nomesDeColuna(l.colunas);
  const cards = l.cards.filter((c) => c.tipo !== null && c.tipo !== '');
  if (cards.length < l.cards.length) o.aoDescartarTipo?.(l.cards.length - cards.length);
  const quadros = new Map(l.cards.map((c) => [c.card_id, c.quadro_id ?? '']));
  const colunas = colunasDe(l.colunas, l.real === true);
  return {
    cards: cards.map((c) => cardDe(c, nomes)),
    transicoes: l.transicoes.map((t) => transicaoDe(t, nomes, quadros)),
    bloqueios: l.bloqueios.map((b) => bloqueioDe(b, nomes, quadros)),
    colunas, fichas: l.ref.fichas.map(fichaDe), config: configBM(l.ref, l.real === true ? colunas : undefined),
    setores: (l.ref.setores ?? []).map((s) => ({ quadro_id: s.id, nome: s.nome })),
  };
}

export function chamadoDe(l: LinhaChamado): Chamado {
  return {
    chamado_id: l.chamado_id, organizacao: campo(l.organizacao), tipo_fila: campo(l.tipo), equipe: campo(l.equipe),
    natureza: campo(l.natureza), categoria_sistema: l.categoria_sistema ?? '', excluido: l.excluido, status: campo(l.status),
    impacto: campo(l.impacto), urgencia: campo(l.urgencia),
    ...(l.prioridade === null ? {} : { prioridade: campo(l.prioridade) }),
    prioridade_ajustada_manualmente: l.prioridade_ajustada_manualmente, justificativa_ajuste: null,
    justificativa_informada: l.justificativa_informada,
    aberto_em: (l.aberto_em as Date).getTime(), primeiro_atendimento_em: ms(l.primeiro_atendimento_em),
    restaurado_em: ms(l.restaurado_em), data_finalizado: ms(l.data_finalizado), status_sla_r: campo(l.status_sla_r),
    status_sla_pa: campo(l.status_sla_pa), motivo_escalacao: campo(l.motivo_escalacao),
    motivo_pendencia_atual: campo(l.motivo_pendencia_atual), previsao_retorno: null, // a base guarda só "tem previsão" (D-L9-1): sem data, a biblioteca (S9) segue sem previsão
    motivo_encerramento: campo(l.motivo_encerramento), avaliacao_problema: campo(l.avaliacao_problema),
    excecao_sla_registro_posterior: l.excecao_sla_registro_posterior,
    incidente_critico_coordenado: l.incidente_critico_coordenado, nivel_resolucao: campo(l.nivel_resolucao),
    ...(l.fluxo === undefined ? {} : { fluxo: l.fluxo }),
    ...(l.escala_p === undefined || l.escala_p === null ? {} : { escala_p: l.escala_p }),
  };
}

export const etapaDe = (l: LinhaEtapa): EtapaChamado => ({
  chamado_id: l.chamado_id, etapa: campo(l.etapa), entrada: l.entrada, saida: l.saida,
  motivo_pendencia: campo(l.motivo_pendencia),
});

/** A coluna tem CHECK em `corrido` e `util`; valor fora disso é erro, nunca um padrão (a unidade muda o número da S1). */
const unidadeDe = (u: string): UnidadePrazo => {
  if (u === 'corrido' || u === 'util') return u;
  throw new Error('unidade de prazo desconhecida em ref_alvo_prioridade');
};

/** Unidade de exibição do PROC (K-314): `null` na vigência anterior ao K-314; a coluna tem CHECK em `min`, `h` e `dia`, e outro valor é erro, nunca um padrão. */
const exibirDe = (u: string | null): UnidadeExibicao | null => {
  if (u === null || u === 'min' || u === 'h' || u === 'dia') return u;
  throw new Error('unidade de exibição desconhecida em ref_alvo_prioridade');
};

export type LinhasAC = { chamados: LinhaChamado[]; etapas: LinhaEtapa[]; alvos: LinhaAlvo[]; criterios: VersaoCriterio[]; fluxosProc?: string[]; setoresEquipe?: { equipe: string; setor: string }[] };

export const montarBaseAC = (l: LinhasAC): BaseAC => ({
  chamados: l.chamados.map(chamadoDe), etapas: l.etapas.map(etapaDe),
  config: {
    // Sem a lista (base semeada ou ainda não carregada) a base não separa fluxo; o serviço decide se isso vale (real: sem dado real).
    ...(l.fluxosProc === undefined || l.fluxosProc.length === 0 ? {} : { fluxos_proc: l.fluxosProc }),
    alvos: l.alvos.map((a) => ({
      prioridade: campo(a.prioridade), primeiro_atendimento_horas: Number(a.prazo_pa_horas), unidade_primeiro_atendimento: unidadeDe(a.unidade_pa),
      restauracao_horas: Number(a.prazo_r_horas), unidade_restauracao: unidadeDe(a.unidade_r),
      exibir_primeiro_atendimento: exibirDe(a.exibir_pa), exibir_restauracao: exibirDe(a.exibir_r),
    })),
    criterios: l.criterios,
    // Setor de cada equipe (116, B2/B3b): sem mapa, o recorte por setor não casa chamado algum.
    ...(l.setoresEquipe === undefined || l.setoresEquipe.length === 0 ? {} : { setores_equipe: l.setoresEquipe }),
  },
});

export type ExtrasAC = { semAgenteFora: BaseAC; extensao: ExtensaoAC | undefined };

/**
 * Extras da base do Acelerato (F2, ADR 0023). `semAgenteFora`: a mesma base com os chamados sem agente marcados (`sem_agente`), para as métricas de SLA (D-9, K-708; a biblioteca
 * os deixa fora do S2 e conta quantos); é a própria base se todos têm agente. `extensao`: o campo dos 90 dias como a biblioteca o
 * lê (D-10, denominador revisto no pedido 066): `sim` = reincidente; `nao` = informado, não reincidente; `sem_resposta` e sem valor ficam em
 * `reincidenteAusente` (fora do denominador; a biblioteca não publica abaixo de 20 informados). Pessoa nunca entra.
 */
export function extrasAC(base: BaseAC, linhas: readonly LinhaChamado[]): ExtrasAC {
  const semAgente = new Set(linhas.filter((l) => l.com_agente === false).map((l) => l.chamado_id));
  const reabertoDe: Record<string, string> = {};
  const reincidenteAusente: Record<string, true> = {};
  for (const l of linhas) {
    if (l.reincidente_90d === 'sim') reabertoDe[l.chamado_id] = l.chamado_id;
    else if (l.reincidente_90d !== 'nao') reincidenteAusente[l.chamado_id] = true;
  }
  return {
    semAgenteFora: semAgente.size === 0 ? base : { ...base, chamados: base.chamados.map((c) => (semAgente.has(c.chamado_id) ? { ...c, sem_agente: true } : c)) },
    // Sem nenhum chamado com o campo projetado (base semeada, projeção ainda não rodou): sem extensão, o S8 sai "sem campo", nunca 0%.
    extensao: linhas.some((l) => l.reincidente_90d != null) ? { causasRaiz: {}, reabertoDe, reincidenteAusente } : undefined,
  };
}
