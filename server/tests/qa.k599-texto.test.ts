import { respostaApontamentoSchema } from '@metricas-dspd/contratos';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { criarDublePg, type Chamada, type Resposta } from './duble-pg.js';

// QA do K-599 (texto): a rota do Apontamento rotula "Sem tipo no BusinessMap" a hora sem tipo; o id `sem-tipo` e os demais rótulos não mudam.
type L = { data: string; segundos: number; subgrupo: string; flags: number; em_subtarefa: boolean; pessoa_ref: string | null; projeto_id: string | null; projeto_titulo: string | null; fora: boolean; tipo: string | null; type_id: string | null; equipe: string | null; quadro_id: string | null };
const l = (o: Partial<L> = {}): L => ({ data: '2026-10-20', segundos: 3600, subgrupo: 'desenvolvimento', flags: 0, em_subtarefa: false, pessoa_ref: '1', projeto_id: '900', projeto_titulo: 'Projeto Alfa', fora: false, tipo: 'Melhoria', type_id: '12', equipe: null, quadro_id: null, ...o });

async function corpoCom(linhas: L[]) {
  const responder = (c: Chamada): Resposta => {
    const t = c.texto;
    if (t.includes('apt_pessoa_time')) return [{ pessoa_ref: '1' }];
    if (t.includes('ref_versao_criterio')) return [];
    if (t.includes('ctl_apontamento_cobertura')) return [];
    if (t.includes('SELECT DISTINCT equipe FROM dspd_bm.dim_card')) return [];
    if (t.includes('FROM dspd_bm.ref_dominio')) return [];
    if (t.includes('fato_apontamento h')) return linhas.map(({ tipo, type_id }) => ({ tipo, type_id }));
    if (t.includes('FROM dspd_bm.fato_apontamento f')) return linhas;
    if (t.includes('min(data_apontamento)')) return [{ inicio: '2026-01-05', fim: '2026-10-30' }];
    if (t.includes('FROM dspd_bm.ref_apontamento_subgrupo')) return [{ codigo: 'desenvolvimento', rotulo: 'Desenvolvimento' }];
    if (t.includes('FROM dspd_bm.ctl_coleta')) return [{ coleta_id: '7', status: 'sucesso', iniciado_em: new Date('2026-11-02T09:00:00Z'), finalizado_em: new Date('2026-11-02T09:10:00Z') }];
    return [];
  };
  const db = criarDublePg(responder);
  const app = await buildApp({ db: db.pool, agora: () => new Date('2026-11-02T15:00:00Z'), nivelLog: 'silent', apontamento: { pool: db.pool, nomesReais: false } });
  const r = await app.inject({ method: 'GET', url: '/api/apontamento?de=2026-10-01&ate=2026-10-31', headers: { host: 'localhost:3000' } });
  await app.close();
  return { corpo: respostaApontamentoSchema.parse(r.json()), texto: r.body };
}

describe('K-599 texto: Sem tipo no BusinessMap', () => {
  it('hora com type_id nulo e hora de card sem tipo caem na mesma linha, com o rótulo novo e o id sem-tipo', async () => {
    const { corpo, texto } = await corpoCom([
      l({ type_id: null, tipo: null, segundos: 900 }),
      l({ type_id: '77', tipo: null, segundos: 600 }), // card sem categoria, type_id preenchido
      l({ type_id: null, tipo: 'Melhoria', segundos: 300 }), // type_id nulo, categoria legada
      l({ type_id: '12', tipo: 'Melhoria', segundos: 3600 }),
    ]);
    const sem = corpo.distribuicao.porTipo.filter((x) => x.rotulo === 'Sem tipo no BusinessMap');
    expect(sem).toHaveLength(1);
    expect(sem[0]!.segundos).toBe(900 + 600 + 300);
    expect(sem[0]!.id).toBe('sem-tipo');
    expect(corpo.distribuicao.porTipo.map((x) => x.rotulo).sort()).toEqual(['Melhoria', 'Sem tipo no BusinessMap']);
    expect(texto).not.toMatch(/"Sem tipo"/); // o rótulo antigo não sobra em lugar nenhum da resposta
  });
  it('demais rótulos intactos e a linha sem tipo continua fora das opções do filtro', async () => {
    const { corpo } = await corpoCom([l({ type_id: null, tipo: null }), l({ type_id: '12', tipo: 'Melhoria' }), l({ type_id: '13', tipo: 'Bug' })]);
    expect(corpo.opcoes.tipos.map((t) => [t.id, t.rotulo]).sort()).toEqual([['12', 'Melhoria'], ['13', 'Bug']].sort());
    expect(corpo.opcoes.tipos.some((t) => t.id === 'sem-tipo')).toBe(false);
  });
});
