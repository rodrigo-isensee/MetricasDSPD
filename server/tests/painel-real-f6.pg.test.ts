import { MOTIVO_O8_POR_TAMANHO_SEM_DADO_REAL, type MetricaId } from '@metricas-dspd/contratos';
import { SCHEMAS_RESULTADO } from '@metricas-dspd/contratos/validacao';
import { gerarBaseMock } from '@metricas-dspd/mock';
import type pg from 'pg';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { describe } from 'vitest';
import { buildApp } from '../src/app.js';
import { resolverTipoDasTransicoes } from '../src/modulos/businessmap/index.js';
import { lerCards, lerTransicoes, lerVersoesColuna } from '../src/modulos/metricas/repositorio.js';
import { montarEsquemas, prefixoDeTeste } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import { semear } from '../src/plataforma/db/seed.js';
import { ORIGEM_REAL_ESPERADA_SET } from './apoio/origem-real-esperada.js';
import { poolDe, url } from './pg/ctx.js';

// F6 do plano 052 (E2.69) contra PostgreSQL, com o papel `dspd_api` (grants por coluna): a base "real" daqui é o seed mínimo em schemas próprios
// (a estrutura é a mesma da base alimentada pela coleta) e a base do seed é outro conjunto de schemas. Nenhuma coleta nem projeção real.
const d = describe.skipIf(!url);
const AGORA = new Date('2026-10-10T15:00:00Z');
const O1 = '/api/v1/metricas/O1';

