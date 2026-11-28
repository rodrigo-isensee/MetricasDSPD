import { gerarBaseMock } from '@metricas-dspd/mock';
import type { LinhaBloqueio, LinhaCard, LinhaChamado, LinhaColunaReal, LinhaEtapa, LinhaSprint, LinhaSprintFilho, LinhaToque, LinhaTransicao } from '../../src/modulos/metricas/repositorio.js';
import { buildApp } from '../../src/app.js';
import { montarEsquemas } from '../../src/plataforma/db/esquemas.js';
import { bancoDoMock } from '../base-duble.js';
import { criarDublePg, type Chamada, type Respondedor } from '../duble-pg.js';

// Apoio dos testes painel-real-f6*.test.ts (K-763: o arquivo único foi dividido em três para cada um rodar no seu processo).
// F6 do plano 052 (E2.69) e pedido 060 (P2 e P3): a API lê só a base real; o mapa de origem do contrato é um portão (métrica fora dele responde
// "sem dado real" sem ler nada); tipo da coluna resolvido na leitura (A4); O1 contra o limite da coluna (H-12); O3 com nota de SLE não
// definido (H-24); filtro de equipe pela tabela de times.
export const AGORA = new Date('2026-10-10T15:00:00Z');
export const seed = gerarBaseMock({ escala: 0.25 });
export const REAL = montarEsquemas('r_');
export const t = (iso: string): number => Date.parse(iso);

export const card = (id: string, tipo: string | null, extra: Partial<LinhaCard> = {}): LinhaCard => ({
  card_id: id, tipo, classe_servico: null, sistema: null, area_solicitante: null, fornecedor: null, objetivo_estrategico: null, card_pai: null,
  criado_em: new Date('2026-09-01T12:00:00Z'), comprometido_em: new Date('2026-09-02T12:00:00Z'), iniciado_em: new Date('2026-09-03T12:00:00Z'), saiu_backlog_em: new Date('2026-09-02T12:00:00Z'),
  concluido_em: null, arquivado_em: null, motivo_descarte: null, tamanho_declarado: null, titulo: 'Card de teste', granularidade: 'story',
  equipe: 'Time A', quadro_id: '35', coluna_atual_id: '3', excluido_em: null, eh_subtarefa: false, data_acordada: null,
  responsabilidade_atraso: null, origem_demanda: null, fase_deteccao: null, etapa_deteccao: null, severidade: null, origem_bug: null, causa_raiz: null, adicionado_apos_inicio_pai: false,
  ...extra,
});
export const col = (id: string, nome: string, tipo: string, papel: string, ordem: number, limite: number, equipe: string | null = 'Time A'): LinhaColunaReal =>
  ({ quadro_id: '35', coluna_id: id, nome, tipo_coluna: tipo, papel, ordem, limite_wip: limite, equipe });
export const COLUNAS = [
  col('1', 'Backlog', 'fila', 'backlog', 1, 0), col('2', 'Pronto', 'fila', 'compromisso', 2, 0),
  col('3', 'Em desenvolvimento', 'execucao', 'trabalho', 3, 3), col('4', 'Entregue', 'execucao', 'entrega', 4, 0),
];
export const VERSOES = COLUNAS.map((c) => ({ quadro_id: '35', coluna_id: c.coluna_id, tipo_coluna: c.tipo_coluna, vigente_de: '2020-01-01', vigente_ate: null, motivo: 'carga_inicial' }));
/** Transições como o fato as gravou: o `tipo_coluna` do fato fica nulo (auditoria) e o tipo vem da versão da coluna. */
export const tr = (id: string, de: string | null, para: string, iso: string): LinhaTransicao =>
  ({ card_id: id, quadro_id: '35', coluna_origem_id: de, coluna_destino_id: para, tipo_coluna: null, direcao: 'avanco', ocorrido_em: t(iso) });

/** Chamado da base real do Acelerato (E2.115): incidente aberto em setembro, com agente, prioridade P3; só o que a regra de leitura exige. */
export const chamado = (id: string, extra: Partial<LinhaChamado> = {}): LinhaChamado => ({
  chamado_id: id, natureza: 'incidente', equipe: 'SSSC TOTVS', organizacao: 'Org', tipo: 'Incidente', categoria_sistema: 'Protheus', excluido: false,
  status: 'Encerrado', impacto: null, urgencia: null, prioridade: 'P3', prioridade_ajustada_manualmente: false, justificativa_informada: false,
  aberto_em: new Date('2026-09-20T12:00:00Z'), primeiro_atendimento_em: null, restaurado_em: null, data_finalizado: null, status_sla_r: null,
  status_sla_pa: null, motivo_escalacao: null, motivo_pendencia_atual: null, previsao_retorno: null, motivo_encerramento: null,
  avaliacao_problema: null, excecao_sla_registro_posterior: false, incidente_critico_coordenado: false, nivel_resolucao: null,
  com_agente: true, reincidente_90d: 'nao', escala_p: true, ...extra,
});


/** Alvos de prioridade do PROC (`ref_alvo_prioridade`, D3): P1 e o primeiro atendimento do P2 em tempo corrido, o resto em tempo útil. */
export const ALVOS = [
  ['P1', '0.25', 'corrido', '4', 'corrido', 'min', 'h'], ['P2', '0.5', 'corrido', '8', 'util', 'min', 'h'], ['P3', '2', 'util', '17.6', 'util', 'h', 'dia'],
  ['P4', '4', 'util', '44', 'util', 'h', 'dia'], ['P5', '8.8', 'util', '88', 'util', 'dia', 'dia'],
].map(([prioridade, pa, upa, r, ur, epa, er]) => ({ prioridade, prazo_pa_horas: pa, unidade_pa: upa, prazo_r_horas: r, unidade_r: ur, exibir_pa: epa, exibir_r: er }));

