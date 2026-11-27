#!/usr/bin/env node
// Prova do passo 2 (ADR 0034, item 9): roda FORA do workspace, numa cópia descartável com os .tgz instalados.
// Uso: node provar-empacotado.mjs <pasta-com-node_modules> (ex.: web)
// Importa cada entrada exportada pelo caminho que o `exports` do pacote instalado declara (condição `import`, Node ESM
// puro, sem transpilador) e imprime o hash da base mock (mesma função de tools/fronteiras/hash-base-mock.mjs).
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { readFileSync, realpathSync } from 'node:fs'

const raiz = resolve(process.argv[2] ?? '.')
const entradas = {
  '@metricas-dspd/contratos': ['.', './validacao'],
  '@metricas-dspd/metricas': [
    '.',
    './core',
    './regras',
    './businessmap',
    './acelerato',
    './pesquisa',
  ],
  '@metricas-dspd/mock': ['.'],
}
/** @param {string} pkg @returns {string} */
const dirPacote = (pkg) => realpathSync(join(raiz, 'node_modules', pkg))
/** @param {string} dir @returns {{ exports: Record<string, string | { import: string }> }} */
const lerPackageJson = (dir) => {
  /** @type {unknown} */
  const bruto = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
  return /** @type {{ exports: Record<string, string | { import: string }> }} */ (bruto)
}
/** @param {string} caminho @returns {Promise<unknown>} */
const importar = async (caminho) => {
  /** @type {unknown} */
  const modulo = await import(pathToFileURL(caminho).href)
  return modulo
}
/** @param {string} pkg @param {string} sub @returns {string} */
const arquivoDe = (pkg, sub) => {
  const dir = dirPacote(pkg)
  const ex = lerPackageJson(dir).exports[sub]
  if (ex === undefined) throw new Error(`${pkg}: exports não declara '${sub}'`)
  return join(dir, typeof ex === 'string' ? ex : ex.import)
}

let falhas = 0
for (const [pkg, subs] of Object.entries(entradas)) {
  for (const sub of subs) {
    const nome = sub === '.' ? pkg : `${pkg}/${sub.slice(2)}`
    try {
      const m = /** @type {object} */ (await importar(arquivoDe(pkg, sub)))
      console.log(`OK ${nome} (${Object.keys(m).length} exports)`)
    } catch (e) {
      falhas += 1
      console.log(`FALHA ${nome}: ${e instanceof Error ? e.message : String(e)}`)
    }
  }
}
const contratos = dirPacote('@metricas-dspd/contratos')
const exOpenapi = lerPackageJson(contratos).exports['./openapi.json']
if (typeof exOpenapi !== 'string')
  throw new Error("contratos: exports['./openapi.json'] deve ser um caminho")
JSON.parse(readFileSync(join(contratos, exOpenapi), 'utf8'))
console.log('OK @metricas-dspd/contratos/openapi.json')

const arquivoMock = arquivoDe('@metricas-dspd/mock', '.')
const mock = /** @type {{ gerarBaseMock: () => { bm: unknown, ac: unknown } }} */ (
  await importar(arquivoMock)
)
const prng = /** @type {{ hashJson: (v: unknown) => string }} */ (
  await importar(join(arquivoMock, '..', 'prng.js'))
)
const base = mock.gerarBaseMock()
console.log(
  `hashBase=${prng.hashJson(base)} hashBusinessMap=${prng.hashJson(base.bm)} hashAcelerato=${prng.hashJson(base.ac)}`,
)
process.exit(falhas ? 1 : 0)
