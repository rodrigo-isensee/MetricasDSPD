import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';
import { ambienteFilhoComTmp } from './ajuda-cli-filho.js';

describe('ambiente do processo filho dos testes (TMPDIR)', () => {
  it('leva o TMPDIR do processo e o PATH, e deixa o extra por cima', () => {
    const env = ambienteFilhoComTmp({ X: '1' }, { PATH: '/bin', TMPDIR: '/pasta/tmp-do-processo' });
    expect(env).toEqual({ PATH: '/bin', TMPDIR: '/pasta/tmp-do-processo', X: '1' });
  });

  it('sem TMPDIR no processo, cai no os.tmpdir()', () => {
    expect(ambienteFilhoComTmp({}, { PATH: '/bin' }).TMPDIR).toBe(tmpdir());
  });

  it('não herda outras variáveis do processo', () => {
    const env = ambienteFilhoComTmp({}, { PATH: '/bin', TMPDIR: '/t', SEGREDO: 'x' });
    expect(Object.keys(env).sort()).toEqual(['PATH', 'TMPDIR']);
  });
});
