import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';
import * as coletor from '@metricas-dspd/metricas/coletor';
import * as businessmap from '../src/modulos/businessmap/index.js';

// K-088 (ADR 0020 item 3, B-2): a biblioteca do coletor só entra em modulos/businessmap, e nenhuma forma de import contorna o lint.
const raiz = fileURLToPath(new URL('..', import.meta.url));
const eslint = new ESLint({ cwd: raiz });
const PACOTE = '@metricas-dspd/metricas/coletor';

const erros = async (arquivo: string, codigo: string) =>
  (await eslint.lintText(codigo, { filePath: `${raiz}/${arquivo}` }))
    .flatMap((r) => r.messages)
    .filter((m) => m.severity === 2)
    .map((m) => m.ruleId);

describe('fronteira do coletor no eslint (K-088)', () => {
  it.each([
    ['pacote fora dos módulos', 'src/plataforma/zz.ts', `import { houveTroca } from '${PACOTE}';\nexport { houveTroca };\n`],
    ['relativo profundo fora dos módulos', 'src/plataforma/zz.ts', "import { houveTroca } from '../../../packages/metricas/src/coletor/houveTroca.js';\nexport { houveTroca };\n"],
    ['relativo profundo no app', 'src/app.ts', "import { houveTroca } from '../../packages/metricas/src/coletor/index.js';\nexport { houveTroca };\n"],
    ['pacote no seed', 'src/plataforma/db/seed.ts', `import { houveTroca } from '${PACOTE}';\nexport { houveTroca };\n`],
    ['pacote em migração', 'migrations/zz.ts', `import { houveTroca } from '${PACOTE}';\nexport { houveTroca };\n`],
    ['import() literal', 'src/modulos/operacao/zz.ts', `export const m = await import('${PACOTE}');\n`],
    ['import() com template sem expressão', 'src/modulos/operacao/zz.ts', `export const m = await import(\`${PACOTE}\`);\n`],
    ['export * (reexportação)', 'src/modulos/operacao/zz.ts', `export * from '${PACOTE}';\n`],
    ['alias no export nomeado', 'src/modulos/operacao/zz.ts', `export { houveTroca as h } from '${PACOTE}';\n`],
    ['alias no import nomeado', 'src/modulos/metricas/zz.ts', `import { houveTroca as h } from '${PACOTE}';\nexport { h };\n`],
    ['import de namespace', 'src/modulos/metricas/zz.ts', `import * as c from '${PACOTE}';\nexport { c };\n`],
    ['tipo por import()', 'src/modulos/operacao/zz.ts', `export type T = typeof import('${PACOTE}');\n`],
    ['import = require', 'src/modulos/operacao/zz.ts', `import x = require('${PACOTE}');\nexport { x };\n`],
    ['eslint-disable-next-line', 'src/modulos/operacao/zz.ts', `// eslint-disable-next-line\nimport { houveTroca } from '${PACOTE}';\nexport { houveTroca };\n`],
    ['eslint-disable do arquivo', 'src/plataforma/zz.ts', `/* eslint-disable */\nimport { houveTroca } from '${PACOTE}';\nexport { houveTroca };\n`],
    ['eslint-disable em .mjs', 'src/plataforma/zz.mjs', `// eslint-disable-next-line\nimport { houveTroca } from '${PACOTE}';\nexport { houveTroca };\n`],
    // Contornos dos pareceres da E2.426/E2.427: caminho relativo com segmento a mais, o dist compilado e o .tsx.
    ['relativo com src//coletor', 'src/plataforma/zz.ts', "import { houveTroca } from '../../../packages/metricas/src//coletor/houveTroca.js';\nexport { houveTroca };\n"],
    ['relativo com ./src/coletor', 'src/plataforma/zz.ts', "import { houveTroca } from '../../../packages/metricas/./src/coletor/houveTroca.js';\nexport { houveTroca };\n"],
    ['relativo com src/../src/coletor', 'src/plataforma/zz.ts', "import { houveTroca } from '../../../packages/metricas/src/../src/coletor/houveTroca.js';\nexport { houveTroca };\n"],
    ['relativo para o dist/coletor', 'src/plataforma/zz.ts', "import { houveTroca } from '../../../packages/metricas/dist/coletor/index.js';\nexport { houveTroca };\n"],
    ['pacote em .tsx', 'src/plataforma/zz.tsx', `import { houveTroca } from '${PACOTE}';\nexport { houveTroca };\n`],
    ['eslint-disable em .tsx', 'src/plataforma/zz.tsx', `/* eslint-disable */\nimport { houveTroca } from '${PACOTE}';\nexport { houveTroca };\n`],
    // Segunda volta (E2.442): percent-encoding no especificador (A6 da segurança) e escape no template do import().
    ['percent-encoding no import', 'src/plataforma/zz.ts', "import { houveTroca } from '../../../packages/metricas/src/%63oletor/houveTroca.js';\nexport { houveTroca };\n"],
    ['percent-encoding no export *', 'src/plataforma/zz.ts', "export * from '../../../packages/metricas/src/%63oletor/index.js';\n"],
    ['percent-encoding no import()', 'src/plataforma/zz.ts', "export const m = await import('../../../packages/metricas/src/%63oletor/index.js');\n"],
    ['percent-encoding no import() com template', 'src/plataforma/zz.ts', 'export const m = await import(`../../../packages/metricas/src/%63oletor/index.js`);\n'],
    ['escape unicode no template do import()', 'src/plataforma/zz.ts', 'export const m = await import(`@metricas-dspd/metricas/\\u0063oletor`);\n'],
  ])('%s: recusa', async (_forma, arquivo, codigo) => {
    expect(await erros(arquivo, codigo)).toContain('fronteira/coletor');
  });

  it.each([
    ['import() com caminho em variável', `const m = '${PACOTE}';\nexport const x = await import(m);\n`],
    ['import() com template calculado', "const p = 'coletor';\nexport const x = await import(`@metricas-dspd/metricas/${p}`);\n"],
    ['createRequire', `import { createRequire } from 'node:module';\nexport const x = createRequire(import.meta.url)('${PACOTE}');\n`],
    ['require', `export const x = require('${PACOTE}');\n`],
    // createRequire e node:module por qualquer caminho (pareceres da E2.426/E2.427).
    ['createRequire por desestruturação do default', "import m from 'node:module';\nconst { createRequire: cr } = m;\nexport const x = cr(import.meta.url)(process.argv[2]);\n"],
    ['createRequire por desestruturação do import()', "const { createRequire } = await import('node:module');\nexport const x = createRequire(import.meta.url)(process.argv[2]);\n"],
    ['createRequire por colchete', "import * as m from 'node:module';\nexport const x = m['createRequire'](import.meta.url)(process.argv[2]);\n"],
    ['process.getBuiltinModule', "export const x = process.getBuiltinModule('node:module')['createRequire'](import.meta.url)(process.argv[2]);\n"],
    ['getBuiltinModule por colchete', "export const x = process['getBuiltinModule']('module');\n"],
    ['import de outro nome de node:module', "import { builtinModules } from 'node:module';\nexport { builtinModules };\n"],
    ['import() de module com template', 'export const m = await import(`module`);\n'],
    // Segunda volta (E2.442): template e chave literal (A5 do review); desestruturação sem import de node:module (A6 do review, A2 do QA).
    ['getBuiltinModule por colchete com template', 'export const x = process[`getBuiltinModule`](\'module\');\n'],
    ['getBuiltinModule por chave literal na desestruturação', "const { 'getBuiltinModule': g } = process;\nexport const x = g('module');\n"],
    ['getBuiltinModule por chave template na desestruturação', 'const { [`getBuiltinModule`]: g } = process;\nexport const x = g(\'module\');\n'],
    ['createRequire por desestruturação sem import de node:module', 'declare const obj: Record<string, never>;\nconst { createRequire } = obj;\nexport { createRequire };\n'],
    ['createRequire por desestruturação de parâmetro', 'export const f = ({ createRequire }: Record<string, () => void>) => createRequire();\n'],
    ['createRequire por chave literal na desestruturação', "declare const obj: Record<string, never>;\nconst { 'createRequire': cr } = obj;\nexport { cr };\n"],
    ['createRequire por colchete com template', 'declare const obj: Record<string, () => void>;\nexport const x = obj[`createRequire`]();\n'],
    ['import() de module com escape no template', 'export const m = await import(`modu\\u006ce`);\n'],
  ])('%s: recusa o caminho calculado', async (_forma, codigo) => {
    expect(await erros('src/modulos/operacao/zz.ts', codigo)).toContain('fronteira/import-calculado');
  });

  it.each([
    ['import() calculado em .tsx', 'src/plataforma/zz.tsx', 'const n = process.argv[2];\nexport const m = await import(n);\n'],
    // A exceção vale só para o checksums-cli.ts, e nele só para o import() calculado.
    ['import() calculado ao lado do checksums-cli.ts', 'src/plataforma/db/zz.ts', 'const n = process.argv[2];\nexport const m = await import(`./${n}`);\n'],
    ['createRequire no checksums-cli.ts', 'src/plataforma/db/checksums-cli.ts', "import { createRequire } from 'node:module';\nexport const x = createRequire(import.meta.url)(process.argv[2]);\n"],
    ['require no checksums-cli.ts', 'src/plataforma/db/checksums-cli.ts', 'export const x = require(process.argv[2]);\n'],
    // K-432: chave calculada em Reflect.get e em process alcança createRequire e getBuiltinModule sem escrever o nome.
    ['Reflect.get com chave calculada sobre process', 'src/plataforma/zz.ts', "const k = process.argv[2];\nexport const g = Reflect.get(process, k);\n"],
    ['Reflect.get com chave calculada sobre módulo', 'src/plataforma/zz.ts', "import * as fs from 'node:fs';\nconst k = process.argv[2];\nexport const g = Reflect['get'](fs, k);\n"],
    ['Reflect.get com chave literal getBuiltinModule', 'src/plataforma/zz.ts', "export const g = Reflect.get(process, 'getBuiltinModule');\n"],
    ['process com chave calculada', 'src/plataforma/zz.ts', 'const k = process.argv[2];\nexport const g = process[k];\n'],
    ['Reflect.get com chave calculada no checksums-cli.ts', 'src/plataforma/db/checksums-cli.ts', 'const k = process.argv[2];\nexport const g = Reflect.get(process, k);\n'],
    ['globalThis com chave calculada', 'src/plataforma/zz.ts', 'const k = process.argv[2] ?? \'\';\nexport const g = globalThis[k];\n'],
    ['globalThis.process com chave calculada', 'src/plataforma/zz.ts', 'const k = process.argv[2] ?? \'\';\nexport const g = globalThis.process[k];\n'],
    ['globalThis.Reflect.get com chave calculada', 'src/plataforma/zz.ts', 'const k = process.argv[2];\nexport const g = globalThis.Reflect.get(process, k);\n'],
  ])('%s: recusa o caminho calculado', async (_forma, arquivo, codigo) => {
    expect(await erros(arquivo, codigo)).toContain('fronteira/import-calculado');
  });

  // K-432, segunda volta (A3 e A5 da segurança): objeto da chave calculada embrulhado em tipo, global por colchete, vírgula ou dois passos, e Reflect.
  // Cada caso compila com strict (o tsc da conferência lê o trecho entre os marcadores FORMAS-INICIO e FORMAS-FIM).
  // FORMAS-INICIO
  const FORMAS_CHAVE: [string, string][] = [
    ['process embrulhado em as any', 'export const f = (k: string) => (process as any)[k];\n'],
    ['process com não nulo', 'export const f = (k: keyof NodeJS.Process) => process![k];\n'],
    ['globalThis embrulhado em as any', 'export const f = (k: string) => (globalThis as any)[k];\n'],
    ['globalThis.process embrulhado em as any', 'export const f = (k: string) => (globalThis.process as any)[k];\n'],
    ['process com satisfies e as', 'export const f = (k: string) => (process satisfies object as any)[k];\n'],
    ['process com asserção de tipo <any>', 'export const f = (k: string) => (<any>process)[k];\n'],
    ['global embrulhado em as any', 'export const f = (k: string) => (global as any)[k];\n'],
    ['globalThis com cast para Record', 'export const f = (k: string) => (globalThis as Record<string, unknown>)[k];\n'],
    ['globalThis[process] por colchete literal', "export const f = (k: keyof NodeJS.Process) => globalThis['process'][k];\n"],
    ['globalThis.globalThis.process com chave calculada', 'export const f = (k: keyof NodeJS.Process) => globalThis.globalThis.process[k];\n'],
    ['vírgula antes de globalThis com chave calculada', 'export const f = (k: keyof NodeJS.Process) => (Math.random(), globalThis).process[k];\n'],
    ['globalThis[Reflect].get por colchete literal', "export const f = (k: string) => globalThis['Reflect'].get(process, k);\n"],
    ['globalThis[process] embrulhado com chave calculada', "export const f = (k: string) => (globalThis['process'] as any)[k];\n"],
    ['globalThis[Reflect] por colchete com chave calculada', "export const f = (k: keyof typeof Reflect) => globalThis['Reflect'][k];\n"],
    ['Reflect com chave calculada', 'export const f = (k: keyof typeof Reflect) => Reflect[k];\n'],
    ['Reflect embrulhado com chave calculada', 'export const f = (k: string) => (Reflect as any)[k](process, k);\n'],
    ['Reflect.get com o Reflect embrulhado', 'export const f = (k: string) => (Reflect as typeof Reflect).get(process, k);\n'],
    // Terceira volta (A6 da segurança, S5 a S10, a última): embrulhos em qualquer profundidade, vírgula e Reflect.get por dois passos ou embrulhado.
    ['process com três embrulhos de tipo', 'export const f = (k: string) => (process as unknown as object as Record<string, unknown>)[k];\n'],
    ['vírgula antes de process embrulhado', 'export const f = (k: string) => (Math.random(), process as unknown as Record<string, unknown>)[k];\n'],
    ['vírgula antes de globalThis embrulhado', 'export const f = (k: string) => (Math.random(), globalThis as unknown as Record<string, unknown>)[k];\n'],
    ['vírgula antes de Reflect.get', 'export const f = (k: string) => (Math.random(), Reflect).get(process, k);\n'],
    ['Reflect.get com globalThis embrulhado', 'export const f = (k: string) => (globalThis as unknown as { Reflect: typeof Reflect }).Reflect.get(process, k);\n'],
    ['Reflect.get por globalThis.globalThis', 'export const f = (k: string) => globalThis.globalThis.Reflect.get(process, k);\n'],
    ['Reflect.get por global embrulhado', 'export const f = (k: string) => (global as unknown as { Reflect: typeof Reflect }).Reflect.get(process, k);\n'],
    ['vírgula antes de process com chave calculada', 'export const f = (k: keyof NodeJS.Process) => (Math.random(), process)[k];\n'],
  ];
  const FORMAS_CONSTRUTOR: [string, string][] = [
    ['construtor embrulhado em as any', "declare const g: () => unknown;\nexport const x = (g.constructor as any)(process.argv[2] ?? '');\n"],
    ['construtor com não nulo', "declare const g: () => unknown;\nexport const x = g.constructor!(process.argv[2] ?? '');\n"],
    ['new sobre construtor embrulhado', "declare const g: () => unknown;\nexport const x = new (g.constructor as any)(process.argv[2] ?? '');\n"],
    ['construtor com vírgula', "declare const g: () => unknown;\nexport const x = (0, g.constructor)(process.argv[2] ?? '');\n"],
    ['construtor guardado em variável', "declare const g: () => unknown;\nconst c = g.constructor;\nexport const x = c(process.argv[2] ?? '');\n"],
    ['construtor por template', "declare const f: () => unknown;\nexport const x = f[`constructor`](process.argv[2] ?? '');\n"],
    ['construtor indexado por variável chamada name', 'declare const f: () => unknown;\nexport const x = (name: keyof Function) => f.constructor[name];\n'],
    ['construtor com .call', "declare const f: () => unknown;\nexport const x = f.constructor.call(null, process.argv[2] ?? '');\n"],
    ['construtor com .bind', "declare const f: () => unknown;\nexport const x = f.constructor.bind(null, process.argv[2] ?? '')();\n"],
    ['construtor com Reflect.apply', "declare const f: () => unknown;\nexport const x = Reflect.apply(f.constructor, null, [process.argv[2] ?? '']);\n"],
  ];
  // FORMAS-FIM
  it.each(FORMAS_CHAVE)('%s: recusa a chave calculada', async (_forma, codigo) => {
    expect(await erros('src/plataforma/zz.ts', codigo)).toContain('fronteira/import-calculado');
  });
  it.each(FORMAS_CONSTRUTOR)('%s: recusa o construtor', async (_forma, codigo) => {
    expect(await erros('src/plataforma/zz.ts', codigo)).toContain('fronteira/codigo-em-string');
  });
  it('a chave calculada embrulhada também cai no checksums-cli.ts', async () => {
    expect(await erros('src/plataforma/db/checksums-cli.ts', 'export const f = (k: string) => (process as any)[k];\n')).toContain('fronteira/import-calculado');
  });

  // Código em string faz import() fora da vista do lint (A4 da segurança, E2.442). O alvo vem partido, para que só a regra do eval o pegue.
  const ALVO_PARTIDO = `"import('@metricas-dspd/metricas/col" + "etor')"`;
  it.each([
    ['eval', 'no-eval', `export const x = eval(${ALVO_PARTIDO});\n`],
    ['eval indireto por globalThis', 'no-eval', `export const x = globalThis.eval(${ALVO_PARTIDO});\n`],
    ['eval indireto por vírgula', 'no-eval', `export const x = (0, eval)(${ALVO_PARTIDO});\n`],
    ['new Function', 'no-new-func', `export const x = new Function(${ALVO_PARTIDO})();\n`],
    ['Function sem new', 'no-new-func', `export const x = Function(${ALVO_PARTIDO})();\n`],
  ])('%s: recusa', async (_forma, regra, codigo) => {
    const r = await erros('src/plataforma/zz.ts', codigo);
    expect(r).toContain(regra);
    expect(r).not.toContain('fronteira/coletor');
  });

  // K-432: código em string sem o nome eval nem Function (sobras do A4 da segurança do K-088).
  it.each([
    ['import de node:vm', "import { runInThisContext } from 'node:vm';\nexport const x = runInThisContext(process.argv[2] ?? '');\n"],
    ['import de vm sem prefixo', "import * as vm from 'vm';\nexport { vm };\n"],
    ['import de worker_threads (Worker com eval)', "import { Worker } from 'node:worker_threads';\nexport const w = new Worker(process.argv[2] ?? '', { eval: true });\n"],
    ['export * de worker_threads', "export * from 'worker_threads';\n"],
    ['import() de node:vm', "export const vm = await import('node:vm');\n"],
    ['import() de vm com template', 'export const vm = await import(`v\\u006d`);\n'],
    ['import = require de vm', "import vm = require('vm');\nexport { vm };\n"],
    ['new globalThis.Function', "export const x = new globalThis.Function(process.argv[2] ?? '')();\n"],
    ['globalThis por colchete com Function', "export const x = globalThis['Function'](process.argv[2] ?? '')();\n"],
    ['globalThis por template com Function', "export const x = globalThis[`Function`](process.argv[2] ?? '')();\n"],
    ['construtor de arrow', "export const x = (() => 0).constructor(process.argv[2] ?? '')();\n"],
    ['construtor de function por colchete', "export const x = (function () { return 0; })['constructor'](process.argv[2] ?? '');\n"],
    ['construtor do construtor', "declare const obj: object;\nexport const x = obj.constructor.constructor(process.argv[2] ?? '');\n"],
    ['construtor de método embutido', "export const x = ([].map as unknown as { constructor: (s: string) => () => unknown }).constructor(process.argv[2] ?? '')();\n"],
    ['construtor de Math.max', "export const x = Math.max.constructor(process.argv[2] ?? '')();\n"],
    ['construtor de classe', "export const x = (class {}).constructor(process.argv[2] ?? '')();\n"],
    ['construtor de função nomeada', "function f() { return 0; }\nexport const x = f.constructor(process.argv[2] ?? '')();\n"],
    ['Function.constructor', "export const x = Function.constructor(process.argv[2] ?? '')();\n"],
    ['Function.prototype.constructor', "export const x = Function.prototype.constructor(process.argv[2] ?? '')();\n"],
    ['new sobre constructor', "declare const f: { constructor: new (s: string) => unknown };\nexport const x = new f.constructor(process.argv[2] ?? '');\n"],
  ])('%s: recusa', async (_forma, codigo) => {
    expect(await erros('src/plataforma/zz.ts', codigo)).toContain('fronteira/codigo-em-string');
  });

  // K-822: em tests/** valem no-eval, no-new-func, import-calculado e codigo-em-string; a regra do coletor fica fora (o teste da biblioteca a importa).
  it.each([
    ['eval', 'no-eval', `export const x = eval(${ALVO_PARTIDO});\n`],
    ['new Function', 'no-new-func', `export const x = new Function(${ALVO_PARTIDO})();\n`],
    ['import() calculado', 'fronteira/import-calculado', 'export const m = (n: string) => import(`../src/entradas/${n}.ts`);\n'],
    ['import de node:vm', 'fronteira/codigo-em-string', "import * as vm from 'node:vm';\nexport { vm };\n"],
  ])('%s em tests/: recusa', async (_forma, regra, codigo) => {
    expect(await erros('tests/zz.test.ts', codigo)).toContain(regra);
  });
  it('a biblioteca do coletor em tests/ segue livre', async () => {
    expect(await erros('tests/zz.test.ts', `import { houveTroca } from '${PACOTE}';\nexport { houveTroca };\n`)).not.toContain('fronteira/coletor');
  });

  // Reexportação por ligação local não é visível ao lint (A7 da segurança): o index do businessmap não publica a biblioteca.
  it('o index do businessmap não reexporta nome nem valor da biblioteca do coletor', () => {
    const nomes = Object.keys(coletor);
    expect(nomes.length).toBeGreaterThan(0);
    expect(Object.keys(businessmap).filter((k) => nomes.includes(k))).toEqual([]);
    // Só função e objeto: constante primitiva igual por acaso não é reexportação.
    const valores = new Set<unknown>(Object.values(coletor).filter((v) => typeof v === 'function' || (typeof v === 'object' && v !== null)));
    expect(Object.entries(businessmap).filter(([, v]) => valores.has(v)).map(([k]) => k)).toEqual([]);
  });

  it.each([
    ['businessmap importa a biblioteca', 'src/modulos/businessmap/zz.ts', `import { contaComoToque } from '${PACOTE}';\nexport { contaComoToque };\n`],
    ['businessmap importa contarPassagens (passagens.ts, K-549 F1b)', 'src/modulos/businessmap/passagens.ts', `import { contarPassagens } from '${PACOTE}';\nexport { contarPassagens };\n`],
    ['o coletor do acelerato (outro arquivo) segue livre', 'src/modulos/acelerato/zz.ts', "export { coletarAcelerato } from './coletor.js';\n"],
    ['import() literal de outro alvo segue livre', 'src/plataforma/zz.ts', "export const m = await import('./db/extensoes-mock.js');\n"],
    ['import() de template sem expressão de outro alvo segue livre', 'src/plataforma/zz.ts', 'export const m = await import(`./db/extensoes-mock.js`);\n'],
    ['o import { register } de node:module segue livre', 'src/entradas/apm-partida.ts', "import { register } from 'node:module';\nexport { register };\n"],
    ['a biblioteca businessmap do pacote segue livre', 'src/modulos/operacao/zz.ts', "export { contarToques } from '@metricas-dspd/metricas/businessmap';\n"],
    ['o nome da classe do erro segue livre', 'src/plataforma/zz.ts', 'export const nome = (e: unknown) => (e as Error).constructor.name;\n'],
    ['Reflect.get com chave literal comum segue livre', 'src/plataforma/zz.ts', "export const v = Reflect.get(process, 'version');\n"],
    ['o construtor lido só pelo nome por colchete segue livre', 'src/plataforma/zz.ts', "export const nome = (e: unknown) => (e as Error)['constructor'].name;\n"],
    ['process.env embrulhado com chave calculada segue livre', 'src/plataforma/zz.ts', 'export const v = (k: string) => (process.env as Record<string, string>)[k];\n'],
    ['globalThis com chave literal segue livre', 'src/plataforma/zz.ts', "export const v = (globalThis as any)['fetch'];\n"],
    ['globalThis.process.env com chave calculada segue livre', 'src/plataforma/zz.ts', 'export const v = (k: string) => globalThis.process.env[k];\n'],
    ['process.env com chave calculada segue livre', 'src/plataforma/zz.ts', 'export const v = (k: string) => process.env[k];\n'],
    ['o checksum das migrações importa pelo nome lido do disco', 'src/plataforma/db/checksums-cli.ts', 'const n = process.argv[2];\nexport const m = await import(`./${n}`);\n'],
  ])('%s: aceita', async (_caso, arquivo, codigo) => {
    const r = await erros(arquivo, codigo);
    expect(r).not.toContain('fronteira/coletor');
    expect(r).not.toContain('fronteira/import-calculado');
    expect(r).not.toContain('fronteira/codigo-em-string');
  });
});
