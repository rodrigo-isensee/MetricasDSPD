import type { Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';
import { passagensDoCard, type VersaoResponsaveis } from './passagens.js';

// K-549 F1c (O26, ADR 0020 revisão 9 R9-7, plano 112 seção 5, critério A3): passo `projetarPassagens`, no fim do lote do projetor.
// Recalcula `dim_card.passagens` só do banco (`dim_card_versao`), sem chamar a API: o DELETE + INSERT de `dim_card` zera a coluna em todo
// caminho que refaz a linha (coleta, `bm:projetar` e `bm:projetar --reconstruir`), e este passo a refaz. Uma leitura e uma gravação por lote,
// qualquer que seja o número de cards. Os conjuntos de responsáveis (ids de pessoa) ficam em memória, dentro de `passagensDoCard`: daqui só
// sai um inteiro ou nulo, e o retorno é só contagem (nada de id, nada de log).

/**
 * Início real do histórico de responsáveis (P3, dono, 2026-11-09), instante com fuso (-03:00, calendário vigente, ADR 0001; R9-3). A comparação é entre
 * instantes, não entre datas. Valor idêntico ao de `O26_INICIO_HISTORICO_PASSAGENS` em `packages/contratos` (exibido como 09/11/2026); a F1e (constante ISO
 * única no `contratos`) passa a ser a fonte e este valor passa a vir de lá, sem mudar o número.
 */
export const INICIO_HISTORICO_PASSAGENS = '2026-11-09T00:00:00-03:00';

export interface ResultadoPassagens {
  /** Cards do lote com um inteiro (zero incluído). */
  comDado: number;
  /** Cards do lote sem dado (nulo): não entregue, sem compromisso, início antes do histórico ou sem responsável na sequência. */
  semDado: number;
}

type LinhaVersao = {
  card_id: string;
  comprometido_em: Date | null;
  concluido_em: Date | null;
  vigente_de: Date | null;
  responsaveis: string[] | null;
};

/** `inicioHistorico` existe só para o teste fixar a fronteira; o passo do projetor usa o padrão. */
export async function projetarPassagens(
  db: Consultavel, S: Esquemas, ids: readonly string[], inicioHistorico: string = INICIO_HISTORICO_PASSAGENS,
): Promise<ResultadoPassagens> {
  if (ids.length === 0) return { comDado: 0, semDado: 0 };
  // uma leitura por lote: cada card de `dim_card` (já regravado) com as suas versões em ordem de `vigente_de`; o card sem versão volta com `vigente_de` nulo
  const lidas = (await db.query<LinhaVersao>(
    `SELECT c.card_id, c.comprometido_em, c.concluido_em, v.vigente_de, v.responsaveis
       FROM ${S.bm}.dim_card c LEFT JOIN ${S.bm}.dim_card_versao v ON v.card_id = c.card_id
      WHERE c.card_id = ANY($1::text[]) ORDER BY c.card_id, v.vigente_de`, [ids])).rows;
  const porCard = new Map<string, { comprometidoEm: Date | null; concluidoEm: Date | null; versoes: VersaoResponsaveis[] }>();
  for (const l of lidas) {
    const c = porCard.get(l.card_id) ?? { comprometidoEm: l.comprometido_em, concluidoEm: l.concluido_em, versoes: [] };
    if (l.vigente_de !== null) c.versoes.push({ vigenteDe: l.vigente_de, responsaveis: l.responsaveis ?? [] });
    porCard.set(l.card_id, c);
  }
  // todo card do lote entra na gravação (nulo incluído): o resultado não depende de quantos têm dado
  const cards: string[] = [];
  const valores: (number | null)[] = [];
  for (const id of ids) {
    const c = porCard.get(id);
    cards.push(id);
    valores.push(c === undefined ? null : passagensDoCard({ versoes: c.versoes, comprometidoEm: c.comprometidoEm, concluidoEm: c.concluidoEm, inicioHistorico }));
  }
  // uma gravação por lote
  await db.query(
    `UPDATE ${S.bm}.dim_card AS c SET passagens = v.passagens
       FROM unnest($1::text[], $2::int[]) AS v(card_id, passagens) WHERE c.card_id = v.card_id AND c.passagens IS DISTINCT FROM v.passagens`, [cards, valores]);
  const comDado = valores.filter((v) => v !== null).length;
  return { comDado, semDado: valores.length - comDado };
}
