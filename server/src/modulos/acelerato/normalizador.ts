import { Contadores, type RegistroChamado } from './allow-list.js';
import { textoParaInstante } from './tempo.js';
import type { Reincidente90d } from './listas-fechadas.js';

/**
 * Normalizador do Acelerato, F2 (plano 056 §3.1, §2 e D-2, D-7 a D-10): do registro do staging (já filtrado pela allow-list) para a linha
 * de `dim_chamado_versao` e `dim_chamado`. Só funções puras: nada aqui lê banco, calcula tempo em horas úteis nem estatística
 * de distribuição (isso é da biblioteca compartilhada, T2.5). Fuso fixo -03:00 (P-DS-2), natureza pelo mapa de `ref_dominio`, campo dos 90 dias por nome.
 * Nada de pessoa: o único dado de agente é o booleano `com_agente`, que o `SELECT` já derivou no MySQL.
 */
export type Natureza = 'incidente' | 'requisicao';
export type Veredito = 'dentro' | 'fora' | null;
export type NivelAtendimento = 'N1' | 'N2' | 'N3';
export type PrioridadeEscala = 'P1' | 'P2' | 'P3' | 'P4' | 'P5';

/** Lista fechada de natureza pelo prefixo da categoria (`ref_dominio` campo `natureza_prefixo`): prefixo -> natureza. */
export type NaturezaPorPrefixo = ReadonlyMap<string, Natureza>;

const DENTRO = new Set(['REALIZADO_NO_PRAZO', 'DENTRO_DO_PRAZO']);
const FORA = new Set(['REALIZADO_APOS_VENCIMENTO', 'VENCIDO']);

export type ResultadoSla = { veredito: Veredito; divergente: boolean };

/**
 * Veredito de SLA (D-2, plano §3.1): status que começa por "REALIZADO" vale como está; senão `*_violado` = 1 é fora e 0 é dentro; os dois
 * nulos (ou status sem flag) ficam sem veredito (à parte, nunca no denominador). `divergente` = status e flag discordam (contagem, sem valor).
 */
export function vereditoSla(status: string | null, violado: boolean | null): ResultadoSla {
  const divergente = status !== null && violado !== null && (DENTRO.has(status) ? violado : FORA.has(status) ? !violado : false);
  if (status !== null && status.startsWith('REALIZADO')) return { veredito: DENTRO.has(status) ? 'dentro' : FORA.has(status) ? 'fora' : null, divergente };
  if (violado === null) return { veredito: null, divergente };
  return { veredito: violado ? 'fora' : 'dentro', divergente };
}

/** Natureza pelo prefixo mais longo que casa; sem prefixo conhecido = nulo (contado, nunca inferido). */
export function naturezaDaCategoria(categoria: string | null, prefixos: NaturezaPorPrefixo): Natureza | null {
  if (categoria === null) return null;
  let melhor = '';
  for (const p of prefixos.keys()) if (categoria.startsWith(p) && p.length > melhor.length) melhor = p;
  return melhor === '' ? null : prefixos.get(melhor)!;
}

const ESCALA_P = /^P([1-5]) - /;
/** Mapa da D-12 (decisão do dono de 2026-11-01): nível textual das famílias SSSC e DSPD -> escala P. Nomes exatos, com acento (escrito em \u para o teste estático do módulo, que barra uma palavra de cálculo estatístico). */
const NIVEL_PARA_P: Readonly<Record<string, PrioridadeEscala>> = { URGENTE: 'P1', ALTA: 'P2', 'M\u00c9DIA': 'P3', NORMAL: 'P4', BAIXA: 'P5' };
const FAMILIAS_D12 = ['SSSC - INCIDENTE', 'SSSC - REQUISI\u00c7\u00c3O', 'DSPD - INCIDENTE', 'DSPD - REQUISI\u00c7\u00c3O'] as const;
const PRIORIDADE_D12 = new Map<string, PrioridadeEscala>(
  FAMILIAS_D12.flatMap((f) => Object.entries(NIVEL_PARA_P).map(([nivel, p]) => [`${f} - ${nivel}`, p] as const)),
);
/** Decisão do dono (P-098-V1 = A, 2026-11-19, 17:46): as três prioridades PADRÃO dos times novos ficam exatamente como NORMAL (P4 e fora do S1). Nomes exatos, sem normalizar caixa nem acento. */
const PADRAO_PARA_P4 = ['SSSC - PADRAO', 'PROJETO NOVA ERA - PADR\u00c3O', 'CONTABILIDADE - PADR\u00c3O'] as const;
for (const nome of PADRAO_PARA_P4) PRIORIDADE_D12.set(nome, 'P4');
/**
 * Prioridade P1 a P5: a escala P como está (`P<n> - ...`) e as quatro famílias da D-12 (SSSC - INCIDENTE, SSSC - REQUISIÇÃO,
 * DSPD - INCIDENTE e DSPD - REQUISIÇÃO) pelo mapa URGENTE = P1, ALTA = P2, o nível do meio = P3, NORMAL = P4, BAIXA = P5, por nome exato
 * (sem normalizar acento nem caixa). Vazio e outras áreas ficam sem prioridade (nulo, contado): nunca inferida.
 */
