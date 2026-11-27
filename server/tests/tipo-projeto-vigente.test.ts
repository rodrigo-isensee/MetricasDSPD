import { describe, expect, it } from 'vitest';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import type { Consultavel } from '../src/plataforma/db/pool.js';
import { lerTipoProjetoVigente, NOME_TIPO_PROJETO } from '../src/modulos/businessmap/referencia.js';

// K-731: a fonte única do id do tipo Projeto (Apontamento e normalizador). Banco falso; o id nunca é escrito no código.
const S = montarEsquemas('t');
const banco = (rows: { tipo_id: string }[]): { db: Consultavel; chamadas: { texto: string; params: unknown[] }[] } => {
  const chamadas: { texto: string; params: unknown[] }[] = [];
  const db = { query: async (texto: string, params: unknown[] = []) => { chamadas.push({ texto, params }); return { rows, rowCount: rows.length }; } } as unknown as Consultavel;
  return { db, chamadas };
};

describe('lerTipoProjetoVigente (K-731)', () => {
  it('devolve o tipo_id da única linha vigente, procurando pelo nome por parâmetro', async () => {
    const { db, chamadas } = banco([{ tipo_id: '4321' }]);
    expect(await lerTipoProjetoVigente(db, S)).toBe('4321');
    expect(chamadas[0]!.params).toEqual([NOME_TIPO_PROJETO]);
    expect(chamadas[0]!.texto).toContain('vigente_ate IS NULL');
  });

  it('sem linha ou com mais de uma, ninguém é projeto (null)', async () => {
    expect(await lerTipoProjetoVigente(banco([]).db, S)).toBeNull();
    expect(await lerTipoProjetoVigente(banco([{ tipo_id: '1' }, { tipo_id: '2' }]).db, S)).toBeNull();
  });
});
