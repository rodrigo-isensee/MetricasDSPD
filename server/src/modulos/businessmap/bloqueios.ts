import { createHash } from 'node:crypto';
import { colunasDeLista, instanteDoBm } from './normalizador.js';

// Lote 2a do pedido 075 (ADR 0029): derivador puro, via A. Das versões de um card no `stg_card` deriva início e fim de bloqueio
// por `is_blocked` e pelos marcos de saída (arquivado, descartado, excluído, entregue; lote 2b). Sem banco, sem relógio. Nenhuma tradução de motivo.

export type VersaoBloqueio = {
  cardId: string; coletadoEm: string; isBlocked?: unknown; blockReasonId?: unknown; columnId?: unknown;
  archivedAt?: unknown; excluidoDetectado?: boolean; customFields?: unknown;
  /** Via B (ADR 0041): `block_times` do payload, já reduzido na allow-list; fora de lista = "não lido". */
  blockTimes?: unknown;
};
/** Colunas de papel `entrega` e de descarte NA VIGÊNCIA da referência no instante da versão (A1 do review do 4a); o card nelas, arquivado ou excluído está num marco de saída. */
export type MarcosBloqueio = { entrega?: (colunaId: string, em: string) => boolean; descarte?: (colunaId: string, em: string) => boolean };
export type EventoBloqueio = {
  tipo: 'inicio' | 'fim'; idOrigem: string; ocorridoEm: string; motivoCodigo: string | null;
  colunaId: string | null; fornecedorCodigo: string | null;
};
export type ResultadoBloqueios = { eventos: EventoBloqueio[]; notas: string[] };

const PADRAO_MOTIVO = /^\d{1,10}$/;

const bloqueada = (v: unknown): boolean => v === true || v === 1;

/** Inteiro decimal sem zeros à esquerda (`'0034'` e 34 dão `'34'`); fora de `^\d{1,10}$` vira null. */
function codigoDe(v: unknown): string | null {
  const t = typeof v === 'number' && Number.isInteger(v) ? String(v) : v;
  return typeof t === 'string' && PADRAO_MOTIVO.test(t) ? String(Number(t)) : null;
}

function idOrigemDe(cardId: string, coletadoEm: string): string {
  return createHash('sha256').update(`${cardId}|${coletadoEm}`).digest('hex').slice(0, 32);
}

