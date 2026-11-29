import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'

import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'

// K-931: o lint:alterados passa ao eslint exatamente os .ts/.tsx/.js/.mjs alterados que ainda existem e devolve o
// codigo de saida do eslint. O pnpm e substituido por um falso que grava os argumentos e sai com FALSO_RC (sem rede,
// sem eslint real); o repositorio e o remoto sao locais e descartaveis.
const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), 'lint-alterados.sh')
const temporarios = []

function git(cwd, ...args) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' })
  assert.equal(r.status, 0, `git ${args.join(' ')}: ${r.stderr}`)
  return r.stdout
}

function montar() {
  const raiz = mkdtempSync(join(tmpdir(), 'lint-alterados-'))
  temporarios.push(raiz)
  mkdirSync(join(raiz, 'scripts'))
  mkdirSync(join(raiz, 'bin'))
  copyFileSync(SCRIPT, join(raiz, 'scripts', 'lint-alterados.sh'))
  const falso = join(raiz, 'bin', 'pnpm')
  writeFileSync(falso, '#!/bin/bash\nprintf "%s\\0" "$@" > "$FALSO_ARGS"\nexit "${FALSO_RC:-0}"\n')
  chmodSync(falso, 0o755)
  git(raiz, 'init', '-q', '-b', 'main')
  git(raiz, 'config', 'user.email', 'qa@example.com')
  git(raiz, 'config', 'user.name', 'qa')
  git(raiz, 'config', 'commit.gpgsign', 'false')
  writeFileSync(join(raiz, 'base.ts'), 'export const base = 1\n')
  writeFileSync(join(raiz, 'sera-apagado.ts'), 'export const x = 1\n')
  git(raiz, 'add', '-A')
  git(raiz, 'commit', '-q', '-m', 'base')
  git(raiz, 'update-ref', 'refs/remotes/gitlab-front/develop', 'HEAD')
  return raiz
}

function rodar(raiz, rc = 0) {
  const args = join(raiz, 'args.bin')
  const r = spawnSync('bash', [join(raiz, 'scripts', 'lint-alterados.sh')], {
    cwd: raiz,
    encoding: 'utf8',
    env: {
      ...process.env,
      PATH: `${join(raiz, 'bin')}:${process.env.PATH}`,
      FALSO_ARGS: args,
      FALSO_RC: String(rc),
      LINT_BASE: '',
    },
  })
  const passados = existsSync(args) ? readFileSync(args, 'utf8').split('\0').slice(0, -1) : null
  return { rc: r.status, passados, saida: r.stdout + r.stderr }
}

after(() => {
  for (const d of temporarios) rmSync(d, { recursive: true, force: true })
})

describe('lint-alterados.sh', () => {
  it('sem alteracao sai 0 e nao chama o eslint', () => {
    const r = rodar(montar(), 3)
    assert.equal(r.rc, 0)
    assert.equal(r.passados, null)
  })

  it('so arquivo de outra extensao sai 0 e nao chama o eslint', () => {
    const raiz = montar()
    writeFileSync(join(raiz, 'nota.md'), 'x\n')
    const r = rodar(raiz, 3)
    assert.equal(r.rc, 0)
    assert.equal(r.passados, null)
  })

  it('passa .ts, .tsx, .js e .mjs alterados (commitado, no indice e novo) e ignora o resto', () => {
    const raiz = montar()
    writeFileSync(join(raiz, 'a.ts'), 'export const a = 1\n')
    git(raiz, 'add', 'a.ts')
    git(raiz, 'commit', '-q', '-m', 'a')
    writeFileSync(join(raiz, 'b.tsx'), 'export const b = 1\n')
    git(raiz, 'add', 'b.tsx')
    writeFileSync(join(raiz, 'c.js'), 'export const c = 1\n')
    writeFileSync(join(raiz, 'd.mjs'), 'export const d = 1\n')
    writeFileSync(join(raiz, 'e.css'), 'a{}\n')
    const r = rodar(raiz)
    assert.equal(r.rc, 0)
    const arquivos = r.passados.slice(r.passados.indexOf('--') + 1)
    assert.deepEqual(arquivos, ['a.ts', 'b.tsx', 'c.js', 'd.mjs'])
  })

  it('devolve o codigo de saida do eslint (erro de lint nao vira 0)', () => {
    const raiz = montar()
    writeFileSync(join(raiz, 'ruim.mjs'), 'const sobra = 1\n')
    assert.equal(rodar(raiz, 1).rc, 1)
    assert.equal(rodar(raiz, 2).rc, 2)
  })

  it('arquivo apagado e ignorado (nao vai ao eslint)', () => {
    const raiz = montar()
    rmSync(join(raiz, 'sera-apagado.ts'))
    const r = rodar(raiz, 3)
    assert.equal(r.rc, 0)
    assert.equal(r.passados, null)
  })

  it('apagado junto de alterado: so o que existe chega ao eslint', () => {
    const raiz = montar()
    git(raiz, 'rm', '-q', 'sera-apagado.ts')
    writeFileSync(join(raiz, 'fica.ts'), 'export const f = 1\n')
    const r = rodar(raiz)
    const arquivos = r.passados.slice(r.passados.indexOf('--') + 1)
    assert.deepEqual(arquivos, ['fica.ts'])
  })

  it('nome com espaco chega inteiro, como um unico argumento', () => {
    const raiz = montar()
    writeFileSync(join(raiz, 'com espaco.ts'), 'export const e = 1\n')
    const r = rodar(raiz)
    const arquivos = r.passados.slice(r.passados.indexOf('--') + 1)
    assert.deepEqual(arquivos, ['com espaco.ts'])
  })
})
