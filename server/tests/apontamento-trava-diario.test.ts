import { respostaApontamentoSchema } from '@metricas-dspd/contratos';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { S_PADRAO } from '../src/plataforma/db/esquemas.js';
import { COLUNAS_API_APONTAMENTO, gerarGrants, PAPEIS, type Catalogo } from '../src/plataforma/db/grants.js';
import { COLUNAS_PESSOA } from '../src/plataforma/db/lgpd.js';
import { criarDublePg, type Chamada, type Resposta } from './duble-pg.js';

// K-627 B1 (E1.490): travas do mapa diário por pessoa (AP-DIARIO), decisão do dono de 2026-11-27 (exceção da visão diária no CLAUDE.md, ADR 0020 R11).
// Só testes, nenhum comportamento muda: nome real só por configuração, nada de ranking, meta, média ou posição no `diario`, ordem neutra (nunca por total),
// só a rota da aba expõe o bloco e o nome, nenhum valor da consulta do mapa no log, e o GRANT por coluna de quem lê o dado de pessoa e dia.

const NOME_ANA = 'PESSOA-FICTICIA-ANA-627';
const NOME_MARIA = 'PESSOA-FICTICIA-MARIA-627';
const NOME_ZETA = 'PESSOA-FICTICIA-ZETA-627';
const AGORA = new Date('2026-11-02T15:00:00Z');
const JANELA = 'de=2026-10-01&ate=2026-10-31&diarioDe=2026-10-05&diarioAte=2026-10-11';

type Linha = { data: string; segundos: number; subgrupo: string; flags: number; em_subtarefa: boolean; pessoa_ref: string | null; projeto_id: string | null; projeto_titulo: string | null; fora: boolean; tipo: string | null; type_id: string | null; equipe: string | null; quadro_id: string | null };
const linha = (pessoa_ref: string, data: string, segundos: number): Linha => ({
  data, segundos, subgrupo: 'desenvolvimento', flags: 0, em_subtarefa: false, pessoa_ref, projeto_id: '900', projeto_titulo: 'Projeto Alfa', fora: false, tipo: 'Melhoria', type_id: '12', equipe: null, quadro_id: null,
});
/** Totais no mapa: p1 (Zeta) 24 h, p2 (Ana) 2 h, p3 (Maria) 8 h. A ordem por total seria p1, p3, p2; a alfabética, p2, p3, p1; a numérica, p1, p2, p3. */
const LINHAS: Linha[] = [
  linha('1', '2026-10-05', 28800), linha('1', '2026-10-06', 28800), linha('1', '2026-10-07', 28800),
  linha('2', '2026-10-05', 7200),
  linha('3', '2026-10-06', 28800),
];
const NOMES = { '1': NOME_ZETA, '2': NOME_ANA, '3': NOME_MARIA };

function banco() {
  const responder = (c: Chamada): Resposta => {
    const t = c.texto;
    if (t.includes('apt_pessoa_time')) return ['1', '2', '3'].map((pessoa_ref) => ({ pessoa_ref }));
    if (t.includes('ref_versao_criterio')) return [{ versao_id: '5', vigente_desde: '2026-11-01', descricao: 'Dicionário de subgrupo v1', familia: 'dicionario' }];
    if (t.includes('ctl_apontamento_cobertura')) return [];
    if (t.includes('SELECT DISTINCT equipe FROM dspd_bm.dim_card')) return [];
    if (t.includes('FROM dspd_bm.ref_dominio')) return [];
    if (t.includes('fato_apontamento h')) return LINHAS.map(({ tipo, type_id }) => ({ tipo, type_id }));
    if (t.includes('FROM dspd_bm.fato_apontamento f')) return LINHAS;
    if (t.includes('min(data_apontamento)')) return [{ inicio: '2026-01-05', fim: '2026-10-30' }];
    if (t.includes('responsavel_nome')) return Object.entries(NOMES).map(([pessoa_ref, responsavel_nome]) => ({ pessoa_ref, responsavel_nome }));
    if (t.includes('FROM dspd_bm.ref_apontamento_subgrupo')) return [{ codigo: 'desenvolvimento', rotulo: 'Desenvolvimento' }];
    if (t.includes('ref_calendario_aplicacao')) return [];
    if (t.includes('FROM dspd_core.ref_feriado WHERE')) return [];
    if (t.includes('FROM dspd_bm.ctl_coleta')) return [{ coleta_id: '7', status: 'sucesso', iniciado_em: new Date('2026-11-02T09:00:00Z'), finalizado_em: new Date('2026-11-02T09:10:00Z') }];
    return [];
  };
  return criarDublePg(responder);
}

