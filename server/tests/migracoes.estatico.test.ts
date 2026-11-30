import { existsSync, readFileSync } from 'node:fs';
import { gerarBaseMock } from '@metricas-dspd/mock';
import { describe, expect, it } from 'vitest';
import { checksumDe } from '../src/plataforma/db/checksums.js';
import { ATRIBUTOS_CHAMADO } from '../src/plataforma/db/ddl.js';
import { montarEsquemas, S_PADRAO } from '../src/plataforma/db/esquemas.js';
import { colunaDePessoa, COLUNAS_PESSOA, violaLgpd } from '../src/plataforma/db/lgpd.js';
import { arquivosDeMigracao, MIGRACOES } from './migracoes.js';

const nomes = Object.keys(MIGRACOES);
const ddls = nomes.map((n) => ({ n, ...MIGRACOES[n]!.ddl(S_PADRAO) }));
const todoSql = ddls.flatMap((d) => d.up);
/** Única migração com INSERT: a carga inicial da tabela de times (plano 052, F0). As demais seguem a regra da ADR 0014. */
const CARGA_INICIAL = '0019_bm_carga_inicial_times';
/** Segunda e última migração com INSERT: a correção dos nomes dos times (pedido 098, E4); só INSERT e fechamento de vigência. */
const CORRECAO_NOMES = '0045_bm_nomes_times';
const sqlSemCarga = ddls.filter((d) => d.n !== CARGA_INICIAL && d.n !== CORRECAO_NOMES).flatMap((d) => d.up);

