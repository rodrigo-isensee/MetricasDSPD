// Guardas F8a e F8b do gate de tamanho (ADR 0003, emenda do pedido 111): teto de cada parte e chunk vazio.
// Roda o script de verdade sobre um dist falso. Rode: node --test scripts/tamanho-bundle.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomBytes } from 'node:crypto'
import { gzipSync } from 'node:zlib'

const SCRIPT = new URL('./tamanho-bundle.mjs', import.meta.url).pathname

/** Conteúdo incompressível: `kb` KB de bytes aleatórios em base64; o gzip fica perto de `kb` KB. */
const conteudo = (kb) => randomBytes(kb * 1024).toString('base64')
const gzKB = (texto) => gzipSync(texto).length / 1024

/** Monta um dist com o índice e os chunks pedidos (nome -> KB aproximado) e roda o script sobre ele. */
function medir(chunks) {
  const raiz = mkdtempSync(join(tmpdir(), 'tamanho-bundle-'))
  try {
    mkdirSync(join(raiz, 'assets'), { recursive: true })
    writeFileSync(
      join(raiz, 'index.html'),
      '<script type="module" src="assets/index-a1.js"></script>',
    )
    const gz = {}
    for (const [nome, kb] of Object.entries({ 'index-a1.js': 4, ...chunks })) {
      const texto = conteudo(kb)
      writeFileSync(join(raiz, 'assets', nome), texto)
      gz[nome] = gzKB(texto)
    }
    const json = join(raiz, 'saida.json')
    const r = spawnSync('node', [SCRIPT, '--dist', raiz, '--json', json], { encoding: 'utf8' })
    const itens = Object.fromEntries(
      JSON.parse(readFileSync(json, 'utf8')).itens.map((i) => [i.id, i]),
    )
    return { status: r.status, saida: r.stdout, itens, gz }
  } finally {
    rmSync(raiz, { recursive: true, force: true })
  }
}

test('as duas partes logo abaixo do teto: o gate passa e imprime F8a e F8b ok', () => {
  const r = medir({ 'graficos-b2.js': 128, 'charts-c3.js': 12 })
  assert.ok(r.gz['graficos-b2.js'] < 130 && r.gz['charts-c3.js'] < 12.5, 'premissa: abaixo do teto')
  assert.ok(r.gz['graficos-b2.js'] > 125 && r.gz['charts-c3.js'] > 11, 'premissa: perto do teto')
  assert.equal(r.status, 0, r.saida)
  assert.equal(r.itens.F8a.ok, true)
  assert.equal(r.itens.F8b.ok, true)
  assert.equal(r.itens.F8a.valorKB, Math.round(r.gz['graficos-b2.js'] * 100) / 100)
  assert.match(r.saida, /F8a .*ok/)
  assert.match(r.saida, /F8b .*ok/)
})

test('F8a acima de 130 KB reprova o gate sozinho, sem derrubar o F8b', () => {
  const r = medir({ 'graficos-b2.js': 132, 'charts-c3.js': 5 })
  assert.ok(r.gz['graficos-b2.js'] > 130, 'premissa: o chunk de teste passa do teto')
  assert.ok(
    r.gz['graficos-b2.js'] < 135,
    'premissa: logo acima do teto, abaixo do antigo F8 de 135',
  )
  assert.equal(r.status, 1, r.saida)
  assert.equal(r.itens.F8a.ok, false)
  assert.equal(r.itens.F8a.limiteKB, 130)
  assert.equal(r.itens.F8a.bloqueia, true)
  assert.equal(r.itens.F8b.ok, true)
  assert.match(r.saida, /F8a .*FORA \(bloqueia\)/)
})

test('F8b acima de 12,5 KB reprova o gate sozinho, sem derrubar o F8a', () => {
  const r = medir({ 'graficos-b2.js': 20, 'charts-c3.js': 13 })
  assert.ok(r.gz['charts-c3.js'] > 12.5, 'premissa: o chunk de teste passa do teto')
  assert.ok(r.gz['charts-c3.js'] < 14, 'premissa: logo acima do teto')
  assert.equal(r.status, 1, r.saida)
  assert.equal(r.itens.F8b.ok, false)
  assert.equal(r.itens.F8b.limiteKB, 12.5)
  assert.equal(r.itens.F8b.bloqueia, true)
  assert.equal(r.itens.F8a.ok, true)
  assert.match(r.saida, /F8b .*FORA \(bloqueia\)/)
})

test('o teto vale pela soma dos chunks da parte, não por chunk', () => {
  const r = medir({ 'graficos-b2.js': 70, 'graficos-d4.js': 70, 'charts-c3.js': 5 })
  assert.equal(r.status, 1, r.saida)
  assert.equal(r.itens.F8a.ok, false)
  assert.ok(r.gz['graficos-b2.js'] < 130 && r.gz['graficos-d4.js'] < 130)
})

test('sem chunk graficos-* a medida não leu nada: reprova em vez de passar com zero', () => {
  const r = medir({ 'charts-c3.js': 5 })
  assert.equal(r.status, 1, r.saida)
  assert.equal(r.itens.F8a.ok, false)
  assert.equal(r.itens.F8a.valorKB, 0)
  assert.match(r.itens.F8a.extra, /nenhum chunk graficos-\* no build/)
  assert.equal(r.itens.F8b.ok, true)
})

test('sem chunk charts-* a medida não leu nada: reprova em vez de passar com zero', () => {
  const r = medir({ 'graficos-b2.js': 20 })
  assert.equal(r.status, 1, r.saida)
  assert.equal(r.itens.F8b.ok, false)
  assert.equal(r.itens.F8b.valorKB, 0)
  assert.match(r.itens.F8b.extra, /nenhum chunk charts-\* no build/)
  assert.equal(r.itens.F8a.ok, true)
})