async function montar(nomesReais: boolean) {
  const db = banco();
  const logs: string[] = [];
  const app = await buildApp({
    db: db.pool, agora: () => AGORA, nivelLog: 'info', destinoLog: { write: (m) => { logs.push(m); } },
    apontamento: { pool: db.pool, nomesReais },
  });
  return { app, db, logs };
}
const pedir = (app: Awaited<ReturnType<typeof montar>>['app'], url = `/api/apontamento?${JANELA}`) =>
  app.inject({ method: 'GET', url, headers: { host: 'localhost:3000' } });

type Diario = ReturnType<typeof respostaApontamentoSchema.parse>['diario'];
async function diarioDe(nomesReais: boolean): Promise<{ corpo: ReturnType<typeof respostaApontamentoSchema.parse>; bruto: string; logs: string[] }> {
  const { app, logs } = await montar(nomesReais);
  const r = await pedir(app);
  expect(r.statusCode).toBe(200);
  const corpo = respostaApontamentoSchema.parse(r.json());
  await app.close();
  return { corpo, bruto: r.body, logs };
}

const CHAVES_PROIBIDAS = /^(meta|metas|media|medias|mediana|posicao|posicoes|classe|classes|ranking|rank|nota|pontos|score|percentual|pct|comparacao|desempenho|produtividade|nome|rotulo)$/i;
function chavesDe(v: unknown, caminho = ''): string[] {
  if (Array.isArray(v)) return v.flatMap((x, i) => chavesDe(x, `${caminho}[${i}]`));
  if (typeof v !== 'object' || v === null) return [];
  return Object.entries(v).flatMap(([k, x]) => [`${caminho}.${k}`, ...chavesDe(x, `${caminho}.${k}`)]);
}

