/**
 * Pedido 110 (L7, Q-12 do dono, 2026-11-20): `fato_vinculo`, o vínculo `predecessor` de cada card derivado do `linked_cards` que o staging já guarda reduzido a
 * `(card_id, link_type)` (allow-list 4a). Função pura: só ids e instantes, nenhum dado de pessoa, nenhum texto livre.
 *
 * A "primeira coleta" de um card é a primeira versão dele no `stg_card`. Cada versão com a lista de vínculos mostra os predecessores daquele instante:
 * - o que já estava na primeira versão é `anterior_a_coleta`, com `criado_em` = instante dessa versão (a API não informa a criação real);
 * - o que aparece numa versão posterior conta a partir do instante dessa versão (R-4), com `anterior_a_coleta = false`;
 * - o que some numa versão posterior ganha `removido_em` = instante dessa versão; se voltar, é uma linha nova (outro `criado_em`);
 * - o removido antes da primeira coleta nunca esteve no staging e fica invisível.
 * Versão sem a chave `linked_cards` não diz nada (nem põe nem tira vínculo): nunca se presume remoção de dado ausente.
 */

export interface VersaoCardParaVinculo {
  /** Instante em que o staging gravou a versão (ordem de gravação, a mais antiga primeiro). */
  coletadoEm: Date;
  /** `linked_cards` do payload; `undefined` ou fora de lista = a versão não traz a informação. */
  linkedCards: unknown;
}

export interface VinculoProjetado {
  card_id: string;
  card_relacionado_id: string;
  tipo_vinculo: 'predecessor';
  criado_em: Date;
  removido_em: Date | null;
  anterior_a_coleta: boolean;
}

const ID_VALIDO = /^[\x21-\x7E]{1,32}$/;

function idDe(v: unknown): string | null {
  if (typeof v !== 'number' && typeof v !== 'string') return null;
  const s = String(v);
  return ID_VALIDO.test(s) ? s : null;
}

/** Predecessores (ids únicos, sem o próprio card) de uma lista `linked_cards` reduzida. */
function predecessoresDe(lista: unknown[], cardId: string): Set<string> {
  const ids = new Set<string>();
  for (const l of lista) {
    if (l === null || typeof l !== 'object') continue;
    const v = l as { card_id?: unknown; link_type?: unknown };
    if (v.link_type !== 'predecessor') continue;
    const id = idDe(v.card_id);
    if (id !== null && id !== cardId) ids.add(id);
  }
  return ids;
}

export function derivarVinculos(cardId: string, versoes: readonly VersaoCardParaVinculo[]): VinculoProjetado[] {
  const saida: VinculoProjetado[] = [];
  const abertos = new Map<string, VinculoProjetado>();
  versoes.forEach((versao, indice) => {
    if (!Array.isArray(versao.linkedCards)) return;
    const atuais = predecessoresDe(versao.linkedCards, cardId);
    for (const [rel, v] of abertos) {
      if (atuais.has(rel)) continue;
      v.removido_em = versao.coletadoEm.getTime() < v.criado_em.getTime() ? v.criado_em : versao.coletadoEm;
      abertos.delete(rel);
    }
    for (const rel of [...atuais].sort()) {
      if (abertos.has(rel)) continue;
      const novo: VinculoProjetado = {
        card_id: cardId, card_relacionado_id: rel, tipo_vinculo: 'predecessor', criado_em: versao.coletadoEm, removido_em: null, anterior_a_coleta: indice === 0,
      };
      abertos.set(rel, novo);
      saida.push(novo);
    }
  });
  return saida;
}
