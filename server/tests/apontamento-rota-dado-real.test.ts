import { respostaApontamentoSchema } from '@metricas-dspd/contratos';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { criarDublePg, type Chamada, type Resposta } from './duble-pg.js';

// E6.296: a rota da aba com valores que só existem no dado real (o 500 da homolog volta em 0,4 s, depois da consulta). Cada caso muda UM campo da linha
// e exige 200 com o corpo no contrato. Nada de pessoa: só `pessoa_ref` numérico.
const AGORA = new Date('2026-11-02T15:00:00Z');
type Linha = { data: string; segundos: number; subgrupo: string; flags: number; em_subtarefa: boolean; pessoa_ref: string | null; projeto_id: string | null; projeto_titulo: string | null; fora: boolean; tipo: string | null; type_id: string | null; equipe: string | null; quadro_id: string | null };
const linha = (o: Partial<Linha> = {}): Linha => ({
  data: '2026-10-20', segundos: 3600, subgrupo: 'desenvolvimento', flags: 0, em_subtarefa: false, pessoa_ref: '1', projeto_id: '900', projeto_titulo: 'Projeto Alfa', fora: false, tipo: 'Melhoria', type_id: '12', equipe: null, quadro_id: null, ...o,
});
type Incompleto = { card_id: string; titulo: string | null; projeto_id: string | null; projeto_titulo: string | null; fora: boolean };

async function chamar(linhas: Linha[], incompletos: Incompleto[] = []) {
  const responder = (c: Chamada): Resposta => {
    const t = c.texto;
    if (t.includes('apt_pessoa_time')) return [{ pessoa_ref: '1' }];
    if (t.includes('ref_versao_criterio')) return [];
    if (t.includes('ctl_apontamento_cobertura')) return incompletos;
    if (t.includes('SELECT DISTINCT equipe FROM dspd_bm.dim_card')) return [];
    if (t.includes('FROM dspd_bm.ref_dominio')) return [];
    if (t.includes('fato_apontamento h')) return linhas.map(({ tipo, type_id }) => ({ tipo, type_id }));
    if (t.includes('FROM dspd_bm.fato_apontamento f')) return linhas;
    if (t.includes('min(data_apontamento)')) return [{ inicio: '2026-01-05', fim: '2026-10-30' }];
    if (t.includes('responsavel_nome')) return [];
    if (t.includes('FROM dspd_bm.ref_apontamento_subgrupo')) return [{ codigo: 'desenvolvimento', rotulo: 'Desenvolvimento' }];
    if (t.includes('ref_calendario_aplicacao')) return [];
    if (t.includes('FROM dspd_core.ref_feriado WHERE')) return [];
    if (t.includes('FROM dspd_bm.ctl_coleta')) return [];
    return [];
  };
  const db = criarDublePg(responder);
  const logs: string[] = [];
  const app = await buildApp({ db: db.pool, agora: () => AGORA, nivelLog: 'info', destinoLog: { write: (m) => { logs.push(m); } }, apontamento: { pool: db.pool, nomesReais: false } });
  const r = await app.inject({ method: 'GET', url: '/api/apontamento', headers: { host: 'localhost:3000' } });
  return { r, logs };
}

describe('E6.296: valores do dado real na rota da aba Apontamento', () => {
  const casos: [string, Partial<Linha>][] = [
    ['projeto com iniciativa e título nulo (card Projeto fora de dim_card)', { projeto_id: '900', projeto_titulo: null }],
    ['título de projeto com 300 caracteres (acima do teto de rótulo do contrato)', { projeto_titulo: 'P'.repeat(300) }],
    ['título de projeto vazio', { projeto_titulo: '' }],
    ['categoria de tipo com 300 caracteres', { tipo: 'T'.repeat(300) }],
    ['nome de equipe com 300 caracteres', { equipe: 'E'.repeat(300) }],
    ['equipe só com símbolos (slug vazio)', { equipe: '***' }],
    ['typeId fora do padrão', { type_id: 'abc' }],
    ['typeId com tipo nulo', { type_id: '77', tipo: null }],
    ['subgrupo novo, fora do dicionário', { subgrupo: 'subgrupo-novo' }],
    ['subgrupo novo com código de 60 caracteres', { subgrupo: 's'.repeat(60) }],
    ['equipe e quadro nulos com projeto sem título', { equipe: null, quadro_id: null, projeto_titulo: null }],
    ['quadro_id não mapeado', { quadro_id: '12345' }],
  ];
  it.each(casos)('%s: 200 no contrato', async (_nome, campos) => {
    const { r, logs } = await chamar([...Array.from({ length: 25 }, () => linha(campos))]);
    expect({ status: r.statusCode, log: logs.length }).toMatchObject({ status: 200 });
    expect(respostaApontamentoSchema.safeParse(r.json()).success).toBe(true);
  });
  it('card incompleto com título de projeto de 300 caracteres: 200 (a lista é cortada em 200)', async () => {
    const { r } = await chamar([linha()], [{ card_id: '1', titulo: 'x'.repeat(300), projeto_id: '900', projeto_titulo: 'P'.repeat(300), fora: false }]);
    expect(r.statusCode).toBe(200);
  });
});