describe('K-627 B1: o bloco `diario` não tem ranking, meta, média, posição nem classe', () => {
  it('a resposta traz o mapa com pessoa, soma e células, e nenhuma chave de avaliação (nem com o nome real ligado)', async () => {
    for (const nomesReais of [false, true]) {
      const { corpo } = await diarioDe(nomesReais);
      expect(corpo.diario.linhas.length).toBe(3); // guarda de resposta vazia
      const chaves = chavesDe(corpo.diario);
      expect(chaves.filter((c) => chaveProibida(c))).toEqual([]);
      for (const l of corpo.diario.linhas) expect(Object.keys(l).sort()).toEqual(['celulas', 'pessoaRef', 'segundos']);
      for (const c of corpo.diario.linhas[0]!.celulas) expect(Object.keys(c).sort()).toEqual(['atipico', 'data', 'faixa', 'segundos']);
    }
  });
  const chaveProibida = (caminho: string): boolean => CHAVES_PROIBIDAS.test(caminho.split('.').pop()!.replace(/\[\d+\]$/, ''));

  it.each(['meta', 'media', 'posicao', 'classe', 'ranking'])('o contrato recusa a chave `%s` no mapa, na linha da pessoa e na célula do dia', async (chave) => {
    const { corpo } = await diarioDe(false);
    const base = JSON.parse(JSON.stringify(corpo)) as Record<string, unknown> & { diario: Diario };
    expect(respostaApontamentoSchema.safeParse(base).success).toBe(true);
    const noMapa = JSON.parse(JSON.stringify(base)) as typeof base;
    (noMapa.diario as Record<string, unknown>)[chave] = 1;
    const naLinha = JSON.parse(JSON.stringify(base)) as typeof base;
    (naLinha.diario.linhas[0] as Record<string, unknown>)[chave] = 1;
    const naCelula = JSON.parse(JSON.stringify(base)) as typeof base;
    (naCelula.diario.linhas[0]!.celulas[0] as Record<string, unknown>)[chave] = 1;
    for (const v of [noMapa, naLinha, naCelula]) expect(respostaApontamentoSchema.safeParse(v).success).toBe(false);
  });

  it('a linha da pessoa no mapa não carrega nome nem rótulo, mesmo com o nome real ligado: o nome só sai em `opcoes.pessoas[].rotulo`', async () => {
    const { corpo, bruto } = await diarioDe(true);
    expect(corpo.nomesReais).toBe(true);
    expect(JSON.stringify(corpo.diario)).not.toMatch(/PESSOA-FICTICIA/);
    for (const nome of [NOME_ANA, NOME_MARIA, NOME_ZETA]) expect(bruto.split(nome)).toHaveLength(2); // exatamente uma ocorrência, na lista de opções
    expect(corpo.opcoes.pessoas.map((p) => p.rotulo).sort()).toEqual([NOME_ANA, NOME_MARIA, NOME_ZETA]);
  });
});

describe('K-627 B1: ordem neutra do mapa (nunca por total)', () => {
  it('nomes desligados: pela ordem numérica de `pessoaRef`, mesmo com a pessoa p1 somando mais que as outras', async () => {
    const { corpo } = await diarioDe(false);
    expect(corpo.diario.linhas.map((l) => l.pessoaRef)).toEqual(['p1', 'p2', 'p3']);
    const totais = corpo.diario.linhas.map((l) => l.segundos);
    expect(totais).toEqual([86400, 7200, 28800]); // ordem por total (p1, p3, p2) seria outra
  });
  it('nomes ligados: alfabética pelo nome, e não pela soma de horas nem pelo número', async () => {
    const { corpo } = await diarioDe(true);
    expect(corpo.diario.linhas.map((l) => l.pessoaRef)).toEqual(['p2', 'p3', 'p1']);
    expect(corpo.opcoes.pessoas.map((p) => p.pessoaRef)).toEqual(['p2', 'p3', 'p1']);
  });
  it('a consulta não aceita parâmetro de ordem nem de limite do mapa (consulta estrita, 400 sem consulta ao banco)', async () => {
    const { app, db } = await montar(false);
    for (const extra of ['ordem=total', 'ordenar=total', 'ordenarPor=segundos', 'top=3', 'limite=3', 'ranking=1', 'meta=8', 'posicao=1']) {
      const r = await pedir(app, `/api/apontamento?${JANELA}&${extra}`);
      expect(r.statusCode, extra).toBe(400);
    }
    expect(db.chamadas).toHaveLength(0);
    await app.close();
  });
});

