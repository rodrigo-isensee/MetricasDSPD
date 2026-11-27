// Lista dos testes que sobem entrada como processo filho (projeto `filho` do vitest.config.ts).
// O teste tests/filho-lista.test.ts falha se um teste novo que sobe tsx ficar fora desta lista (K-544).
export const FILHO = [
  'tests/apm-partida.test.ts',
  'tests/apontamento-entradas.test.ts',
  'tests/coleta-nomes-env.test.ts',
  'tests/criterios-apontamento-entrada.test.ts',
  'tests/criterios-amostra-pequena-entrada.test.ts',
  'tests/job.test.ts',
  'tests/migrar-entrada.test.ts',
  'tests/pessoa-setor-entrada.test.ts',
  'tests/pessoa-setor-qa.test.ts',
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