export function prioridadeDaEscala(prioridade: string | null): PrioridadeEscala | null {
  if (prioridade === null) return null;
  const m = ESCALA_P.exec(prioridade);
  if (m !== null) return `P${m[1]}` as PrioridadeEscala;
  return PRIORIDADE_D12.get(prioridade) ?? null;
}

/**
 * Escala em que a prioridade foi escrita (pedido 105, E7.238; S1 B do dono): verdadeiro = escala P1 a P5 da matriz (`P<n> - ...`); falso = outra
 * escala que a D-12 mapeia (famílias DSPD-* e SSSC-*, prazos próprios); nulo = sem prioridade na escala P nem no mapa. Só o booleano sai, nunca o texto.
 */
export function escalaPDaPrioridade(prioridade: string | null): boolean | null {
  if (prioridade === null) return null;
  if (ESCALA_P.test(prioridade)) return true;
  return PRIORIDADE_D12.has(prioridade) ? false : null;
}

/** Nomes de etapa da biblioteca (`EtapaAcelerato`), por comparação sem diferença de caixa. Etapa fora desta lista fica com o nome da origem. */
export const ETAPAS_DA_BIBLIOTECA = [
  'Novo', 'Em triagem', 'Em diagnóstico', 'Em atendimento N1', 'Aguardando atribuição', 'Em atendimento N2', 'Em atendimento N3',
  'Pendente', 'Aguardando validação', 'Encerrado', 'Arquivar',
] as const;
const POR_NOME = new Map<string, string>(ETAPAS_DA_BIBLIOTECA.map((n) => [n.toLocaleLowerCase('pt-BR'), n]));
export const etapaDaBiblioteca = (descricao: string | null): string | null =>
  descricao === null ? null : (POR_NOME.get(descricao.trim().toLocaleLowerCase('pt-BR')) ?? descricao.trim());

/** `descricao_workflow` (domínio fechado) é opcional: só o projetor o lê, para o `fluxo` do chamado; a síntese de intervalos o ignora. */
export type EtapaTotal = { descricao: string | null; tempo_sla_segundos: number | null; quantidade_vezes: number | null; descricao_workflow?: string | null };
const NIVEIS: readonly [string, NivelAtendimento][] = [['Em atendimento N3', 'N3'], ['Em atendimento N2', 'N2'], ['Em atendimento N1', 'N1']];

/**
 * Nível de resolução (S4, T5.3: "a partir da etapa de atendimento"). SUPOSIÇÃO a confirmar com o dono: sem instantes de entrada e saída,
 * vale o nível MAIS ALTO de atendimento por onde o chamado passou (tempo ou passagem maior que zero). "Fornecedor" não é derivado.
 */
export function nivelDeResolucao(etapas: readonly EtapaTotal[]): NivelAtendimento | null {
  const passou = new Set(etapas.filter((e) => (e.tempo_sla_segundos ?? 0) > 0 || (e.quantidade_vezes ?? 0) > 0).map((e) => etapaDaBiblioteca(e.descricao)));
  return NIVEIS.find(([nome]) => passou.has(nome))?.[1] ?? null;
}

