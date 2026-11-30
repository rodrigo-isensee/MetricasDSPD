import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import { builtinRules } from 'eslint/use-at-your-own-risk';

const MODULOS = ['businessmap', 'acelerato', 'referencia', 'metricas', 'operacao', 'preferencias', 'apontamento', 'capacidade'];
const MSG_POOL_APONTAMENTO = 'O pool do papel dspd_api_apontamento é aberto e usado só em modulos/apontamento (ADR 0020 revisão 4, R4-5); fora dele só a entrada api e o app o conhecem.';
const MSG_POOL_CAPACIDADE = 'O pool do papel dspd_api_capacidade é aberto e usado só em modulos/capacidade (ADR 0020 revisão 12, R12-2 e R12-10); fora dele só a entrada api, o app e o openapi o conhecem, e o módulo acelerato nunca o recebe (A3).';
const SQL = [
  [/SELECT\s+\*/i, 'SELECT * é proibido: liste as colunas (GRANT por coluna, ADR 0014).'],
  [/ON\s+CONFLICT(?!\s+ON\s+CONSTRAINT)/i, 'ON CONFLICT só com alvo explícito: ON CONFLICT ON CONSTRAINT <uq_nome> DO NOTHING.'],
  [/DO\s+UPDATE/i, 'ON CONFLICT ... DO UPDATE é proibido fora das projeções.'],
].flatMap(([re, message]) => [
  { selector: `Literal[value=${re}]`, message },
  { selector: `TemplateElement[value.raw=${re}]`, message },
]);
const MSG_RAIZ = 'A raiz de @metricas-dspd/metricas só entra em modulos/metricas; fora dele use o subcaminho (/core, /businessmap, /acelerato) ou o index do módulo (ADR 0013 §9).';
const PATH_RAIZ = { name: '@metricas-dspd/metricas', message: MSG_RAIZ };
const MSG_INDEX = 'Módulos se conhecem só pelo index.ts (ADR 0013 §9).';
// Fora dos módulos, o módulo da aba (e por ele o pool do papel da aba) só entra em quem monta a API: app, entrada api e a geração do OpenAPI (A1 do parecer 059-rota-apontamento).
const FORA_DOS_MODULOS = [
  { regex: 'modulos/[^/]+/(?!index\\.js$)', message: MSG_INDEX },
  { group: ['@metricas-dspd/metricas/coletor'], message: 'A biblioteca do coletor só entra em modulos/businessmap (ADR 0020, item 3).' },
  { group: ['@metricas-dspd/mock', '@metricas-dspd/mock/*'], message: 'Só o seed, as extensões mock e os testes de paridade importam o mock.' },
];
// K-088 (ADR 0020 item 3, B-2): a biblioteca do coletor só entra em modulos/businessmap, pelas formas de import escritas
// (pacote, caminho relativo, export, import() e require); caminho de import calculado é recusado. Chave calculada por variável fica fora (docs/engineering/110-k088-lint-coletor.md).
// Regras próprias (o no-restricted-syntax sob outro nome) para não sobrescrever as listas dos blocos de SQL e de import.
// O seletor do esquery não aceita barra nem barra invertida dentro da regex: o separador é qualquer caractere fora de nome.
// Pega src//coletor, ./src/coletor, src/../src/coletor e dist/coletor; não pega o ./coletor.js do acelerato (sem "metricas").
const RE_COLETOR = '/metricas.*[^a-zA-Z0-9_-]coletor([^a-zA-Z0-9_-]|$)/';
const MSG_COLETOR = 'A biblioteca do coletor (identidade e comentário em memória) só entra em modulos/businessmap (ADR 0020, item 3, B-2).';
const COLETOR = [
  `ImportDeclaration[source.value=${RE_COLETOR}]`,
  `ExportAllDeclaration[source.value=${RE_COLETOR}]`,
  `ExportNamedDeclaration[source.value=${RE_COLETOR}]`,
  `ImportExpression[source.value=${RE_COLETOR}]`,
  `ImportExpression TemplateElement[value.cooked=${RE_COLETOR}]`,
  `CallExpression[arguments.0.value=${RE_COLETOR}]`,
  `TSImportType Literal[value=${RE_COLETOR}]`,
  `TSExternalModuleReference[expression.value=${RE_COLETOR}]`,
].map((selector) => ({ selector, message: MSG_COLETOR }));
// Percent-encoding no especificador (src/%63oletor) é decodificado na resolução e escapa da RE_COLETOR: recusado em todo import (A6 da segurança).
const MSG_PERCENT = 'Especificador de import com percent-encoding esconde o alvo do lint de fronteira (ADR 0020, B-2): escreva o caminho sem %.';
const PERCENT = [
  ':matches(ImportDeclaration, ExportAllDeclaration, ExportNamedDeclaration, ImportExpression)[source.value=/%/]',
  'ImportExpression TemplateElement[value.cooked=/%/]',
  'TSImportType Literal[value=/%/]',
  'TSExternalModuleReference[expression.value=/%/]',
].map((selector) => ({ selector, message: MSG_PERCENT }));
const MSG_CALCULADO = 'Caminho de import calculado esconde o alvo do lint de fronteira (ADR 0020, B-2): use caminho literal.';
const IMPORT_DINAMICO_CALCULADO = "ImportExpression:not([source.type='Literal']):not([source.type='TemplateLiteral'][source.expressions.length=0])";
// node:module só entra pelo import { register } (src/entradas/apm-partida.ts); qualquer outra forma alcança o createRequire.
const RE_NODE_MODULE = '/^(node:)?module$/';
const RE_ALCANCA_REQUIRE = '/^(createRequire|getBuiltinModule)$/';
const REQUIRE_CALCULADO = [
  "CallExpression[callee.name='require']",
  `ImportDeclaration[source.value=${RE_NODE_MODULE}] > :matches(ImportDefaultSpecifier, ImportNamespaceSpecifier, ImportSpecifier:not([imported.name='register']))`,
  `:matches(ImportExpression, ExportAllDeclaration, ExportNamedDeclaration)[source.value=${RE_NODE_MODULE}]`,
  `ImportExpression TemplateElement[value.cooked=${RE_NODE_MODULE}]`,
  "ImportSpecifier[imported.name='createRequire']",
  // createRequire e getBuiltinModule como membro (ponto, colchete com literal ou template) e como chave de objeto ou desestruturação
  // (nome, literal ou template). Chave calculada por variável fica fora (docs/engineering/110-k088-lint-coletor.md).
  `MemberExpression:matches([property.name=${RE_ALCANCA_REQUIRE}], [property.value=${RE_ALCANCA_REQUIRE}], [property.quasis.0.value.cooked=${RE_ALCANCA_REQUIRE}])`,
  `Property:matches([key.name=${RE_ALCANCA_REQUIRE}], [key.value=${RE_ALCANCA_REQUIRE}], [key.quasis.0.value.cooked=${RE_ALCANCA_REQUIRE}])`,
];
const IMPORT_CALCULADO = [IMPORT_DINAMICO_CALCULADO, ...REQUIRE_CALCULADO].map((selector) => ({ selector, message: MSG_CALCULADO }));
// Exceção nominal do checksums-cli.ts: só o import() calculado; require, createRequire e node:module seguem proibidos nele.
const REQUIRE_CALCULADO_REGRAS = REQUIRE_CALCULADO.map((selector) => ({ selector, message: MSG_CALCULADO }));
// K-432: Reflect.get e process[k] com chave calculada alcançam createRequire e getBuiltinModule sem escrever o nome. Alias de process
// (const p = process; p[k]) e Reflect.get por desestruturação ficam fora (docs/engineering/110-k088-lint-coletor.md).
const MSG_CHAVE = 'Chave calculada em Reflect.get ou em process esconde o alvo do lint de fronteira (ADR 0020, B-2): use chave literal.';
const RE_GLOBAL = '/^(globalThis|global)$/';
const REFLECT_GET = `CallExpression:matches([callee.object.name='Reflect'], [callee.object.object.name=${RE_GLOBAL}][callee.object.property.name='Reflect']):matches([callee.property.name='get'], [callee.property.value='get'])`;
const CHAVE_CALCULADA = [
  `${REFLECT_GET}:not([arguments.1.type='Literal'])`,
  `${REFLECT_GET}[arguments.1.value=${RE_ALCANCA_REQUIRE}]`,
  // C0 (A3 e A5 da segurança, 2ª volta): process[k], globalThis[k], globalThis.process[k] com o objeto embrulhado em tipo (as, !, satisfies, <T>),
  // por colchete literal, por vírgula ou com dois passos até o global; o nome é lido em até dois níveis de .expression e em .property.
  "MemberExpression[computed=true]:not([property.type='Literal']):matches([object.name=/^(process|globalThis|global)$/], [object.property.name=/^(process|globalThis|global)$/], [object.property.value=/^(process|globalThis|global)$/], [object.expression.name=/^(process|globalThis|global)$/], [object.expression.property.name=/^(process|globalThis|global)$/], [object.expression.property.value=/^(process|globalThis|global)$/], [object.expression.expression.name=/^(process|globalThis|global)$/], [object.expression.expression.property.name=/^(process|globalThis|global)$/], [object.expression.expression.property.value=/^(process|globalThis|global)$/])",
  // C1: Reflect[k], embrulhado ou por global['Reflect'].
  "MemberExpression[computed=true]:not([property.type='Literal']):matches([object.name=/^Reflect$/], [object.property.name=/^Reflect$/], [object.property.value=/^Reflect$/], [object.expression.name=/^Reflect$/], [object.expression.property.name=/^Reflect$/], [object.expression.property.value=/^Reflect$/])",
  // C2: Reflect.get por colchete literal no global (globalThis['Reflect'].get) ou com o Reflect embrulhado.
  "CallExpression:matches([callee.object.property.value='Reflect'], [callee.object.expression.name='Reflect']):matches([callee.property.name='get'], [callee.property.value='get'])",
  // C4, C5 e C7 (A6 da segurança, 3ª volta, a última): embrulho de tipo sobre process ou Reflect em qualquer profundidade (o mais interno tem o
  // identificador como filho direto; globalThis fica fora de propósito, para (globalThis as any)['fetch'] seguir livre); vírgula como objeto de
  // chave calculada ou de chamada de membro; Reflect.get por qualquer objeto que tenha .Reflect (globalThis.globalThis.Reflect, global embrulhado).
  ":matches(TSAsExpression, TSNonNullExpression, TSSatisfiesExpression, TSTypeAssertion) > Identifier.expression[name=/^(process|Reflect)$/]",
  ":matches(MemberExpression[computed=true]:not([property.type='Literal']), CallExpression > MemberExpression.callee) > SequenceExpression.object",
  "CallExpression:matches([callee.object.property.name='Reflect'], [callee.object.property.value='Reflect']):matches([callee.property.name='get'], [callee.property.value='get'])",
].map((selector) => ({ selector, message: MSG_CHAVE }));
// K-432: código em string por outro caminho que não o eval (A4 da segurança do K-088): node:vm, worker_threads (Worker com eval: true)
// e o construtor de função alcançado sem o nome Function (globalThis.Function, (() => 0).constructor, x.constructor.constructor).
const RE_EXECUTA_TEXTO = '/^(node:)?(vm|worker_threads)$/';
const MSG_TEXTO = 'node:vm, worker_threads e o construtor de função executam código em string fora da vista do lint de fronteira (ADR 0020, B-2).';
const CODIGO_EM_STRING = [
  `:matches(ImportDeclaration, ExportAllDeclaration, ExportNamedDeclaration, ImportExpression)[source.value=${RE_EXECUTA_TEXTO}]`,
  `ImportExpression TemplateElement[value.cooked=${RE_EXECUTA_TEXTO}]`,
  `TSExternalModuleReference[expression.value=${RE_EXECUTA_TEXTO}]`,
  "MemberExpression:matches([property.name='Function'], [property.value='Function'], [property.quasis.0.value.cooked='Function'])",
  // C3 (A4 da segurança e A2 do review, 2ª volta): todo .constructor que não seja seguido de .name, por ponto, colchete ou template: chamado,
  // com new, embrulhado em tipo, com vírgula, guardado em variável, .call, .bind, Reflect.apply. (e as Error).constructor.name segue livre.
  "MemberExpression:matches([property.name='constructor'], [property.value='constructor'], [property.quasis.0.value.cooked='constructor']):not(MemberExpression:matches([property.name='name'][computed=false], [property.value='name']) > MemberExpression.object)",
].map((selector) => ({ selector, message: MSG_TEXTO }));
// Pedido 119, L9 (ADR 0020 R12-2, R12-3 e R12-10, A3): so `capacidade/montagem.ts` junta o calculo dos dois lados (BusinessMap e Acelerato), e so para montar o DTO. Outro arquivo de
// `capacidade/` que importe, no mesmo arquivo, qualquer coisa de businessmap e de acelerato (pacote, subcaminho ou modulo; import, export-from ou import()) falha. O seletor olha o
// texto do especificador; chave calculada ja cai na regra import-calculado.
const MSG_MONTAGEM = 'So modulos/capacidade/montagem.ts junta o calculo do BusinessMap e o do Acelerato (ADR 0020 R12-3, A3): este arquivo importa os dois lados.';
const FONTE = (nome) => `:matches(ImportDeclaration, ExportAllDeclaration, ExportNamedDeclaration, ImportExpression)[source.value=/${nome}/]`;
const DOIS_LADOS = [{ selector: `Program:has(${FONTE('businessmap')}):has(${FONTE('acelerato')})`, message: MSG_MONTAGEM }];
const NO_RESTRICTED_SYNTAX = builtinRules.get('no-restricted-syntax');
const FRONTEIRA = { rules: { coletor: NO_RESTRICTED_SYNTAX, 'import-calculado': NO_RESTRICTED_SYNTAX, 'codigo-em-string': NO_RESTRICTED_SYNTAX, montagem: NO_RESTRICTED_SYNTAX } };
const CODIGO = ['**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}'];
const IMPORTA_O_MODULO_DA_ABA = 'modulos/apontamento(/|$)';
const IMPORTA_O_MODULO_CAPACIDADE = 'modulos/capacidade(/|$)';
const MONTAM_A_API = ['src/app.ts', 'src/entradas/api.ts', 'src/entradas/openapi.ts'];

