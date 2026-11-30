import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';
import { regularidadeLigada } from '../src/entradas/interruptores.js';
import { carregarConfigApi } from '../src/plataforma/config.js';

// Pedido 059, B4 (ADR 0020 revisão 4, R4-5; CA-AP-4): interruptor `APONTAMENTO_NOMES` e guarda de partida, mais os testes estáticos sobre os arquivos de
// compose e de CI (nunca ligam o nome real; portas só em 127.0.0.1) e o lint do pool.
const BASE = { PG_API_URL: 'postgres://dspd_api:SENHA-SECRETA-059@127.0.0.1:5432/metricas' };
const cfg = (extra: Record<string, string>) => carregarConfigApi({ ...BASE, ...extra });
const recusa = (extra: Record<string, string>): string => {
  try { cfg(extra); } catch (e) { return (e as Error).message; }
  throw new Error('a partida deveria ter sido recusada');
};

const REDE = { APONTAMENTO_REDE_INTERNA: '10.0.0.0/8,192.168.0.0/16', APONTAMENTO_PROXIES: '10.244.0.0/16' };

describe('APONTAMENTO_NOMES (padrão desligado)', () => {
  it('ausente = desligado; 0 e 1 são aceitos; a rota só existe com PG_APONTAMENTO_URL', () => {
    expect(cfg({}).APONTAMENTO_NOMES).toBe('0');
    expect(cfg({ APONTAMENTO_NOMES: '0' }).APONTAMENTO_NOMES).toBe('0');
    expect(cfg({}).PG_APONTAMENTO_URL).toBeUndefined();
    expect(cfg({ PG_APONTAMENTO_URL: 'postgres://dspd_api_apontamento:x@h/db' }).PG_APONTAMENTO_URL).toContain('dspd_api_apontamento');
  });
  for (const valor of ['talvez', '', 'true', 'sim', '2'])
    it(`valor inválido recusa a partida e cita só o nome da variável: "${valor}"`, () => {
      const msg = recusa({ APONTAMENTO_NOMES: valor });
      expect(msg).toContain('APONTAMENTO_NOMES');
      expect(msg).not.toContain('SENHA-SECRETA-059');
    });
});

describe('guarda de partida com o nome real ligado (R4-5)', () => {
  const ligado = { APONTAMENTO_NOMES: '1' };
  it('aceita 127.0.0.1 e ::1', () => {
    expect(cfg({ ...ligado, HOST: '127.0.0.1' }).HOST).toBe('127.0.0.1');
    expect(cfg({ ...ligado, HOST: '::1' }).HOST).toBe('::1');
  });
  it('HOST=0.0.0.0 (o padrão) só com APONTAMENTO_PUBLICACAO_LOOPBACK=1', () => {
    expect(recusa(ligado)).toContain('HOST');
    expect(recusa({ ...ligado, HOST: '0.0.0.0' })).toContain('HOST');
    expect(cfg({ ...ligado, HOST: '0.0.0.0', APONTAMENTO_PUBLICACAO_LOOPBACK: '1' }).HOST).toBe('0.0.0.0');
    expect(recusa({ ...ligado, HOST: '0.0.0.0', APONTAMENTO_PUBLICACAO_LOOPBACK: '2' })).toContain('APONTAMENTO_PUBLICACAO_LOOPBACK');
  });
  it('rede local: HOST igual ao APONTAMENTO_REDE_LOCAL; endereço privado sem declarar é recusado', () => {
    expect(cfg({ ...ligado, HOST: '192.168.1.20', APONTAMENTO_REDE_LOCAL: '192.168.1.20' }).HOST).toBe('192.168.1.20');
    expect(recusa({ ...ligado, HOST: '192.168.1.20' })).toContain('HOST');
    expect(recusa({ ...ligado, HOST: '192.168.1.21', APONTAMENTO_REDE_LOCAL: '192.168.1.20' })).toContain('HOST');
  });
  it('HOST público, `::` ou nome de host são recusados', () => {
    for (const HOST of ['::', '8.8.8.8', 'minha-maquina', 'localhost']) expect(recusa({ ...ligado, HOST }), HOST).toContain('HOST');
  });
  it('desligado, o HOST padrão passa (ambiente de homologação e CI nunca ligam)', () => {
    expect(cfg({ APONTAMENTO_NOMES: '0', HOST: '0.0.0.0' }).HOST).toBe('0.0.0.0');
  });
});

