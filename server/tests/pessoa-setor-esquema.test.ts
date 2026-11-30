import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { montarEsquemas, S_PADRAO } from '../src/plataforma/db/esquemas.js';
import { COLUNAS_API_APONTAMENTO, COLUNAS_API_CAPACIDADE, gerarGrants, TABELAS_FORA_DA_API, type Catalogo } from '../src/plataforma/db/grants.js';
import { COLUNAS_PESSOA, violaLgpd } from '../src/plataforma/db/lgpd.js';
import { MIGRACOES } from './migracoes.js';

// Pedido 113 (K-600 L2; M2.1 a M2.5 do modelo de ameaças `docs/security/113-setor-da-pessoa-ameacas.md`): análise estática da tabela `ref_pessoa_setor`, dos GRANTs e da
// lista LGPD, sem banco. O gatilho, a FK e o privilégio de verdade são provados em `pessoa-setor.pg.test.ts`. Só dados sintéticos: nenhuma lista do RH aqui.
const S = S_PADRAO;
const NOME = '0048_bm_ref_pessoa_setor';
const ddl = MIGRACOES[NOME]!.ddl(S);
const sql = ddl.up.join('\n');
const tabelaSql = ddl.up.find((x) => x.startsWith(`CREATE TABLE ${S.bm}.ref_pessoa_setor `))!;

function nomesDeColuna(s: string): string[] {
  const corpo = s.slice(s.indexOf('(') + 1, s.lastIndexOf(')'));
  let nivel = 0, atual = '';
  const partes: string[] = [];
  for (const ch of corpo) {
    if (ch === '(') nivel += 1;
    if (ch === ')') nivel -= 1;
    if (ch === ',' && nivel === 0) { partes.push(atual); atual = ''; } else atual += ch;
  }
  partes.push(atual);
  return partes.map((p) => p.trim()).filter((p) => !/^(PRIMARY|UNIQUE|CONSTRAINT|FOREIGN|CHECK)\b/i.test(p)).map((p) => /^(\w+)/.exec(p)![1]!);
}
const COLUNAS = ['pessoa_ref', 'centro_custo', 'vigente_de', 'vigente_ate', 'incluido_por_versao_id'];
const catalogo: Catalogo = { bm: { ref_pessoa_setor: nomesDeColuna(tabelaSql), dim_responsavel: ['responsavel_id', 'responsavel_nome', 'atualizado_em', 'pessoa_ref'] }, ac: {}, core: {} };
const grants = gerarGrants(S, catalogo);
const doPapel = (papel: string): string[] => grants.filter((g) => g.endsWith(` TO ${papel}`) && g.includes('.ref_pessoa_setor '));