export default tseslint.config(
  // tests/apoio/contratos-0.6.0: cópia sem alteração do pacote publicado (K-667), não é código nosso.
  { ignores: ['node_modules', 'dist', 'coverage', 'tests/apoio/contratos-0.6.0/**/*.js'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { files: ['src/**/*.ts', 'migrations/**/*.ts'], ignores: ['src/plataforma/db/seed.ts'], rules: { 'no-restricted-syntax': ['error', ...SQL] } },
  // Módulos: de fora só pelo index.ts; businessmap e acelerato nunca se importam.
  ...MODULOS.map((m) => ({
    files: [`src/modulos/${m}/**/*.ts`],
    rules: {
      'no-restricted-imports': ['error', {
        ...(m !== 'metricas' ? { paths: [PATH_RAIZ] } : {}),
        patterns: [
          { regex: `(modulos/|^\\.\\./)(${MODULOS.filter((x) => x !== m).join('|')})/(?!index\\.js$)`, message: MSG_INDEX },
          ...(m !== 'businessmap' ? [{ group: ['@metricas-dspd/metricas/coletor', '**/metricas/src/coletor', '**/metricas/src/coletor/*'], message: 'A biblioteca do coletor (identidade e comentário em memória) só entra em modulos/businessmap (ADR 0020, item 3).' }] : []),
          ...(m !== 'apontamento' ? [{ group: ['**/modulos/apontamento', '**/modulos/apontamento/*', '../apontamento', '../apontamento/*'], message: MSG_POOL_APONTAMENTO }] : []),
          ...(m !== 'capacidade' ? [{ group: ['**/modulos/capacidade', '**/modulos/capacidade/*', '../capacidade', '../capacidade/*'], message: MSG_POOL_CAPACIDADE }] : []),
          ...(m === 'businessmap' ? [{ group: ['**/acelerato', '**/acelerato/*'], message: 'businessmap e acelerato nunca se misturam.' }] : []),
          ...(m === 'acelerato' ? [{ group: ['**/businessmap', '**/businessmap/*'], message: 'businessmap e acelerato nunca se misturam.' }] : []),
          { group: ['@metricas-dspd/mock', '@metricas-dspd/mock/*'], message: 'Só o seed, as extensões mock e os testes de paridade importam o mock.' },
        ],
      }],
    },
  })),
  // R4-5 (ADR 0020 revisão 4): a regra do pool não se desliga por diretiva inline em lugar nenhum do server (A1 do parecer da rota).
  { files: CODIGO, linterOptions: { noInlineConfig: true } },
  // Código em string (eval, Function) faz import() fora da vista do lint (A4 da segurança). O setTimeout com texto o Node recusa sozinho.
  // K-822: no-eval, no-new-func, import-calculado e codigo-em-string valem também em tests/**; a regra do coletor não (os testes da
  // biblioteca a importam de propósito). strictTypeChecked nos testes ficou para cartão próprio (docs/reviews/118-k822-decisao.md).
  { files: CODIGO, rules: { 'no-eval': 'error', 'no-new-func': 'error' } },
  { files: CODIGO, ignores: ['src/modulos/businessmap/**', 'tests/**'], plugins: { fronteira: FRONTEIRA }, rules: { 'fronteira/coletor': ['error', ...COLETOR, ...PERCENT] } },
  { files: CODIGO, plugins: { fronteira: FRONTEIRA }, rules: { 'fronteira/import-calculado': ['error', ...IMPORT_CALCULADO, ...CHAVE_CALCULADA], 'fronteira/codigo-em-string': ['error', ...CODIGO_EM_STRING] } },
  // A3 (R12-10): fora do arquivo de montagem, `capacidade/` nao junta os dois lados. Os testes `tests/capacidade-devops.test.ts` provam a recusa e o que passa.
  { files: ['src/modulos/capacidade/**/*.ts'], ignores: ['src/modulos/capacidade/montagem.ts'], plugins: { fronteira: FRONTEIRA }, rules: { 'fronteira/montagem': ['error', ...DOIS_LADOS] } },
  // Exceção nominal: o checksum das migrações importa cada arquivo da pasta pelo nome lido do disco (só o import() calculado).
  { files: ['src/plataforma/db/checksums-cli.ts'], plugins: { fronteira: FRONTEIRA }, rules: { 'fronteira/import-calculado': ['error', ...REQUIRE_CALCULADO_REGRAS, ...CHAVE_CALCULADA] } },
  // Fora dos módulos: todo src/** (pasta nova entra sem lista; o teste fronteira-eslint.test.ts quebra se uma escapar): nada de arquivo interno de módulo, e o módulo da aba só entra em app, entrada api e openapi.
  { files: ['src/**/*.ts'], ignores: ['src/modulos/**', 'src/plataforma/db/seed.ts', 'src/plataforma/db/seed-cli.ts', 'src/plataforma/db/limpar-seed.ts', 'src/plataforma/db/extensoes-mock.ts', 'src/plataforma/db/pesquisa-mock.ts', ...MONTAM_A_API], rules: {
    'no-restricted-imports': ['error', { paths: [PATH_RAIZ], patterns: [...FORA_DOS_MODULOS, { regex: IMPORTA_O_MODULO_DA_ABA, message: MSG_POOL_APONTAMENTO }, { regex: IMPORTA_O_MODULO_CAPACIDADE, message: MSG_POOL_CAPACIDADE }] }],
  } },
  { files: MONTAM_A_API, rules: { 'no-restricted-imports': ['error', { paths: [PATH_RAIZ], patterns: FORA_DOS_MODULOS }] } },
  // Seed e extensões mock ficam fora das regras de padrão acima, mas a raiz da biblioteca de métricas também lhes é vedada (ADR 0013 §9).
  { files: ['src/plataforma/db/seed.ts', 'src/plataforma/db/seed-cli.ts', 'src/plataforma/db/limpar-seed.ts', 'src/plataforma/db/extensoes-mock.ts', 'src/plataforma/db/pesquisa-mock.ts'], rules: { 'no-restricted-imports': ['error', { paths: [PATH_RAIZ] }] } },
  // Serviço e repositório não leem o relógio nem sorteiam.
  { files: ['src/modulos/**/servico.ts', 'src/modulos/**/repositorio.ts'], rules: {
    'no-restricted-syntax': ['error', ...SQL,
      { selector: "MemberExpression[object.name='Date'][property.name='now']", message: 'Relógio é parâmetro.' },
      { selector: "NewExpression[callee.name='Date'][arguments.length=0]", message: 'Relógio é parâmetro.' },
      { selector: "MemberExpression[object.name='Math'][property.name='random']", message: 'Math.random é proibido.' }],
  } },
);
