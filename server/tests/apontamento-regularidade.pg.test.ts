import { respostaRegularidadeSchema } from '@metricas-dspd/contratos';
import { CALENDARIO_PADRAO, dataIso, diaDeIso, isoDeDia } from '@metricas-dspd/metricas/core';
import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { novaColeta, poolDe, S, url } from './pg/ctx.js';

// Pedido 113, lote B3 contra o PostgreSQL local (ADR 0020 R10-1 a R10-5): a rota da regularidade ponta a ponta com o papel `dspd_api_apontamento` (se faltar uma
// coluna no GRANT, a consulta falha aqui), AB-R2 (o `dspd_api` não lê pessoa) e AB-R4 (quem aparece) com dado sintético, e a medida do p95 da rota com o SQL de verdade
// (ADR 0003, A1). O relógio é o de verdade (a última coleta é `now()`, como nos outros testes de banco); os dados ficam em datas relativas a hoje e em ids de faixa própria.
const d = describe.skipIf(!url);
const FAIXA = 9_730_000_000;
const MARCADOR_NOME = 'PESSOA-FICTICIA-MARCADOR-113-B3';
const VERSAO = 'regularidade-b3-teste';
const JORNADA = 31_680;

const hoje = dataIso(Date.now(), CALENDARIO_PADRAO);
const antes = (n: number): string => isoDeDia(diaDeIso(hoje) - n);
const ehUtil = (iso: string): boolean => ![0, 6].includes(new Date(`${iso}T00:00:00Z`).getUTCDay());
const mesPassado = (): string => {
  const [a, m] = hoje.slice(0, 7).split('-').map(Number) as [number, number];
  return m === 1 ? `${a - 1}-12` : `${a}-${String(m - 1).padStart(2, '0')}`;
};
const diasDoMes = (mes: string): string[] => {
  const r: string[] = [];
  for (let i = 1; i <= 31; i++) {
    const iso = `${mes}-${String(i).padStart(2, '0')}`;
    if (new Date(`${iso}T00:00:00Z`).getUTCMonth() === Number(mes.slice(5)) - 1) r.push(iso);
  }
  return r;
};

