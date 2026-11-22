import { execFile } from 'node:child_process';
import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { montarEsquemas, prefixoDeTeste } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import { urlDoPapel } from '../src/plataforma/db/pool.js';
import { poolDe, url } from './pg/ctx.js';
import { nodeOptionsSemEnv } from './sem-env.js';

const d = describe.skipIf(!url);

interface Passo { evento?: string; dominios?: Record<string, unknown>[] }
interface Saida { codigo: number | null; stdout: string; stderr: string }

/** Pedido 110, E2.139 (lote 3, F2): `ref:sync-tudo` duas vezes no mesmo dia; a segunda não insere nem fecha nada em nenhum dos quatro passos. */
d('ref:sync-tudo contra PostgreSQL (idempotência no mesmo dia)', () => {
  const P = prefixoDeTeste(), E = montarEsquemas(P);
  const DIA = '2026-11-16';
  let dono: pg.Pool;

  const rodar = (): Promise<Saida> => {
    // Hermético (K-534): o passo bm:ref-sync-apontamento lê o .env da raiz por process.loadEnvFile; o NODE_OPTIONS leva o stub ao ref-sync-tudo e, pelo ambiente herdado (job.ts), aos filhos.
    const env = {
      NODE_OPTIONS: nodeOptionsSemEnv, PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '', ...(process.env.TMPDIR ? { TMPDIR: process.env.TMPDIR } : {}),
      DSPD_SCHEMA_PREFIXO: P, PG_REF_URL: urlDoPapel(url!, 'dspd_ref', process.env.DSPD_PWD_REF ?? 'ref_dev'),
    };
    return new Promise((resolve) => {
      execFile(process.execPath, ['--import', 'tsx', 'src/entradas/ref-sync-tudo.ts', DIA], { cwd: new URL('../', import.meta.url), env, timeout: 120_000 }, (erro, stdout, stderr) =>
        resolve({ codigo: erro === null ? 0 : (typeof erro.code === 'number' ? erro.code : null), stdout, stderr }));
    });
  };

  /** Mensagem de falha: último passo iniciado (linha de texto `ref:sync-tudo: passo <nome>` do stdout) e o stderr do filho (que já nomeia o passo que falhou); sem a URL nem a senha. */
  const falha = (s: Saida): string => {
    const passo = s.stdout.split('\n').filter((l) => l.startsWith('ref:sync-tudo: passo ')).at(-1) ?? 'nenhum';
    return `ref:sync-tudo rc=${String(s.codigo)}; último passo iniciado: ${passo}; stderr: ${s.stderr.trim().slice(0, 2000)}`;
  };

  /** Os resultados JSON dos quatro passos, na ordem (a linha de `passo` e a final `ref-sync-tudo` ficam de fora). */
  const resultados = (s: Saida): Passo[] =>
    s.stdout.split('\n').filter((l) => l.startsWith('{')).map((l) => JSON.parse(l) as Passo).filter((o) => o.evento === undefined);

  /** Linhas de cada tabela `ref_*` nos três esquemas. */
  const contagens = async (): Promise<Record<string, number>> => {
    const tabelas = (await dono.query<{ s: string; t: string }>(
      `SELECT table_schema AS s, table_name AS t FROM information_schema.tables
        WHERE table_schema = ANY($1) AND table_name LIKE 'ref\\_%' AND table_type = 'BASE TABLE' ORDER BY 1, 2`, [[E.bm, E.ac, E.core]])).rows;
    const r: Record<string, number> = {};
    for (const { s, t } of tabelas) r[`${s}.${t}`] = Number((await dono.query(`SELECT count(*) AS n FROM "${s}"."${t}"`)).rows[0].n);
    return r;
  };

  beforeAll(async () => {
    await migrar(url!, { prefixo: P });
    dono = poolDe();
    // O passo do dicionário resolve os rótulos Kaizen e Incidente de Produção em ref_tipo_card; em produção essa tabela vem do bm:ref-sync (API real, que este teste não chama).
    // Mesmos nome, eh_item e categoria do mapa_tipos de docs/architecture/fontes/businessmap-conferencia.json; ids de teste, fora da faixa dos outros arquivos.
    for (const [id, nome, categoria] of [['9810000001', 'Kaizen', 'melhoria'], ['9810000002', 'Incidente de Produção', 'defeito_producao']] as const) {
      await dono.query(`INSERT INTO ${E.bm}.ref_tipo_card (tipo_id, vigente_de, nome, eh_item, categoria) VALUES ($1, '2020-01-01', $2, true, $3)`, [id, nome, categoria]);
    }
  }, 120_000);
  afterAll(async () => {
    for (const e of [E.bm, E.ac, E.core]) await dono.query(`DROP SCHEMA IF EXISTS ${e} CASCADE`);
    await dono.end();
  });

  it('a segunda execução no mesmo dia sai 0, devolve inseridos 0 e fechados 0 nos quatro passos e não grava linha nova em ref_*', async () => {
    const a = await rodar();
    expect(a.codigo, falha(a)).toBe(0);
    expect(resultados(a)).toHaveLength(4);
    const antes = await contagens();
    expect(Object.keys(antes).length).toBeGreaterThan(0);

    const b = await rodar();
    expect(b.codigo, falha(b)).toBe(0);
    const [cal, bm, ac, apont] = resultados(b);
    expect(resultados(b)).toHaveLength(4);

    expect(cal!.dominios!.length).toBeGreaterThan(0);
    for (const dom of cal!.dominios!) {
      expect(dom).toMatchObject({ calendariosNovos: 0, feriadosNovos: 0, aplicacoesAbertas: 0, aplicacoesFechadas: 0, turnosAbertos: 0, turnosFechados: 0, versaoRegistrada: false });
    }
    expect(bm).toMatchObject({ inseridas: 0, fechadas: 0, versaoRegistrada: false });
    expect(ac).toMatchObject({ inseridas: 0, fechadas: 0, versaoRegistrada: false, alvos: { inseridos: 0, fechados: 0, versaoRegistrada: false } });
    expect(apont).toMatchObject({ subgrupos: 0, termos: 0, regras: 0, fechados: { subgrupos: 0, termos: 0, regras: 0 }, versaoRegistrada: false });

    expect(await contagens()).toEqual(antes);
  }, 240_000);
});
