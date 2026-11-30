import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';
import { PAPEIS, PAPEL_CAPACIDADE } from '../src/plataforma/db/grants.js';

// Pedido 119, L9 (E1.120, ADR 0020 R12-2 e R12-10, A3): o papel `dspd_api_capacidade` existe em cada ponto de configuração (init, reparo, compose, .env, gerador do SQL do DBA),
// com senha obrigatória na homologação e padrão só no dev; e o lint recusa o pool fora do módulo e os dois lados juntos fora da montagem.
const raiz = (c: string): string => readFileSync(fileURLToPath(new URL(`../../${c}`, import.meta.url)), 'utf8');
const server = fileURLToPath(new URL('..', import.meta.url));

describe('papel dspd_api_capacidade nos pontos de configuração (E1.120)', () => {
  it('init do Postgres: cria o papel com a senha do ambiente e concede CONNECT', () => {
    const init = raiz('docker/postgres/init/01-databases-papeis.sh');
    expect(init).toContain('-v pwd_capacidade="$DSPD_PWD_CAPACIDADE"');
    expect(init).toMatch(/CREATE ROLE dspd_api_capacidade LOGIN PASSWORD :'pwd_capacidade'/);
    expect(init).toMatch(/GRANT CONNECT ON DATABASE \$banco TO [^;]*dspd_api_capacidade/);
  });
  it('reparar-papeis.sh: senha obrigatória, cria só se faltar e concede CONNECT', () => {
    const rep = raiz('docker/postgres/reparar-papeis.sh');
    expect(rep).toContain('${DSPD_PWD_CAPACIDADE:?');
    expect(rep).toMatch(/WHERE NOT EXISTS \(SELECT 1 FROM pg_roles WHERE rolname = 'dspd_api_capacidade'\)/);
    expect(rep).toMatch(/GRANT CONNECT ON DATABASE \$banco TO [^"]*dspd_api_capacidade/);
  });
  it('compose do dev: padrão só aqui, URL do papel na api', () => {
    const dev = raiz('docker-compose.yml');
    expect(dev).toContain('DSPD_PWD_CAPACIDADE: ${DSPD_PWD_CAPACIDADE:-capacidade_dev}');
    expect(dev).toContain('PG_CAPACIDADE_URL: postgres://dspd_api_capacidade:${DSPD_PWD_CAPACIDADE:-capacidade_dev}@postgres:5432/metricas');
  });
  it('compose da homologação (E1.255, A3): papel próprio com a senha fixa e não secreta, igual no Postgres e na api; sem CAPACIDADE_NA_API', () => {
    const h = raiz('docker-compose.homolog.yml');
    expect(h).toMatch(/^\s+DSPD_PWD_CAPACIDADE: capacidade_homolog$/m);
    expect(h).toContain('PG_CAPACIDADE_URL: postgres://dspd_api_capacidade:capacidade_homolog@postgres:5432/metricas');
    expect(h).not.toMatch(/DSPD_PWD_CAPACIDADE: \$\{/);
    expect(h).not.toContain('CAPACIDADE_NA_API');
  });
  it('compose de produção não liga a rota (decisão do dono, fora desta entrega)', () => {
    expect(raiz('docker-compose.prod.yml')).not.toMatch(/CAPACIDADE/);
  });
  it('.env.example e .env.homolog.example trazem a senha e a URL, sem valor real na homologação', () => {
    const dev = raiz('.env.example');
    expect(dev).toMatch(/^DSPD_PWD_CAPACIDADE=$/m);
    expect(dev).toMatch(/^# PG_CAPACIDADE_URL=postgres:\/\/dspd_api_capacidade:capacidade_dev@127\.0\.0\.1:5432\/metricas$/m);
    // homologação: a senha é fixa no compose; nada a preencher no .env.homolog
    expect(raiz('.env.homolog.example')).not.toMatch(/^DSPD_PWD_CAPACIDADE=/m);
    expect(dev).toContain('capacidade_homolog');
  });
  it('ferramenta da homologação não exige a senha (fixa e não secreta no compose)', () => {
    expect(raiz('tools/homolog/src/ambiente.ts')).not.toContain("'DSPD_PWD_CAPACIDADE'");
  });
  it('gerador do SQL do DBA: login com PWD_CAPACIDADE e GRANTs do papel no consolidado', () => {
    const mjs = raiz('scripts/gerar-sql-migracoes.mjs');
    expect(mjs).toContain("['dspd_api_capacidade', 'pwd_capacidade', 'PWD_CAPACIDADE']");
    expect(mjs).toContain('papelCapacidade: true');
    const sh = raiz('scripts/gerar-sql-migracoes.sh');
    expect(sh).toContain('-e PWD_CAPACIDADE=x');
    expect(sh).toMatch(/GRANT CONNECT ON DATABASE metricas_b TO [^"]*dspd_api_capacidade/);
  });
  it('deploy/sql gerado: papel criado, CONNECT e GRANTs por coluna do papel (só BusinessMap e core)', () => {
    const papeis = raiz('deploy/sql/00_papeis_e_banco.sql');
    expect(papeis).toContain("CREATE ROLE dspd_api_capacidade LOGIN PASSWORD :'pwd_capacidade';");
    expect(papeis).toContain('\\getenv pwd_capacidade PWD_CAPACIDADE');
    expect(papeis).toMatch(/GRANT CONNECT ON DATABASE metricas TO [^;]*dspd_api_capacidade/);
    const grants = raiz('deploy/sql/9000_grants.sql').split('\n').filter((l) => l.endsWith(' TO dspd_api_capacidade;'));
    expect(grants.length).toBeGreaterThan(3);
    expect(grants.join('\n')).not.toMatch(/dspd_ac\b|\bSELECT \*/);
    expect(grants.some((l) => /^GRANT USAGE ON SCHEMA dspd_bm, dspd_core TO/.test(l))).toBe(true);
  });
  it('PAPEIS fica sem o papel até o dono criá-lo em cada ambiente (verificarPapeis não quebra a migração onde ele não existe)', () => {
    expect(PAPEL_CAPACIDADE).toBe('dspd_api_capacidade');
    expect(PAPEIS).not.toContain(PAPEL_CAPACIDADE);
  });
});

const lint = async (arquivo: string, codigo: string): Promise<string[]> =>
  (await new ESLint({ cwd: server }).lintText(codigo, { filePath: `${server}${arquivo}` })).flatMap((r) => r.messages).filter((m) => m.severity === 2).map((m) => `${m.ruleId}: ${m.message}`);

describe('lint do pool e da montagem da aba Capacidade (R12-10, A3)', () => {
  it.each([
    ['src/modulos/metricas/zz.ts', "import { abrirPoolCapacidade } from '../capacidade/index.js';\nexport { abrirPoolCapacidade };\n"],
    ['src/modulos/acelerato/zz.ts', "import { abrirPoolCapacidade } from '../capacidade/pool.js';\nexport { abrirPoolCapacidade };\n"],
    ['src/plataforma/zz.ts', "import { abrirPoolCapacidade } from '../modulos/capacidade/index.js';\nexport { abrirPoolCapacidade };\n"],
    ['src/entradas/worker-zz.ts', "import { abrirPoolCapacidade } from '../modulos/capacidade/index.js';\nexport { abrirPoolCapacidade };\n"],
  ])('%s não importa o módulo (e por ele o pool) da aba', async (arquivo, codigo) => {
    const msgs = await lint(arquivo, codigo);
    expect(msgs.some((m) => m.includes('dspd_api_capacidade'))).toBe(true);
  });
  it.each(['src/app.ts', 'src/entradas/api.ts', 'src/entradas/openapi.ts'])('%s (quem monta a API) pode importar o módulo da aba', async (arquivo) => {
    const msgs = await lint(arquivo, "import { abrirPoolCapacidade } from '../modulos/capacidade/index.js';\nexport { abrirPoolCapacidade };\n");
    expect(msgs.filter((m) => m.includes('dspd_api_capacidade'))).toEqual([]);
  });
  it('dentro de modulos/capacidade o pool é livre', async () => {
    const msgs = await lint('src/modulos/capacidade/zz.ts', "import { abrirPoolCapacidade } from './pool.js';\nexport { abrirPoolCapacidade };\n");
    expect(msgs).toEqual([]);
  });
  it.each([
    "import { a } from '@metricas-dspd/metricas/businessmap';\nimport { b } from '@metricas-dspd/metricas/acelerato';\nexport { a, b };\n",
    "import { a } from '../businessmap/index.js';\nimport { b } from '@metricas-dspd/metricas/acelerato';\nexport { a, b };\n",
    "import { a } from '@metricas-dspd/metricas/acelerato';\nexport { b } from '@metricas-dspd/metricas/businessmap';\nexport { a };\n",
    "import { a } from '@metricas-dspd/metricas/businessmap';\nexport const b = import('@metricas-dspd/metricas/acelerato');\nexport { a };\n",
  ])('fora da montagem, importar os dois lados no mesmo arquivo falha (A3)', async (codigo) => {
    for (const arquivo of ['src/modulos/capacidade/repositorio.ts', 'src/modulos/capacidade/rotas.ts', 'src/modulos/capacidade/zz.ts']) {
      const msgs = await lint(arquivo, codigo);
      expect(msgs.some((m) => m.includes('junta o calculo'))).toBe(true);
    }
  });
  it('a montagem pode juntar os dois lados; um lado só, em qualquer arquivo, passa', async () => {
    const dois = "import { a } from '@metricas-dspd/metricas/businessmap';\nimport { b } from '@metricas-dspd/metricas/acelerato';\nexport { a, b };\n";
    expect((await lint('src/modulos/capacidade/montagem.ts', dois)).filter((m) => m.includes('junta o calculo'))).toEqual([]);
    expect(await lint('src/modulos/capacidade/zz.ts', "import { a } from '@metricas-dspd/metricas/businessmap';\nexport { a };\n")).toEqual([]);
    expect(await lint('src/modulos/capacidade/zz.ts', "import { b } from '@metricas-dspd/metricas/acelerato';\nexport { b };\n")).toEqual([]);
  });
  it('o lint não se desliga por diretiva inline', async () => {
    const msgs = await lint('src/modulos/capacidade/zz.ts', "/* eslint-disable fronteira/montagem */\nimport { a } from '@metricas-dspd/metricas/businessmap';\nimport { b } from '@metricas-dspd/metricas/acelerato';\nexport { a, b };\n");
    expect(msgs.some((m) => m.includes('junta o calculo'))).toBe(true);
  });
});
