import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { lerListaPrivada, TETO_BYTES } from '../src/modulos/businessmap/pessoa-setor/index.js';

// Pedido 113 (K-600 L4), M3.3: o teto vale também na LEITURA (lê no máximo teto + 1 byte), para arquivo que mente no tamanho (o `fstat` diz 0). O `fstat` é trocado só aqui.
vi.mock('node:fs', async (original) => {
  const real = await original<typeof import('node:fs')>();
  return { ...real, fstatSync: (fd: number) => Object.assign(Object.create(real.fstatSync(fd) as object) as object, { size: 0 }) };
});

const raiz = mkdtempSync(join(tmpdir(), 'pessoa-setor-teto-'));
afterAll(() => { rmSync(raiz, { recursive: true, force: true }); });

describe('113 K-600 L4: teto na leitura', () => {
  it('arquivo com tamanho declarado 0 mas 1 byte acima do teto é recusado depois de ler no máximo teto + 1', () => {
    const f = join(raiz, 'mente.csv');
    writeFileSync(f, 'x'.repeat(TETO_BYTES + 1), { mode: 0o600 });
    expect(() => lerListaPrivada(f, {})).toThrow(/teto/);
  });
});