export type OpcoesReal = { sle?: boolean; cards?: LinhaCard[]; chamados?: LinhaChamado[]; bloqueios?: LinhaBloqueio[]; coleta?: string; semAlvos?: boolean; fluxosProc?: string[]; etapas?: LinhaEtapa[]; entregues?: boolean | string[]; sprints?: LinhaSprint[]; sprintFilhos?: LinhaSprintFilho[]; toques?: LinhaToque[]; pessoasPorTime?: { equipe: string; pessoas: number }[] };
/** Banco falso: o que é do schema `r_` é a base real mínima; qualquer leitura fora dele cairia no seed do mock (schemas sem prefixo), e os testes provam que não cai. */
export function banco(o: OpcoesReal = {}): Respondedor {
  const doSeed = bancoDoMock(seed);
  const cards = o.cards ?? [card('A', 'Bug interno'), card('B', 'História', { granularidade: 'story' })];
  return (c: Chamada) => {
    const x = c.texto;
    if (!x.includes('r_dspd')) return doSeed(c);
    if (x.includes('FROM r_dspd_ac.dim_chamado')) return o.chamados ?? [];
    if (x.includes('FROM r_dspd_ac.fato_etapa_chamado')) return o.etapas ?? [];
    if (x.includes('FROM r_dspd_ac.ref_dominio') && x.includes("'fluxo_proc'")) return (o.fluxosProc ?? []).map((codigo) => ({ codigo }));
    if (x.includes('FROM r_dspd_ac.ref_alvo_prioridade')) return o.semAlvos === true ? [] : ALVOS;
    if (x.includes('FROM r_dspd_bm.dim_sprint')) return o.sprints ?? [];
    if (x.includes('FROM r_dspd_bm.fato_sprint_filho')) return o.sprintFilhos ?? [];
    if (x.includes('FROM r_dspd_bm.vw_pessoas_por_time')) return o.pessoasPorTime ?? [];
    if (x.includes('FROM r_dspd_bm.dim_card') && x.includes('toque_situacao IN')) return o.toques ?? [];
    if (x.includes('FROM r_dspd_bm.dim_card')) return cards;
    if (x.includes('vw_transicao_canonica')) return cards.flatMap((k) => [tr(k.card_id, null, '1', '2026-09-01T12:00:00Z'), tr(k.card_id, '1', '2', '2026-09-02T12:00:00Z'), tr(k.card_id, '2', '3', '2026-09-03T12:00:00Z'), ...(o.entregues === true ? [tr(k.card_id, '3', '4', '2026-09-08T12:00:00Z')] : Array.isArray(o.entregues) && o.entregues.includes(k.card_id) ? [tr(k.card_id, '3', '4', '2026-09-20T12:00:00Z')] : [])]);
    if (x.includes('FROM r_dspd_bm.ref_coluna c')) return COLUNAS;
    if (x.includes('FROM r_dspd_bm.ref_coluna')) return VERSOES;
    if (x.includes('FROM r_dspd_bm.ref_time')) return [{ nome: 'Time A', rotulo: 'Time A', quadro_id: null }];
    if (x.includes('FROM r_dspd_bm.fato_bloqueio')) return o.bloqueios ?? [];
    if (x.includes('.ctl_coleta')) return [{ coleta_id: '9', finalizado_em: new Date(o.coleta ?? '2026-10-09T12:00:00Z') }];
    if (x.includes('FROM r_dspd_core.ref_versao_criterio v')) return [];
    if (x.includes('FROM r_dspd_core.ref_versao_criterio')) return [{ versao_id: '1' }];
    if (x.includes('ref_sle')) return o.sle === true ? [{ classe: 'Média', valor: '5', desde: '2026-01-01' }] : [];
    return [];
  };
}
export const leituras = (chamadas: Chamada[], tabela: RegExp): number => chamadas.filter((c) => tabela.test(c.texto)).length;
// só a leitura dos cards (a do primeiro toque, `toque_situacao IN`, é outra consulta: pedido 105, O22 B8; a dos filhos da sprint só usa `dim_card` num
// IN para o corte, K-567 L3a; a das versões do prazo do E6, `SELECT v.card_id`, também)
export const NA_REAL = /^(?!SELECT (?:f\.sprint_id|v\.card_id))[\s\S]*FROM r_dspd_bm\.dim_card\b(?![^;]*toque_situacao IN)/;
export const NO_SEED = /FROM dspd_bm\.dim_card/;
export const AC_REAL = /FROM r_dspd_ac\.dim_chamado/;
export const AC_SEED = /FROM dspd_ac\.dim_chamado/;

export async function montar(o: OpcoesReal = {}, extra: { linhas?: string[] } = {}) {
  const d = criarDublePg(banco(o));
  const app = await buildApp({
    db: d.pool, S: REAL, agora: () => AGORA, nivelLog: extra.linhas ? 'warn' : 'silent',
    ...(extra.linhas ? { destinoLog: { write: (m: string) => { extra.linhas!.push(m); } } } : {}),
  });
  return { app, d };
}