d('113 B3: rota da regularidade com o papel dspd_api_apontamento no PostgreSQL', () => {
  let dono: pg.Pool, aba: pg.Pool, api: pg.Pool;
  const ids: string[] = [];
  const refs: Record<'a' | 'b' | 'c' | 'd' | 'e' | 'f', string> = { a: '', b: '', c: '', d: '', e: '', f: '' };
  const logged: string[] = [];
  const refsDaCarga: string[] = [];
  let n = 0;
  let coleta = 0;

  const pessoa = async (letra: keyof typeof refs, nome: string): Promise<void> => {
    const id = String(FAIXA + 100 + ids.length);
    ids.push(id);
    refs[letra] = (await dono.query<{ pessoa_ref: string }>(
      `INSERT INTO ${S.bm}.dim_responsavel (responsavel_id, responsavel_nome, atualizado_em) VALUES ($1, $2, now()) RETURNING pessoa_ref`, [id, nome])).rows[0]!.pessoa_ref;
  };
  const fato = async (data: string, segundos: number, pessoaRef: string | null, extra: { excluido?: boolean; subgrupo?: string } = {}): Promise<void> => {
    const id = String(FAIXA + 1000 + ++n);
    logged.push(id);
    await dono.query(
      `INSERT INTO ${S.bm}.fato_apontamento (logged_time_id, card_id, data_apontamento, segundos, subgrupo_codigo, flags_qualidade, qtd_palavras, versao_dicionario,
         registro_sha256, pessoa_ref, versoes, excluido_em, atualizado_em, atualizado_por_coleta_id)
       VALUES ($1, $2, $3, $4, $5, 0, 5, 'dic-teste', decode(repeat('d', 64), 'hex'), $6, 1, $7, now(), $8)`,
      [id, String(FAIXA + 1), data, segundos, extra.subgrupo ?? 'desenvolvimento', pessoaRef, extra.excluido === true ? new Date() : null, coleta]);
  };
  const rh = async (ref: string, aberta: boolean): Promise<void> => {
    await dono.query(
      `INSERT INTO ${S.bm}.ref_pessoa_setor (pessoa_ref, centro_custo, vigente_de, vigente_ate, incluido_por_versao_id) VALUES ($1, '1234', '2020-01-01', $2, 1)`,
      [ref, aberta ? null : '2026-01-01']);
  };
  const rota = async (nomesReais = false): Promise<ReturnType<typeof respostaRegularidadeSchema.parse>> => {
    const app = await buildApp({ db: api, S, agora: () => new Date(), nivelLog: 'silent', apontamento: { pool: aba, nomesReais, regularidade: true } });
    const r = await app.inject({ method: 'GET', url: '/api/apontamento/regularidade', headers: { host: 'localhost:3000' } });
    await app.close();
    expect(r.statusCode).toBe(200);
    expect(r.headers['cache-control']).toBe('no-store');
    return respostaRegularidadeSchema.parse(r.json());
  };

  beforeAll(async () => {
    dono = poolDe();
    aba = poolDe('dspd_api_apontamento');
    api = poolDe('dspd_api');
    coleta = await novaColeta(dono, S.bm);
    await pessoa('a', MARCADOR_NOME); // CLT com vigência aberta
    await pessoa('b', 'Pessoa B Ficticia'); // CLT com vigência fechada
    await pessoa('c', 'Pessoa C Ficticia'); // terceiro, último apontamento há 29 dias da coleta
    await pessoa('d', 'Pessoa D Ficticia'); // terceiro, último apontamento há 31 dias
    await pessoa('e', 'Pessoa E Ficticia'); // terceiro só com apontamento excluído
    await pessoa('f', 'Pessoa F Ficticia'); // terceiro com ausência
    await rh(refs.a, true);
    await rh(refs.b, false);
    // a carga inicial cobre toda a janela; a última coleta concluída é agora (como nos outros testes do worklog)
    await dono.query(
      `INSERT INTO ${S.bm}.ctl_coleta (tarefa, iniciado_em, finalizado_em, status, versao_coletor, parametros)
       VALUES ('apontamento', now() - interval '2 minutes', now() - interval '1 minute', 'sucesso', $1, '{"tipo":"carga_inicial","inicio_carga":"2000-01-01"}'::jsonb),
              ('apontamento', now() - interval '1 minute', now(), 'sucesso', $1, '{"tipo":"incremental"}'::jsonb)`, [VERSAO]);
    const mes = mesPassado();
    for (const dia of diasDoMes(mes).filter(ehUtil)) await fato(dia, JORNADA, refs.a); // A: mês passado inteiro com a jornada cheia
    for (const dia of diasDoMes(mes).filter(ehUtil).slice(0, 3)) await fato(dia, JORNADA, refs.b);
    await fato(antes(29), 3600, refs.c);
    await fato(antes(31), 3600, refs.d);
    await fato(antes(2), 3600, refs.e, { excluido: true });
    await fato(antes(3), 3600, null); // pessoa eliminada a pedido: nunca aparece
    await fato(antes(5), 3600, refs.f);
    await fato(antes(4), 7200, refs.f, { subgrupo: 'ausencia' }).catch(() => undefined); // só vale se o B1 já gravou o subgrupo; senão a FK/CHECK recusa e o caso fica sem a linha
  });

  afterAll(async () => {
    await dono.query(`DELETE FROM ${S.bm}.fato_apontamento WHERE logged_time_id = ANY($1::text[])`, [logged]);
    await dono.query(`DELETE FROM ${S.bm}.fato_apontamento WHERE pessoa_ref = ANY($1::bigint[])`, [refsDaCarga]);
    await dono.query(`DELETE FROM ${S.bm}.ref_pessoa_setor WHERE pessoa_ref = ANY($1::bigint[])`, [[...Object.values(refs), ...refsDaCarga]]);
    await dono.query(`DELETE FROM ${S.bm}.dim_responsavel WHERE responsavel_id = ANY($1::text[])`, [ids]);
    await dono.query(`UPDATE ${S.bm}.ctl_coleta SET tarefa = 'reconciliacao' WHERE versao_coletor = $1`, [VERSAO]);
    await Promise.all([dono, aba, api].map((p) => p.end()));
  });

  it('AB-R4: aparecem o CLT vigente e o terceiro com apontamento nos últimos 30 dias corridos; somem o CLT com vigência fechada, o terceiro há 31 dias, o excluído e quem não tem pessoa_ref', async () => {
    const corpo = await rota();
    const presentes = new Set(corpo.pessoas.map((p) => p.pessoaRef));
    expect(presentes.has(`p${refs.a}`)).toBe(true);
    expect(presentes.has(`p${refs.c}`)).toBe(true);
    expect(presentes.has(`p${refs.f}`)).toBe(true);
    for (const x of [refs.b, refs.d, refs.e]) expect(presentes.has(`p${x}`), x).toBe(false);
    expect(JSON.stringify(corpo)).not.toContain(MARCADOR_NOME); // nomes desligados: "Pessoa n"
  });

  it('a soma por pessoa e dia e a classificação chegam certas: o mês passado do CLT vigente é todo completo, 100 %', async () => {
    const corpo = await rota();
    const a = corpo.pessoas.find((p) => p.pessoaRef === `p${refs.a}`)!;
    const mes = a.meses.find((m) => m.mes === mesPassado())!;
    const uteis = diasDoMes(mesPassado()).filter(ehUtil).length;
    // feriado do calendário da base, se houver, tira o dia dos dias úteis (vira contagem à parte): por isso `<=`
    expect(mes).toMatchObject({ estado: 'fechado', sem: 0, abaixo: 0, acima: 0, pctCompleto: 100 });
    expect(mes.completo).toBe(mes.diasUteisNaConta);
    expect(mes.diasUteisNaConta).toBeLessThanOrEqual(uteis);
    expect(mes.diasUteisNaConta).toBeGreaterThan(0);
    expect(a.meses).toHaveLength(13);
    expect(a.meses.at(-1)!.estado).toBe('em-andamento');
  });

  it('com o nome ligado (e sem rede configurada) o rótulo é o nome da dim_responsavel; a coluna só é lida nesse caso', async () => {
    const corpo = await rota(true);
    expect(corpo.pessoas.find((p) => p.pessoaRef === `p${refs.a}`)!.rotulo).toBe(MARCADOR_NOME);
  });

  it('AB-R2: o papel da aba lê as colunas da regularidade; o dspd_api não lê pessoa nem a vigência do RH (42501)', async () => {
    await aba.query(`SELECT f.pessoa_ref, f.data_apontamento, sum(f.segundos), bool_or(f.subgrupo_codigo = 'ausencia') FROM ${S.bm}.fato_apontamento f WHERE f.excluido_em IS NULL GROUP BY 1, 2 LIMIT 1`);
    await aba.query(`SELECT pessoa_ref, bool_or(vigente_ate IS NULL) FROM ${S.bm}.ref_pessoa_setor GROUP BY pessoa_ref LIMIT 1`);
    await aba.query(`SELECT min(parametros ->> 'inicio_carga') FROM ${S.bm}.ctl_coleta WHERE tarefa = 'apontamento'`);
    for (const sql of [
      `SELECT pessoa_ref FROM ${S.bm}.fato_apontamento LIMIT 1`,
      `SELECT pessoa_ref FROM ${S.bm}.ref_pessoa_setor LIMIT 1`,
      `SELECT responsavel_nome FROM ${S.bm}.dim_responsavel LIMIT 1`,
    ]) {
      const erro = await api.query(sql).then(() => undefined, (e: unknown) => e as { code?: string });
      expect(erro?.code, sql).toBe('42501');
    }
  });

  it('desempenho (ADR 0003, A1): 84 pessoas e 13 meses com o SQL de verdade; p95 da rota abaixo de 300 ms', async () => {
    const bulk = Array.from({ length: 84 }, (_, i) => String(FAIXA + 5000 + i));
    const refsBulk = (await dono.query<{ pessoa_ref: string }>(
      `INSERT INTO ${S.bm}.dim_responsavel (responsavel_id, responsavel_nome, atualizado_em) SELECT x, 'Pessoa Carga Ficticia', now() FROM unnest($1::text[]) x RETURNING pessoa_ref`, [bulk])).rows.map((r) => r.pessoa_ref);
    ids.push(...bulk);
    refsDaCarga.push(...refsBulk);
    await dono.query(`INSERT INTO ${S.bm}.ref_pessoa_setor (pessoa_ref, centro_custo, vigente_de, incluido_por_versao_id) SELECT unnest($1::bigint[]), '1234', '2020-01-01', 1`, [refsBulk]);
    const inicial = n;
    await dono.query(
      `INSERT INTO ${S.bm}.fato_apontamento (logged_time_id, card_id, data_apontamento, segundos, subgrupo_codigo, flags_qualidade, qtd_palavras, versao_dicionario,
         registro_sha256, pessoa_ref, versoes, atualizado_em, atualizado_por_coleta_id)
       SELECT ($1::bigint + row_number() OVER ())::text, $2, g::date, 28800 + (p % 5) * 900, 'desenvolvimento', 0, 5, 'dic-teste', decode(repeat('d', 64), 'hex'), p, 1, now(), $3
       FROM unnest($4::bigint[]) p, generate_series(($5::date - 390), $5::date - 1, interval '1 day') g
       WHERE extract(isodow FROM g) < 6`,
      [String(FAIXA + 100_000 + inicial), String(FAIXA + 1), coleta, refsBulk, hoje]);
    const app = await buildApp({ db: api, S, agora: () => new Date(), nivelLog: 'silent', apontamento: { pool: aba, nomesReais: false, regularidade: true } });
    const tempos: number[] = [];
    let tamanho = 0;
    for (let i = 0; i < 21; i++) {
      const t0 = performance.now();
      const r = await app.inject({ method: 'GET', url: '/api/apontamento/regularidade', headers: { host: 'localhost:3000' } });
      tempos.push(performance.now() - t0);
      expect(r.statusCode).toBe(200);
      tamanho = r.body.length;
    }
    await app.close();
    const frio = tempos[0]!;
    const resto = tempos.slice(1).sort((x, y) => x - y);
    const p95 = resto[Math.ceil(resto.length * 0.95) - 1]!;
    process.stderr.write(`regularidade B3 (pg): 84 pessoas x 13 meses; frio ${frio.toFixed(0)} ms; p95 ${p95.toFixed(0)} ms (n=${resto.length}); corpo ${tamanho} bytes\n`);
    expect(p95).toBeLessThan(300);
  });
});
