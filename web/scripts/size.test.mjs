// Teste do script de orçamento (K-127). Rode: node --test scripts/size.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomBytes } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { medirF9 } from './size-f9.mjs'

test('F9 mede o maior caminho (Worker ou fallback), não a soma dos dois', () => {
  const linhas = [
    { f: 'nucleoMock.worker-a1.js', tipo: 'mock', gz: 70 },
    { f: 'mock-b2.js', tipo: 'mock', gz: 40 },
    { f: 'nucleoMock-c3.js', tipo: 'mock', gz: 45 },
    { f: 'index-d4.js', tipo: 'inicial', gz: 150 },
  ]
  const r = medirF9(linhas)
  assert.equal(r.worker, 70)
  assert.equal(r.fallback, 85)
  assert.equal(r.pior, 85)
})

test('F9 com o Worker maior que o fallback mede o Worker (build mock real: 75 KB contra 49 KB)', () => {
  const linhas = [
    { f: 'nucleoMock.worker-a1.js', tipo: 'mock', gz: 75 },
    { f: 'mock-b2.js', tipo: 'mock', gz: 30 },
    { f: 'nucleoMock-c3.js', tipo: 'mock', gz: 19 },
    { f: 'index-d4.js', tipo: 'inicial', gz: 150 },
  ]
  const r = medirF9(linhas)
  assert.equal(r.worker, 75)
  assert.equal(r.fallback, 49)
  assert.equal(r.pior, 75)
})

test('F9 sem chunk de mock mede zero', () => {
  assert.equal(medirF9([{ f: 'x.js', tipo: 'rota', gz: 5 }]).pior, 0)
})

// Liga size.mjs a medirF9: roda o script de verdade sobre um dist de fixture pequeno.
test('size.mjs imprime o F9 pelo maior caminho, não pela soma do mock', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'size-fixture-'))
  try {
    mkdirSync(join(raiz, 'scripts'))
    mkdirSync(join(raiz, 'dist', 'assets'), { recursive: true })
    for (const f of ['size.mjs', 'size-f9.mjs'])
      copyFileSync(new URL(`./${f}`, import.meta.url), join(raiz, 'scripts', f))
    writeFileSync(join(raiz, 'dist', 'index.html'), '<script src="assets/index-d4.js"></script>')
    // Conteúdo incompressível e determinístico por chunk; o gzip esperado sai do próprio conteúdo.
    const chunks = {
      'index-d4.js': 4,
      'nucleoMock.worker-a1.js': 30,
      'mock-b2.js': 20,
      'nucleoMock-c3.js': 20,
    }
    const gz = {}
    for (const [f, kb] of Object.entries(chunks)) {
      const codigo = randomBytes(kb * 1024).toString('base64')
      writeFileSync(join(raiz, 'dist', 'assets', f), codigo)
      gz[f] = gzipSync(codigo).length / 1024
    }
    const worker = gz['nucleoMock.worker-a1.js']
    const fallback = gz['mock-b2.js'] + gz['nucleoMock-c3.js']
    const saida = execFileSync('node', [join(raiz, 'scripts', 'size.mjs')], { encoding: 'utf8' })
    const m = saida.match(/Worker ([\d.]+) KB ou fallback ([\d.]+) KB.*?\): ([\d.]+) KB/)
    assert.ok(m, `linha do F9 ausente:\n${saida}`)
    assert.equal(m[1], worker.toFixed(2))
    assert.equal(m[2], fallback.toFixed(2))
    assert.equal(m[3], Math.max(worker, fallback).toFixed(2))
    assert.notEqual(m[3], (worker + fallback).toFixed(2))
  } finally {
    rmSync(raiz, { recursive: true, force: true })
  }
})
