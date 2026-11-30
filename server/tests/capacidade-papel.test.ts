import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { montarEsquemas, S_PADRAO } from '../src/plataforma/db/esquemas.js';
import { COLUNAS_API_APONTAMENTO, COLUNAS_API_CAPACIDADE, gerarGrants, PAPEIS, PAPEL_CAPACIDADE, type Catalogo } from '../src/plataforma/db/grants.js';
import { COLUNAS_PESSOA } from '../src/plataforma/db/lgpd.js';
import { criarDublePg } from './duble-pg.js';
import { MIGRACOES } from './migracoes.js';

// Pedido 119, L9 (E1.103, ADR 0020 R12-2 e R12-10): o papel `dspd_api_capacidade` lê só a lista da R12-2 (cortada ao que a rota usa), por coluna, e nada do Acelerato.
// Catálogo lido das migrações, sem banco (o privilégio de verdade se prova com o papel criado pelo DevOps no banco de teste).
const ddlDe = (S: typeof S_PADRAO): string[] => Object.values(MIGRACOES).flatMap((m) => m.ddl(S).up);

function corpoDe(s: string): string[] {
  const corpo = s.slice(s.indexOf('(') + 1, s.lastIndexOf(')'));
  let nivel = 0;
  let atual = '';
  const partes: string[] = [];
  for (const ch of corpo) {
    if (ch === '(') nivel += 1;
    if (ch === ')') nivel -= 1;
    if (ch === ',' && nivel === 0) {
      partes.push(atual);
      atual = '';
    } else atual += ch;
  }
  partes.push(atual);
  return partes.map((p) => p.trim()).filter((p) => !/^(PRIMARY|UNIQUE|CONSTRAINT|FOREIGN|CHECK)\b/i.test(p));
}
const catalogo = (S = S_PADRAO): Catalogo => {
  const cat: Catalogo = { bm: {}, ac: {}, core: {} };
  const chave = new Map<string, keyof Catalogo>([[S.bm, 'bm'], [S.ac, 'ac'], [S.core, 'core']]);
  for (const s of ddlDe(S)) {
    const c = /^CREATE TABLE (\w+)\.(\w+) /.exec(s);
    if (c !== null) cat[chave.get(c[1]!)!][c[2]!] = corpoDe(s).map((p) => /^(\w+)/.exec(p)![1]!);
    const a = /^ALTER TABLE (\w+)\.(\w+) ADD COLUMN (\w+)/.exec(s);
    if (a !== null) cat[chave.get(a[1]!)!][a[2]!]?.push(a[3]!);
  }
  return cat;
};

const grants = gerarGrants(S_PADRAO, catalogo(), { papelCapacidade: true });
const doPapel = grants.filter((g) => g.endsWith(' TO dspd_api_capacidade'));