d('F6 do plano 052 e pedido 060: base real, portão do mapa e tipo da coluna na leitura (PostgreSQL)', () => {
  const base = gerarBaseMock({ escala: 0.15 });
  const PR = prefixoDeTeste();
  const PS = prefixoDeTeste();
  const R = montarEsquemas(PR);
  const S = montarEsquemas(PS);
  let mig: pg.Pool;
  let api: pg.Pool;
  const app = () => buildApp({ db: api, S: R, agora: () => AGORA, nivelLog: 'silent' });
  const get = async <T>(a: Awaited<ReturnType<typeof app>>, url2: string): Promise<T> => (await a.inject(url2)).json() as T;

  beforeAll(async () => {
    mig = poolDe();
    for (const p of [PR, PS]) await migrar(url!, { prefixo: p });
    await semear(mig, base, R);
    await semear(mig, base, S);
    api = poolDe('dspd_api');
  }, 180_000);
  afterAll(async () => {
    for (const e of [R, S]) for (const s of [e.bm, e.ac, e.core]) await mig.query(`DROP SCHEMA IF EXISTS ${s} CASCADE`);
    await api.end();
    await mig.end();
  });

  it('(a) card de trabalho de produto aparece no O7 e no filtro por tipo; defeito em produção conta no O13', async () => {
    const antes = await app();
    const o13Antes = (await get<{ base: { n: number } }>(antes, '/api/v1/metricas/O13')).base.n;
    await mig.query(`UPDATE ${R.bm}.dim_card SET tipo = 'Trabalho de produto' WHERE card_id IN (
      SELECT card_id FROM ${R.bm}.dim_card WHERE granularidade = 'story' AND concluido_em >= '2026-09-01' AND tipo = 'Melhoria' ORDER BY card_id LIMIT 5)`);
    await mig.query(`UPDATE ${R.bm}.dim_card SET tipo = 'Defeito em produção' WHERE card_id IN (
      SELECT card_id FROM ${R.bm}.dim_card WHERE granularidade = 'story' AND concluido_em >= '2026-09-01' AND tipo = 'Requisição' ORDER BY card_id LIMIT 3)`);
    const a = await app();
    const o7 = await get<{ porTipo: { tipo: string; entrou: number; saiu: number }[] }>(a, '/api/v1/metricas/O7');
    expect(o7.porTipo.find((t) => t.tipo === 'Trabalho de produto')?.saiu).toBeGreaterThan(0);
    const o13 = (await get<{ base: { n: number } }>(a, '/api/v1/metricas/O13')).base.n;
    expect(o13).toBeGreaterThan(o13Antes);
    const filtrado = await get<{ base: { n: number } }>(a, '/api/v1/metricas/O3?tipo=trabalho-produto');
    expect(filtrado.base.n).toBeGreaterThan(0);
    const filtros = await get<{ tipos: { id: string; nome: string }[] }>(a, '/api/v1/filtros/businessmap');
    expect(filtros.tipos.map((t) => t.id)).toContain('trabalho-produto');
    // L6 do 097: a lista vem das stories da base; "Incidente" (nenhuma story cai nele) não é opção.
    expect(filtros.tipos.map((t) => t.id)).not.toContain('incidente');
    const presentes = (await mig.query<{ tipo: string }>(`SELECT DISTINCT tipo FROM ${R.bm}.dim_card WHERE granularidade = 'story' AND tipo IS NOT NULL`)).rows.map((x) => x.tipo);
    expect(filtros.tipos.map((t) => t.nome).sort()).toEqual(presentes.filter((t) => t !== 'Incidente').sort());
  }, 60_000);

  it('(b) correção da coluna vale para todo o período na leitura e o fato de transição não é reescrito', async () => {
    const col = (await mig.query<{ quadro_id: string; coluna_id: string; n: string }>(
      `SELECT c.quadro_id, c.coluna_id, count(*) AS n FROM ${R.bm}.dim_card k
         JOIN ${R.bm}.ref_coluna c ON c.quadro_id = k.quadro_id AND c.coluna_id = k.coluna_atual_id AND c.vigente_ate IS NULL
        WHERE k.concluido_em IS NULL AND k.arquivado_em IS NULL AND k.excluido_em IS NULL AND k.iniciado_em IS NOT NULL
          AND c.tipo_coluna = 'execucao' AND c.papel = 'trabalho' AND k.granularidade = 'story'
        GROUP BY 1, 2 ORDER BY 3 DESC, 1, 2 LIMIT 1`)).rows[0]!;
    const fatos = async (): Promise<string> => JSON.stringify((await mig.query(
      `SELECT count(*) AS n, count(*) FILTER (WHERE tipo_coluna = 'execucao') AS exec, count(*) FILTER (WHERE tipo_coluna = 'fila') AS fila FROM ${R.bm}.fato_transicao`)).rows);
    const fatoAntes = await fatos();
    const antes = await app();
    const o1 = await get<{ porTipoColuna: { tipoColuna: string; itens: number }[] }>(antes, O1);
    const itens = (r: typeof o1, t: string): number => r.porTipoColuna.find((x) => x.tipoColuna === t)!.itens;
    await mig.query(`UPDATE ${R.bm}.ref_coluna SET vigente_ate = '2026-10-01' WHERE quadro_id = $1 AND coluna_id = $2 AND vigente_ate IS NULL`, [col.quadro_id, col.coluna_id]);
    await mig.query(
      `INSERT INTO ${R.bm}.ref_coluna (quadro_id, coluna_id, vigente_de, nome, tipo_coluna, papel, ordem, limite_wip, motivo)
       SELECT quadro_id, coluna_id, '2026-10-01', nome, 'fila', papel, ordem, limite_wip, 'correcao' FROM ${R.bm}.ref_coluna
        WHERE quadro_id = $1 AND coluna_id = $2 AND vigente_ate = '2026-10-01'`, [col.quadro_id, col.coluna_id]);
    const depois = await get<typeof o1>(await app(), O1);
    expect(itens(depois, 'fila')).toBe(itens(o1, 'fila') + Number(col.n));
    expect(itens(depois, 'execucao')).toBe(itens(o1, 'execucao') - Number(col.n));
    expect(await fatos()).toBe(fatoAntes);
  }, 60_000);

  it('(c) versão de processo: a transição anterior à data mantém o tipo antigo e a posterior usa o novo', async () => {
    const col = (await mig.query<{ quadro_id: string; coluna_id: string }>(
      `SELECT quadro_id, coluna_id FROM ${R.bm}.ref_coluna WHERE vigente_ate IS NULL AND tipo_coluna = 'execucao' AND papel = 'homologacao' ORDER BY quadro_id, coluna_id LIMIT 1`)).rows[0]!;
    await mig.query(`UPDATE ${R.bm}.ref_coluna SET vigente_ate = '2026-09-15' WHERE quadro_id = $1 AND coluna_id = $2 AND vigente_ate IS NULL`, [col.quadro_id, col.coluna_id]);
    await mig.query(
      `INSERT INTO ${R.bm}.ref_coluna (quadro_id, coluna_id, vigente_de, nome, tipo_coluna, papel, ordem, limite_wip, motivo)
       SELECT quadro_id, coluna_id, '2026-09-15', nome, 'fila', papel, ordem, limite_wip, 'processo' FROM ${R.bm}.ref_coluna
        WHERE quadro_id = $1 AND coluna_id = $2 AND vigente_ate = '2026-09-15'`, [col.quadro_id, col.coluna_id]);
    const cards = await lerCards(api, R);
    const quadros = new Map(cards.map((c) => [c.card_id, c.quadro_id ?? '']));
    const todas = (await lerTransicoes(api, R, { tipoResolvidoNaLeitura: true })).filter((t) => t.quadro_id === col.quadro_id && t.coluna_destino_id === col.coluna_id);
    const r = resolverTipoDasTransicoes(todas, await lerVersoesColuna(api, R), quadros);
    const antes = r.filter((t) => t.ocorrido_em < Date.parse('2026-09-15T03:00:00Z'));
    const depois = r.filter((t) => t.ocorrido_em >= Date.parse('2026-09-15T03:00:00Z'));
    expect(antes.length + depois.length).toBeGreaterThan(0);
    expect(antes.every((t) => t.tipo_coluna === 'execucao')).toBe(true);
    expect(depois.every((t) => t.tipo_coluna === 'fila')).toBe(true);
  }, 60_000);

  it('(d) FL2, FL3 (T7, E1, E2, O26): na base real, a que está no mapa (L1 a L3) responde dado real e a que não está responde "sem dado real", nunca o número do seed (que só o modo mock explícito lê)', async () => {
    const mock = await buildApp({ modoMock: true, db: api, S, agora: () => AGORA, nivelLog: 'silent' });
    const semExt = await buildApp({ modoMock: true, extensoes: null, extensaoTambem: null, db: api, S, agora: () => AGORA, nivelLog: 'silent' });
    const real = await app();
    for (const id of ['T7', 'E1', 'E2', 'O26'] as MetricaId[]) {
      const a = await mock.inject(`/api/v1/metricas/${id}`);
      const b = await real.inject(`/api/v1/metricas/${id}`);
      expect(a.statusCode, id).toBe(200);
      expect(a.json(), id).not.toHaveProperty('estado');
      expect(b.statusCode, id).toBe(200);
      if (ORIGEM_REAL_ESPERADA_SET.has(id)) expect(b.json(), id).not.toHaveProperty('estado');
      else expect(b.json(), id).toMatchObject({ estado: 'sem-dado-real', metrica: id });
      // A real nunca devolve o número do seed. O seed só contribui com as extensões fictícias; a prova vale quando elas mudam a resposta
      // desta métrica (o mock difere do mock sem extensões). Quando não mudam (T7 no seed de teste, n 0 nos dois), os corpos coincidem
      // por construção e não há número do seed a comparar.
      if (ORIGEM_REAL_ESPERADA_SET.has(id)) {
        const semExtensoes = await semExt.inject(`/api/v1/metricas/${id}`);
        if (semExtensoes.body !== a.body) expect(b.body, id).not.toBe(a.body);
      } else expect(b.body, id).not.toBe(a.body);
    }
  }, 60_000);

  it('(d0) 110 E2.321: a Visão geral responde dado real na base real (alvos e escala_p presentes), com as partes sem fonte real em semDadoReal, e não é o número do seed', async () => {
    const mock = await buildApp({ modoMock: true, db: api, S, agora: () => AGORA, nivelLog: 'silent' });
    const a = await mock.inject('/api/v1/metricas/VISAO_GERAL');
    const b = await (await app()).inject('/api/v1/metricas/VISAO_GERAL');
    expect(a.statusCode).toBe(200);
    expect(b.statusCode).toBe(200);
    const j = b.json() as { estado?: string; niveis: { nivel: string }[]; semDadoReal?: { parte: string; motivo: string }[] };
    expect(j.estado).toBeUndefined();
    expect(SCHEMAS_RESULTADO.VISAO_GERAL.safeParse(j).success).toBe(true);
    expect(j.niveis.map((n) => n.nivel)).toEqual(['operacional', 'tatico', 'sustentacao']);
    // As partes sem fonte real saem do mapa: o Estratégico depende de E2 e E3; cada EI de nível, do seu id.
    const esperadas = [
      ...(ORIGEM_REAL_ESPERADA_SET.has('E2') && ORIGEM_REAL_ESPERADA_SET.has('E3') ? [] : ['estrategico']),
      ...(ORIGEM_REAL_ESPERADA_SET.has('EI_FL2') ? [] : ['FL2']),
      ...(ORIGEM_REAL_ESPERADA_SET.has('EI_FL3') ? [] : ['FL3']),
    ];
    expect(j.semDadoReal?.map((x) => x.parte)).toEqual(esperadas);
    expect(esperadas).toContain('estrategico');
    expect(b.body).not.toBe(a.body);
  }, 60_000);

  it('(d1) T1 entrou no mapa real (origem.ts): responde dado real, com a faixa semPrioridade do mesmo universo (E7.100)', async () => {
    const real = await app();
    const b = await real.inject('/api/v1/metricas/T1');
    expect(b.statusCode).toBe(200);
    const j = b.json() as { estado?: string; base: { n: number }; semPrioridade: { n: number; total: number }; classes: { n: number }[] };
    expect(j.estado).toBeUndefined();
    expect(SCHEMAS_RESULTADO.T1.safeParse(j).success).toBe(true);
    expect(j.base.n).toBeGreaterThan(0);
    expect(j.semPrioridade.total).toBe(j.base.n + j.semPrioridade.n);
  }, 60_000);

  it('(d2) O8 (A4, Q-099-4): o tempo em execução é o da base real (não o do seed) e a divisão por tamanho segue a regra por tipo (K-359)', async () => {
    const mock = await buildApp({ modoMock: true, db: api, S, agora: () => AGORA, nivelLog: 'silent' });
    const a = await mock.inject('/api/v1/metricas/O8');
    const b = await (await app()).inject('/api/v1/metricas/O8');
    expect(a.statusCode).toBe(200);
    expect(b.statusCode).toBe(200);
    expect(b.json()).not.toHaveProperty('estado');
    expect(b.body).not.toBe(a.body);
    const o8 = b.json() as { tipos: { porTamanho: unknown[] | null }[]; motivoPorTamanho: string | null };
    expect(o8.tipos.length).toBeGreaterThan(0);
    // Regra do K-359: a divisão por tamanho é decidida por tipo, pelos entregues da janela medida. Um tipo publica `porTamanho`
    // (lista não vazia) ou fica nulo; o motivo do contrato só existe quando nenhum tipo publica. O seed dá tamanho às stories,
    // então no CI o ramo sem tamanho é provado pelo (d3), não aqui.
    const publicam = o8.tipos.filter((t) => t.porTamanho !== null);
    for (const t of o8.tipos) expect(t.porTamanho === null || t.porTamanho.length > 0).toBe(true);
    if (publicam.length === 0) {
      expect(o8.motivoPorTamanho).toBe(MOTIVO_O8_POR_TAMANHO_SEM_DADO_REAL);
    } else {
      expect(o8.motivoPorTamanho).toBeNull();
    }
  }, 60_000);

  it('(d3) O8 (A4, Q-099-4): sem nenhum tamanho declarado na base real, toda a divisão por tamanho é nula e o motivo é exatamente o do contrato', async () => {
    await mig.query(`UPDATE ${R.bm}.dim_card SET tamanho_declarado = NULL`);
    const r = await (await app()).inject('/api/v1/metricas/O8');
    expect(r.statusCode).toBe(200);
    const o8 = r.json() as { tipos: { porTamanho: unknown[] | null }[]; motivoPorTamanho: string | null };
    expect(o8.tipos.length).toBeGreaterThan(0);
    expect(o8.motivoPorTamanho).toBe(MOTIVO_O8_POR_TAMANHO_SEM_DADO_REAL);
    for (const t of o8.tipos) expect(t.porTamanho).toBeNull();
  }, 60_000);

  it('(e) Sustentação (E2.115): S1 (D4), S3, S9 e S12 leem a base real do Acelerato; S5 (sem os fluxos do PROC carregados) responde sem dado real, e a EI_SUST é real (pedido 105, E7.243); mexer na real muda só as reais', async () => {
    await mig.query(`UPDATE ${R.ac}.dim_chamado SET categoria_sistema = 'Sistema só da base real'`);
    const real = await app();
    for (const id of ['S1', 'S3', 'S9', 'S12']) {
      const r = await real.inject(`/api/v1/metricas/${id}`);
      expect(r.statusCode, id).toBe(200);
      expect(r.json(), id).not.toHaveProperty('estado');
    }
    // D9: a coluna real nasce `false` por padrão; o S12 não a lê como "0%": sai null com a nota.
    const s12 = (await real.inject('/api/v1/metricas/S12')).json();
    expect(s12.excecaoSla).toBeNull();
    expect(s12.notas).toEqual(['excecao-sla-s12-sem-fonte']);
    const s5 = await real.inject('/api/v1/metricas/S5');
    expect(s5.statusCode).toBe(200);
    expect(s5.json()).toMatchObject({ estado: 'sem-dado-real', metrica: 'S5' });
    const ei = await real.inject('/api/v1/metricas/EI_SUST');
    expect(ei.statusCode).toBe(200);
    expect(ei.json()).not.toHaveProperty('estado');
  }, 60_000);

  it('o papel dspd_api lê os times ativos e as colunas com o time sem ver coluna de pessoa', async () => {
    const f = await get<{ equipes: { nome: string }[] }>(await app(), '/api/v1/filtros/businessmap');
    expect(f.equipes.length).toBeGreaterThan(0);
    const { rows } = await api.query(`SELECT quadro_id FROM ${R.bm}.ref_time_workflow LIMIT 1`);
    expect(Array.isArray(rows)).toBe(true);
    await expect(api.query(`SELECT registrado_por FROM ${R.bm}.ref_time LIMIT 1`)).rejects.toThrow();
  });
});