/** `versoes` em ordem de `stg_sk`; `mapaCampos` = `camposLista` do normalizador (field_id para coluna). */
export function derivarBloqueios(
  versoes: readonly VersaoBloqueio[], marcos: MarcosBloqueio = {}, mapaCampos: ReadonlyMap<string, string> = new Map(),
): ResultadoBloqueios {
  const eventos: EventoBloqueio[] = [];
  const notas: string[] = [];
  let aberto: EventoBloqueio | null = null;
  const soFornecedor = new Map([...mapaCampos].filter(([, coluna]) => coluna === 'fornecedor'));
  for (const v of versoes) {
    if (Number.isNaN(Date.parse(v.coletadoEm))) throw new RangeError('coletadoEm inválido');
    const valido = v.isBlocked === true || v.isBlocked === 1 || v.isBlocked === false || v.isBlocked === 0;
    if (!valido) notas.push('is_blocked_invalido');
    const agora = valido ? bloqueada(v.isBlocked) : aberto !== null;
    const colunaId = codigoDe(v.columnId);
    const arquivadoMs = v.archivedAt instanceof Date ? v.archivedAt.getTime() : typeof v.archivedAt === 'string' ? Date.parse(v.archivedAt) : NaN;
    const noMarco = !Number.isNaN(arquivadoMs) || v.excluidoDetectado === true
      || (colunaId !== null && (marcos.entrega?.(colunaId, v.coletadoEm) === true || marcos.descarte?.(colunaId, v.coletadoEm) === true));
    if (aberto !== null && (noMarco || !agora)) {
      // marco fecha no instante dele (arquivado nativo, nunca depois da coleta: SEG-A1) ou da coleta; antes do início observado, fim = início (P-075-9)
      const coletaMs = Date.parse(v.coletadoEm);
      const marcoMs = Math.max(Number.isNaN(arquivadoMs) ? coletaMs : Math.min(arquivadoMs, coletaMs), Date.parse(aberto.ocorridoEm));
      const ocorridoEm = noMarco ? new Date(marcoMs).toISOString() : v.coletadoEm;
      eventos.push({ tipo: 'fim', idOrigem: aberto.idOrigem, ocorridoEm, motivoCodigo: null, colunaId, fornecedorCodigo: null });
      aberto = null;
    } else if (agora && aberto === null && !noMarco) {
      // inclui a reabertura depois de marco (TL-A5); dentro do marco, bloqueado não abre nada (TL-A9)
      const motivoCodigo = codigoDe(v.blockReasonId);
      if (motivoCodigo === null) {
        // K-393: bloqueio sem motivo escolhido (não preenchido) é diferente de código fora do catálogo (preenchido errado); o valor gravado é nulo nos dois
        const ausente = v.blockReasonId === null || v.blockReasonId === undefined || (typeof v.blockReasonId === 'string' && v.blockReasonId.trim() === '');
        notas.push(ausente ? 'motivo_ausente' : 'motivo_codigo_invalido');
      }
      const fornecedorCodigo = colunasDeLista({ custom_fields: v.customFields }, soFornecedor, notas).fornecedor;
      aberto = { tipo: 'inicio', idOrigem: idOrigemDe(v.cardId, v.coletadoEm), ocorridoEm: v.coletadoEm, motivoCodigo, colunaId, fornecedorCodigo };
      eventos.push(aberto);
    }
  }
  return { eventos, notas };
}

function idOrigemPorTempos(cardId: string, inicioIso: string): string {
  return createHash('sha256').update(`tempos|${cardId}|${inicioIso}`).digest('hex').slice(0, 32);
}

type BloqueioPorTempos = {
  idOrigem: string; inicioMs: number; fimMs: number | null; motivoCodigo: string | null; colunaId: string | null; fornecedorCodigo: string | null; sumiu: boolean;
};

/** Instante em que o card está num marco de saída na versão, para fechar o item em aberto (mesma regra da via A, lote 2b). */
function marcoDaVersao(v: VersaoBloqueio, marcos: MarcosBloqueio): number | null {
  const coletaMs = Date.parse(v.coletadoEm);
  const arquivadoMs = v.archivedAt instanceof Date ? v.archivedAt.getTime() : typeof v.archivedAt === 'string' ? Date.parse(v.archivedAt) : NaN;
  const colunaId = codigoDe(v.columnId);
  const noMarco = !Number.isNaN(arquivadoMs) || v.excluidoDetectado === true
    || (colunaId !== null && (marcos.entrega?.(colunaId, v.coletadoEm) === true || marcos.descarte?.(colunaId, v.coletadoEm) === true));
  return noMarco ? (Number.isNaN(arquivadoMs) ? coletaMs : Math.min(arquivadoMs, coletaMs)) : null;
}

/**
 * K-757 L3 (ADR 0041 item 3, via B): bloqueio pela lista `block_times` do card, instantes reais. Identidade = (card, `start`), sem a coluna.
 * `versoes` em ordem de `stg_sk`. Sem banco nem relógio. Item em aberto que some da lista sem marco de saída NÃO fecha (só a nota
 * `bloqueio_sumiu_da_lista`): fechar seria inferir o instante. `is_blocked` só gera a nota `is_blocked_diverge`, nunca evento.
 */
