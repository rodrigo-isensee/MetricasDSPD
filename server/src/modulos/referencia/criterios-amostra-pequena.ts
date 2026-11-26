import type { Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';

/**
 * Versão de critério da amostra pequena (T2.6; pedido 113, K-592 L5, ADR 0039 §5; decisões do dono 4a e 11a de 2026-11-23): abaixo de 20 itens a estatística
 * passa a aparecer com o aviso de amostra pequena e a contagem; antes não era publicada. De 20 itens em diante nada muda. A vigência é a que a entrada recebe
 * (padrão: o dia das decisões), nunca inferida. UMA linha por domínio (BM, Acelerato e pesquisa nunca se juntam numa linha), mesma `referencia`.
 * As métricas de cada domínio são as que chamam um ponto de corte da biblioteca (estatística, taxa, percentual de dias úteis, percentis, histograma, espera, Monte Carlo, ou o
 * `MINIMO_AMOSTRA` direto): o teste confere esta lista contra o código de `packages/metricas` e contra `METRICA_IDS`, para nenhuma ficar de fora. `VISAO_GERAL` entra nas linhas de BM e de Acelerato (cada uma no seu domínio, como em `criterios.ts` e `alvos-acelerato.ts`). O Apontamento tem versão PRÓPRIA (E18.334, A1/A3 do review do L4b e do L5): referência `113:amostra-pequena-apontamento`, domínio `businessmap`, só a métrica `apontamento-amostra-pequena` (não é um `MetricaId`: é a marca que `lerCriterios` da aba lista na família `amostra-pequena`) e vigência própria. É gravada à parte, sempre que faltar, também onde a linha `113:amostra-pequena` do L5 já existe (a linha do L5 nunca é reescrita); o teste confere que a biblioteca da aba chama o ponto de corte.
 * Idempotente pela `referencia` e pelo domínio; só INSERT, nunca UPDATE nem DELETE (não sobrescreve histórico). Escrita em `dspd_core` por quem tem privilégio de
 * referência (o migrador); nunca pelo coletor nem pela rota.
 */
export const REFERENCIA_AMOSTRA_PEQUENA = '113:amostra-pequena';
export const DATA_VIGENCIA_AMOSTRA_PEQUENA = '2026-11-23';
/** Referência e vigência próprias da marca do Apontamento (E18.334). A vigência padrão repete a das decisões 4a e 11a; o dono informa outra se for outra (nunca inferida). */
export const REFERENCIA_AMOSTRA_PEQUENA_APONTAMENTO = '113:amostra-pequena-apontamento';
export const DATA_VIGENCIA_AMOSTRA_PEQUENA_APONTAMENTO = '2026-11-23';
/** Marca da aba Apontamento (L4b): a aba tem id próprio, fora de `METRICA_IDS`; só a versão própria `businessmap` do Apontamento a leva (não está na lista do L5). */
export const METRICA_AMOSTRA_PEQUENA_APONTAMENTO = 'apontamento-amostra-pequena';
export type DominioAmostraPequena = 'businessmap' | 'acelerato' | 'pesquisa';

export const METRICAS_AMOSTRA_PEQUENA: Readonly<Record<DominioAmostraPequena, readonly string[]>> = {
  businessmap: [
    'O1', 'O2', 'O3', 'O4', 'O5', 'O6', 'O8', 'O9', 'O10', 'O11', 'O12', 'O13', 'O14', 'O15', 'O16', 'O18', 'O19', 'O21', 'O22', 'O24', 'O25', 'O26', 'O27',
    'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T10', 'T11', 'T12', 'T13', 'T14', 'T15',
    'E1', 'E2', 'E5', 'E6', 'E7', 'E9',
    'EI_FL1', 'EI_FL2', 'EI_FL3', 'VISAO_GERAL',
  ],
  acelerato: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10', 'S11', 'S12', 'EI_SUST', 'VISAO_GERAL'],
  pesquisa: ['PV1'],
};

export const CRITERIO_AMOSTRA_PEQUENA = {
  referencia: REFERENCIA_AMOSTRA_PEQUENA,
  descricao: 'Abaixo de 20 itens a estatística passa a aparecer com o aviso de amostra pequena e a contagem; antes não era publicada',
  motivo: 'Decisão 4a do dono (pedido 113, 2026-11-23), estendida a todas as métricas pela 11a. De 20 itens em diante nada muda. Afeta as métricas listadas.',
  metricas: METRICAS_AMOSTRA_PEQUENA,
} as const;

export const CRITERIO_AMOSTRA_PEQUENA_APONTAMENTO = {
  referencia: REFERENCIA_AMOSTRA_PEQUENA_APONTAMENTO,
  descricao: 'Na aba Apontamento, abaixo de 20 itens a estatística passa a aparecer com o aviso de amostra pequena e a contagem; antes não era publicada',
  motivo: 'Decisões 11a e 18b do dono (pedido 113): a regra de amostra pequena vale também para a aba Apontamento. De 20 itens em diante nada muda.',
  metricas: [METRICA_AMOSTRA_PEQUENA_APONTAMENTO],
} as const;

/**
 * Registra se faltar, uma linha por domínio (L5), com a data civil `vigenteDesde` (AAAA-MM-DD), e a versão própria do Apontamento (`businessmap`, referência
 * própria, `vigenteDesdeApontamento`, padrão `vigenteDesde`), mesmo quando a linha do L5 já existe. Devolve `dominio:referencia` das gravadas agora (vazio se já existiam).
 */
export async function registrarCriterioAmostraPequena(db: Consultavel, S: Esquemas, vigenteDesde: string, agora: Date, vigenteDesdeApontamento: string = vigenteDesde): Promise<string[]> {
  const c = CRITERIO_AMOSTRA_PEQUENA;
  const gravadas: string[] = [];
  for (const dominio of Object.keys(c.metricas) as DominioAmostraPequena[]) {
    const existe = await db.query(`SELECT 1 FROM ${S.core}.ref_versao_criterio WHERE dominio = $1 AND referencia = $2`, [dominio, c.referencia]);
    if (existe.rows.length > 0) continue;
    const r = await db.query<{ versao_id: string }>(
      `INSERT INTO ${S.core}.ref_versao_criterio (vigente_desde, dominio, descricao, motivo, referencia, registrado_em)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING versao_id`, [vigenteDesde, dominio, c.descricao, c.motivo, c.referencia, agora.toISOString()]);
    const id = r.rows[0]!.versao_id;
    for (const m of c.metricas[dominio]) await db.query(`INSERT INTO ${S.core}.ref_versao_criterio_metrica (versao_id, metrica_id) VALUES ($1, $2)`, [id, m]);
    gravadas.push(`${dominio}:${c.referencia}`);
  }
  const a = CRITERIO_AMOSTRA_PEQUENA_APONTAMENTO;
  const jaTem = await db.query(`SELECT 1 FROM ${S.core}.ref_versao_criterio WHERE dominio = $1 AND referencia = $2`, ['businessmap', a.referencia]);
  if (jaTem.rows.length === 0) {
    const r = await db.query<{ versao_id: string }>(
      `INSERT INTO ${S.core}.ref_versao_criterio (vigente_desde, dominio, descricao, motivo, referencia, registrado_em)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING versao_id`, [vigenteDesdeApontamento, 'businessmap', a.descricao, a.motivo, a.referencia, agora.toISOString()]);
    const id = r.rows[0]!.versao_id;
    for (const m of a.metricas) await db.query(`INSERT INTO ${S.core}.ref_versao_criterio_metrica (versao_id, metrica_id) VALUES ($1, $2)`, [id, m]);
    gravadas.push(`businessmap:${a.referencia}`);
  }
  return gravadas;
}
