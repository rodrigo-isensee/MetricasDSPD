// Teste do script de orçamento (K-127). Rode: node --test scripts/size.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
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
      // F8a e F8b exigem um chunk de cada parte; aqui só para o script chegar ao F9.
      'graficos-g1.js': 4,
      'charts-h2.js': 2,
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

// F8a e F8b (emenda do pedido 111): biblioteca e código próprio dos gráficos, cada um com o seu teto.
function rodarSize(chunks) {
  const raiz = mkdtempSync(join(tmpdir(), 'size-f8-'))
  try {
    mkdirSync(join(raiz, 'scripts'))
    mkdirSync(join(raiz, 'dist', 'assets'), { recursive: true })
    for (const f of ['size.mjs', 'size-f9.mjs'])
      copyFileSync(new URL(`./${f}`, import.meta.url), join(raiz, 'scripts', f))
    writeFileSync(join(raiz, 'dist', 'index.html'), '<script src="assets/index-d4.js"></script>')
    writeFileSync(join(raiz, 'dist', 'assets', 'index-d4.js'), 'x')
    for (const [f, kb] of Object.entries(chunks))
      writeFileSync(join(raiz, 'dist', 'assets', f), randomBytes(kb * 1024).toString('base64'))
    const r = spawnSync('node', [join(raiz, 'scripts', 'size.mjs')], { encoding: 'utf8' })
    return { codigo: r.status, saida: r.stdout }
  } finally {
    rmSync(raiz, { recursive: true, force: true })
  }
}

test('F8: as duas partes dentro do teto passam', () => {
  const r = rodarSize({ 'graficos-a1.js': 20, 'charts-b2.js': 2 })
  assert.equal(r.codigo, 0, r.saida)
  assert.match(r.saida, /F8a .*ok/)
  assert.match(r.saida, /F8b .*ok/)
  assert.match(r.saida, /F8 total \(informativo\)/)
})

test('F8a: biblioteca acima de 130 KB falha mesmo com o código próprio folgado', () => {
  const r = rodarSize({ 'graficos-a1.js': 160, 'charts-b2.js': 1 })
  assert.equal(r.codigo, 1)
  assert.match(r.saida, /F8a .*FALHOU/)
  assert.match(r.saida, /F8b .*ok/)
})

test('F8b: código próprio acima de 10 KB falha mesmo com a biblioteca folgada', () => {
  const r = rodarSize({ 'graficos-a1.js': 5, 'charts-b2.js': 14 })
  assert.equal(r.codigo, 1)
  assert.match(r.saida, /F8a .*ok/)
  assert.match(r.saida, /F8b .*FALHOU/)
})

test('F8: parte sem chunk falha (mover o código próprio de chunk não zera a medida)', () => {
  const semProprio = rodarSize({ 'graficos-a1.js': 5 })
  assert.equal(semProprio.codigo, 1)
  assert.match(semProprio.saida, /F8b FALHOU: nenhum chunk charts-/)
  const semBib = rodarSize({ 'charts-b2.js': 2 })
  assert.equal(semBib.codigo, 1)
  assert.match(semBib.saida, /F8a FALHOU: nenhum chunk graficos-/)
})
