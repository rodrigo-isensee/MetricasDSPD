import { spawn } from 'node:child_process';
import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { hmacUsuario } from '../src/modulos/businessmap/apontamento/supressao.js';
import { ambienteFilho } from './ajuda-cli-filho.js';
import { importSemEnv } from './sem-env.js';
import { poolDe, prefixo, S, url } from './pg/ctx.js';

// Pedido 113 (K-600 L2, A7 do parecer de segurança do L1): o `bm:eliminar-pessoa` avisa o operador, na saída de erro e com texto fixo, que a pessoa eliminada precisa sair da
// lista privada do RH antes da próxima carga do setor. Só com a eliminação CONFIRMADA; nunca com o id nem o nome. Roda a entrada de verdade (processo filho) contra o
// banco de teste. SÓ dados sintéticos.
const d = describe.skipIf(!url);
const SAL = 'sal-de-teste-com-pelo-menos-32-bytes!!';
const ID = '9779990001';
const AVISO = 'aviso: se a pessoa eliminada consta da lista privada do RH, tire-a do arquivo antes da próxima carga do setor';

d('113: aviso ao operador na eliminação a pedido (A7)', () => {
  let dono: pg.Pool;
  beforeAll(async () => {
    dono = poolDe();
    await dono.query(`INSERT INTO ${S.bm}.dim_responsavel (responsavel_id, responsavel_nome, atualizado_em) VALUES ($1, 'PESSOA-FICTICIA-AVISO', now()) ON CONFLICT DO NOTHING`, [ID]);
  });
  afterAll(async () => {
    await dono.query(`DELETE FROM ${S.bm}.dim_responsavel WHERE responsavel_id = $1`, [ID]);
    await dono.query(`DELETE FROM ${S.bm}.cfg_pessoa_eliminada WHERE hash_usuario = decode($1, 'hex')`, [hmacUsuario(SAL, ID)]);
    await dono.end();
  });

  const rodar = (args: string[]): Promise<{ codigo: number | null; stdout: string; stderr: string }> => new Promise((resolver) => {
    const filho = spawn(process.execPath, [...importSemEnv, '--import', 'tsx', 'src/entradas/eliminar-pessoa-apontamento.ts', ...args], {
      cwd: process.cwd(), env: ambienteFilho({ PG_MIGRADOR_URL: url!, DSPD_SCHEMA_PREFIXO: prefixo, PESSOA_ELIMINADA_SAL: SAL, LOG_LEVEL: 'silent' }), stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '', stderr = '';
    filho.stdout.on('data', (b: Buffer) => { stdout += b.toString(); });
    filho.stderr.on('data', (b: Buffer) => { stderr += b.toString(); });
    filho.once('close', (codigo) => resolver({ codigo, stdout, stderr }));
  });

  it('sem --confirmar (só descreve) não há aviso; com --confirmar o aviso sai uma vez, sem o id nem o nome, e a pessoa foi eliminada', async () => {
    const seco = await rodar([`--usuario=${ID}`]);
    expect(seco.codigo).toBe(0);
    expect(seco.stderr).not.toContain('lista privada do RH');
    expect((await dono.query(`SELECT 1 FROM ${S.bm}.dim_responsavel WHERE responsavel_id = $1`, [ID])).rowCount).toBe(1);

    const r = await rodar([`--usuario=${ID}`, '--confirmar']);
    expect(r.codigo).toBe(0);
    expect(r.stderr.split(AVISO).length - 1).toBe(1);
    expect(r.stderr).not.toContain(ID);
    expect(r.stderr).not.toContain('PESSOA-FICTICIA');
    expect(r.stdout).not.toContain('lista privada do RH');
    expect((await dono.query(`SELECT 1 FROM ${S.bm}.dim_responsavel WHERE responsavel_id = $1`, [ID])).rowCount).toBe(0);
  });
});
