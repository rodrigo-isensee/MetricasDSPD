import { describe, expect, it } from 'vitest';
import { lerCards, lerChamados } from '../src/modulos/metricas/repositorio.js';
import { CORTE_CARDS, CORTE_CHAMADOS } from '../src/modulos/referencia/index.js';
import { lerEquipesAC, lerInicioAC, lerInicioBM, lerPrioridadesAC, lerTiposBM } from '../src/modulos/referencia/repositorio.js';
import type { Consultavel } from '../src/plataforma/db/pool.js';

/** K-280: listas e opções de filtro usam a mesma condição de corte (uma só constante). */
const capturar = async (fn: (db: Consultavel) => Promise<unknown>): Promise<string> => {
  let texto = '';
  const db = { query: async (t: string) => { texto = t; return { rows: [] }; } } as unknown as Consultavel;
  await fn(db);
  return texto;
};

describe('corte único de cards e chamados (K-280)', () => {
  it('lerCards e lerTiposBM usam o mesmo corte', async () => {
    expect(await capturar((db) => lerCards(db))).toContain(`WHERE ${CORTE_CARDS}`);
    expect(await capturar((db) => lerTiposBM(db))).toContain(`WHERE ${CORTE_CARDS}`);
  });
  it('lerChamados e lerPrioridadesAC usam o mesmo corte', async () => {
    expect(await capturar((db) => lerChamados(db))).toContain(`WHERE ${CORTE_CHAMADOS}`);
    expect(await capturar((db) => lerPrioridadesAC(db))).toContain(`WHERE ${CORTE_CHAMADOS}`);
  });
  it('lerInicioAC usa o corte dos chamados, no esquema do Acelerato, e o início do BusinessMap não o recebe', async () => {
    const ac = await capturar((db) => lerInicioAC(db));
    expect(ac).toContain(`dim_chamado WHERE ${CORTE_CHAMADOS}`);
    expect(ac).toContain('fora_do_recorte = false');
    expect(await capturar((db) => lerInicioBM(db))).not.toContain(CORTE_CHAMADOS);
  });
});

describe('K-288: ordem estável das equipes da Sustentação', () => {
  const com = (nomes: string[]): Consultavel => ({ query: async () => ({ rows: nomes.map((equipe) => ({ equipe })) }) }) as unknown as Consultavel;
  it('lerEquipesAC ordena por bytes, qualquer que seja a ordem devolvida pelo banco', async () => {
    const a = await lerEquipesAC(com(['time-novo', 'Time Novo', 'SSSC']));
    const b = await lerEquipesAC(com(['SSSC', 'Time Novo', 'time-novo']));
    expect(a).toEqual(['SSSC', 'Time Novo', 'time-novo']);
    expect(b).toEqual(a);
  });
});