describe('K-627 B1: nome real só por configuração', () => {
  it('sem o interruptor (padrão da rota), o mapa e as opções só têm "Pessoa n", e o banco nem recebe consulta ao nome', async () => {
    const { app, db } = await montar(false);
    const r = await pedir(app);
    const corpo = respostaApontamentoSchema.parse(r.json());
    expect(corpo.nomesReais).toBe(false);
    expect(corpo.opcoes.pessoas.map((p) => p.rotulo).sort()).toEqual(['Pessoa 1', 'Pessoa 2', 'Pessoa 3']);
    for (const n of [NOME_ANA, NOME_MARIA, NOME_ZETA]) expect(r.body).not.toContain(n);
    expect(db.chamadas.map((c) => c.texto).join('\n')).not.toMatch(/responsavel_nome|responsavel_id/);
    await app.close();
  });
  it('com o interruptor, a única consulta ao nome lê só `pessoa_ref` e `responsavel_nome` de `dim_responsavel`, por parâmetro', async () => {
    const { app, db } = await montar(true);
    await pedir(app);
    const deNome = db.chamadas.filter((c) => c.texto.includes('responsavel_nome'));
    expect(deNome).toHaveLength(1);
    expect(deNome[0]!.texto.replace(/\s+/g, ' ')).toMatch(/^SELECT pessoa_ref, responsavel_nome FROM dspd_bm\.dim_responsavel WHERE pessoa_ref = ANY\(\$1::bigint\[\]\)$/);
    expect(JSON.stringify(deNome[0]!.valores)).not.toMatch(/PESSOA-FICTICIA/);
    expect(db.chamadas.map((c) => c.texto).join('\n')).not.toMatch(/responsavel_id|logged_time_id|SELECT\s+\*/i);
    await app.close();
  });
});

describe('K-627 B1: só a rota da aba expõe o mapa diário e o nome', () => {
  it('nenhuma outra rota do OpenAPI cita o mapa (janela do mapa, limite atípico), pessoaRef, nome nem responsável; a regularidade só tem o `pessoaRef`', async () => {
    const { app } = await montar(false);
    await app.ready();
    const doc = app.swagger() as { paths: Record<string, unknown> };
    const caminhos = Object.keys(doc.paths);
    expect(caminhos.length).toBeGreaterThanOrEqual(10); // guarda de suíte vazia
    expect(JSON.stringify(doc.paths['/api/apontamento'])).toMatch(/diarioDe/);
    for (const c of caminhos.filter((x) => x !== '/api/apontamento'))
      expect(JSON.stringify(doc.paths[c]), c).not.toMatch(/diarioDe|diarioAte|limiteAtipico|responsavel|user_?id|realname/i);
    for (const c of caminhos.filter((x) => x !== '/api/apontamento' && x !== '/api/apontamento/regularidade'))
      expect(JSON.stringify(doc.paths[c]), c).not.toMatch(/pessoaRef/i);
    await app.close();
  });
});

describe('K-627 B1: nenhum valor da consulta do mapa vai ao log', () => {
  it('janela do mapa, filtro de pessoa e nome ficam fora do log, com o nome ligado e no erro do banco', async () => {
    const { app, logs } = await montar(true);
    await pedir(app, `/api/apontamento?${JANELA}&pessoa=p1,p2`);
    await pedir(app, `/api/apontamento?${JANELA}&diarioAte=2026-09-01`); // fim antes do início: 400
    await app.close();
    const todos = logs.join('\n');
    expect(todos).toContain('GET /api/apontamento');
    expect(todos).not.toMatch(/diarioDe|diarioAte|2026-10-05|2026-10-11|pessoa=|PESSOA-FICTICIA|"p1"|Pessoa 1/);
  });
});

// Grants: o dado de pessoa e dia só chega ao papel da aba (e ao coletor, que escreve). Catálogo mínimo, só com as duas tabelas do mapa; o catálogo das
// migrações é provado em `apontamento-papel.test.ts` e o privilégio de verdade em `grants-api-colunas.pg.test.ts`.
const catalogoMinimo = (): Catalogo => ({
  bm: {
    fato_apontamento: ['logged_time_id', 'card_id', 'parent_card_id', 'subtask_id', 'data_apontamento', 'segundos', 'subgrupo_codigo', 'flags_qualidade', 'iniciativa_card_id', 'pessoa_ref', 'type_id', 'excluido_em', 'registro_sha256'],
    dim_responsavel: ['responsavel_id', 'pessoa_ref', 'responsavel_nome', 'responsavel_email'],
  },
  ac: {}, core: {},
});
const grants = gerarGrants(S_PADRAO, catalogoMinimo());
const TABELAS_DO_MAPA = [`${S_PADRAO.bm}.fato_apontamento`, `${S_PADRAO.bm}.dim_responsavel`];
const aoPapel = (papel: string): string[] => grants.filter((g) => g.endsWith(` TO ${papel}`) && !g.startsWith('REVOKE'));
const doMapa = (g: string): boolean => TABELAS_DO_MAPA.some((t) => g.includes(` ON ${t} `));