describe('0048: tabela ref_pessoa_setor (K-600 L2)', () => {
  it('só 5 colunas: chave opaca, centro de custo, vigência e versão de critério; nunca nome, cadastro, setor-rótulo, hash do arquivo nem vínculo (M2.2)', () => {
    expect(nomesDeColuna(tabelaSql)).toEqual(COLUNAS);
    for (const proibida of ['nome', 'cadastro', 'setor', 'hash', 'sha256', 'vinculo', 'clt', 'responsavel_id', 'usuario_bm']) expect(nomesDeColuna(tabelaSql).join(' '), proibida).not.toContain(proibida);
  });
  it('PK (pessoa_ref, vigente_de), uma vigente por pessoa (índice único parcial), centro só dígitos e vigência coerente', () => {
    expect(tabelaSql).toContain('PRIMARY KEY (pessoa_ref, vigente_de)');
    expect(ddl.up).toContain(`CREATE UNIQUE INDEX uq_ref_pessoa_setor_vigente ON ${S.bm}.ref_pessoa_setor (pessoa_ref) WHERE vigente_ate IS NULL`);
    expect(tabelaSql).toContain("centro_custo varchar(10) NOT NULL CHECK (centro_custo ~ '^[0-9]{1,10}$')");
    expect(tabelaSql).toContain('CHECK (vigente_ate IS NULL OR vigente_ate >= vigente_de)');
  });
  it('FK de pessoa_ref para dim_responsavel com ON DELETE RESTRICT (M2.4)', () => {
    expect(tabelaSql).toContain(`FOREIGN KEY (pessoa_ref) REFERENCES ${S.bm}.dim_responsavel (pessoa_ref) ON DELETE RESTRICT`);
    expect(tabelaSql).not.toMatch(/ON DELETE (CASCADE|SET NULL|SET DEFAULT)/);
  });
  it('gatilho próprio da tabela, sem reaproveitar o proibir_alteracao_vigencia da 0018 (M2.3), em UPDATE/DELETE por linha e TRUNCATE por instrução', () => {
    expect(sql).not.toContain('proibir_alteracao_vigencia');
    expect(ddl.up).toContain(`CREATE TRIGGER tg_ref_pessoa_setor_vigencia BEFORE UPDATE OR DELETE ON ${S.bm}.ref_pessoa_setor FOR EACH ROW EXECUTE FUNCTION ${S.core}.guardar_vigencia_pessoa_setor()`);
    expect(ddl.up).toContain(`CREATE TRIGGER tg_ref_pessoa_setor_sem_truncate BEFORE TRUNCATE ON ${S.bm}.ref_pessoa_setor FOR EACH STATEMENT EXECUTE FUNCTION ${S.core}.guardar_vigencia_pessoa_setor()`);
    const f = ddl.up.find((x) => x.startsWith('CREATE FUNCTION'))!;
    // único UPDATE aceito: fechar a vigência (NULL -> data >= vigente_de), demais colunas iguais; DELETE e TRUNCATE só para o dono da tabela
    expect(f).toContain('OLD.vigente_ate IS NULL AND NEW.vigente_ate IS NOT NULL AND NEW.vigente_ate >= OLD.vigente_de');
    expect(f).toContain("(to_jsonb(NEW) - 'vigente_ate') = (to_jsonb(OLD) - 'vigente_ate')");
    expect(f).toContain("TG_OP IN ('DELETE', 'TRUNCATE')");
    expect(f).toContain('pg_get_userbyid(c.relowner)');
    expect(f).toContain("USING ERRCODE = '55000'");
  });
  it('o down desfaz a tabela e a função; a migração não insere, não trunca nem lê com SELECT * (ADR 0014)', () => {
    expect(ddl.down.join('\n')).toContain(`${S.bm}.ref_pessoa_setor`);
    expect(ddl.down.join('\n')).toContain(`${S.core}.guardar_vigencia_pessoa_setor`);
    expect(sql).not.toMatch(/INSERT\s+INTO|TRUNCATE\s+TABLE|ON\s+CONFLICT|SELECT\s+\*/i);
  });
  it('M2.5: nenhuma tabela ctl_ nasce com a carga (as contagens só vão à saída padrão)', () => {
    expect(ddl.up.filter((x) => /^CREATE TABLE \S+\.ctl_/.test(x))).toEqual([]);
  });
});

