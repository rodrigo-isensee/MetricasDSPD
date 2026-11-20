#!/usr/bin/env node
// Verificação independente (do lint) da separação BusinessMap x Acelerato e das fronteiras do ADR 0001/0002.
// Lê só texto (imports estáticos, dinâmicos e `export ... from`), sem executar nada. Sai com 1 se achar violação.
// Só o layout do front (web/src/...). Regra que não lê nenhum arquivo falha (não passa vazia).
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const caminhos = (...c) => c.map((p) => join(raiz, p)).filter(existsSync)

const listar = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? e.name === 'node_modules'
        ? []
        : listar(join(dir, e.name))
      : /\.(ts|tsx|mts)$/.test(e.name)
        ? [join(dir, e.name)]
        : [],
  )
const importsDe = (arq) => {
  const t = readFileSync(arq, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
  return [...t.matchAll(/(?:from\s*|import\s*\(\s*|import\s+)["']([^"']+)["']/g)].map((m) => m[1])
}
const resolveAlvo = (arq, spec) => {
  if (spec.startsWith('.')) return resolve(dirname(arq), spec)
  if (spec.startsWith('@/')) return join(raiz, 'web/src', spec.slice(2))
  return spec // nome de pacote
}

const violacoes = []
const lidos = {} // arquivos lidos por regra: o OK diz quanto cada uma conferiu
const falhasDeLeitura = []
const arquivosDe = (rotulo, ...pastas) => {
  const lista = caminhos(...pastas).flatMap(listar)
  lidos[rotulo] = lista.length
  if (!lista.length) falhasDeLeitura.push(`${rotulo}: nenhum arquivo lido em ${pastas.join(', ')}`)
  return lista
}
// Os pares por pasta (web/src/lib/metrics/{businessmap,acelerato} e web/src/mock/{businessmap,acelerato}) saíram: o front não tem
// essas pastas (o gerador e a biblioteca vêm dos pacotes publicados). A separação BM x AC no front fica na regra abaixo (arquivos
// em pastas businessmap/acelerato de web/src) e no eslint.config.js.

// Arquivos de acelerato que importam QUALQUER arquivo de businessmap (ex.: ../businessmap/catalogos), mesmo fora das pastas acima.
for (const arq of arquivosDe('BM x AC (web/src)', 'web/src')) {
  const rel = relative(raiz, arq)
  const ehAc = /\/acelerato\//.test(rel) && !/\/businessmap\//.test(rel)
  const ehBm = /\/businessmap\//.test(rel) && !/\/acelerato\//.test(rel)
  if (!ehAc && !ehBm) continue
  for (const spec of importsDe(arq)) {
    const alvo = resolveAlvo(arq, spec)
    const texto = typeof alvo === 'string' ? alvo.replace(raiz, '') : ''
    if (
      ehAc &&
      /\/businessmap(\/|$)/.test(texto) &&
      !violacoes.some((v) => v.includes(rel) && v.includes(spec))
    )
      violacoes.push(`acelerato -> businessmap: ${rel} importa "${spec}"`)
    if (
      ehBm &&
      /\/acelerato(\/|$)/.test(texto) &&
      !violacoes.some((v) => v.includes(rel) && v.includes(spec))
    )
      violacoes.push(`businessmap -> acelerato: ${rel} importa "${spec}"`)
  }
}

// Painel não calcula: web/src fora de data/mock não importa metricas nem mock.
for (const arq of arquivosDe('painel não calcula (web/src)', 'web/src')) {
  const rel = relative(raiz, arq)
  if (
    /web\/src\/(data\/mock|lib\/metrics|mock|contracts)\//.test(rel) ||
    /\.test\.tsx?$/.test(rel) ||
    /web\/src\/test\//.test(rel)
  )
    continue
  for (const spec of importsDe(arq)) {
    if (/^@\/(lib\/metrics|mock)(\/|$)/.test(spec) || /^@metricas-dspd\/(metricas|mock)/.test(spec))
      violacoes.push(`painel calcula: ${rel} importa "${spec}"`)
  }
}

// Globals proibidos no mock do front (web/src/data/mock): aleatoriedade e tempo injetados.
const proibidos =
  /\bMath\.random\b|\bDate\.now\b|\bnew Date\(\s*\)|\.(getHours|getDay|getDate|getMonth|getFullYear|getMinutes)\(/
for (const arq of arquivosDe('globais proibidos (web/src/data/mock)', 'web/src/data/mock')) {
  if (/\.test\.tsx?$/.test(arq)) continue
  readFileSync(arq, 'utf8')
    .split('\n')
    .forEach((l, i) => {
      if (
        !/^\s*(\*|\/\*)/.test(l) &&
        proibidos.test(l.replace(/\/\/.*$/, '').replace(/\/\*.*?\*\//g, ''))
      )
        violacoes.push(`global proibido: ${relative(raiz, arq)}:${i + 1}  ${l.trim()}`)
    })
}

if (falhasDeLeitura.length) {
  console.log('FALHOU: verificação sem arquivo para ler (passaria vazia)')
  for (const f of falhasDeLeitura) console.log(' - ' + f)
  process.exit(1)
}
if (violacoes.length) {
  console.log(`FALHOU: ${violacoes.length} violação(ões)`)
  for (const v of violacoes) console.log(' - ' + v)
  process.exit(1)
}
console.log('OK: nenhuma violação de fronteira (BM x AC, painel não calcula, globais proibidos).')
console.log(
  'Arquivos lidos por regra: ' +
    Object.entries(lidos)
      .map(([k, v]) => k + ' = ' + v)
      .join('; '),
)
