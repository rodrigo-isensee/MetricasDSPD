import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import { atende, conferir } from './checar-pacotes.mjs'

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), 'checar-pacotes.mjs')
const temporarios = []

function montar({ declarada, instalada }) {
  const raiz = mkdtempSync(join(tmpdir(), 'checar-pacotes-'))
  temporarios.push(raiz)
  writeFileSync(join(raiz, 'package.json'), JSON.stringify({ name: 'raiz', private: true }))
  writeFileSync(
    join(raiz, 'pnpm-workspace.yaml'),
    'packages:\n  - web\nonlyBuiltDependencies:\n  - esbuild\n',
  )
  mkdirSync(join(raiz, 'web'))
  writeFileSync(
    join(raiz, 'web', 'package.json'),
    JSON.stringify({
      name: 'web',
      dependencies: { '@metricas-dspd/contratos': declarada, react: '^19.0.0' },
    }),
  )
  if (instalada !== undefined) {
    const pasta = join(raiz, 'web', 'node_modules', '@metricas-dspd', 'contratos')
    mkdirSync(pasta, { recursive: true })
    writeFileSync(join(pasta, 'package.json'), JSON.stringify({ version: instalada }))
  }
  return raiz
}

const rodar = (raiz) => spawnSync(process.execPath, [SCRIPT, raiz], { encoding: 'utf8' })

after(() => temporarios.forEach((d) => rmSync(d, { recursive: true, force: true })))

describe('checar-pacotes', () => {
  it('atende: versão instalada igual à declarada, rc 0', () => {
    const raiz = montar({ declarada: '0.4.0', instalada: '0.4.0' })
    assert.deepEqual(conferir(raiz), [])
    assert.equal(rodar(raiz).status, 0)
  })

  it('defasado (caso da F5): declarado 0.4.0, instalado 0.3.0, rc 1 com pasta, pacote, faixa e instalada', () => {
    const raiz = montar({ declarada: '0.4.0', instalada: '0.3.0' })
    const r = rodar(raiz)
    assert.equal(r.status, 1)
    assert.match(
      r.stderr,
      /pasta web: @metricas-dspd\/contratos declarado 0\.4\.0, instalado 0\.3\.0/,
    )
    assert.match(r.stderr, /pnpm install/)
  })

  it('faixa ^ atendida por versão maior compatível não bloqueia', () => {
    const raiz = montar({ declarada: '^1.2.0', instalada: '1.5.3' })
    assert.deepEqual(conferir(raiz), [])
    assert.equal(rodar(raiz).status, 0)
  })

  it('pacote ausente em node_modules, rc 1 com a palavra ausente e pnpm install', () => {
    const raiz = montar({ declarada: '0.4.0' })
    const r = rodar(raiz)
    assert.equal(r.status, 1)
    assert.match(r.stderr, /instalado ausente/)
    assert.match(r.stderr, /pnpm install/)
  })

  it('workspace: e faixas desconhecidas não bloqueiam em falso', () => {
    const raiz = montar({ declarada: 'workspace:*', instalada: '0.3.0' })
    assert.deepEqual(conferir(raiz), [])
  })

  it('sonda S1: nome com travessia de pasta para com mensagem e não lê fora da raiz', () => {
    const raiz = montar({ declarada: '0.4.0', instalada: '0.4.0' })
    const nome = '@metricas-dspd/../../../../fora'
    writeFileSync(
      join(raiz, 'web', 'package.json'),
      JSON.stringify({ name: 'web', dependencies: { [nome]: '0.4.0' } }),
    )
    const r = rodar(raiz)
    assert.equal(r.status, 1)
    assert.match(r.stderr, /nome de pacote invalido/)
    assert.match(r.stderr, /fora/)
    assert.throws(() => conferir(raiz), /nome de pacote invalido/)
  })

  it('workspace com glob ou comentario na linha avisa e para, sem pular calado', () => {
    for (const entrada of ['  - "pacotes/*"', '  - web # front']) {
      const raiz = montar({ declarada: '0.4.0', instalada: '0.4.0' })
      writeFileSync(join(raiz, 'pnpm-workspace.yaml'), `packages:\n  - web\n${entrada}\n`)
      const r = rodar(raiz)
      assert.equal(r.status, 1)
      assert.match(r.stderr, /glob ou comentario/)
    }
  })
})

describe('atende', () => {
  const casos = [
    ['0.4.0', '0.4.0', true],
    ['0.3.0', '0.4.0', false],
    ['0.4.1', '0.4.0', false],
    ['0.4.5', '^0.4.0', true],
    ['0.5.0', '^0.4.0', false],
    ['0.0.4', '^0.0.3', false],
    ['1.9.0', '^1.2.0', true],
    ['2.0.0', '^1.2.0', false],
    ['1.1.9', '^1.2.0', false],
    ['1.2.9', '~1.2.0', true],
    ['1.3.0', '~1.2.0', false],
    ['1.3.0-beta.1', '^1.2.0', false],
    ['1.2.0', '>=1.0.0', null],
    ['0.4.0', '0.4', true],
    ['0.4.7', '0.4', true],
    ['0.5.0', '0.4', false],
    ['0.3.9', '0.4', false],
    ['1.9.0', '1', true],
    ['2.0.0', '1', false],
    ['0.4.0-rc.1', '0.4', false],
    ['0.4.0', '^0', true],
    ['0.9.9', '^0', true],
    ['1.0.0', '^0', false],
    ['0.4.0', '^0.4', true],
    ['0.5.0', '^0.4', false],
    ['0.0.5', '^0.0', true],
    ['0.1.0', '^0.0', false],
    ['1.0.0-rc.2', '^1.0.0-rc.1', true],
    ['1.0.0-rc.1', '^1.0.0-rc.1', true],
    ['1.0.0-rc.1', '^1.0.0-rc.2', false],
    ['1.0.0-rc.10', '^1.0.0-rc.9', true],
    ['1.0.0-beta', '^1.0.0-rc.1', false],
    ['1.0.0', '^1.0.0-rc.1', true],
    ['1.2.0', '^1.0.0-rc.1', true],
    ['1.2.0-rc.2', '^1.0.0-rc.1', false],
    ['2.0.0-rc.1', '^1.0.0-rc.1', false],
    ['1.0.0-rc.2', '~1.0.0-rc.1', true],
    ['1.0.0-rc.2', '1.0.0-rc.2', true],
    ['1.0.0-rc.2', '1.0.0-rc.1', false],
    // K-489: ordem de pré-release (numérico < alfanumérico; mais campos vence); esperado conferido no semver.
    ['1.0.0-alpha', '^1.0.0-1', true],
    ['1.0.0-1', '^1.0.0-alpha', false],
    ['1.0.0-rc', '^1.0.0-rc.1', false],
    ['1.0.0-rc.1', '^1.0.0-rc', true],
  ]
  for (const [instalada, faixa, esperado] of casos) {
    it(`${instalada} contra ${faixa} = ${esperado}`, () => {
      assert.equal(atende(instalada, faixa), esperado)
    })
  }
})
