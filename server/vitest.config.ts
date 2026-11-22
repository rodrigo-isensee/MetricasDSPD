import { defineConfig } from 'vitest/config'

// Três projetos: `unit` (sem banco, sempre roda), `filho` (testes que sobem entrada como processo filho) e `pg` (contra o Postgres do Compose; sem PG_TESTE_URL fica pulado).
// `filho` (K-535) roda depois dos demais e em série: cada filho leva cerca de 0,6 s sozinho e estourava o tempo com a suíte inteira disputando os núcleos.
// `pg` roda um conjunto de schemas por execução (globalSetup/globalTeardown) e sem paralelismo de arquivos.
const FILHO = [
  'tests/apm-partida.test.ts',
  'tests/apontamento-entradas.test.ts',
  'tests/coleta-nomes-env.test.ts',
  'tests/criterios-apontamento-entrada.test.ts',
  'tests/job.test.ts',
  'tests/migrar-entrada.test.ts',
  'tests/preparar-versao.test.ts',
  'tests/ref-sync-ac-entrada.test.ts',
  'tests/ref-sync-apontamento-entrada.test.ts',
  'tests/ref-sync-businessmap-entrada.test.ts',
  'tests/ref-sync-calendario-entrada.test.ts',
  'tests/ref-sync-sle-entrada.test.ts',
  'tests/ref-sync-tudo.test.ts',
  'tests/reprojetar-escala-ac-entrada.test.ts',
  'tests/reprojetar-etapas-ac-entrada.test.ts',
  'tests/reprojetar-fluxo-ac-entrada.test.ts',
]

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    testTimeout: 30000,
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['tests/**/*.test.ts'],
          exclude: ['tests/**/*.pg.test.ts', ...FILHO],
        },
      },
      {
        extends: true,
        test: {
          name: 'filho',
          include: FILHO,
          fileParallelism: false,
          sequence: { groupOrder: 1 },
        },
      },
      {
        extends: true,
        test: {
          name: 'pg',
          include: ['tests/**/*.pg.test.ts'],
          globalSetup: ['tests/pg/global-setup.ts'],
          fileParallelism: false,
        },
      },
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'json-summary', 'html'],
      reportsDirectory: './coverage',
      include: ['src/**/*.ts'],
      // entradas/* só ligam config, pool e sinais (sem regra); são exercitadas pelo Compose.
      exclude: ['src/**/*.test.ts', 'src/**/*.d.ts', 'src/entradas/**'],
      thresholds: { lines: 100, functions: 100, branches: 100, statements: 100 },
    },
  },
})
