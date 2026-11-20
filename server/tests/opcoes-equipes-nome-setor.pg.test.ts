import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { lerTimesAtivos, lerTimesOpcoes } from '../src/modulos/referencia/repositorio.js';
import { opcoesFiltro } from '../src/modulos/referencia/servico.js';
import { montarEsquemas, prefixoDeTeste } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import { criarPool, urlDoPapel } from '../src/plataforma/db/pool.js';
import { poolDe, url } from './pg/ctx.js';

const d = describe.skipIf(!url);

// E2.269/E2.274: a consulta real de `lerTimesOpcoes` (ref_time + ref_time_workflow + ref_workflow) e o setor pelo ref_dominio, lidos pelo papel `dspd_api`.
// Nomes inventados. Cada tabela recebe só linhas deste teste, no schema de prefixo próprio.
const Q_SIST = '23', Q_PLAT = '27', Q_SEM_SETOR = '95003';
const AGORA = new Date('2026-11-19T12:00:00-03:00');

d('opcoes.equipes do fluxo contra PostgreSQL (E2.274)', () => {
  const P = prefixoDeTeste(), E = montarEsquemas(P);
  let dono: pg.Pool, api: pg.Pool, rastro = '';

  const time = (id: number, nome: string, ativo = true, ate: string | null = null): Promise<unknown> =>
    dono.query(`INSERT INTO ${E.bm}.ref_time (time_id, vigente_de, vigente_ate, nome, ativo, motivo, versao_id, registrado_por) VALUES ($1, '2020-01-01', $2, $3, $4, ${rastro})`, [id, ate, nome, ativo]);
  const liga = (wf: string, timeId: number | null, quadro: string, ate: string | null = null, situacao = 'time'): Promise<unknown> =>
    dono.query(
      `INSERT INTO ${E.bm}.ref_time_workflow (workflow_id, vigente_de, vigente_ate, quadro_id, time_id, situacao, motivo_fora, motivo, versao_id, registrado_por)
       VALUES ($1, '2020-01-01', $2, $3, $4, $5, ${situacao === 'fora' ? `'fora_de_todo_calculo'` : 'NULL'}, ${rastro})`, [wf, ate, quadro, timeId, situacao]);
  const workflow = (quadro: string, wf: string, nome: string, ate: string | null = null, habilitado: boolean | null = null, de = '2020-01-01'): Promise<unknown> =>
    dono.query(`INSERT INTO ${E.bm}.ref_workflow (quadro_id, workflow_id, vigente_de, vigente_ate, nome, tipo_api, nivel, habilitado) VALUES ($1, $2, $6, $3, $4, 0, 'story', $5)`, [quadro, wf, ate, nome, habilitado, de]);

  beforeAll(async () => {
    await migrar(url!, { prefixo: P });
    dono = poolDe();
    api = criarPool(urlDoPapel(url!, 'dspd_api', process.env.DSPD_PWD_API ?? 'api_dev'), { max: 2 });
    const versao = (await dono.query<{ versao_id: string }>(
      `INSERT INTO ${E.core}.ref_versao_criterio (vigente_desde, dominio, descricao, motivo, referencia, registrado_em)
       VALUES ('2020-01-01', 'businessmap', 'teste 274', 'teste 274', 'teste-274', now()) RETURNING versao_id`)).rows[0]!.versao_id;
    rastro = `'carga_inicial', ${versao}, 'teste'`;
    // Restrições de ref_time_workflow (0018): (situacao = 'time') = (time_id não nulo) e (situacao = 'fora') = (motivo_fora não nulo); logo o workflow "fora" nasce sem time.
    // 1: provisório "Workflow N" com workflow nomeado, quadro com setor; 2: nome próprio (rótulo = nome mesmo com workflow de outro nome);
    // 3: provisório sem ligação; 4: provisório ligado, mas o workflow está fechado (vigente_ate); 5: provisório sem time ligado, com o workflow 95205 do mesmo quadro registrado como "fora" (não é quadro de time);
    // 6: inativo; 7: vigência fechada; 8: provisório em quadro fora do dicionário de setor; 9: provisório ligado a 2 workflows (escolhe o de menor id, sem duplicar).
    await time(95101, 'Workflow 95101'); await liga('95201', 95101, Q_SIST); await workflow(Q_SIST, '95201', ' Time Alfa ');
    await time(95102, 'Arquitetura Teste'); await liga('95202', 95102, Q_PLAT); await workflow(Q_PLAT, '95202', 'Nome de Workflow Que Nao Vale');
    await time(95103, 'Workflow 95103');
    await time(95104, 'Workflow 95104'); await liga('95204', 95104, Q_SIST); await workflow(Q_SIST, '95204', 'Workflow Fechado', '2025-01-01');
    await time(95105, 'Workflow 95105'); await liga('95205', null, Q_SIST, null, 'fora'); await workflow(Q_SIST, '95205', 'Fora De Time');
    await time(95106, 'Workflow 95106', false); await liga('95206', 95106, Q_SIST); await workflow(Q_SIST, '95206', 'Inativo');
    await time(95107, 'Workflow 95107', true, '2025-06-01');
    await time(95108, 'Workflow 95108'); await liga('95208', 95108, Q_SEM_SETOR); await workflow(Q_SEM_SETOR, '95208', 'Time Gama');
    await time(95109, 'Workflow 95109'); await liga('95209', 95109, Q_PLAT); await liga('95210', 95109, Q_PLAT);
    await workflow(Q_PLAT, '95209', 'Time Delta'); await workflow(Q_PLAT, '95210', 'Time Zeta');
    // E2.389: 10 (workflow habilitado, fica), 11 (desabilitado, fora), 12 (habilitado = nulo, ainda não lido: fica), 13 (desabilitado hoje, mas a vigência
    // anterior habilitada continua na base: histórico intacto), 14 (dois workflows, um desabilitado e outro habilitado: fica com o habilitado).
    await time(95110, 'Time Habilitado'); await liga('95220', 95110, Q_SIST); await workflow(Q_SIST, '95220', 'Wf Habilitado', null, true);
    await time(95111, 'Time Desabilitado'); await liga('95221', 95111, Q_SIST); await workflow(Q_SIST, '95221', 'Wf Desabilitado', null, false);
    await time(95112, 'Time Nao Lido'); await liga('95222', 95112, Q_SIST); await workflow(Q_SIST, '95222', 'Wf Nao Lido', null, null);
    await time(95113, 'Time Reabilitado Historico'); await liga('95223', 95113, Q_SIST);
    await workflow(Q_SIST, '95223', 'Wf Historico', '2026-06-01', true); await workflow(Q_SIST, '95223', 'Wf Historico', null, false, '2026-06-01');
    await time(95114, 'Time Dois Workflows'); await liga('95224', 95114, Q_SIST); await liga('95225', 95114, Q_SIST);
    await workflow(Q_SIST, '95224', 'Wf Dois A', null, false); await workflow(Q_SIST, '95225', 'Wf Dois B', null, true);
    for (const [codigo, rotulo, ordem] of [[Q_SIST, 'Sistemas Corporativos', 0], [Q_PLAT, 'Plataformas', 1]] as const)
      await dono.query(`INSERT INTO ${E.bm}.ref_dominio (campo, codigo, vigente_de, rotulo, ordem) VALUES ('setor_quadro', $1, '2020-01-01', $2, $3)`, [codigo, rotulo, ordem]);
  }, 120_000);
  afterAll(async () => {
    await api.end();
    for (const e of [E.bm, E.ac, E.core]) await dono.query(`DROP SCHEMA IF EXISTS ${e} CASCADE`);
    await dono.end();
  });

  it('rótulo: o provisório "Workflow N" vira o nome do workflow vigente (aparado); nome próprio fica; sem ligação válida o nome segue', async () => {
    const r = new Map((await lerTimesOpcoes(api, E)).map((x) => [x.nome, x]));
    expect(r.get('Workflow 95101')).toEqual({ nome: 'Workflow 95101', rotulo: 'Time Alfa', quadroId: Q_SIST });
    expect(r.get('Arquitetura Teste')).toEqual({ nome: 'Arquitetura Teste', rotulo: 'Arquitetura Teste', quadroId: Q_PLAT });
    expect(r.get('Workflow 95103')).toEqual({ nome: 'Workflow 95103', rotulo: 'Workflow 95103', quadroId: null });
    expect(r.get('Workflow 95104')).toMatchObject({ rotulo: 'Workflow 95104' }); // workflow fechado não nomeia
    expect(r.get('Workflow 95105')).toEqual({ nome: 'Workflow 95105', rotulo: 'Workflow 95105', quadroId: null }); // situação "fora" não liga quadro
    expect(r.get('Workflow 95108')).toEqual({ nome: 'Workflow 95108', rotulo: 'Time Gama', quadroId: Q_SEM_SETOR });
  });

  it('só times ativos e vigentes; um time com dois workflows vira uma linha (o de menor workflow_id)', async () => {
    const lidos = await lerTimesOpcoes(api, E);
    const nomes = lidos.map((x) => x.nome);
    expect(nomes).not.toContain('Workflow 95106');
    expect(nomes).not.toContain('Workflow 95107');
    expect(nomes.filter((n) => n === 'Workflow 95109')).toHaveLength(1);
    expect(lidos.find((x) => x.nome === 'Workflow 95109')?.rotulo).toBe('Time Delta');
    expect(new Set(nomes).size).toBe(nomes.length);
  });

  it('opcoesFiltro de ponta a ponta: o id continua o slug do ref_time.nome (casa com dim_card.equipe), o setorId vem do quadro e quadro fora do dicionário não ganha setor', async () => {
    const o = await opcoesFiltro(api, 'businessmap', AGORA, E, { times: true }) as { equipes: { id: string; nome: string; setorId?: string }[] };
    const por = new Map(o.equipes.map((e) => [e.id, e]));
    expect(por.get('workflow-95101')).toEqual({ id: 'workflow-95101', nome: 'Time Alfa', setorId: 'sistemas-corporativos' });
    expect(por.get('arquitetura-teste')).toEqual({ id: 'arquitetura-teste', nome: 'Arquitetura Teste', setorId: 'plataformas' });
    expect(por.get('workflow-95108')).toEqual({ id: 'workflow-95108', nome: 'Time Gama' });
    expect(por.get('workflow-95103')).toEqual({ id: 'workflow-95103', nome: 'Workflow 95103' });
    // Só as equipes do arranjo (workflow-95101 a workflow-95109): o schema migrado traz os 47 times da carga inicial (0019) com nome provisório "Workflow N", que não são deste teste.
    const doArranjo = o.equipes.filter((e) => /^workflow-9510[1-9]$/.test(e.id) || e.nome === 'Arquitetura Teste');
    expect(doArranjo.length).toBeGreaterThanOrEqual(5);
    expect(doArranjo.some((e) => e.nome.startsWith('Workflow') && !['workflow-95103', 'workflow-95104', 'workflow-95105'].includes(e.id))).toBe(false);
  });

  it('E2.389: só times de workflow habilitado (nulo conta como habilitado); desabilitado sai do filtro e o histórico da referência fica intacto', async () => {
    const nomes = (await lerTimesOpcoes(api, E)).map((x) => x.nome);
    expect(nomes).toContain('Time Habilitado');
    expect(nomes).toContain('Time Nao Lido');
    expect(nomes).toContain('Time Dois Workflows');
    expect(nomes).not.toContain('Time Desabilitado');
    expect(nomes).not.toContain('Time Reabilitado Historico');
    const ativos = await lerTimesAtivos(api, E);
    expect(ativos).toContain('Time Habilitado');
    expect(ativos).toContain('Time Nao Lido');
    // E2.396 (A1): lerTimesAtivos alimenta o cálculo e não filtra por habilitado; o time desabilitado segue nela (histórico intacto).
    expect(ativos).toContain('Time Desabilitado');
    expect(ativos).toContain('Time Reabilitado Historico');
    // histórico: a vigência anterior (habilitada) e a atual (desabilitada) seguem gravadas; o time continua em ref_time
    const h = await dono.query<{ habilitado: boolean | null; vigente_ate: string | null }>(
      `SELECT habilitado, vigente_ate FROM ${E.bm}.ref_workflow WHERE quadro_id = $1 AND workflow_id = '95223' ORDER BY vigente_de`, [Q_SIST]);
    expect(h.rows.map((x) => x.habilitado)).toEqual([true, false]);
    expect((await dono.query(`SELECT 1 FROM ${E.bm}.ref_time WHERE nome = 'Time Desabilitado' AND vigente_ate IS NULL`)).rowCount).toBe(1);
  });
});