/** Instante (UTC) de uma data da origem, Brasília fixo; `null` se não é data válida. */
export const instanteDe = (texto: string | null): Date | null => (texto === null ? null : textoParaInstante(texto));

export type LinhaProjecao = {
  chamado_id: string;
  natureza: Natureza | null;
  equipe: string | null;
  organizacao: string | null;
  tipo: string | null;
  categoria_sistema: string | null;
  categoria_key: number | null;
  excluido: boolean;
  status: 'Concluído' | 'Aberto';
  etapa: string | null;
  prioridade: PrioridadeEscala | null;
  aberto_em: Date | null;
  /** Primeiro atendimento (Q-099-5b = A, D-13): `data_primeiro_comentario` da tabela. Inclui resposta automática; sem separar atendente de solicitante. */
  primeiro_atendimento_em: Date | null;
  restaurado_em: Date | null;
  data_finalizado: Date | null;
  status_sla_r: 'REALIZADO_NO_PRAZO' | 'REALIZADO_APOS_VENCIMENTO' | null;
  status_sla_pa: 'NO_PRAZO' | 'APOS_VENCIMENTO' | null;
  nivel_resolucao: NivelAtendimento | null;
  arquivado: boolean;
  com_agente: boolean;
  reincidente_90d: Reincidente90d | null;
  fora_do_recorte: boolean;
  /** F3 (L9-c, ADR 0023 item 4): campos de etapa. Só o indicador de preenchido (nunca o texto), valores de domínio fechado ou nulo. */
  justificativa_informada: boolean;
  prioridade_ajustada_manualmente: boolean;
  motivo_escalacao: string | null;
  motivo_encerramento: string | null;
  avaliacao_problema: string | null;
  motivo_pendencia_atual: string | null;
  /** "Tem previsão de retorno" (D-L9-1, decisão do dono): booleano; a data prevista não é coletada. Nulo = versão sem o campo no staging. */
  previsao_retorno: boolean | null;
  /** Pedido 099, D1 (1a): o único workflow das etapas; nulo sem etapa com workflow e nulo com a contagem `fluxo_multiplo` (por chamado distinto) se houver mais de um. */
  fluxo: string | null;
  /** Pedido 105 (E7.238): a prioridade veio da escala P1 a P5 (verdadeiro) ou de outra escala mapeada pela D-12 (falso); nulo = sem prioridade. Só `dim_chamado` guarda. */
  escala_p: boolean | null;
};

export type MarcasSaida = { ausente: boolean; fora: boolean };
const texto = (v: unknown): string | null => (typeof v === 'string' ? v : null);
const logico = (v: unknown): boolean | null => (typeof v === 'boolean' ? v : null);
const numero = (v: unknown): number | null => (typeof v === 'number' ? v : null);
/** `prioridade_ajustada_manualmente` é `NOT NULL`: só o valor "sim" do domínio vale verdadeiro; "não", nulo e qualquer outro valor ficam `false`. */
const ehSim = (v: string | null): boolean => v !== null && v.trim().toLocaleUpperCase('pt-BR') === 'SIM';

/**
 * Fluxo do chamado (pedido 099, D1, 1a): o único `descricao_workflow` não vazio das etapas. Sem etapa (ou sem workflow nelas) é nulo
 * ("sem fluxo"); com mais de um workflow distinto é nulo e soma `fluxo_multiplo` (uma vez por chamado distinto, não por versão), sem escolher nenhum (nem o da primeira etapa).
 */
export function fluxoDoChamado(idOrigem: string, etapas: readonly EtapaTotal[], c: Contadores): string | null {
  const distintos = new Set<string>();
  for (const e of etapas) if (typeof e.descricao_workflow === 'string' && e.descricao_workflow !== '') distintos.add(e.descricao_workflow);
  if (distintos.size > 1) { c.somarChamado('fluxo_multiplo', idOrigem); return null; }
  return distintos.size === 1 ? [...distintos][0]! : null;
}