export function derivarBloqueiosPorTempos(
  versoes: readonly VersaoBloqueio[], marcos: MarcosBloqueio = {}, mapaCampos: ReadonlyMap<string, string> = new Map(),
): ResultadoBloqueios {
  const notas: string[] = [];
  const porInicio = new Map<number, BloqueioPorTempos>();
  const soFornecedor = new Map([...mapaCampos].filter(([, coluna]) => coluna === 'fornecedor'));
  for (const v of versoes) {
    const coletaMs = Date.parse(v.coletadoEm);
    if (Number.isNaN(coletaMs)) throw new RangeError('coletadoEm inválido');
    const lida = Array.isArray(v.blockTimes);
    const vistos = new Set<number>();
    let temAberto = false;
    const itens = (lida ? (v.blockTimes as unknown[]) : []).filter((i): i is Record<string, unknown> => typeof i === 'object' && i !== null && !Array.isArray(i));
    itens.sort((a, b) => (instanteDoBm(a.start) ?? Infinity) - (instanteDoBm(b.start) ?? Infinity) || Number(codigoDe(a.column_id) ?? 0) - Number(codigoDe(b.column_id) ?? 0));
    for (const item of itens) {
      const inicioMs = instanteDoBm(item.start);
      if (inicioMs === null) { notas.push('inicio_invalido'); continue; }
      if (vistos.has(inicioMs)) { notas.push('inicio_repetido'); continue; }
      vistos.add(inicioMs);
      const colunaId = codigoDe(item.column_id);
      let b = porInicio.get(inicioMs);
      if (b === undefined) {
        const motivoCodigo = codigoDe(item.reason_id);
        if (motivoCodigo === null) {
          const ausente = item.reason_id === null || item.reason_id === undefined || (typeof item.reason_id === 'string' && item.reason_id.trim() === '');
          notas.push(ausente ? 'motivo_ausente' : 'motivo_codigo_invalido');
        }
        const fornecedorCodigo = colunasDeLista({ custom_fields: v.customFields }, soFornecedor, notas).fornecedor;
        b = { idOrigem: idOrigemPorTempos(v.cardId, new Date(inicioMs).toISOString()), inicioMs, fimMs: null, motivoCodigo, colunaId, fornecedorCodigo, sumiu: false };
        porInicio.set(inicioMs, b);
      } else if (b.colunaId !== colunaId) notas.push('coluna_mudou');
      if (b.fimMs === null) {
        const fimMs = instanteDoBm(item.end);
        if (fimMs !== null) {
          if (fimMs < inicioMs) notas.push('fim_antes_do_inicio');
          b.fimMs = Math.max(fimMs, inicioMs);
        }
      }
      if (b.fimMs === null) temAberto = true;
    }
    const valido = v.isBlocked === true || v.isBlocked === 1 || v.isBlocked === false || v.isBlocked === 0;
    if (lida && valido && bloqueada(v.isBlocked) !== temAberto) notas.push('is_blocked_diverge');
    const marcoMs = marcoDaVersao(v, marcos);
    for (const b of porInicio.values()) {
      if (b.fimMs !== null) continue;
      if (marcoMs !== null) b.fimMs = Math.max(marcoMs, b.inicioMs); // marco de saída fecha no instante dele; antes do início, fim = início
      else if (lida && !vistos.has(b.inicioMs) && !b.sumiu) { b.sumiu = true; notas.push('bloqueio_sumiu_da_lista'); }
    }
  }
  const eventos: EventoBloqueio[] = [];
  for (const b of [...porInicio.values()].sort((x, y) => x.inicioMs - y.inicioMs)) {
    eventos.push({ tipo: 'inicio', idOrigem: b.idOrigem, ocorridoEm: new Date(b.inicioMs).toISOString(), motivoCodigo: b.motivoCodigo, colunaId: b.colunaId, fornecedorCodigo: b.fornecedorCodigo });
    if (b.fimMs !== null) eventos.push({ tipo: 'fim', idOrigem: b.idOrigem, ocorridoEm: new Date(b.fimMs).toISOString(), motivoCodigo: null, colunaId: b.colunaId, fornecedorCodigo: null });
  }
  return { eventos, notas };
}