describe('papel dspd_api_capacidade (R12-2)', () => {
  it('fica fora de PAPEIS até o DevOps criá-lo: a migração não falha por ele e sem a opção não há GRANT do papel', () => {
    expect(PAPEL_CAPACIDADE).toBe('dspd_api_capacidade');
    expect(PAPEIS).not.toContain(PAPEL_CAPACIDADE);
    expect(gerarGrants(S_PADRAO, catalogo()).filter((g) => g.includes(PAPEL_CAPACIDADE))).toEqual([]);
  });
  it('REVOKE geral nos três schemas e USAGE só no BusinessMap e na referência: nenhum acesso ao schema do Acelerato (R12-1)', () => {
    expect(doPapel.filter((g) => g.startsWith('GRANT USAGE'))).toEqual([`GRANT USAGE ON SCHEMA ${S_PADRAO.bm}, ${S_PADRAO.core} TO dspd_api_capacidade`]);
    const revoke = grants.filter((g) => g.startsWith('REVOKE') && g.includes(PAPEL_CAPACIDADE));
    expect(revoke.filter((g) => g.startsWith('REVOKE ALL ON SCHEMA'))).toHaveLength(3);
    expect(revoke.filter((g) => g.startsWith('REVOKE ALL ON ALL TABLES IN SCHEMA'))).toHaveLength(3);
    expect(doPapel.join('\n')).not.toContain(`${S_PADRAO.ac}.`);
  });
  it('só SELECT por coluna, em lista fechada de tabelas: nunca stg_, evt_, *_versao, ctl_coleta_falha nem INSERT, UPDATE ou DELETE', () => {
    const selects = doPapel.filter((g) => !g.startsWith('GRANT USAGE'));
    for (const g of selects) expect(g, g).toMatch(/^GRANT SELECT \([a-z_, ]+\) ON \w+\.\w+ TO dspd_api_capacidade$/);
    expect(selects.map((g) => /ON \w+\.(\w+) TO/.exec(g)![1]).sort()).toEqual([
      'ctl_coleta', 'dim_card', 'dim_card_versao', 'dim_responsavel', 'fato_apontamento', 'ref_calendario', 'ref_calendario_aplicacao', 'ref_capacidade_categoria', 'ref_feriado', 'ref_pessoa_grupo', 'ref_pessoa_setor', 'ref_tipo_card',
    ]);
    // K916-R1a (revisão da R12-2): `dim_card_versao` é a única `*_versao` concedida, e só com três colunas (testada abaixo)
    expect(doPapel.join('\n').replace(/dim_card_versao/g, '')).not.toMatch(/INSERT|UPDATE|DELETE|TRUNCATE|stg_|evt_|_versao|ctl_coleta_falha|cfg_/);
  });
  it('de dim_responsavel só `pessoa_ref` e o nome; nunca `responsavel_id`, `responsaveis`, hash, comentário ou categoria do apontamento', () => {
    expect(doPapel).toContain(`GRANT SELECT (pessoa_ref, responsavel_nome) ON ${S_PADRAO.bm}.dim_responsavel TO dspd_api_capacidade`);
    const colunas = doPapel.filter((g) => g.startsWith('GRANT SELECT')).flatMap((g) => /\(([^)]+)\)/.exec(g)![1]!.split(', '));
    for (const proibida of ['responsavel_id', 'responsaveis', 'logged_time_id', 'registro_sha256', 'user_id', 'comment', 'comentario', 'category_id', 'qtd_palavras', 'versao_dicionario', 'hash_usuario', 'subgrupo_codigo', 'centro_custo'])
      expect(colunas, proibida).not.toContain(proibida);
    // as únicas colunas de pessoa que o papel lê: a chave opaca e o nome (o nome só é lido com o interruptor ligado, R12-3)
    const pessoa = doPapel.filter((g) => g.startsWith('GRANT SELECT')).flatMap((g) => {
      const tabela = /ON \w+\.(\w+) TO/.exec(g)![1]!;
      return /\(([^)]+)\)/.exec(g)![1]!.split(', ').map((c) => `${tabela}.${c}`).filter((id) => COLUNAS_PESSOA.some((p) => p.endsWith(`.${id}`)));
    });
    expect(pessoa.sort()).toEqual(['dim_responsavel.pessoa_ref', 'dim_responsavel.responsavel_nome', 'fato_apontamento.pessoa_ref', 'ref_pessoa_grupo.pessoa_ref', 'ref_pessoa_grupo.pessoa_ref_principal', 'ref_pessoa_setor.pessoa_ref']);
  });
  it('E1.174: ref_tipo_card.nome entra no GRANT por coluna do papel da capacidade; o dspd_api fica com o GRANT de tabela de antes, sem GRANT por coluna novo', () => {
    expect(doPapel).toContain(`GRANT SELECT (tipo_id, nome, categoria, vigente_ate) ON ${S_PADRAO.bm}.ref_tipo_card TO dspd_api_capacidade`);
    expect(COLUNAS_API_CAPACIDADE['bm.ref_tipo_card']).toEqual(['tipo_id', 'nome', 'categoria', 'vigente_ate']);
    const todos = gerarGrants(S_PADRAO, catalogo(), { papelCapacidade: true });
    expect(todos).toContain(`GRANT SELECT ON ${S_PADRAO.bm}.ref_tipo_card TO dspd_api`);
    expect(todos.filter((g) => g.includes('ref_tipo_card') && g.endsWith(' TO dspd_api') && g.includes('('))).toEqual([]);
  });
  it('B-GOV1: o papel lê iniciativa_card_id de fato_apontamento (coluna sem pessoa) e o dspd_api não ganha GRANT por coluna novo em fato_apontamento', () => {
    expect(doPapel).toContain(`GRANT SELECT (card_id, parent_card_id, subtask_id, iniciativa_card_id, data_apontamento, segundos, pessoa_ref, type_id, type_id_alvo, excluido_em) ON ${S_PADRAO.bm}.fato_apontamento TO dspd_api_capacidade`);
    expect(COLUNAS_PESSOA.some((p) => p.endsWith('.iniciativa_card_id'))).toBe(false);
    expect(grants.filter((g) => g.endsWith(' TO dspd_api') && g.includes('fato_apontamento') && g.includes('iniciativa_card_id'))).toEqual([]);
  });
  it('K916-B1 e K916-R1a: o papel lê esforco_declarado de dim_card e, em dim_card_versao, só card_id, vigente_de e esforco_declarado; o dspd_api não lê o Esforço em dim_card', () => {
    expect(COLUNAS_API_CAPACIDADE['bm.dim_card']).toContain('esforco_declarado');
    expect(COLUNAS_PESSOA.some((p) => p.endsWith('.esforco_declarado'))).toBe(false);
    expect(doPapel).toContain(`GRANT SELECT (card_id, vigente_de, esforco_declarado) ON ${S_PADRAO.bm}.dim_card_versao TO dspd_api_capacidade`);
    expect(COLUNAS_API_CAPACIDADE['bm.dim_card_versao']).toEqual(['card_id', 'vigente_de', 'esforco_declarado']);
    // nenhuma coluna de pessoa em dim_card_versao para o papel (`responsaveis` fica de fora)
    expect(COLUNAS_API_CAPACIDADE['bm.dim_card_versao']!.some((c) => COLUNAS_PESSOA.includes(`dspd_bm.dim_card_versao.${c}`))).toBe(false);
    expect(grants.filter((g) => g.includes('esforco_declarado') && g.endsWith(' TO dspd_api'))).toEqual([]);
    expect(grants.filter((g) => g.includes('esforco_declarado')).every((g) => g.endsWith(' TO dspd_api_capacidade'))).toBe(true);
  });
  it('K916-R1a (guarda K-775): nenhuma consulta de capacidade/repositorio.ts que lê esforco_declarado lê pessoa_ref nem responsaveis', () => {
    const fonte = readFileSync(fileURLToPath(new URL('../src/modulos/capacidade/repositorio.ts', import.meta.url)), 'utf8');
    const consultas = [...fonte.matchAll(/`(SELECT[^`]*)`/g)].map((m) => m[1]!);
    const comEsforco = consultas.filter((q) => q.includes('esforco_declarado'));
    expect(comEsforco.length).toBeGreaterThanOrEqual(1);
    for (const q of comEsforco) expect(q, q).not.toMatch(/pessoa_ref|responsaveis|responsavel_nome|dim_responsavel|fato_apontamento/);
  });
  it('E1.190: o papel lê card_pai e finalidade_principal de dim_card (rótulo e elo, sem pessoa); o dspd_api não muda', () => {
    expect(doPapel).toContain(`GRANT SELECT (card_id, tipo, equipe, objetivo_estrategico, card_pai, finalidade_principal, esforco_declarado, titulo) ON ${S_PADRAO.bm}.dim_card TO dspd_api_capacidade`);
    // GV-B3b: o título do card do projeto entra só para a prova real; coluna de texto do card, fora do catálogo de pessoa
    for (const c of ['card_pai', 'finalidade_principal', 'titulo']) expect(COLUNAS_PESSOA.some((p) => p.endsWith(`.dim_card.${c}`))).toBe(false);
    // `titulo` (antes vedado ao papel) só em dim_card, só no papel da capacidade; nenhum outro GRANT por coluna do papel o traz
    const comTitulo = doPapel.filter((g) => g.startsWith('GRANT SELECT') && /\(([^)]*\b)?titulo[,)]/.test(g));
    expect(comTitulo).toEqual([expect.stringContaining(`ON ${S_PADRAO.bm}.dim_card TO dspd_api_capacidade`)]);
  });
  it('toda coluna concedida existe no catálogo das migrações (nome errado não pode ser descartado em silêncio)', () => {
    const cat = catalogo();
    for (const [chave, colunas] of Object.entries(COLUNAS_API_CAPACIDADE)) {
      const [esquema, tabela] = chave.split('.') as ['bm' | 'core', string];
      expect(cat[esquema][tabela], chave).toBeDefined();
      for (const c of colunas) expect(cat[esquema][tabela], `${chave}.${c}`).toContain(c);
    }
  });
  it('o prefixo de teste vai ao nome do schema; tabela ausente do catálogo é pulada', () => {
    const T = montarEsquemas('t_');
    expect(gerarGrants(T, catalogo(T), { papelCapacidade: true }).filter((g) => g.endsWith(PAPEL_CAPACIDADE) && g.includes('ON t_dspd_bm.fato_apontamento'))).toHaveLength(1);
    expect(gerarGrants(S_PADRAO, { bm: {}, ac: {}, core: {} }, { papelCapacidade: true }).filter((g) => /SELECT \(/.test(g) && g.endsWith(PAPEL_CAPACIDADE))).toEqual([]);
  });
  it('tabela presente sem nenhuma das colunas listadas não gera GRANT vazio', () => {
    const cat = catalogo();
    const g = gerarGrants(S_PADRAO, { ...cat, bm: { ...cat.bm, dim_responsavel: ['coluna_nova'] } }, { papelCapacidade: true });
    expect(g.filter((x) => x.endsWith(PAPEL_CAPACIDADE) && x.includes('dim_responsavel'))).toEqual([]);
  });
  it('o dspd_api segue sem coluna de pessoa e a lista da aba Apontamento fica como era (R12-10)', () => {
    const api = grants.filter((g) => g.endsWith(' TO dspd_api'));
    expect(api.join('\n')).not.toMatch(/responsavel_nome|pessoa_ref|ref_pessoa_setor|ref_pessoa_grupo|ref_capacidade_categoria/);
    expect(Object.keys(COLUNAS_API_APONTAMENTO)).toEqual([
      'bm.fato_apontamento', 'bm.dim_card_raiz', 'bm.dim_card', 'bm.ref_dominio', 'bm.dim_responsavel', 'bm.ref_pessoa_setor', 'bm.apt_pessoa_time', 'bm.ref_apontamento_subgrupo',
      'bm.ref_apontamento_termo', 'bm.ref_apontamento_regra_tipo', 'bm.ctl_coleta', 'bm.ctl_apontamento_cobertura', 'core.ref_calendario', 'core.ref_calendario_aplicacao', 'core.ref_feriado',
      'core.ref_versao_criterio', 'core.ref_versao_criterio_metrica',
    ]);
    expect(COLUNAS_API_APONTAMENTO['bm.fato_apontamento']).toEqual(['card_id', 'parent_card_id', 'subtask_id', 'data_apontamento', 'segundos', 'subgrupo_codigo', 'flags_qualidade', 'iniciativa_card_id', 'pessoa_ref', 'type_id', 'excluido_em']);
    // 123 (E1.305, A2): `type_id_alvo` é só da Capacidade; nem o Apontamento nem o dspd_api a leem
    expect(COLUNAS_API_APONTAMENTO['bm.fato_apontamento']).not.toContain('type_id_alvo');
    expect(grants.filter((g) => g.includes('type_id_alvo') && !g.endsWith(' TO dspd_api_capacidade'))).toEqual([]);
  });
});

describe('aplicarGrants concede ao papel só onde ele existe', () => {
  it.each([true, false])('papel existente = %s', async (existe) => {
    const { aplicarGrants } = await import('../src/plataforma/db/migrar.js');
    const { cliente, chamadas } = criarDublePg((c) => {
      if (c.texto.startsWith('SELECT to_regnamespace')) return [{ ok: true }];
      if (c.texto.startsWith('SELECT to_regrole')) return [{ ok: existe }];
      if (c.texto.startsWith('SELECT n.nspname')) return [{ esquema: S_PADRAO.bm, tabela: 'fato_apontamento', colunas: ['card_id', 'segundos', 'pessoa_ref'] }];
      return [];
    });
    await aplicarGrants(cliente, S_PADRAO);
    expect(chamadas.find((c) => c.texto.startsWith('SELECT to_regrole'))!.valores).toEqual(['dspd_api_capacidade']);
    expect(chamadas.some((c) => c.texto.includes('TO dspd_api_capacidade'))).toBe(existe);
  });
});

// E1.255 (A3 da segurança, CLAUDE.md): a API do projeto (dspd_api) não lê coluna de pessoa; só o papel próprio lê pessoa_ref e o nome.
describe('dspd_api sem coluna de pessoa com o papel da capacidade (E1.255)', () => {
  it('nenhum GRANT ao dspd_api cita coluna de COLUNAS_PESSOA, e o papel próprio continua lendo pessoa_ref', () => {
    const daApi = grants.filter((g) => g.endsWith(' TO dspd_api'));
    expect(daApi.length).toBeGreaterThan(0);
    const colunasPessoa = new Set(COLUNAS_PESSOA.map((p) => p.split('.').pop()!));
    for (const g of daApi) {
      const lista = /^GRANT SELECT \(([^)]+)\)/.exec(g)?.[1]?.split(', ') ?? [];
      for (const c of lista) expect(colunasPessoa.has(c), g).toBe(false);
    }
    expect(grants.some((g) => g.endsWith(` TO ${PAPEL_CAPACIDADE}`) && g.includes('pessoa_ref'))).toBe(true);
  });
});