describe('LGPD e grants de ref_pessoa_setor (M2.1, M2.2)', () => {
  it('pessoa_ref está em COLUNAS_PESSOA e a tabela passa a regra LGPD (nenhuma outra coluna de pessoa)', () => {
    expect(COLUNAS_PESSOA).toContain('dspd_bm.ref_pessoa_setor.pessoa_ref');
    expect(COLUNAS.filter((c) => violaLgpd('dspd_bm.ref_pessoa_setor', c))).toEqual([]);
    expect(COLUNAS_PESSOA.filter((c) => c.startsWith('dspd_bm.ref_pessoa_setor.'))).toEqual(['dspd_bm.ref_pessoa_setor.pessoa_ref']);
  });
  it('está em TABELAS_FORA_DA_API e o dspd_api não recebe nenhum GRANT nela, nem de tabela nem de coluna', () => {
    expect(TABELAS_FORA_DA_API).toContain('dspd_bm.ref_pessoa_setor');
    expect(doPapel('dspd_api')).toEqual([]);
    expect(grants.filter((g) => g.endsWith(' TO dspd_api')).join('\n')).not.toContain('ref_pessoa_setor');
  });
  it('o papel da aba lê só pessoa_ref, centro_custo, vigente_de e vigente_ate, por coluna (nunca a versão de critério, nem escrita)', () => {
    expect(COLUNAS_API_APONTAMENTO['bm.ref_pessoa_setor']).toEqual(['pessoa_ref', 'centro_custo', 'vigente_de', 'vigente_ate']);
    expect(doPapel('dspd_api_apontamento')).toEqual([`GRANT SELECT (pessoa_ref, centro_custo, vigente_de, vigente_ate) ON ${S.bm}.ref_pessoa_setor TO dspd_api_apontamento`]);
  });
  it('coletor só lê; dspd_ref insere e fecha a vigência (UPDATE só de vigente_ate); ninguém recebe DELETE, nem os demais papéis', () => {
    expect(doPapel('dspd_coletor')).toEqual([`GRANT SELECT ON ${S.bm}.ref_pessoa_setor TO dspd_coletor`]);
    expect(doPapel('dspd_ref')).toEqual([`GRANT SELECT, INSERT ON ${S.bm}.ref_pessoa_setor TO dspd_ref`, `GRANT UPDATE (vigente_ate) ON ${S.bm}.ref_pessoa_setor TO dspd_ref`]);
    for (const papel of ['dspd_webhook', 'dspd_automacao', 'dspd_pesquisa']) expect(doPapel(papel), papel).toEqual([]);
    expect(grants.filter((g) => g.includes('.ref_pessoa_setor') && /DELETE|TRUNCATE/.test(g))).toEqual([]);
  });
  it('o prefixo de teste vai ao schema do GRANT (execução paralela por schema, ADR 0014)', () => {
    const T = montarEsquemas('t_');
    const g = gerarGrants(T, catalogo).filter((x) => x.includes('.ref_pessoa_setor') && x.endsWith(' TO dspd_api_apontamento'));
    expect(g).toEqual(['GRANT SELECT (pessoa_ref, centro_custo, vigente_de, vigente_ate) ON t_dspd_bm.ref_pessoa_setor TO dspd_api_apontamento']);
  });
});

describe('espelho em deploy/sql (K-439)', () => {
  const sqlDe = (n: string): string => readFileSync(fileURLToPath(new URL(`../../deploy/sql/${n}`, import.meta.url)), 'utf8');
  it('o SQL da 0048 cria a tabela, a FK RESTRICT e o gatilho próprio, sem nome de pessoa', () => {
    const t = sqlDe(`${NOME}.sql`);
    expect(t).toContain('CREATE TABLE dspd_bm.ref_pessoa_setor');
    expect(t).toContain('ON DELETE RESTRICT');
    expect(t).toContain('guardar_vigencia_pessoa_setor');
    expect(t).not.toContain('proibir_alteracao_vigencia');
  });
});

