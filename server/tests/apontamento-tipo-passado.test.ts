import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { analisarArgumentosTipoPassado, executarTipoPassado, preencherTipoPassado } from '../src/modulos/businessmap/apontamento/tipo-passado.js';
import { sqlEscopoDoWorklog } from '../src/modulos/businessmap/apontamento/gravacao.js';
import { ErroColetaBm } from '../src/modulos/businessmap/coleta.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import type { PoolLike } from '../src/plataforma/db/pool.js';

// K-599 L3 (pedido 113): sem banco. As provas de comportamento (T-A1 a T-A7) estão em apontamento-tipo-passado.pg.test.ts; aqui, a linha de
// comando, o que o modo de contagem nunca executa e as travas de fonte (mesma constante de escopo da coleta; nada de `projecao`; sem pessoa).
const S = montarEsquemas('');
const fonte = (rel: string): string => readFileSync(new URL(`../src/${rel}`, import.meta.url), 'utf8');

function poolFalso(trava = true, semRowCount = false): { pool: PoolLike; sqls: string[] } {
  const sqls: string[] = [];
  const query = (sql: string): Promise<{ rows: unknown[]; rowCount: number }> => {
    sqls.push(sql.trim());
    if (/pg_try_advisory_lock/.test(sql)) return Promise.resolve({ rows: [{ ok: trava }], rowCount: 1 });
    if (/count\(\*\) FILTER/.test(sql)) return Promise.resolve({ rows: [{ preenchiveis: '3', sem_tipo: '2' }], rowCount: 1 });
    if (/RETURNING evento_id/.test(sql)) return Promise.resolve({ rows: [{ evento_id: '1' }], rowCount: 1 });
    if (/RETURNING coleta_id/.test(sql)) return Promise.resolve({ rows: [{ coleta_id: '42' }], rowCount: 1 });
    return Promise.resolve({ rows: [], rowCount: /UPDATE\s+dspd_bm\.fato_apontamento/.test(sql) ? (semRowCount ? (undefined as unknown as number) : 3) : 1 });
  };
  const cliente = { query, release: () => undefined };
  return { pool: { query, connect: () => Promise.resolve(cliente), end: () => Promise.resolve() } as unknown as PoolLike, sqls };
}

describe('bm:apontamento-tipo-passado: linha de comando', () => {
  it('sem argumento conta; --aplicar grava; o resto é recusado sem eco do valor', () => {
    expect(analisarArgumentosTipoPassado([])).toEqual({ aplicar: false });
    expect(analisarArgumentosTipoPassado(['--aplicar'])).toEqual({ aplicar: true });
    for (const ruim of [['--aplicar', 'x'], ['aplicar'], ['--aplicar=1'], ['senha-secreta']]) {
      expect(() => analisarArgumentosTipoPassado(ruim)).toThrow(ErroColetaBm);
      try {
        analisarArgumentosTipoPassado(ruim);
      } catch (e) {
        expect((e as Error).message).not.toContain('senha-secreta');
      }
    }
  });
});

describe('bm:apontamento-tipo-passado: modo de contagem (T-A4, sem banco)', () => {
  it('só executa a consulta de contagem: nenhum UPDATE, INSERT nem transação', async () => {
    const { pool, sqls } = poolFalso();
    const r = await executarTipoPassado({ pool, S, agora: () => new Date(), aplicar: false });
    expect(r).toEqual({ modo: 'contagem', preenchiveis: 3, preenchidas: 0, semTipoNaStaging: 2, coletaId: null });
    expect(sqls).toHaveLength(1);
    expect(sqls[0]).not.toMatch(/\b(UPDATE|INSERT|DELETE)\b/);
  });
});

describe('bm:apontamento-tipo-passado: gravação (sem banco)', () => {
  it('um UPDATE só de type_id (e dos dois carimbos), só onde é nulo, e a linha de controle com tarefa apontamento e marca dagua nula', async () => {
    const { pool, sqls } = poolFalso();
    const r = await preencherTipoPassado({ pool, S, agora: () => new Date('2026-11-23T12:00:00Z'), aplicar: true });
    expect(r).toEqual({ modo: 'aplicado', preenchiveis: 3, preenchidas: 3, semTipoNaStaging: 2, coletaId: 42 });
    const up = sqls.filter((s) => /UPDATE\s+dspd_bm\.fato_apontamento/.test(s));
    expect(up).toHaveLength(1);
    const set = /SET (.*?)\s+FROM/s.exec(up[0]!)![1]!;
    expect(set.split(',').map((c) => c.split('=')[0]!.trim())).toEqual(['type_id', 'atualizado_em', 'atualizado_por_coleta_id']);
    expect(up[0]).toContain('f.type_id IS NULL');
    expect(sqls[0]).toBe('BEGIN');
    expect(sqls.at(-1)).toBe('COMMIT');
    const controle = sqls.find((s) => s.startsWith('INSERT INTO dspd_bm.ctl_coleta ('))!;
    expect(controle).toContain('apontamento');
    expect(controle).toContain('NULL, 0');
    expect(sqls.some((s) => s.includes('ctl_coleta_contagem'))).toBe(true);
  });
});

