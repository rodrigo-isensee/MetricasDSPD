import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { lerInicioAC } from '../src/modulos/referencia/repositorio.js';
import { montarEsquemas, prefixoDeTeste } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import { novaColeta, poolDe, url } from './pg/ctx.js';

const d = describe.skipIf(!url);

/**
 * 113 (recomendados do back): o início da janela do Acelerato usa o mesmo corte de `lerChamados` (CORTE_CHAMADOS).
 * Falha se o WHERE some de `lerInicioAC`: chamado fora do recorte, sem equipe ou sem abertura recuaria a janela.
 */
d('lerInicioAC ignora chamado fora do recorte (pg)', () => {
  const P = prefixoDeTeste(), E = montarEsquemas(P);
  let dono: pg.Pool;
  const insere = async (id: string, aberto: string | null, equipe: string | null, fora: boolean): Promise<void> => {
    await dono.query(
      `INSERT INTO ${E.ac}.dim_chamado (chamado_id, aberto_em, equipe, fora_do_recorte, coletado_em, atualizado_por_coleta_id)
       VALUES ($1, $2, $3, $4, now(), $5)`, [id, aberto, equipe, fora, await novaColeta(dono, E.ac)]);
  };

  beforeAll(async () => {
    await migrar(url!, { prefixo: P });
    dono = poolDe();
  }, 120_000);
  afterAll(async () => {
    for (const e of [E.bm, E.ac, E.core]) await dono.query(`DROP SCHEMA IF EXISTS ${e} CASCADE`);
    await dono.end();
  });

  it('base sem chamado do recorte devolve null; só o chamado dentro do recorte define o início', async () => {
    await insere('fora', '2020-01-10T12:00:00Z', 'Equipe A', true);   // fora do recorte, o mais antigo
    await insere('semEquipe', '2020-02-10T12:00:00Z', null, false);   // sem equipe
    await insere('semAbertura', null, 'Equipe A', false);             // sem abertura
    expect(await lerInicioAC(dono, E), 'só chamados excluídos pelo corte').toBeNull();
    await insere('dentro2', '2026-03-20T12:00:00Z', 'Equipe A', false);
    await insere('dentro1', '2026-03-05T12:00:00Z', 'Equipe A', false);
    expect(await lerInicioAC(dono, E)).toBe('2026-03-05');
  });
});