// Pedido 123 (RHC-B1, E1.322; O-B1a): análise estática da tabela `ref_pessoa_grupo` (0063), dos GRANTs e da lista LGPD, sem banco. FK, gatilho e privilégio de verdade: `grants-api-colunas.pg.test.ts`
// e `apontamento-eliminacao.pg.test.ts`. Só dados sintéticos.
describe('0063: tabela ref_pessoa_grupo (pedido 123, RHC-B1)', () => {
  const NOME_G = '0063_bm_ref_pessoa_grupo';
  const ddlG = MIGRACOES[NOME_G]!.ddl(S);
  const sqlG = ddlG.up.join('\n');
  const tabelaG = ddlG.up.find((x) => x.startsWith(`CREATE TABLE ${S.bm}.ref_pessoa_grupo `))!;
  const COLUNAS_G = ['pessoa_ref', 'pessoa_ref_principal', 'vigente_de', 'vigente_ate', 'incluido_por_versao_id'];
  const catalogoG: Catalogo = { bm: { ref_pessoa_grupo: nomesDeColuna(tabelaG), dim_responsavel: ['responsavel_id', 'responsavel_nome', 'atualizado_em', 'pessoa_ref'] }, ac: {}, core: {} };
  const grantsG = gerarGrants(S, catalogoG, { papelCapacidade: true });
  const doPapelG = (papel: string): string[] => grantsG.filter((g) => g.endsWith(` TO ${papel}`) && g.includes('.ref_pessoa_grupo '));

  it('só 5 colunas: o par de chaves opacas, a vigência e a versão de critério; nunca nome, cadastro, hash, centro, contagem nem data de apontamento', () => {
    expect(nomesDeColuna(tabelaG)).toEqual(COLUNAS_G);
    for (const proibida of ['nome', 'cadastro', 'hash', 'sha256', 'centro', 'contagem', 'data_apontamento', 'segundos', 'responsavel_id', 'usuario_bm', 'setor'])
      expect(nomesDeColuna(tabelaG).join(' '), proibida).not.toContain(proibida);
    expect(tabelaG).toContain('pessoa_ref bigint NOT NULL, pessoa_ref_principal bigint NOT NULL, vigente_de date NOT NULL, vigente_ate date NULL');
    expect(tabelaG).toContain('incluido_por_versao_id bigint NOT NULL');
    expect(tabelaG).not.toMatch(/REFERENCES \S*versao/);
  });
  it('PK (pessoa_ref, vigente_de), uma conta em um grupo vigente só, índice da principal e vigência coerente', () => {
    expect(tabelaG).toContain('PRIMARY KEY (pessoa_ref, vigente_de)');
    expect(ddlG.up).toContain(`CREATE UNIQUE INDEX uq_ref_pessoa_grupo_vigente ON ${S.bm}.ref_pessoa_grupo (pessoa_ref) WHERE vigente_ate IS NULL`);
    expect(ddlG.up).toContain(`CREATE INDEX ix_ref_pessoa_grupo_principal ON ${S.bm}.ref_pessoa_grupo (pessoa_ref_principal)`);
    expect(tabelaG).toContain('CHECK (vigente_ate IS NULL OR vigente_ate >= vigente_de)');
  });
  it('as duas pontas são FK de dim_responsavel(pessoa_ref) com ON DELETE RESTRICT (A3)', () => {
    expect(tabelaG).toContain(`FOREIGN KEY (pessoa_ref) REFERENCES ${S.bm}.dim_responsavel (pessoa_ref) ON DELETE RESTRICT`);
    expect(tabelaG).toContain(`FOREIGN KEY (pessoa_ref_principal) REFERENCES ${S.bm}.dim_responsavel (pessoa_ref) ON DELETE RESTRICT`);
    expect(tabelaG).not.toMatch(/ON DELETE (CASCADE|SET NULL|SET DEFAULT)/);
  });
  it('gatilhos da 0048 com a mesma função genérica (sem função nova nem proibir_alteracao_vigencia), em UPDATE/DELETE por linha e TRUNCATE por instrução', () => {
    expect(sqlG).not.toContain('proibir_alteracao_vigencia');
    expect(ddlG.up.filter((x) => x.startsWith('CREATE FUNCTION'))).toEqual([]);
    expect(ddlG.up).toContain(`CREATE TRIGGER tg_ref_pessoa_grupo_vigencia BEFORE UPDATE OR DELETE ON ${S.bm}.ref_pessoa_grupo FOR EACH ROW EXECUTE FUNCTION ${S.core}.guardar_vigencia_pessoa_setor()`);
    expect(ddlG.up).toContain(`CREATE TRIGGER tg_ref_pessoa_grupo_sem_truncate BEFORE TRUNCATE ON ${S.bm}.ref_pessoa_grupo FOR EACH STATEMENT EXECUTE FUNCTION ${S.core}.guardar_vigencia_pessoa_setor()`);
  });
  it('o down remove só a tabela (a função é da 0048); a migração não insere, não trunca nem lê com SELECT * (ADR 0014) e não cria tabela ctl_ (M2.5)', () => {
    expect(ddlG.down).toEqual([`DROP TABLE IF EXISTS ${S.bm}.ref_pessoa_grupo`]);
    expect(sqlG).not.toMatch(/INSERT\s+INTO|TRUNCATE\s+TABLE|ON\s+CONFLICT|SELECT\s+\*|DROP FUNCTION/i);
    expect(ddlG.up.filter((x) => /^CREATE TABLE \S+\.ctl_/.test(x))).toEqual([]);
  });
  it('LGPD: as duas colunas de pessoa entram em COLUNAS_PESSOA e a tabela passa a regra (nenhuma outra coluna de pessoa)', () => {
    expect(COLUNAS_PESSOA.filter((c) => c.startsWith('dspd_bm.ref_pessoa_grupo.'))).toEqual(['dspd_bm.ref_pessoa_grupo.pessoa_ref', 'dspd_bm.ref_pessoa_grupo.pessoa_ref_principal']);
    expect(COLUNAS_G.filter((c) => violaLgpd('dspd_bm.ref_pessoa_grupo', c))).toEqual([]);
  });
  it('A5: está em TABELAS_FORA_DA_API; o dspd_api e o dspd_api_apontamento não recebem nada nela, nem de tabela nem de coluna', () => {
    expect(TABELAS_FORA_DA_API).toContain('dspd_bm.ref_pessoa_grupo');
    expect(doPapelG('dspd_api')).toEqual([]);
    expect(doPapelG('dspd_api_apontamento')).toEqual([]);
    expect(Object.keys(COLUNAS_API_APONTAMENTO)).not.toContain('bm.ref_pessoa_grupo');
    expect(grantsG.filter((g) => g.endsWith(' TO dspd_api') || g.endsWith(' TO dspd_api_apontamento')).join('\n')).not.toContain('ref_pessoa_grupo');
  });
  it('A5: o papel da aba lê só as 4 colunas (nunca a versão de critério) e coletor e dspd_ref seguem a regra de ref_ (leitura; insere e fecha a vigência), sem DELETE', () => {
    expect(COLUNAS_API_CAPACIDADE['bm.ref_pessoa_grupo']).toEqual(['pessoa_ref', 'pessoa_ref_principal', 'vigente_de', 'vigente_ate']);
    expect(doPapelG('dspd_api_capacidade')).toEqual([`GRANT SELECT (pessoa_ref, pessoa_ref_principal, vigente_de, vigente_ate) ON ${S.bm}.ref_pessoa_grupo TO dspd_api_capacidade`]);
    expect(doPapelG('dspd_coletor')).toEqual([`GRANT SELECT ON ${S.bm}.ref_pessoa_grupo TO dspd_coletor`]);
    expect(doPapelG('dspd_ref')).toEqual([`GRANT SELECT, INSERT ON ${S.bm}.ref_pessoa_grupo TO dspd_ref`, `GRANT UPDATE (vigente_ate) ON ${S.bm}.ref_pessoa_grupo TO dspd_ref`]);
    for (const papel of ['dspd_webhook', 'dspd_automacao', 'dspd_pesquisa']) expect(doPapelG(papel), papel).toEqual([]);
    expect(grantsG.filter((g) => g.includes('.ref_pessoa_grupo') && /DELETE|TRUNCATE/.test(g))).toEqual([]);
    expect(grantsG.filter((g) => g.includes('incluido_por_versao_id') && g.includes('ref_pessoa_grupo') && g.endsWith(' TO dspd_api_capacidade'))).toEqual([]);
  });
  it('o espelho em deploy/sql cria a tabela, as duas FKs RESTRICT e os gatilhos da 0048, sem função nova nem nome de pessoa', () => {
    const t = readFileSync(fileURLToPath(new URL(`../../deploy/sql/${NOME_G}.sql`, import.meta.url)), 'utf8');
    expect(t).toContain('CREATE TABLE dspd_bm.ref_pessoa_grupo');
    expect(t.match(/ON DELETE RESTRICT/g)).toHaveLength(2);
    expect(t).toContain('EXECUTE FUNCTION dspd_core.guardar_vigencia_pessoa_setor()');
    expect(t).not.toContain('CREATE FUNCTION');
    expect(t).toContain(`INSERT INTO dspd_core.pgmigrations (name, run_on) VALUES ('${NOME_G}', now());`);
  });
});