describe('bm:apontamento-tipo-passado: UPDATE sem rowCount (sem banco)', () => {
  it('driver sem rowCount conta 0 preenchidas, sem derrubar a gravação', async () => {
    const { pool } = poolFalso(true, true);
    const r = await preencherTipoPassado({ pool, S, agora: () => new Date('2026-11-23T12:00:00Z'), aplicar: true });
    expect(r).toEqual({ modo: 'aplicado', preenchiveis: 3, preenchidas: 0, semTipoNaStaging: 2, coletaId: 42 });
  });
});

describe('bm:apontamento-tipo-passado: --aplicar sob a trava da fonte (sem banco)', () => {
  it('trava recusada: rejeita com ErroColetaBm trava e não executa UPDATE, INSERT nem transação', async () => {
    const { pool, sqls } = poolFalso(false);
    const falha = await executarTipoPassado({ pool, S, agora: () => new Date(), aplicar: true }).then(
      () => undefined,
      (e: unknown) => e,
    );
    expect(falha).toBeInstanceOf(ErroColetaBm);
    expect((falha as ErroColetaBm).codigo).toBe('trava');
    expect(sqls.some((s) => /pg_try_advisory_lock/.test(s))).toBe(true);
    expect(sqls.some((s) => /\b(UPDATE|INSERT|BEGIN)\b/.test(s))).toBe(false);
  });

  it('trava obtida: o UPDATE só roda depois do pg_try_advisory_lock e a trava é solta no fim', async () => {
    const { pool, sqls } = poolFalso(true);
    const r = await executarTipoPassado({ pool, S, agora: () => new Date('2026-11-23T12:00:00Z'), aplicar: true });
    expect(r.modo).toBe('aplicado');
    const iTrava = sqls.findIndex((s) => /pg_try_advisory_lock/.test(s));
    const iUpdate = sqls.findIndex((s) => /UPDATE\s+dspd_bm\.fato_apontamento/.test(s));
    expect(iTrava).toBe(0);
    expect(iUpdate).toBeGreaterThan(iTrava);
    expect(sqls.at(-1)).toMatch(/pg_advisory_unlock/);
  });
});

describe('bm:apontamento-tipo-passado: travas de fonte', () => {
  it('usa a constante de escopo da coleta e não a duplica', () => {
    const m = fonte('modulos/businessmap/apontamento/tipo-passado.ts');
    expect(m).toContain('sqlEscopoDoWorklog');
    expect(m).not.toContain('fora_de_todo_calculo');
    expect(m).not.toContain('ref_time_workflow');
    const g = fonte('modulos/businessmap/apontamento/gravacao.ts');
    expect(g.match(/fora_de_todo_calculo/g)).toHaveLength(1); // só a constante
    expect(g).toContain('${sqlEscopoDoWorklog(S)} ORDER BY');
    expect(sqlEscopoDoWorklog(S)).toContain('fora_de_todo_calculo');
  });

  it('não usa a tarefa projecao, não mexe em TAREFAS_DE_CARGA, não escreve em staging e não toca pessoa nem comentário', () => {
    for (const rel of ['modulos/businessmap/apontamento/tipo-passado.ts', 'entradas/apontamento-tipo-passado-businessmap.ts']) {
      const t = fonte(rel).replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
      expect(t).not.toMatch(/'projecao'/);
      expect(t).not.toContain('TAREFAS_DE_CARGA');
      expect(t).not.toMatch(/\b(INSERT INTO|UPDATE|DELETE FROM)\s+\$\{S\.bm\}\.stg_/);
      expect(t).not.toMatch(/pessoa_ref|responsavel|comentario/);
    }
  });

  it('a linha tipo_passado não vira ultima coleta da aba (R4)', () => {
    expect(fonte('modulos/apontamento/repositorio.ts')).toContain("COALESCE(parametros ->> 'tipo', '') <> 'tipo_passado'");
  });

  it('a entrada do comando só mostra contagens e fecha o pool no finally', () => {
    const e = fonte('entradas/apontamento-tipo-passado-businessmap.ts');
    expect(e).toContain('JSON.stringify(r, null, 2)');
    expect(e.slice(e.lastIndexOf('} finally {'))).toContain('pool?.end()');
    expect(e).not.toMatch(/BUSINESSMAP_APIKEY|criarClienteHttp/);
  });
});
