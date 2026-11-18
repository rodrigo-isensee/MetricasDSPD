import js from '@eslint/js'
import globals from 'globals'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

// Front-end (ADR 0034): a biblioteca (contratos, metricas, mock) chega publicada, nunca por caminho relativo.
// Os blocos de BusinessMap x Acelerato, do core e dos geradores ficam no back-end, onde está o fonte.
const MSG_RELATIVO =
  'Pacotes e web se conhecem só pelo nome (@metricas-dspd/*), nunca por caminho relativo (ADR 0002).'
const relativoEntrePacotes = {
  group: [
    '**/packages/**',
    '**/web/src/**',
    '**/contratos/src/**',
    '**/metricas/src/**',
    '**/mock/src/**',
  ],
  message: MSG_RELATIVO,
}
const MSG_LIB_NA_UI =
  'Fora de data/mock, o acesso à biblioteca e ao mock é proibido (ADR 0001/0002).'
const semLibNaUI = [
  {
    group: [
      '@metricas-dspd/metricas',
      '@metricas-dspd/metricas/*',
      '@metricas-dspd/mock',
      '@metricas-dspd/mock/*',
    ],
    message: MSG_LIB_NA_UI,
  },
]

const semSpreadEmMinMax = [
  {
    selector:
      "CallExpression[callee.object.name='Math'][callee.property.name=/^(min|max)$/] > SpreadElement",
    message:
      'Math.min/max com spread estoura a pilha em base grande (ADR 0003): use minimo()/maximo() de @metricas-dspd/metricas/core ou um laço.',
  },
]

export default tseslint.config(
  {
    ignores: [
      '**/dist',
      '**/dist-alt',
      '**/dist-api',
      '**/coverage',
      '**/node_modules',
      '**/*.config.js',
      '**/scripts',
      'e2e/playwright-report',
      'e2e/test-results',
      'e2e/perf-results',
    ],
  },
  // O e2e entra no lint só com a regra de fronteira (bloco próprio abaixo): sem as regras estritas do app.
  ...[js.configs.recommended, ...tseslint.configs.strictTypeChecked].map((c) => ({
    ...c,
    ignores: [...(c.ignores ?? []), 'e2e/**'],
  })),
  {
    ignores: ['e2e/**'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: { 'react-hooks': reactHooks, 'jsx-a11y': jsxA11y },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.flatConfigs.recommended.rules,
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/no-confusing-void-expression': 'off',
      '@typescript-eslint/unified-signatures': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      // Regiões roláveis (tabelas largas) precisam ser focáveis por teclado (WCAG 2.1.1, critério 101).
      'jsx-a11y/no-noninteractive-tabindex': ['error', { roles: ['tabpanel', 'region'] }],
      '@typescript-eslint/no-unnecessary-type-parameters': 'off',
    },
  },
  // Arquitetura (ADR 0001): a UI só conhece FonteMetricas e os DTOs de contracts/.
  {
    files: ['web/src/features/**', 'web/src/components/**', 'web/src/app/**'],
    ignores: ['**/*.test.ts', '**/*.test.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@metricas-dspd/metricas', '@metricas-dspd/metricas/*'],
              message: 'Componentes e features não calculam: use useMetrica (data/).',
            },
            {
              group: ['@metricas-dspd/mock', '@metricas-dspd/mock/*'],
              message: 'A UI não importa o gerador de mock: use a FonteMetricas.',
            },
            { group: ['recharts'], message: 'Recharts só é importado em components/charts/.' },
            relativoEntrePacotes,
          ],
        },
      ],
    },
  },
  {
    files: ['web/src/components/charts/**'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [relativoEntrePacotes] }],
    },
  },
  // data/: só data/mock conhece a biblioteca e o mock, e mesmo assim por import() dinâmico ou import type.
  {
    files: ['web/src/data/**'],
    ignores: ['web/src/data/mock/**', '**/*.test.ts', '**/*.test.tsx'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [...semLibNaUI, relativoEntrePacotes] }],
    },
  },
  {
    files: ['web/src/data/mock/**'],
    ignores: ['**/*.test.ts', '**/*.test.tsx', 'web/src/data/mock/nucleoMock*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [relativoEntrePacotes] }],
      'no-restricted-syntax': [
        'error',
        ...semSpreadEmMinMax,
        ...['ImportDeclaration', 'ExportNamedDeclaration', 'ExportAllDeclaration'].map((tipo) => ({
          selector: `${tipo}[importKind!='type'][exportKind!='type'][source.value=/^@metricas-dspd.(metricas|mock)|^\\.\\/nucleoMock/]`,
          message:
            'Em data/mock a biblioteca, o gerador e o núcleo entram por import() dinâmico (ou import type), para ficar fora do chunk inicial.',
        })),
      ],
    },
  },
  // ADR 0021: o núcleo do mock e o invólucro do Worker rodam fora da thread principal (ou no fallback, por import()
  // dinâmico a partir de MockFonteMetricas); só neles a biblioteca e o gerador entram por import estático.
  {
    files: ['web/src/data/mock/nucleoMock*.ts'],
    ignores: ['**/*.test.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [relativoEntrePacotes] }],
      'no-restricted-syntax': ['error', ...semSpreadEmMinMax],
    },
  },
  // O e2e testa a aplicação pela URL: não importa pacotes internos.
  {
    files: ['e2e/**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@metricas-dspd/*'],
              message: 'O e2e testa a aplicação pela URL: não importa pacotes internos.',
            },
            relativoEntrePacotes,
          ],
        },
      ],
    },
  },
  // Spread em Math.min/max proibido em todo o src da web (testes ficam de fora).
  {
    files: ['web/src/**'],
    ignores: [
      '**/*.test.ts',
      '**/*.test.tsx',
      'web/src/data/mock/**', // bloco próprio, que já inclui semSpreadEmMinMax
    ],
    rules: { 'no-restricted-syntax': ['error', ...semSpreadEmMinMax] },
  },
  {
    files: ['web/src/test/**'],
    rules: { '@typescript-eslint/no-unnecessary-condition': 'off' },
  },
  {
    files: ['**/*.test.ts', '**/*.test.tsx', 'web/src/test/**'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/unbound-method': 'off',
    },
  },
)