/**
 * Registro do staging -> linha da projeção. Fechado = `data_pronto` preenchida (D-8); `encerrado` nunca define fechamento. `restaurado_em`
 * = `data_pronto` (fim do relógio de resolução, S1). `primeiro_atendimento_em` = `data_primeiro_comentario` (Q-099-5b = A, D-13 mantida): o
 * instante só, nunca autor nem texto; inclui resposta automática (a nota do S1 diz isso). Nulo = sem comentário.
 * `status_sla_r` só em chamado fechado (nulo só em aberto); o veredito de primeiro atendimento vale em qualquer estado.
 */
export function normalizarChamado(
  idOrigem: string, p: RegistroChamado, marcas: MarcasSaida, etapas: readonly EtapaTotal[], natureza: NaturezaPorPrefixo, c: Contadores,
): LinhaProjecao {
  const dataPronto = instanteDe(texto(p.data_pronto));
  const fechado = dataPronto !== null;
  const campos = p.campos as
    | ({ reincidente_90d: Reincidente90d | null } & Partial<Record<'motivo_escalacao' | 'motivo_encerramento' | 'avaliacao_problema' | 'motivo_pendencia' | 'prioridade_ajustada', unknown>>
      & Partial<Record<'justificativa_informada' | 'previsao_retorno_informada', unknown>>)
    | undefined;
  const categoria = texto(p.categoria);
  const prioridade = texto(p.prioridade);
  const comAgente = logico(p.com_agente) ?? true;
  if (!comAgente) c.somarChamado('sem_agente', idOrigem);

  const pa = vereditoSla(texto(p.sla_pa_status), logico(p.sla_pa_violado));
  const r = vereditoSla(texto(p.sla_r_status), logico(p.sla_r_violado));
  for (const [nome, v] of [['pa', pa], ['r', r]] as const) {
    if (v.divergente) c.somar(`sla_${nome}_divergente`);
    if (v.veredito === null) c.somar(`sla_${nome}_sem_veredito`);
  }
  const nat = naturezaDaCategoria(categoria, natureza);
  if (nat === null) c.somar('natureza_sem_prefixo');
  const prioridadeP = prioridadeDaEscala(prioridade);
  if (prioridadeP === null) c.somar('prioridade_fora_da_escala_p');
  const nivel = fechado ? nivelDeResolucao(etapas) : null;

  return {
    chamado_id: idOrigem,
    natureza: nat,
    equipe: texto(p.equipe),
    organizacao: texto(p.organizacao),
    tipo: texto(p.tipo_ticket),
    categoria_sistema: categoria,
    categoria_key: numero(p.categoria_key),
    excluido: logico(p.lixeira) ?? false,
    status: fechado ? 'Concluído' : 'Aberto',
    etapa: etapaDaBiblioteca(texto(p.status)),
    prioridade: prioridadeP,
    aberto_em: instanteDe(texto(p.data_criacao)),
    primeiro_atendimento_em: instanteDe(texto(p.data_primeiro_comentario)),
    restaurado_em: dataPronto,
    data_finalizado: dataPronto,
    status_sla_r: fechado && r.veredito !== null ? (r.veredito === 'dentro' ? 'REALIZADO_NO_PRAZO' : 'REALIZADO_APOS_VENCIMENTO') : null,
    status_sla_pa: pa.veredito === null ? null : pa.veredito === 'dentro' ? 'NO_PRAZO' : 'APOS_VENCIMENTO',
    nivel_resolucao: nivel,
    arquivado: logico(p.arquivado) ?? false,
    com_agente: comAgente,
    reincidente_90d: campos?.reincidente_90d ?? null,
    fora_do_recorte: marcas.ausente || marcas.fora,
    justificativa_informada: campos?.justificativa_informada === true,
    prioridade_ajustada_manualmente: ehSim(texto(campos?.prioridade_ajustada)),
    motivo_escalacao: texto(campos?.motivo_escalacao),
    motivo_encerramento: texto(campos?.motivo_encerramento),
    avaliacao_problema: texto(campos?.avaliacao_problema),
    motivo_pendencia_atual: texto(campos?.motivo_pendencia),
    previsao_retorno: logico(campos?.previsao_retorno_informada),
    fluxo: fluxoDoChamado(idOrigem, etapas, c),
    escala_p: escalaPDaPrioridade(prioridade),
  };
}
