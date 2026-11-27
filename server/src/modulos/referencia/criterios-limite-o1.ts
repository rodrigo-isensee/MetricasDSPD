import type { Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';

/**
 * Versão de critério do limite de WIP do O1 por pessoa (T2.6; pedido 118, K-621 e K-670; decisões do dono 12a e 20a do pedido 113): time sem limite no BusinessMap passa a ter
 * limite de 2 itens por pessoa que lançou horas nos cards do time nas últimas 4 semanas (28 dias corridos). Muda o limite, a aderência e o status do O1, e a Visão geral, que
 * mostra o alerta de WIP acima do limite do O1. Time com limite no BusinessMap segue com o dele. Piso (P-K621-1, K-737): time com menos de 2 pessoas com horas em 28 dias (1 ou 0) fica sem limite calculado, com aviso. A vigência é a do dia em que o
 * limite vai ao ar no painel publicado (a entrada recebe a data), nunca a da decisão. Só BusinessMap; nada do Acelerato.
 * Idempotente pela `referencia`. Escrita em `dspd_core` por quem tem privilégio de referência (o migrador); nunca pelo coletor nem pela rota.
 */
export const METRICAS_LIMITE_O1 = ['O1', 'VISAO_GERAL'] as const;
export const REFERENCIA_LIMITE_O1 = '118:limite-o1-por-pessoa';
export const CRITERIO_LIMITE_O1 = {
  referencia: REFERENCIA_LIMITE_O1,
  descricao: 'Limite de WIP do O1 de 2 itens por pessoa com horas nas últimas 4 semanas para o time sem limite no BusinessMap; antes o time sem limite ficava sem aderência; time com menos de 2 pessoas fica sem limite calculado',
  motivo: 'Decisões 12a e 20a do dono (pedido 113): time sem limite no BusinessMap usa 2 por pessoa que lançou horas em 28 dias; piso de 2 pessoas (P-K621-1): time com menos de 2 fica sem limite calculado. Afeta o O1 (limite, aderência, status) e a Visão geral (alerta de WIP acima do limite).',
  metricas: METRICAS_LIMITE_O1,
} as const;

/** Registra se faltar, com a data civil `vigenteDesde` (AAAA-MM-DD). Devolve as referências gravadas agora (vazio se já existia). */
export async function registrarCriterioLimiteO1(db: Consultavel, S: Esquemas, vigenteDesde: string, agora: Date): Promise<string[]> {
  const c = CRITERIO_LIMITE_O1;
  const existe = await db.query(`SELECT 1 FROM ${S.core}.ref_versao_criterio WHERE dominio = 'businessmap' AND referencia = $1`, [c.referencia]);
  if (existe.rows.length > 0) return [];
  const r = await db.query<{ versao_id: string }>(
    `INSERT INTO ${S.core}.ref_versao_criterio (vigente_desde, dominio, descricao, motivo, referencia, registrado_em)
     VALUES ($1, 'businessmap', $2, $3, $4, $5) RETURNING versao_id`, [vigenteDesde, c.descricao, c.motivo, c.referencia, agora.toISOString()]);
  const id = r.rows[0]!.versao_id;
  for (const m of c.metricas) await db.query(`INSERT INTO ${S.core}.ref_versao_criterio_metrica (versao_id, metrica_id) VALUES ($1, $2)`, [id, m]);
  return [c.referencia];
}
