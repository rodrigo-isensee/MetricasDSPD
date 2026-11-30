import { fecharColeta } from '../../operacao/index.js';
import type { Esquemas } from '../../../plataforma/db/esquemas.js';
import { comTravaDaFonte } from '../../../plataforma/db/trava.js';
import { emTransacao, type Consultavel, type PoolLike } from '../../../plataforma/db/pool.js';
import { ErroColetaBm } from '../coleta.js';
import { VERSAO_COLETOR_APONTAMENTO } from './coleta.js';
import { sqlEscopoDoWorklog } from './gravacao.js';

// K-599 L3 (pedido 113, docs/architecture/113-aviso-e-sem-tipo.md §3.2): `bm:apontamento-tipo-passado [--aplicar]` preenche o `type_id` NULO das
// horas antigas (a coluna da migração 0029 nasceu sem o passado) a partir da staging do card, ou do pai quando o card não tem: a MESMA regra e o
// MESMO escopo da coleta (`sqlEscopoDoWorklog` e `COALESCE(card, pai)` = `tipoDoApontamento`; id só de dígitos, como `idDoBm`). Sem `--aplicar` só
// conta. Só troca NULL por valor: nunca um `type_id` existente; a staging, o hash, o subgrupo, os segundos, a exclusão e a pessoa não são tocados.
// Saída e controle só com contagens (nenhum id de card, de apontamento nem de pessoa; `pessoa_ref` nem é lida).

const USO = 'uso: bm:apontamento-tipo-passado [--aplicar]';
/** Mesma regra de `idDoBm` (coleta): inteiro positivo de até 12 dígitos. */
const ID_DO_TIPO = "'^[1-9][0-9]{0,11}$'";
export const PARAMETRO_TIPO_PASSADO = 'tipo_passado';
export const ENTIDADE_TIPO_PREENCHIDO = 'apontamento_tipo_preenchido';

export interface ResultadoTipoPassado {
  modo: 'contagem' | 'aplicado';
  /** Horas com `type_id` nulo (ativas ou não) e um tipo válido na staging do card ou do pai: o que o comando preenche. */
  preenchiveis: number;
  /** Horas que realmente receberam o tipo (0 sem `--aplicar` e na segunda execução). */
  preenchidas: number;
  /** Horas com `type_id` nulo que continuam assim (sem tipo válido na staging ou fora do escopo). */
  semTipoNaStaging: number;
  coletaId: number | null;
}

export function analisarArgumentosTipoPassado(argv: readonly string[]): { aplicar: boolean } {
  if (argv.length > 1 || (argv.length === 1 && argv[0] !== '--aplicar')) throw new ErroColetaBm('uso', USO);
  return { aplicar: argv.length === 1 };
}

/** Alvo de cada hora sem tipo: o tipo do card (ou o do pai quando o card não tem); na hora de subtarefa, o do pai primeiro (`tipoDoApontamento` da coleta). */
const alvo = (S: Esquemas): string =>
  `WITH esc AS (${sqlEscopoDoWorklog(S)}),
        alvo AS (SELECT f.logged_time_id, CASE WHEN f.subtask_id IS NOT NULL THEN COALESCE(ep.type_id, ec.type_id) ELSE COALESCE(ec.type_id, ep.type_id) END AS tipo
                   FROM ${S.bm}.fato_apontamento f
                   LEFT JOIN esc ec ON ec.card_id = f.card_id
                   LEFT JOIN esc ep ON ep.card_id = f.parent_card_id
                  WHERE f.type_id IS NULL)`;

async function contar(db: Consultavel, S: Esquemas): Promise<{ preenchiveis: number; semTipo: number }> {
  const r = await db.query<{ preenchiveis: string; sem_tipo: string }>(
    `${alvo(S)}
     SELECT count(*) FILTER (WHERE tipo ~ ${ID_DO_TIPO}) AS preenchiveis, count(*) FILTER (WHERE tipo IS NULL OR tipo !~ ${ID_DO_TIPO}) AS sem_tipo FROM alvo`);
  return { preenchiveis: Number(r.rows[0]!.preenchiveis), semTipo: Number(r.rows[0]!.sem_tipo) };
}

export interface DepsTipoPassado { pool: PoolLike; S: Esquemas; agora: () => Date; aplicar: boolean }

/** Conta (padrão) ou grava (`aplicar`). A gravação e a linha de controle ficam numa transação só: ou entra tudo ou nada. */
export async function preencherTipoPassado(d: DepsTipoPassado): Promise<ResultadoTipoPassado> {
  const { pool, S } = d;
  if (!d.aplicar) {
    const c = await contar(pool, S);
    return { modo: 'contagem', preenchiveis: c.preenchiveis, preenchidas: 0, semTipoNaStaging: c.semTipo, coletaId: null };
  }
  return emTransacao(pool, async (db) => {
    const inicio = d.agora();
    const c = await contar(db, S);
    const aberta = await db.query<{ coleta_id: string }>(
      `INSERT INTO ${S.bm}.ctl_coleta (tarefa, iniciado_em, status, marca_dagua_de, sobreposicao_s, versao_coletor, parametros)
       VALUES ('apontamento', $1, 'em_andamento', NULL, 0, $2, $3::jsonb) RETURNING coleta_id`,
      [inicio, VERSAO_COLETOR_APONTAMENTO, JSON.stringify({ tipo: PARAMETRO_TIPO_PASSADO })]);
    const coletaId = Number(aberta.rows[0]!.coleta_id);
    // só `type_id` (mais os dois carimbos da própria atualização); `WHERE f.type_id IS NULL` de novo na gravação: nunca troca valor existente
    const g = await db.query(
      `${alvo(S)}
       UPDATE ${S.bm}.fato_apontamento f SET type_id = a.tipo, atualizado_em = $1::timestamptz, atualizado_por_coleta_id = $2::bigint
         FROM alvo a WHERE f.logged_time_id = a.logged_time_id AND f.type_id IS NULL AND a.tipo ~ ${ID_DO_TIPO}`,
      [d.agora(), coletaId]);
    const preenchidas = g.rowCount ?? 0;
    await db.query(
      `INSERT INTO ${S.bm}.ctl_coleta_contagem (coleta_id, entidade, lidos, inseridos, ja_existentes, falhas) VALUES ($1, $2, $3, $4, 0, 0)`,
      [coletaId, ENTIDADE_TIPO_PREENCHIDO, c.preenchiveis, preenchidas]);
    await fecharColeta(db, { fonte: 'businessmap', coletaId, status: 'sucesso', agora: d.agora() }, S);
    return { modo: 'aplicado', preenchiveis: c.preenchiveis, preenchidas, semTipoNaStaging: c.semTipo, coletaId } satisfies ResultadoTipoPassado;
  });
}

/** Executa sob a trava da fonte (exclusão mútua com a coleta); sem a trava, recusa. Sem `--aplicar` não precisa de trava (só lê). */
export async function executarTipoPassado(d: DepsTipoPassado): Promise<ResultadoTipoPassado> {
  if (!d.aplicar) return preencherTipoPassado(d);
  const r = await comTravaDaFonte(d.pool, 'businessmap', () => preencherTipoPassado(d));
  if (!r.executou) throw new ErroColetaBm('trava', 'outra coleta do BusinessMap em andamento');
  return r.valor;
}