describe('K-627 B1: GRANT por coluna do dado de pessoa e dia', () => {
  it('só o papel da aba e o coletor (que escreve) tocam as tabelas do mapa; nenhum outro papel recebe privilégio nelas', () => {
    expect(PAPEIS).toContain('dspd_api_apontamento'); // guarda: o papel existe
    const comAcesso = PAPEIS.filter((p) => aoPapel(p).some(doMapa));
    expect(comAcesso.sort()).toEqual(['dspd_api_apontamento', 'dspd_coletor']);
    for (const p of PAPEIS.filter((x) => !comAcesso.includes(x))) expect(aoPapel(p).filter(doMapa), p).toEqual([]);
  });
  it('o dspd_api não lê coluna de pessoa em tabela nenhuma, nem a do mapa', () => {
    const api = aoPapel('dspd_api').join('\n');
    expect(api).not.toMatch(/fato_apontamento|dim_responsavel|pessoa_ref|responsavel_nome/);
    expect(COLUNAS_PESSOA.length).toBeGreaterThan(0); // guarda: o catálogo LGPD não está vazio
  });
  it('o papel da aba lê o mapa só por SELECT de colunas listadas: nunca INSERT, UPDATE, DELETE, ALL nem tabela inteira', () => {
    const doPapel = aoPapel('dspd_api_apontamento').filter(doMapa);
    expect(doPapel).toHaveLength(2);
    for (const g of doPapel) expect(g, g).toMatch(/^GRANT SELECT \([a-z_, ]+\) ON /);
    const [fato, resp] = [doPapel.find((g) => g.includes('fato_apontamento'))!, doPapel.find((g) => g.includes('dim_responsavel'))!];
    expect(fato).toContain('pessoa_ref');
    expect(fato).toContain('data_apontamento');
    expect(fato).toContain('segundos');
    for (const proibida of ['logged_time_id', 'registro_sha256']) expect(fato, proibida).not.toContain(proibida);
    expect(/\(([^)]+)\)/.exec(resp)![1]!.split(', ')).toEqual(['pessoa_ref', 'responsavel_nome']);
  });
  it('a lista fechada do papel da aba não ganhou coluna de pessoa além de `pessoa_ref` e do nome, nem coluna de dia ou de hora fora do fato', () => {
    const pessoa = (id: string): boolean => COLUNAS_PESSOA.some((p) => p.endsWith(`.${id}`));
    const concedidas = Object.entries(COLUNAS_API_APONTAMENTO).flatMap(([tabela, cols]) => cols.map((c) => `${tabela}.${c}`));
    const dePessoa = concedidas.filter((id) => pessoa(id.replace(/^(bm|core)\./, '')) || /responsavel|nome|email|user_?id/.test(id.split('.').pop()!));
    // `pessoa_ref` é a chave opaca (também na lista do time e na do RH, sem nome); o nome real é só `dim_responsavel.responsavel_nome`
    expect(dePessoa.sort()).toEqual(['bm.apt_pessoa_time.pessoa_ref', 'bm.dim_responsavel.pessoa_ref', 'bm.dim_responsavel.responsavel_nome', 'bm.fato_apontamento.pessoa_ref', 'bm.ref_pessoa_setor.pessoa_ref']);
    expect(concedidas.filter((id) => /data_apontamento|segundos/.test(id))).toEqual(['bm.fato_apontamento.data_apontamento', 'bm.fato_apontamento.segundos']);
  });
});