/** Extrai (tabela, coluna, definição) de cada CREATE TABLE (e ALTER TABLE ... ADD/DROP COLUMN): separa por vírgula de nível 0 e ignora restrições. */
function todasColunas(sqls: string[]): { tabela: string; coluna: string; def: string }[] {
  const out: { tabela: string; coluna: string; def: string }[] = [];
  for (const s of sqls) {
    const queda = /^ALTER TABLE\s+(\S+)\s+DROP COLUMN(?: IF EXISTS)?\s+(\w+)$/.exec(s);
    if (queda) { const i = out.findIndex((c) => c.tabela === queda[1] && c.coluna === queda[2]); if (i >= 0) out.splice(i, 1); continue; }
    const ren = /^ALTER TABLE\s+(\S+)\s+RENAME COLUMN\s+(\w+)\s+TO\s+(\w+)$/.exec(s);
    if (ren) { const c = out.find((x) => x.tabela === ren[1] && x.coluna === ren[2]); if (c) { c.def = c.def.replace(new RegExp(`^${ren[2]}\\b`), ren[3]!); c.coluna = ren[3]!; } continue; }
    const alt = /^ALTER TABLE\s+(\S+)\s+ADD COLUMN(?: IF NOT EXISTS)?\s+(\w+)\s+(.*)$/.exec(s);
    if (alt) { out.push({ tabela: alt[1]!, coluna: alt[2]!, def: `${alt[2]} ${alt[3]}` }); continue; }
    const m = /^CREATE TABLE\s+(\S+)\s*\(/.exec(s);
    if (!m) continue;
    const corpo = s.slice(m.index + m[0].length, s.lastIndexOf(')'));
    let nivel = 0, atual = '';
    const defs: string[] = [];
    for (const ch of corpo) {
      if (ch === '(') nivel++;
      if (ch === ')') nivel--;
      if (ch === ',' && nivel === 0) { defs.push(atual); atual = ''; } else atual += ch;
    }
    defs.push(atual);
    for (const d of defs) {
      const nome = /^\s*([A-Za-z_]\w*)/.exec(d)?.[1];
      if (nome && !/^(PRIMARY|UNIQUE|CONSTRAINT|FOREIGN|CHECK)$/i.test(nome)) out.push({ tabela: m[1]!, coluna: nome, def: d.trim() });
    }
  }
  return out;
}
const colunas = todasColunas(todoSql);
const tipoDe = (t: string, c: string): string => colunas.find((x) => x.tabela === t && x.coluna === c)!.def;
/** Contagem explícita: mudou o esquema, atualize aqui conscientemente. */
const COLUNAS_FORA_STG_ESPERADAS = 599; // 0063 (123, E1.322 RHC-B1): ref_pessoa_grupo, 5 colunas (pessoa_ref, pessoa_ref_principal, vigente_de, vigente_ate, incluido_por_versao_id); 0062 (123, E1.305 SUB-1): +1, type_id_alvo em fato_apontamento (a varredura vê o ADD COLUMN); 0061 (119, K916-B1): +2, esforco_declarado em dim_card e dim_card_versao (a varredura vê os ADD COLUMN); 0060 (121, K-529 B0): +2, urgencia_variante em dim_chamado e dim_chamado_versao (a varredura vê os ADD COLUMN); 0059 (121, K-549 F1a): +1, dim_card.passagens (a varredura vê o ADD COLUMN); 0058 (121, K-757 L2): +2, evt_bloqueio.fonte e fato_bloqueio.fonte (a varredura vê os ADD COLUMN); 0057 (117 e 122, B3a): pref_exibicao_versao, 5 colunas (versao_id, revisao_base, conteudo, origem, registrado_em); 0056 (119, C1): +2, dim_card.finalidade_principal e dim_card_versao.finalidade_principal (a varredura vê os ADD COLUMN); 0055 (119, K-898 L4): ref_capacidade_categoria, 9 colunas (vigencia_id, regra_id, ordem, tipo_regra, valor, categoria, incluido_por_versao_id, vigente_de, vigente_ate); 0054 (113, K-567 L3b): +2, dim_card.fora_do_recorte e dim_card_versao.fora_do_recorte (a de stg_card fica fora da conta); 0053 (113, K-623b L2b): +2, dim_card.etapa_deteccao e dim_card_versao.etapa_deteccao (a varredura vê os ADD COLUMN); 0049 (113): +1, dim_card.saiu_backlog_em (a varredura vê o ADD COLUMN); 0039 (105, B7b): ctl_toque_leitura, 8 colunas (as 2 de dim_card entram por ALTER e esta varredura não as vê); 0017 do Acelerato: 5 colunas em cada uma das duas dimensões do chamado; 0018 e 0019 do BusinessMap (F0 do 052); 0020 (F3): dim_responsavel, 4 colunas; 0023 a 0028 (059, A1): evt_apontamento 10, pessoa_ref 1, cfg_pessoa_eliminada 2, ref_apontamento_* 11, dim_card_raiz 8, fato_apontamento 22; 0029 (059, E2.19): type_id em fato_apontamento, 1 (stg_apontamento fica fora da conta); 0030 (059, E2.27): vigente_de e vigente_ate em cada uma das 3 ref_apontamento_*, 6 (vigencia_id, identidade, o contador não vê); 0031 (059, E2.27): executado_por em cfg_pessoa_eliminada, 1; 0034 (063, K-200): ctl_apontamento_cobertura, 6 colunas (cobertura_sk, card_id, estado, coleta_id, detectado_em, sistema_origem); 0036 (099, D3): unidade_pa e unidade_r em ref_alvo_prioridade, 2 (as duas colunas de prazo só mudam de nome); 0037 (099, K-314): exibir_pa e exibir_r em ref_alvo_prioridade, 2; 0038 (099, D1): fluxo em dim_chamado, 1 (dim_chamado_versao não ganha); 0040 (105, E7.238): escala_p em dim_chamado, 1; 0042 (105, E7.499): dim_sprint 8 colunas e fato_sprint_filho 6; 0044 (110, E2.389): habilitado em ref_workflow, 1; 0046 (110, L7): fato_vinculo, 12 colunas; 0048 (113, K-600 L2): ref_pessoa_setor, 5 colunas; 0051 (113, K-274 B2): motivo em ref_workflow, 1

const COLUNAS_F2 = ['arquivado', 'com_agente', 'reincidente_90d', 'fora_do_recorte', 'categoria_key', 'fluxo', 'escala_p', 'urgencia_variante'];
describe('migrações e singleTransaction', () => {
  it('nenhuma migração usa CONCURRENTLY (incompatível com o `up` em transação única)', () => {
    expect(todoSql.filter((q) => /CONCURRENTLY/i.test(q))).toEqual([]);
  });
});

/** K-439: migrações sem deploy/sql/<nome>.sql por decisão registrada (nome -> motivo). Vazio: todas têm SQL; a falta da 0045 passou em dois reviews só porque ninguém conferia. */
const SEM_SQL_DE_IMPLANTACAO: Record<string, string> = {};

describe('SQL de implantação (deploy/sql, gerado por `pnpm run db:sql`)', () => {
  const sqlDe = (n: string) => new URL(`../../deploy/sql/${n}`, import.meta.url);
  it('toda migração tem deploy/sql/<mesmo nome>.sql (rode `pnpm run db:sql`)', () => {
    const faltam = nomes.filter((n) => !(n in SEM_SQL_DE_IMPLANTACAO) && !existsSync(sqlDe(`${n}.sql`)));
    expect(faltam).toEqual([]);
  });
  it('as exceções são só de migrações que existem e têm motivo', () => {
    for (const [n, motivo] of Object.entries(SEM_SQL_DE_IMPLANTACAO)) {
      expect(nomes, n).toContain(n);
      expect(motivo.trim().length, n).toBeGreaterThan(0);
    }
  });
  it('o consolidado.sql registra a última migração (e as demais) em dspd_core.pgmigrations, como o gerador escreve', () => {
    const consolidado = readFileSync(sqlDe('consolidado.sql'), 'utf8');
    const ultima = nomes[nomes.length - 1]!;
    expect(consolidado).toContain(`VALUES ('${ultima}', now())`);
    const naoRegistradas = nomes.filter((n) => !consolidado.includes(`VALUES ('${n}', now())`));
    expect(naoRegistradas).toEqual([]);
  });
});

describe('migrações (análise estática, sem banco)', () => {
  it('nomes NNNN_descricao, sequenciais, ordenados e iguais aos arquivos do diretório', () => {
    const numeros = nomes.map((n) => Number(n.slice(0, 4)));
    // 0043 ficou vaga: a feature/098-b1-nomes-times a reservara e a develop ocupou 0044; a dela é a 0045. O buraco é permitido só para os números reservados.
    const reservados = [43];
    const esperados = Array.from({ length: Math.max(...numeros) }, (_, i) => i + 1).filter((x) => !reservados.includes(x));
    expect(numeros).toEqual(esperados);
    expect([...nomes].sort()).toEqual(nomes);
    expect(arquivosDeMigracao()).toEqual(nomes);
  });
  it('toda migração tem up e down não vazios e exporta up/down do node-pg-migrate', () => {
    for (const d of ddls) {
      expect(d.up.length, d.n).toBeGreaterThan(0);
      expect(d.down.length, d.n).toBeGreaterThan(0);
      expect(typeof MIGRACOES[d.n]!.up).toBe('function');
      expect(typeof MIGRACOES[d.n]!.down).toBe('function');
    }
  });
  it('down desfaz tudo que o up cria (tabelas, views, função e schemas)', () => {
    for (const { n, up, down } of ddls) {
      const criados = up.flatMap((s) => [...s.matchAll(/^CREATE (?:TABLE|VIEW|FUNCTION|SCHEMA IF NOT EXISTS) ([\w.]+)/g)].map((m) => m[1]!));
      for (const c of criados.filter((x) => x !== S_PADRAO.core)) expect(down.join('\n'), `${n}: ${c}`).toContain(c);
    }
  });
  it('proíbe INSERT, TRUNCATE, ON CONFLICT e SELECT * nas migrações (ADR 0014)', () => {
    expect(sqlSemCarga.join('\n')).not.toMatch(/INSERT\s+INTO|TRUNCATE\s+TABLE|ON\s+CONFLICT|SELECT\s+\*|\w\.\*/i);
    // A carga inicial só insere (nada de ON CONFLICT, TRUNCATE nem SELECT *), e só nas três tabelas esperadas.
    const carga = ddls.find((d) => d.n === CARGA_INICIAL)!.up.join('\n');
    expect(carga).not.toMatch(/TRUNCATE\s+TABLE|ON\s+CONFLICT|SELECT\s+\*|\w\.\*/i);
    expect([...carga.matchAll(/INSERT\s+INTO\s+(\S+)/g)].map((m) => m[1])).toEqual([
      `${S_PADRAO.core}.ref_versao_criterio`, `${S_PADRAO.bm}.ref_time`, `${S_PADRAO.bm}.ref_time_workflow`]);
    const correcao = ddls.find((d) => d.n === CORRECAO_NOMES)!.up.join('\n');
    expect(correcao).not.toMatch(/TRUNCATE\s+TABLE|ON\s+CONFLICT|SELECT\s+\*|\w\.\*|DELETE\s+FROM/i);
    expect([...correcao.matchAll(/INSERT\s+INTO\s+(\S+)/g)].map((m) => m[1])).toEqual([
      `${S_PADRAO.core}.ref_versao_criterio`, `${S_PADRAO.bm}.ref_time`, `${S_PADRAO.bm}.ref_time_workflow`]);
    // o único UPDATE é fechar a vigência vigente
    expect([...correcao.matchAll(/UPDATE\s+(\S+)\s+SET\s+(\w+)/g)].map((m) => [m[1], m[2]])).toEqual([
      [`${S_PADRAO.bm}.ref_time`, 'vigente_ate'], [`${S_PADRAO.bm}.ref_time_workflow`, 'vigente_ate']]);
  });
  it('só tabelas stg_ têm colunas de pessoa, e só as permitidas (LGPD, data-model §9): varre TODAS as colunas', () => {
    const fora = colunas.filter((c) => !/\.stg_/.test(c.tabela));
    expect(fora.length).toBe(COLUNAS_FORA_STG_ESPERADAS);
    expect(fora.filter((c) => violaLgpd(c.tabela, c.coluna)).map((c) => `${c.tabela}.${c.coluna}`)).toEqual([]);
    const permitidas = fora.filter((c) => colunaDePessoa(c.coluna)).map((c) => `${c.tabela}.${c.coluna}`);
    // a coluna de view (`apt_pessoa_time`) nao e coluna de tabela: o catalogo real a cobre em `catalogo.pg.test.ts`
    for (const p of COLUNAS_PESSOA.filter((x) => !x.includes('.apt_pessoa_time.'))) expect(permitidas, p).toContain(p);
    expect(colunas.filter((c) => /\.stg_/.test(c.tabela) && colunaDePessoa(c.coluna))).toEqual([]);
  });
  it('sanidade do parser: dim_chamado_versao tem organizacao e tipo e ignora restrições', () => {
    const cols = colunas.filter((c) => c.tabela === `${S_PADRAO.ac}.dim_chamado_versao`).map((c) => c.coluna);
    expect(cols).toEqual(expect.arrayContaining(['organizacao', 'tipo']));
    expect(cols.some((c) => /^(primary|unique|constraint|foreign|check)$/i.test(c))).toBe(false);
  });
  it('negativo: coluna de pessoa fora de stg_ é detectada e a regra aceita só permitidas e exceções', () => {
    const fx = ['CREATE TABLE dspd_bm.dim_x (\n id bigint NOT NULL, criado timestamptz(3) NULL, ultimo_usuario text NULL,\n PRIMARY KEY (id)\n)'];
    expect(todasColunas(fx).filter((c) => violaLgpd(c.tabela, c.coluna)).map((c) => c.coluna)).toEqual(['ultimo_usuario']);
    expect(todasColunas(['INSERT INTO x'])).toEqual([]);
    expect(colunaDePessoa('card_responsavel')).toBe(true);
    expect(violaLgpd('dspd_bm.dim_card', 'area_solicitante')).toBe(false);
    expect(violaLgpd('dspd_ac.dim_chamado', 'area_solicitante')).toBe(true);
    expect(violaLgpd('dspd_bm.dim_card', 'responsaveis')).toBe(false);
    expect(violaLgpd('dspd_bm.fato_bloqueio', 'responsaveis')).toBe(true);
  });
  it('staging versionado: cadeia UNIQUE NULLS NOT DISTINCT nomeada uq_<tabela>, anterior_sk nulo na primeira', () => {
    const stg = todoSql.filter((s) => /^CREATE TABLE \S+\.stg_(card|vinculo|custom_field|coluna|bloqueio|chamado|etapa) /.test(s));
    expect(stg).toHaveLength(7);
    for (const s of stg) {
      const t = /\.(stg_\w+) /.exec(s)![1]!;
      expect(s).toMatch(/anterior_sk bigint NULL/);
      expect(s).toMatch(new RegExp(`CONSTRAINT uq_${t} UNIQUE NULLS NOT DISTINCT \\(.*anterior_sk\\)`));
    }
  });
  it('gatilho de imutabilidade (UPDATE/DELETE e TRUNCATE) em toda tabela append-only', () => {
    const appendOnly = colunas.map((c) => c.tabela.split('.')[1]!).filter((t, i, a) => a.indexOf(t) === i)
      .filter((t) => /^(stg_|evt_|rec_)|_versao$|^fato_transicao$/.test(t));
    expect(appendOnly.length).toBeGreaterThanOrEqual(17);
    for (const t of appendOnly) {
      expect(todoSql.some((s) => s.startsWith(`CREATE TRIGGER tg_${t}_imutavel BEFORE UPDATE OR DELETE ON`)), t).toBe(true);
      expect(todoSql.some((s) => s.startsWith(`CREATE TRIGGER tg_${t}_sem_truncate BEFORE TRUNCATE ON`)), t).toBe(true);
    }
    for (const t of ['dim_card', 'dim_chamado', 'ctl_coleta', 'outbox']) expect(todoSql.join('\n')).not.toContain(`tg_${t}_imutavel`);
  });
  it('toda view é security_invoker e lista colunas (C-views, data-model §2)', () => {
    const views = todoSql.filter((s) => s.startsWith('CREATE VIEW'));
    expect(views).toHaveLength(12); // 9 (com a contagem por time da 0052) + as 3 views da 0035 (L9-c), recriadas na troca de tipo de previsao_retorno (só o up conta aqui)
    // unica excecao (059, E2.21): a view do time e definer, para o papel da aba nao precisar ler `responsaveis` nem `responsavel_id`
    // 118 (K-621 e K-670): a contagem de pessoas por time para o `dspd_api` tambem e definer; entrega so `equipe` e `pessoas`, nunca `pessoa_ref`
    const doTime = views.filter((v) => /^CREATE VIEW \S+\.(apt_pessoa_time|vw_pessoas_por_time) AS/.test(v));
    expect(doTime).toHaveLength(2);
    const contagem = views.find((v) => /\.vw_pessoas_por_time AS/.test(v))!;
    expect(contagem.split(/\bFROM\b/)[0]).toMatch(/^CREATE VIEW \S+ AS\nSELECT COALESCE\(c\.equipe, p\.equipe\) AS equipe, count\(DISTINCT a\.pessoa_ref\)::integer AS pessoas\n$/);
    for (const v of views.filter((x) => !doTime.includes(x))) expect(v).toMatch(/^CREATE VIEW \S+ WITH \(security_invoker = true\) AS/);
  });
  it('C1: origem_demanda e demais códigos de ref_dominio têm o tipo de ref_dominio.codigo (varchar(80))', () => {
    expect(tipoDe(`${S_PADRAO.bm}.ref_dominio`, 'codigo')).toMatch(/codigo varchar\(80\)/);
    expect(tipoDe(`${S_PADRAO.ac}.ref_dominio`, 'codigo')).toMatch(/codigo varchar\(80\)/);
    for (const t of ['dim_card', 'dim_card_versao'])
      for (const c of ['tipo', 'classe_servico', 'sistema', 'area_solicitante', 'fornecedor', 'objetivo_estrategico', 'motivo_descarte',
        'tamanho_declarado', 'responsabilidade_atraso', 'origem_demanda', 'fase_deteccao', 'severidade', 'causa_raiz'])
        expect(tipoDe(`${S_PADRAO.bm}.${t}`, c), `${t}.${c}`).toMatch(/varchar\(80\)/);
    for (const [t, c] of [['fato_bloqueio', 'motivo'], ['fato_bloqueio', 'fornecedor'], ['evt_bloqueio', 'motivo_codigo'], ['evt_bloqueio', 'fornecedor_codigo']] as const)
      expect(tipoDe(`${S_PADRAO.bm}.${t}`, c), `${t}.${c}`).toMatch(/varchar\(80\)/);
  });
  it('C2: status_sla_r é varchar(32) com CHECK dos dois valores do briefing 3.2', () => {
    for (const t of ['dim_chamado', 'dim_chamado_versao'])
      expect(tipoDe(`${S_PADRAO.ac}.${t}`, 'status_sla_r')).toMatch(
        /status_sla_r varchar\(32\) NULL CHECK \(status_sla_r IN \('REALIZADO_NO_PRAZO','REALIZADO_APOS_VENCIMENTO'\)\)/);
  });
  it('C3: vw_fechados_sla usa REALIZADO_NO_PRAZO/REALIZADO_APOS_VENCIMENTO, nulo fica nulo e a exceção é coluna explícita', () => {
    const v = todoSql.find((s) => s.startsWith(`CREATE VIEW ${S_PADRAO.ac}.vw_fechados_sla`))!;
    expect(v).toContain("WHEN 'REALIZADO_NO_PRAZO' THEN true WHEN 'REALIZADO_APOS_VENCIMENTO' THEN false END AS dentro_sla");
    expect(v).not.toContain("'dentro'");
    expect(v).toContain('p.excecao_sla_registro_posterior');
    expect(v).not.toMatch(/WHERE[^]*excecao_sla_registro_posterior/);
  });
  it('C5: dim_chamado tem os campos de Chamado da biblioteca (paridade de colunas), sem justificativa_ajuste', () => {
    const chamado = Object.keys(gerarBaseMock({ escala: 0.05 }).ac.chamados[0]!)
      .filter((k) => k !== 'justificativa_ajuste').map((k) => (k === 'tipo_fila' ? 'tipo' : k));
    chamado.push('etapa'); // etapa atual: extensão do data-model §4, fora da interface Chamado
    chamado.push('justificativa_informada'); // 0014 (FA-003): só o indicador, fora de ATRIBUTOS_CHAMADO (0008/0009 imutáveis)
    chamado.push('arquivado', 'com_agente', 'reincidente_90d', 'fora_do_recorte', 'categoria_key', 'fluxo', 'escala_p', 'urgencia_variante'); // urgencia_variante: 0060 (pedido 121, K-529 B0); fluxo: 0038 (pedido 099, D1); escala_p: 0040 (pedido 105, E7.238); 0017 (F2 do Acelerato): fora de ATRIBUTOS_CHAMADO
    chamado.sort();
    const cols = colunas.filter((c) => c.tabela === `${S_PADRAO.ac}.dim_chamado`).map((c) => c.coluna);
    expect(cols.filter((c) => !['chamado_id', 'coletado_em', 'atualizado_por_coleta_id', 'sistema_origem'].includes(c)).sort()).toEqual(
      chamado.filter((c) => c !== 'chamado_id'));
    expect(ATRIBUTOS_CHAMADO.map(([n]) => n).sort()).toEqual(chamado.filter((c) => c !== 'chamado_id' && c !== 'justificativa_informada' && !COLUNAS_F2.includes(c)));
    expect(cols).not.toContain('justificativa_ajuste');
    expect(colunas.filter((c) => c.tabela === `${S_PADRAO.ac}.stg_chamado`).map((c) => c.coluna)).toContain('ausente_na_extracao');
  });
  it('ref_ com vigência têm índice parcial único da vigente (BM, AC e core)', () => {
    for (const t of ['ref_quadro', 'ref_coluna', 'ref_dominio', 'ref_sle', 'ref_alocacao_acordada', 'ref_limite_frentes', 'ref_ficha_resultado',
      'ref_workflow', 'ref_tipo_card', 'ref_time', 'ref_time_workflow'])
      expect(todoSql.some((s) => s.startsWith(`CREATE UNIQUE INDEX uq_${t}_vigente ON ${S_PADRAO.bm}.${t} `) && s.endsWith('WHERE vigente_ate IS NULL')), t).toBe(true);
    for (const t of ['ref_calendario_turno', 'ref_calendario_aplicacao'])
      expect(todoSql.some((s) => s.startsWith(`CREATE UNIQUE INDEX uq_${t}_vigente ON ${S_PADRAO.core}.${t} `)), t).toBe(true);
  });
  it('tipos: instante timestamptz(3), hash bytea de 32 bytes, identidade GENERATED ALWAYS, sem enum nem json', () => {
    const j = todoSql.join('\n');
    expect(j).not.toMatch(/\b(timestamp(?!tz)|datetime|enum|json(?!b)|serial)\b/i);
    expect(j).toContain('payload_sha256 bytea NOT NULL CHECK (octet_length(payload_sha256) = 32)');
    expect(j).toContain('bigint GENERATED ALWAYS AS IDENTITY');
    expect(j).toContain('responsaveis text[] NOT NULL DEFAULT');
  });
  it('nenhuma FK cruza dspd_bm x dspd_ac nem aponta para projeção', () => {
    for (const s of todoSql) {
      const t = /^CREATE TABLE (\S+)/.exec(s)?.[1] ?? '';
      for (const a of [...s.matchAll(/REFERENCES (\S+)/g)].map((m) => m[1]!)) {
        expect(a.split('.')[0], `${t} -> ${a}`).toBe(t.split('.')[0]);
        expect(a).not.toMatch(/\.(dim_card|dim_chamado|fato_bloqueio|fato_etapa_chamado)$/);
      }
    }
  });
  it('sistema_origem: BM só em dspd_bm, AC só em dspd_ac', () => {
    for (const s of todoSql.filter((x) => x.startsWith('CREATE TABLE') && x.includes('sistema_origem'))) {
      const schema = /^CREATE TABLE (\S+?)\./.exec(s)![1];
      expect(s).toContain(schema === S_PADRAO.bm ? "DEFAULT 'businessmap'" : "DEFAULT 'acelerato'");
    }
  });
  it('outbox: fonte fechada, status com falha, índices parciais e sem gatilho de imutabilidade', () => {
    const o = todoSql.find((s) => s.startsWith(`CREATE TABLE ${S_PADRAO.core}.outbox`))!;
    expect(o).toContain("fonte text NOT NULL CHECK (fonte IN ('businessmap','acelerato'))");
    expect(o).toContain("status text NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente','processando','processado','falha'))");
    expect(o).toContain('evento_id uuid NOT NULL DEFAULT gen_random_uuid()');
    expect(todoSql.some((s) => s.startsWith('CREATE INDEX ix_outbox_fila') && s.includes("WHERE status IN ('pendente','processando')"))).toBe(true);
  });
});

describe('prefixo de schemas (testes por schema)', () => {
  const P = montarEsquemas('tabc123_');
  it('com prefixo vazio o SQL é o revisado; com prefixo, só os nomes de schema mudam', () => {
    for (const n of nomes) {
      const base = JSON.stringify(MIGRACOES[n]!.ddl(S_PADRAO));
      const pref = JSON.stringify(MIGRACOES[n]!.ddl(P));
      expect(pref.replaceAll('tabc123_', '')).toBe(base);
      expect(base).not.toContain('tabc123_');
      expect(pref).not.toMatch(/(?<!tabc123_)dspd_(bm|ac|core)/);
    }
  });
  it('prefixo inválido é recusado (identificador nunca vem de entrada sem validação)', () => {
    expect(() => montarEsquemas('x; DROP')).toThrow('DSPD_SCHEMA_PREFIXO inválido');
    expect(() => montarEsquemas('1abc')).toThrow();
  });
});

describe('checksums das migrações', () => {
  it('migração registrada não muda: SHA-256 de ddl(S_PADRAO) bate com checksums.json', () => {
    const gravado = JSON.parse(readFileSync(new URL('../migrations/checksums.json', import.meta.url), 'utf8')) as Record<string, string>;
    expect(Object.keys(gravado)).toEqual(nomes);
    for (const n of nomes) expect(checksumDe(MIGRACOES[n]!.ddl), n).toBe(gravado[n]);
  });
});

describe('0060 urgencia_variante (pedido 121, K-529 B0; controles B0-1 a B0-5 da segurança)', () => {
  const N = '0060_ac_dim_chamado_urgencia_variante';
  const { up, down } = MIGRACOES[N]!.ddl(S_PADRAO);
  const T = [`${S_PADRAO.ac}.dim_chamado`, `${S_PADRAO.ac}.dim_chamado_versao`];
  it('B0-1: só dois ADD COLUMN varchar(80) NULL, sem DEFAULT, UPDATE nem CHECK (B0-5); a descida só tira a coluna', () => {
    expect(up).toEqual(T.map((t) => `ALTER TABLE ${t} ADD COLUMN urgencia_variante varchar(80) NULL`));
    expect(down).toEqual(T.map((t) => `ALTER TABLE ${t} DROP COLUMN urgencia_variante`));
    for (const q of up) expect(q).not.toMatch(/DEFAULT|UPDATE|CHECK|GRANT|INSERT/i);
    for (const t of T) expect(tipoDe(t, 'urgencia_variante')).toBe('urgencia_variante varchar(80) NULL');
  });
  it('B0-2: fora de ATRIBUTOS_CHAMADO e das views (0008 e 0009 sem a coluna)', () => {
    expect(ATRIBUTOS_CHAMADO.map(([n]) => n)).not.toContain('urgencia_variante');
    const views = todoSql.filter((q) => q.startsWith('CREATE VIEW') || q.startsWith('CREATE OR REPLACE VIEW'));
    expect(views.length).toBeGreaterThan(0);
    for (const v of views) expect(v).not.toContain('urgencia_variante');
    for (const n of nomes.filter((x) => x < N && x.startsWith('00') && /^000[89]_/.test(x)))
      expect(JSON.stringify(MIGRACOES[n]!.ddl(S_PADRAO))).not.toContain('urgencia_variante');
  });
  it('B0-3: nenhum GRANT escrito à mão na migração; o SQL gerado só traz os dois ALTER e o registro', () => {
    const sql = readFileSync(new URL(`../../deploy/sql/${N}.sql`, import.meta.url), 'utf8');
    expect(sql).not.toMatch(/GRANT|UPDATE|DEFAULT|CHECK/i);
    expect(sql.match(/ADD COLUMN urgencia_variante varchar\(80\) NULL;/g)).toHaveLength(2);
  });
  it('B0-4: a coluna não é de pessoa e as listas LGPD não a citam', () => {
    expect(colunaDePessoa('urgencia_variante')).toBe(false);
    expect(JSON.stringify([...COLUNAS_PESSOA])).not.toContain('urgencia_variante');
  });
});

describe('0062 type_id_alvo (pedido 123, E1.305, SUB-1)', () => {
  const N = '0062_bm_fato_apontamento_tipo_alvo';
  const { up, down } = MIGRACOES[N]!.ddl(S_PADRAO);
  it('A5: um ADD COLUMN anulável só de dígitos (molde da 0029), sem DEFAULT nem índice; o down é DROP COLUMN IF EXISTS', () => {
    expect(up).toEqual([`ALTER TABLE ${S_PADRAO.bm}.fato_apontamento ADD COLUMN type_id_alvo text NULL CHECK (type_id_alvo ~ '^[0-9]{1,12}$')`]);
    expect(down).toEqual([`ALTER TABLE ${S_PADRAO.bm}.fato_apontamento DROP COLUMN IF EXISTS type_id_alvo`]);
    for (const q of up) expect(q).not.toMatch(/DEFAULT|UPDATE|INDEX|GRANT|INSERT/i);
  });
  it('a coluna não é de pessoa e o SQL gerado só traz o ALTER e o registro', () => {
    expect(colunaDePessoa('type_id_alvo')).toBe(false);
    expect(JSON.stringify([...COLUNAS_PESSOA])).not.toContain('type_id_alvo');
    const sql = readFileSync(new URL(`../../deploy/sql/${N}.sql`, import.meta.url), 'utf8');
    expect(sql).not.toMatch(/GRANT|UPDATE|DEFAULT/i);
    expect(sql.match(/ADD COLUMN type_id_alvo text NULL/g)).toHaveLength(1);
  });
});
