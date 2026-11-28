import { describe, expect, it } from 'vitest';
import { conferirParametros, type HashesColeta } from '../src/modulos/businessmap/controle-coleta.js';
import type { Consultavel } from '../src/plataforma/db/pool.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';

// K-234 L3 (§3.3): a base da lista sem `finalizado_em` conta a vigência desde 1970-01-01 (o critério mais rígido). Sem banco: o banco falso devolve a linha-base.
const S = montarEsquemas('');
const ATUAL: HashesColeta = { host_sha256: 'h', quadros_sha256: 'q', dominio_sha256: 'novo' };

describe('conferirParametros: linha-base da lista sem finalizado_em', () => {
  it('usa 1970-01-01 como dia da vigência e aceita a lista quando há versão para toda data nova', async () => {
    const consultas: { sql: string; params: readonly unknown[] }[] = [];
    const db = {
      query: async (sql: string, params: readonly unknown[] = []) => {
        consultas.push({ sql, params });
        if (sql.includes('ctl_coleta')) return { rows: params[1] === 'dominio_sha256' ? [{ valor: 'antigo', finalizado_em: null }] : [] };
        return { rows: [{ tem_versao: true }] };
      },
    } as unknown as Consultavel;
    expect(await conferirParametros(db, S, ATUAL, true, [])).toEqual({ recusa: null, releitura: false });
    const versao = consultas.find((c) => c.sql.includes('ref_versao_criterio'));
    expect(versao?.params[1]).toBe('1970-01-01');
  });
});
