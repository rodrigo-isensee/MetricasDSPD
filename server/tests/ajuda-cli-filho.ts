import { tmpdir } from 'node:os';

// Ambiente mínimo do processo filho dos testes de CLI: só PATH e, quando definida, TMPDIR (o tsx precisa de uma pasta temporária gravável).
// Nada mais é herdado; o `.env` real continua ignorado (K-261).
export const ambienteFilho = (extra: Record<string, string> = {}): Record<string, string> => ({
  PATH: process.env.PATH ?? '',
  ...(process.env.TMPDIR ? { TMPDIR: process.env.TMPDIR } : {}),
  ...extra,
});

// Ambiente do filho que sempre leva TMPDIR: o do processo ou, sem ele, o `os.tmpdir()`. `origem` entra por parâmetro para o teste provar a regra.
export const ambienteFilhoComTmp = (
  extra: Record<string, string> = {},
  origem: NodeJS.ProcessEnv = process.env,
): Record<string, string> => ({
  PATH: origem.PATH ?? '',
  TMPDIR: origem.TMPDIR ?? tmpdir(),
  ...extra,
});
