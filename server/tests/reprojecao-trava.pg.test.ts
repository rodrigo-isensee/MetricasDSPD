import { spawn } from 'node:child_process';
import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ambienteFilho } from './ajuda-cli-filho.js';
import { montarEsquemas, prefixoDeTeste } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import { poolDe, url } from './pg/ctx.js';

/** Requer o Postgres do Compose (PG_TESTE_URL); sem a variável, pulado. */
const d = describe.skipIf(!url);
const CHAVE = 'dspd:fonte:acelerato';

/**
 * F4 (lote 3, seção 3.4): cada `reprojetar-*-ac` toma a trava da fonte do Acelerato; ocupada, sai 3 sem gravar; livre, sai 0 (pool com 2 conexões).
 * A execução livre grava com commit (filho com o migrador): por isso o teste usa esquema próprio (prefixoDeTeste, migrar com o prefixo, DROP no fim)
 * e não o esquema compartilhado da suíte, onde preencheria fluxo/escala/etapas de linhas que outros pg esperam nulas.
 */
d('reprojeções do Acelerato sob a trava da fonte (pg)', () => {
  const prefixo = prefixoDeTeste();
  const S = montarEsquemas(prefixo);
  let db: pg.Pool;
  let preso: pg.PoolClient;
  beforeAll(async () => { await migrar(url!, { prefixo }); db = poolDe(); preso = await db.connect(); }, 120_000);
  afterAll(async () => {
    preso.release(true);
    for (const e of [S.bm, S.ac, S.core]) await db.query(`DROP SCHEMA IF EXISTS ${e} CASCADE`);
    await db.end();
  });

  const rodar = (entrada: string): Promise<{ codigo: number | null; saida: string }> => new Promise((resolver) => {
    const filho = spawn(process.execPath, ['--import', 'tsx', `src/entradas/${entrada}.ts`], {
      cwd: process.cwd(), env: ambienteFilho({ PG_MIGRADOR_URL: url!, DSPD_SCHEMA_PREFIXO: prefixo }), stdio: ['ignore', 'pipe', 'pipe'],
    });
    let saida = '';
    filho.stdout.on('data', (b: Buffer) => { saida += b.toString(); });
    filho.stderr.on('data', (b: Buffer) => { saida += b.toString(); });
    filho.once('close', (codigo) => resolver({ codigo, saida }));
  });
  const foto = async (): Promise<string> => {
    const q = async (t: string): Promise<string> => (await db.query<{ h: string }>(`SELECT coalesce(md5(string_agg(t::text, '|' ORDER BY t::text)), '') AS h FROM ${t} t`)).rows[0]!.h;
    return (await Promise.all([`${S.ac}.dim_chamado`, `${S.ac}.fato_etapa_chamado`, `${S.core}.ref_versao_criterio`].map(q))).join('/');
  };

  for (const entrada of ['reprojetar-etapas-ac', 'reprojetar-fluxo-ac', 'reprojetar-escala-ac']) {
    it(`${entrada}: trava ocupada sai 3 sem gravar; livre não sai 3 nem 1 (sem deadlock de pool)`, async () => {
      await preso.query('SELECT pg_advisory_lock(hashtext($1))', [CHAVE]);
      const antes = await foto();
      const ocupada = await rodar(entrada);
      expect(ocupada.codigo).toBe(3);
      expect(ocupada.saida).toContain('coleta do Acelerato em andamento');
      expect(await foto()).toBe(antes);
      await preso.query('SELECT pg_advisory_unlock(hashtext($1))', [CHAVE]);
      const livre = await rodar(entrada);
      // fluxo e escala: 0. etapas: 0 ou 4 (recusa de calendário da referência do banco de teste), nunca 1 (pool) nem 3 (trava).
      if (entrada === 'reprojetar-etapas-ac') expect([0, 4]).toContain(livre.codigo);
      else expect(livre.codigo).toBe(0);
    }, 120_000);
  }
});