describe('APONTAMENTO_REDE_LOCAL: um IPv4 privado específico', () => {
  for (const valor of ['10.1.2.3', '172.16.0.5', '172.31.255.254', '192.168.0.1'])
    it(`aceita ${valor}`, () => { expect(cfg({ APONTAMENTO_REDE_LOCAL: valor }).APONTAMENTO_REDE_LOCAL).toBe(valor); });
  for (const valor of ['0.0.0.0', '::', '192.168.1.0/24', '192.168.1.2,192.168.1.3', 'minha-maquina', '8.8.8.8', '172.32.0.1', '172.15.0.1', '11.0.0.1', '192.168.1.256', '192.168.01.1', ' 192.168.1.2'])
    it(`recusa "${valor}" (mesmo com o nome real desligado)`, () => { expect(recusa({ APONTAMENTO_REDE_LOCAL: valor })).toContain('APONTAMENTO_REDE_LOCAL'); });
  it('vazio é "não declarado"', () => { expect(cfg({ APONTAMENTO_REDE_LOCAL: '' }).APONTAMENTO_REDE_LOCAL).toBeUndefined(); });
});

const raiz = fileURLToPath(new URL('../../', import.meta.url));
const ler = (c: string): string => readFileSync(`${raiz}${c}`, 'utf8');

