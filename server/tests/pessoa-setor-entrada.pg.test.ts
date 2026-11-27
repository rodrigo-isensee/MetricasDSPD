import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { urlDoPapel } from '../src/plataforma/db/pool.js';
import { ambienteFilho } from './ajuda-cli-filho.js';
import { importSemEnv } from './sem-env.js';
import { poolDe, prefixo, S, unico, url } from './pg/ctx.js';

// Pedido 113 (K-600 L4, A2 do QA): a entrada `bm:pessoa-setor-sync` de verdade (processo filho) contra o banco de teste: com linha sem par ou ambígua sai 1, a saída traz só
// contagens, nada é gravado nem com `--gravar`, e o erro não leva nome nem caminho. SÓ dados sintéticos.
const d = describe.skipIf(!url);
const ROTULO = 'Sintetico L4 entrada';
const MARCADOR = 'MARCADOR-SINTETICO-ENTRADA';

d('113: aborto da entrada do setor da pessoa (exit 1)', () => {
  let dono: pg.Pool;
  let pasta: string;
  const ids: string[] = [];
  let faixa = 0;
  const pessoa = async (nome: string): Promise<string> => {
    const id = String(9_790_000_000 + ++faixa);
    ids.push(id);
    return (await dono.query<{ pessoa_ref: string }>(`INSERT INTO ${S.bm}.dim_responsavel (responsavel_id, responsavel_nome, atualizado_em) VALUES ($1, $2, now()) RETURNING pessoa_ref`, [id, nome])).rows[0]!.pessoa_ref;
  };
  const limpar = async (): Promise<void> => {
    await dono.query(`DELETE FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref IN (SELECT pessoa_ref FROM ${S.bm}.dim_responsavel WHERE responsavel_id = ANY($1::text[]))`, [ids]);
  };

  beforeAll(async () => {
    dono = poolDe();
    pasta = mkdtempSync(join(tmpdir(), 'pessoa-setor-entrada-pg-'));
    await dono.query(`INSERT INTO ${S.bm}.ref_dominio (campo, codigo, vigente_de, rotulo, ordem) VALUES ('setor_centro_custo', '65302', '2026-01-01', $1, 0) ON CONFLICT DO NOTHING`, [ROTULO]);
  });
  afterAll(async () => {
    await limpar();
    await dono.query(`DELETE FROM ${S.bm}.dim_responsavel WHERE responsavel_id = ANY($1::text[])`, [ids]);
    await dono.query(`DELETE FROM ${S.bm}.ref_dominio WHERE campo = 'setor_centro_custo' AND rotulo = $1`, [ROTULO]);
    await dono.end();
    rmSync(pasta, { recursive: true, force: true });
  });

  const rodar = (corpo: string, gravar: boolean): Promise<{ codigo: number | null; stdout: string; stderr: string }> => {
    const arquivo = join(pasta, `${unico('lista-')}.csv`);
    writeFileSync(arquivo, corpo, { mode: 0o600 });
    const args = ['--arquivo', arquivo, '--vigente-de', '2026-11-23', ...(gravar ? ['--gravar'] : [])];
    return new Promise((resolver) => {
      const filho = spawn(process.execPath, [...importSemEnv, '--import', 'tsx', 'src/entradas/pessoa-setor-sync.ts', ...args], {
        cwd: process.cwd(),
        env: ambienteFilho({ PG_COLETOR_URL: urlDoPapel(url!, 'dspd_coletor', process.env.DSPD_PWD_COLETOR ?? 'coletor_dev'), PG_REF_URL: urlDoPapel(url!, 'dspd_ref', process.env.DSPD_PWD_REF ?? 'ref_dev'), DSPD_SCHEMA_PREFIXO: prefixo, LOG_LEVEL: 'silent' }),
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      let stdout = '', stderr = '';
      filho.stdout.on('data', (b: Buffer) => { stdout += b.toString(); });
      filho.stderr.on('data', (b: Buffer) => { stderr += b.toString(); });
      filho.once('close', (codigo) => resolver({ codigo, stdout, stderr }));
    });
  };
  const lista = (...linhas: string[]): string => ['centro_custo;setor;cadastro;nome', ...linhas].join('\n');
  const gravadas = async (refs: string[]): Promise<number> => (await dono.query(`SELECT 1 FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref = ANY($1::bigint[])`, [refs])).rowCount ?? 0;

  it('linha sem par: exit 1, só contagens na saída, nada gravado mesmo com --gravar', async () => {
    const a = `${MARCADOR}-${unico('A')}`;
    const ra = await pessoa(a);
    const r = await rodar(lista(`65302;x;000001;${a}`, `65302;x;000002;${MARCADOR}-${unico('N')}`), true);
    expect(r.codigo).toBe(1);
    expect(JSON.parse(r.stdout)).toMatchObject({ semPar: 1, ambiguas: 0, gravou: false });
    expect(r.stderr).toContain('abortada');
    expect(r.stdout + r.stderr).not.toContain(MARCADOR);
    expect(r.stdout + r.stderr).not.toContain(pasta);
    expect(await gravadas([ra])).toBe(0);
  });

  it('linha ambígua (homônimos): exit 1, nada gravado mesmo com --gravar', async () => {
    const h = `${MARCADOR}-${unico('H')}`;
    const r1 = await pessoa(h);
    const r2 = await pessoa(h);
    const r = await rodar(lista(`65302;x;000003;${h}`), true);
    expect(r.codigo).toBe(1);
    expect(JSON.parse(r.stdout)).toMatchObject({ ambiguas: 1, semPar: 0, gravou: false });
    expect(r.stdout + r.stderr).not.toContain(MARCADOR);
    expect(await gravadas([r1, r2])).toBe(0);
  });
});
