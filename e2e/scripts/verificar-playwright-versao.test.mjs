// Prova da guarda K-430: lock divergente falha nomeando os pacotes; lock alinhado passa; lock vazio falha.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verificarLock } from './verificar-playwright-versao.mjs';

const aqui = dirname(fileURLToPath(import.meta.url));
const script = join(aqui, 'verificar-playwright-versao.mjs');
const lock = (t, p, c) =>
  "lockfileVersion: '9.0'\n\npackages:\n\n" +
  `  '@playwright/test@${t}':\n    engines: {node: '>=20'}\n\n` +
  `  playwright-core@${c}:\n    hasBin: true\n\n` +
  `  playwright@${p}:\n    hasBin: true\n\n` +
  `snapshots:\n\n  playwright@${p}:\n    dependencies:\n      playwright-core: ${c}\n`;
const rodar = (texto) => {
  const f = join(mkdtempSync(join(tmpdir(), 'pwlock-')), 'pnpm-lock.yaml');
  writeFileSync(f, texto);
  return spawnSync(process.execPath, [script, f], { encoding: 'utf8' });
};

test('lock divergente falha (rc 1) e nomeia os pacotes', () => {
  const r = rodar(lock('1.64.1', '1.64.1', '1.64.0'));
  assert.equal(r.status, 1);
  assert.match(r.stderr, /@playwright\/test@1\.64\.1/);
  assert.match(r.stderr, /playwright@1\.64\.1/);
  assert.match(r.stderr, /playwright-core@1\.64\.0/);
});

test('lock alinhado passa (rc 0)', () => {
  assert.equal(rodar(lock('1.64.0', '1.64.0', '1.64.0')).status, 0);
});

test('lock sem os pacotes falha (não passa vazio)', () => {
  assert.equal(rodar("lockfileVersion: '9.0'\n\npackages:\n\n  foo@1.0.0:\n    x: y\n").status, 1);
  assert.equal(verificarLock('').length, 1);
});

test('pacote ausente é apontado', () => {
  const t = lock('1.64.0', '1.64.0', '1.64.0').replace('  playwright@1.64.0:\n    hasBin: true\n\n', '');
  assert.match(verificarLock(t).join(' '), /ausente.*playwright\b/);
});

test('manifesto: @playwright/test do e2e igual ao override playwright-core do workspace', () => {
  const raiz = resolve(aqui, '..', '..');
  assert.ok(existsSync(join(raiz, 'pnpm-workspace.yaml')));
  const core = /playwright-core:\s*"?([\d.]+)"?/.exec(readFileSync(join(raiz, 'pnpm-workspace.yaml'), 'utf8'))?.[1];
  const pw = JSON.parse(readFileSync(join(raiz, 'e2e', 'package.json'), 'utf8')).devDependencies['@playwright/test'];
  assert.ok(core, 'override playwright-core ausente');
  assert.equal(pw, core);
});