describe('arquivos de compose e de CI (R4-5)', () => {
  const composes = ['docker-compose.yml', 'docker-compose.homolog.yml'];
  const workflows = readdirSync(`${raiz}.github/workflows`).filter((f) => f.endsWith('.yml')).map((f) => `.github/workflows/${f}`);
  it('nenhum liga APONTAMENTO_NOMES (homologação, CI e servidor nunca ligam o nome real)', () => {
    for (const a of [...composes, ...workflows]) expect(ler(a), a).not.toMatch(/APONTAMENTO_NOMES\s*[:=]\s*["']?1/);
    expect(ler('docker-compose.yml')).toContain('APONTAMENTO_NOMES: ${APONTAMENTO_NOMES:-0}');
    expect(ler('docker-compose.homolog.yml')).not.toMatch(/PG_APONTAMENTO_URL|APONTAMENTO_NOMES/); // a rota nem existe em homologação
  });
  it('toda porta publicada é só em 127.0.0.1, e o contêiner declara a publicação em loopback', () => {
    for (const a of composes) {
      const portas = [...ler(a).matchAll(/ports:\s*\[?\s*-?\s*"([^"]+)"/g)].map((m) => m[1]!);
      expect(portas.length, a).toBeGreaterThan(0);
      for (const p of portas) expect(p, a).toMatch(/^127\.0\.0\.1:/);
    }
    expect(ler('docker-compose.yml')).toContain('APONTAMENTO_PUBLICACAO_LOOPBACK: "1"');
  });
  it('P-110-36 (C4): produção segue com APONTAMENTO_NOMES "0" literal e sem as listas de origem; o nginx anexa o X-Forwarded-For', () => {
    const prod = ler('docker-compose.prod.yml');
    expect(prod).toContain('APONTAMENTO_NOMES: "0"');
    expect(prod).not.toMatch(/APONTAMENTO_REDE_INTERNA|APONTAMENTO_PROXIES/);
    expect(ler('docker/web/nginx.conf')).toMatch(/location \/api\/ \{[^}]*proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;/);
  });
  it('o nginx do painel repassa o Host original para a validação de Host valer atrás dele', () => {
    expect(ler('docker/web/nginx.conf')).toMatch(/location \/api\/ \{[^}]*proxy_set_header Host \$host;/);
  });
});

describe('lint do pool (R4-5): só o módulo da aba o conhece; diretiva inline proibida em todo o server', () => {
  const eslint = new ESLint({ cwd: fileURLToPath(new URL('..', import.meta.url)) });
  const mensagens = async (codigo: string, arquivo: string) => (await eslint.lintText(codigo, { filePath: fileURLToPath(new URL(`../${arquivo}`, import.meta.url)) }))[0]!.messages;
  it('outro módulo importar o módulo da aba (e por ele o pool) falha o lint', async () => {
    for (const origem of ["'../apontamento/index.js'", "'../apontamento/pool.js'", "'../../modulos/apontamento/index.js'"]) {
      const m = await mensagens(`import { abrirPoolApontamento } from ${origem};\nexport const x = abrirPoolApontamento;\n`, 'src/modulos/metricas/zz-lint.ts');
      expect(m.map((x) => x.ruleId), origem).toContain('no-restricted-imports');
    }
  });
  it('só app, entrada api e openapi importam o módulo da aba; outra entrada ou plataforma, nem pelo index (A1 do parecer da rota)', async () => {
    const codigo = (origem: string) => `import { abrirPoolApontamento } from ${origem};\nexport const x = abrirPoolApontamento;\n`;
    for (const [arquivo, origem] of [['src/entradas/zz-lint.ts', "'../modulos/apontamento/index.js'"], ['src/plataforma/zz-lint.ts', "'../modulos/apontamento/index.js'"], ['src/zz-lint.ts', "'./modulos/apontamento/index.js'"], ['src/entradas/worker.ts', "'../modulos/apontamento/index.js'"]] as const) {
      expect((await mensagens(codigo(origem), arquivo)).map((x) => x.ruleId), `${arquivo} ${origem}`).toContain('no-restricted-imports');
    }
    expect(await mensagens(codigo("'../modulos/apontamento/index.js'"), 'src/entradas/api.ts')).toEqual([]);
    expect(await mensagens(codigo("'../modulos/apontamento/index.js'"), 'src/entradas/openapi.ts')).toEqual([]);
    expect(await mensagens(codigo("'./modulos/apontamento/index.js'"), 'src/app.ts')).toEqual([]);
  });
  it('a entrada api e o app podem importar o index do módulo; arquivo interno dele não', async () => {
    expect(await mensagens("import { abrirPoolApontamento } from '../modulos/apontamento/index.js';\nexport const x = abrirPoolApontamento;\n", 'src/entradas/api.ts')).toEqual([]);
    const m = await mensagens("import { abrirPoolApontamento } from '../modulos/apontamento/pool.js';\nexport const x = abrirPoolApontamento;\n", 'src/entradas/zz-lint.ts');
    expect(m.map((x) => x.ruleId)).toContain('no-restricted-imports');
  });
  it('a biblioteca do coletor só entra em modulos/businessmap', async () => {
    const codigo = "import { MASCARA_FLAG } from '@metricas-dspd/metricas/coletor';\nexport const x = MASCARA_FLAG;\n";
    expect((await mensagens(codigo, 'src/modulos/apontamento/zz-lint.ts')).map((x) => x.ruleId)).toContain('no-restricted-imports');
    expect((await mensagens(codigo, 'src/plataforma/zz-lint.ts')).map((x) => x.ruleId)).toContain('no-restricted-imports');
    expect((await mensagens(codigo, 'src/modulos/businessmap/apontamento/zz-lint.ts')).map((x) => x.ruleId)).not.toContain('no-restricted-imports');
  });
  it('no módulo da aba a diretiva eslint-disable é ignorada: o import proibido continua falhando', async () => {
    const m = await mensagens("// eslint-disable-next-line no-restricted-imports\nimport { MASCARA_FLAG } from '@metricas-dspd/metricas/coletor';\nexport const x = MASCARA_FLAG;\n", 'src/modulos/apontamento/zz-lint.ts');
    expect(m.map((x) => x.ruleId)).toContain('no-restricted-imports');
  });
  it('em todo o server a diretiva eslint-disable é ignorada: nenhum módulo, entrada ou plataforma desliga a regra do pool', async () => {
    for (const [arquivo, origem] of [['src/modulos/metricas/zz-lint.ts', "'../apontamento/index.js'"], ['src/entradas/zz-lint.ts', "'../modulos/apontamento/index.js'"], ['src/plataforma/zz-lint.ts', "'../modulos/apontamento/pool.js'"]] as const) {
      const m = await mensagens(`// eslint-disable-next-line no-restricted-imports\nimport { abrirPoolApontamento } from ${origem};\nexport const x = abrirPoolApontamento;\n`, arquivo);
      expect(m.map((x) => x.ruleId), arquivo).toContain('no-restricted-imports');
    }
    const bloco = await mensagens("/* eslint-disable */\nimport { abrirPoolApontamento } from '../apontamento/index.js';\nexport const x = abrirPoolApontamento;\n", 'src/modulos/operacao/zz-lint.ts');
    expect(bloco.map((x) => x.ruleId)).toContain('no-restricted-imports');
  });
});

describe('APONTAMENTO_HOSTS (P-110-27)', () => {
  it('ausente ou vazia = indefinida; lista aceita, em minúscula, com espaços tolerados', () => {
    expect(cfg({}).APONTAMENTO_HOSTS).toBeUndefined();
    expect(cfg({ APONTAMENTO_HOSTS: '' }).APONTAMENTO_HOSTS).toBeUndefined();
    expect(cfg({ APONTAMENTO_HOSTS: 'Metricas-DSPD.homol.redeunifique.com.br, outro.exemplo.com' }).APONTAMENTO_HOSTS).toEqual(['metricas-dspd.homol.redeunifique.com.br', 'outro.exemplo.com']);
  });
  for (const valor of ['https://a.exemplo.com', 'a.exemplo.com:3000', '*.exemplo.com', 'a.exemplo.com/x', 'a b.com', 'a.exemplo.com,', ',a.com', '-a.com', 'a..com', 'a_b.com', 'SEGREDO-110@x.com', '0.0.0.0', '10.0.0.5', '8.8.8.8', '127.0.0.1', '2130706433', '::1', '[::1]', '.redeunifique.com.br', 'a,,b', 'a.com.', 'a.com,10.0.0.5', '1.2.3.4.5', 'a.1', '::', 'a, ,b', 'a b.exemplo.com'])
    it(`valor inválido recusa a partida sem ecoar o valor: "${valor}"`, () => {
      const msg = recusa({ APONTAMENTO_HOSTS: valor });
      expect(msg).toContain('APONTAMENTO_HOSTS');
      expect(msg).not.toContain('SEGREDO-110');
      expect(msg).not.toContain(valor);
    });
  it('rótulos com dígito e último rótulo com letra seguem aceitos', () => {
    expect(cfg({ APONTAMENTO_HOSTS: 'metricas-dspd.prd.redeunifique.com.br,10a.exemplo.com,localhost' }).APONTAMENTO_HOSTS)
      .toEqual(['metricas-dspd.prd.redeunifique.com.br', '10a.exemplo.com', 'localhost']);
  });
  it('R8-1 (troca a R7-4): APONTAMENTO_NOMES=1 com a lista de hosts e SEM as listas de origem recusa a partida, em qualquer escuta, com mensagem fixa', () => {
    for (const extra of [{ HOST: '127.0.0.1' }, { HOST: '0.0.0.0', APONTAMENTO_PUBLICACAO_LOOPBACK: '1' }, { HOST: '0.0.0.0' }] as Record<string, string>[]) {
      const msg = recusa({ ...extra, APONTAMENTO_NOMES: '1', APONTAMENTO_HOSTS: 'segredo-110.exemplo.com' });
      expect(msg).toContain('APONTAMENTO_REDE_INTERNA');
      expect(msg).not.toContain('segredo-110');
    }
    expect(cfg({ HOST: '127.0.0.1', APONTAMENTO_NOMES: '1', APONTAMENTO_HOSTS: '' }).APONTAMENTO_NOMES).toBe('1');
  });
  it('sem APONTAMENTO_HOSTS a guarda de escuta da R4-5 segue valendo, com ou sem as listas', () => {
    expect(recusa({ APONTAMENTO_NOMES: '1' })).toContain('HOST');
    expect(recusa({ APONTAMENTO_NOMES: '1', ...REDE })).toContain('HOST');
  });
});

describe('P-110-36: APONTAMENTO_REDE_INTERNA e APONTAMENTO_PROXIES (R8-1)', () => {
  const ligado = { APONTAMENTO_NOMES: '1', APONTAMENTO_HOSTS: 'segredo-110.exemplo.com', HOST: '0.0.0.0' };
  it('aceita o nome real em ambiente compartilhado com as duas listas, sem guarda de escuta', () => {
    const c = cfg({ ...ligado, ...REDE });
    expect(c.APONTAMENTO_REDE_INTERNA).toEqual(['10.0.0.0/8', '192.168.0.0/16']);
    expect(c.APONTAMENTO_PROXIES).toEqual(['10.244.0.0/16']);
  });
  for (const extra of [{ APONTAMENTO_REDE_INTERNA: '' }, { APONTAMENTO_REDE_INTERNA: '  ' }, { APONTAMENTO_REDE_INTERNA: ',' }, { APONTAMENTO_PROXIES: '' }, { APONTAMENTO_PROXIES: ',' }])
    it(`lista vazia recusa a partida: ${JSON.stringify(extra)}`, () => {
      const msg = recusa({ ...ligado, ...REDE, ...extra });
      expect(msg).toMatch(/APONTAMENTO_(REDE_INTERNA|PROXIES)/);
      expect(msg).not.toContain('segredo-110');
    });
  for (const valor of ['0.0.0.0/0', '8.8.8.0/24', '10.0.0.0/7', '172.16.0.0/11', '172.32.0.0/16', '10.1.2.3', '10.1.2.3/8', '172.16.0.1/12', '192.168.0.1/16', '10.0.0.0/33', '10.0.0.0/08', 'fd00::/8', 'rede.exemplo.com', '10.0.0.0/8,,192.168.0.0/16', '10.0.0.256/16', '192.168.0.0/16 x'])
    for (const nome of ['APONTAMENTO_REDE_INTERNA', 'APONTAMENTO_PROXIES'])
      it(`${nome}="${valor}" recusa sem ecoar o valor (mesmo com o nome real desligado)`, () => {
        const msg = recusa({ ...REDE, [nome]: valor });
        expect(msg).toContain(nome);
        expect(msg).not.toContain(valor);
      });
  it('proxies exigem prefixo mínimo /16; a rede interna aceita /8', () => {
    expect(recusa({ ...REDE, APONTAMENTO_PROXIES: '10.0.0.0/8' })).toContain('APONTAMENTO_PROXIES');
    expect(cfg({ ...REDE, APONTAMENTO_REDE_INTERNA: '172.16.0.0/12' }).APONTAMENTO_REDE_INTERNA).toEqual(['172.16.0.0/12']);
  });
  it('aceita /32 com IP de máquina (bits de host ligados só contam contra a máscara do próprio prefixo)', () => {
    expect(cfg({ ...REDE, APONTAMENTO_REDE_INTERNA: '10.1.2.3/32,192.168.1.5/32,172.16.5.9/32' }).APONTAMENTO_REDE_INTERNA).toEqual(['10.1.2.3/32', '192.168.1.5/32', '172.16.5.9/32']);
    expect(cfg({ ...REDE, APONTAMENTO_PROXIES: '10.244.3.7/32' }).APONTAMENTO_PROXIES).toEqual(['10.244.3.7/32']);
  });
  it('uma lista sem a outra recusa, com o interruptor ligado ou desligado', () => {
    for (const nomes of ['0', '1']) {
      expect(recusa({ APONTAMENTO_NOMES: nomes, APONTAMENTO_REDE_INTERNA: '10.0.0.0/8' })).toContain('APONTAMENTO_PROXIES');
      expect(recusa({ APONTAMENTO_NOMES: nomes, APONTAMENTO_PROXIES: '10.244.0.0/16' })).toContain('APONTAMENTO_REDE_INTERNA');
    }
  });
  it('desligado, as listas são aceitas e sem efeito', () => {
    expect(cfg({ APONTAMENTO_NOMES: '0', ...REDE }).APONTAMENTO_NOMES).toBe('0');
  });
});

describe('REGULARIDADE_APONTAMENTO (padrão desligado; pedido 113, R10-8)', () => {
  it('ausente = desligado; 0 e 1 são aceitos', () => {
    expect(cfg({}).REGULARIDADE_APONTAMENTO).toBe('0');
    expect(cfg({ REGULARIDADE_APONTAMENTO: '0' }).REGULARIDADE_APONTAMENTO).toBe('0');
    expect(cfg({ REGULARIDADE_APONTAMENTO: '1' }).REGULARIDADE_APONTAMENTO).toBe('1');
  });
  for (const valor of ['talvez', '', 'true', 'sim', '2'])
    it(`valor inválido recusa a partida e cita só o nome da variável: "${valor}"`, () => {
      const msg = recusa({ REGULARIDADE_APONTAMENTO: valor });
      expect(msg).toContain('REGULARIDADE_APONTAMENTO');
      expect(msg).not.toContain('SENHA-SECRETA-059');
    });
  it('é independente do interruptor de nome: ligar a regularidade não liga o nome real', () => {
    const c = cfg({ REGULARIDADE_APONTAMENTO: '1' });
    expect(c.APONTAMENTO_NOMES).toBe('0');
  });
});

describe('REGULARIDADE_APONTAMENTO: só o valor 1 liga a rota (A3 do review, R10-8)', () => {
  it('a leitura da entrada api: só "1" liga; 0, vazio, ausente, true, sim e qualquer outro valor deixam desligada', () => {
    expect(regularidadeLigada('1')).toBe(true);
    for (const v of ['0', '', undefined, 'true', 'sim', 'TRUE', ' 1', '1 ', '01', '2', 'on']) expect(regularidadeLigada(v), String(v)).toBe(false);
  });
  it('pela configuração, ponta a ponta: só 1 chega ligado; ausente fica 0 e os demais valores recusam a partida', () => {
    expect(regularidadeLigada(cfg({ REGULARIDADE_APONTAMENTO: '1' }).REGULARIDADE_APONTAMENTO)).toBe(true);
    expect(regularidadeLigada(cfg({ REGULARIDADE_APONTAMENTO: '0' }).REGULARIDADE_APONTAMENTO)).toBe(false);
    expect(regularidadeLigada(cfg({}).REGULARIDADE_APONTAMENTO)).toBe(false);
    for (const v of ['', 'true', 'sim', '2']) expect(recusa({ REGULARIDADE_APONTAMENTO: v }), v).toContain('REGULARIDADE_APONTAMENTO');
  });
  it('a entrada api usa a função testada, sem comparação própria', () => {
    const fonte = readFileSync(fileURLToPath(new URL('../src/entradas/api.ts', import.meta.url)), 'utf8');
    expect(fonte).toContain('regularidade: regularidadeLigada(cfg.REGULARIDADE_APONTAMENTO)');
    expect(fonte).not.toMatch(/REGULARIDADE_APONTAMENTO\s*[!=]==/);
  });
});

describe('E1.162 (A6): razão fixa quando HOST recusa a rede local', () => {
  const ligado = { APONTAMENTO_NOMES: '1', PG_APONTAMENTO_URL: 'postgres://dspd_api_apontamento:x@h/db' };
  it('a mensagem leva a razão fixa e nunca o endereço configurado', () => {
    const msg = recusa({ ...ligado, HOST: '192.168.7.77' });
    expect(msg).toContain('variáveis: HOST');
    expect(msg).toContain('razão:');
    expect(msg).not.toContain('192.168.7.77');
    expect(msg).not.toContain('SENHA-SECRETA-059');
  });
  it('recusa que não é do HOST não ganha a razão', () => {
    expect(recusa({ APONTAMENTO_NOMES: 'talvez' })).not.toContain('razão:');
  });
});
