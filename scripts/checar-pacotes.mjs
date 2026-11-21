// Pronto, antes do lint (K-479): confere, sem rede e sem dependência nova, que cada pacote
// @metricas-dspd/* instalado em node_modules atende à faixa declarada no package.json do consumidor.
// Incidente da F5: o web declarava 0.4.0 e o node_modules tinha 0.3.0; o pronto deu 6 falhas falsas.
// Faixas conhecidas: exata, ^ e ~. Outras formas (workspace:, link:, >=, ||, tag) não bloqueiam.
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ESCOPO = '@metricas-dspd/'
const NOME_VALIDO = /^@metricas-dspd\/[a-z0-9][a-z0-9._-]*$/
const SECOES = ['dependencies', 'devDependencies', 'optionalDependencies']

function partes(texto) {
  const m = /^(\d+)(?:\.(\d+))?(?:\.(\d+))?(-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.exec(texto)
  if (!m) return null
  const dados = [m[1], m[2], m[3]].filter((p) => p !== undefined)
  return {
    n: dados.length,
    v: [Number(m[1]), Number(m[2] ?? 0), Number(m[3] ?? 0)],
    pre: m[4] ?? '',
  }
}

function comparar(a, b) {
  for (let i = 0; i < 3; i += 1) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1
  return 0
}

// Ordem de pré-release do semver: sem pré-release vence com pré-release; numérico < alfanumérico.
function compararPre(a, b) {
  if (a === b) return 0
  if (a === '') return 1
  if (b === '') return -1
  const x = a.slice(1).split('.')
  const y = b.slice(1).split('.')
  for (let i = 0; i < Math.max(x.length, y.length); i += 1) {
    if (x[i] === undefined) return -1
    if (y[i] === undefined) return 1
    if (x[i] === y[i]) continue
    const nx = /^\d+$/.test(x[i])
    const ny = /^\d+$/.test(y[i])
    if (nx && ny) return Number(x[i]) < Number(y[i]) ? -1 : 1
    if (nx !== ny) return nx ? -1 : 1
    return x[i] < y[i] ? -1 : 1
  }
  return 0
}

function compararCompleto(a, b) {
  return comparar(a.v, b.v) || compararPre(a.pre, b.pre)
}

// true: atende; false: não atende; null: forma que este script não julga.
export function atende(instalada, faixa) {
  const inst = partes(String(instalada).trim())
  const f = String(faixa).trim()
  if (!inst || inst.n !== 3) return false
  const operador = f[0] === '^' || f[0] === '~' ? f[0] : ''
  const alvo = partes(f.slice(operador.length))
  if (!alvo) return null
  if (alvo.n < 3 && alvo.pre !== '') return null
  const [M, m, p] = alvo.v
  if (operador === '') {
    if (alvo.n === 3) return compararCompleto(inst, alvo) === 0
    // Faixa parcial sem operador: 0.4 = 0.4.x e 1 = 1.x.x.
    if (inst.pre !== '') return false
    const tetoParcial = alvo.n === 1 ? [M + 1, 0, 0] : [M, m + 1, 0]
    return comparar(inst.v, [M, m, p]) >= 0 && comparar(inst.v, tetoParcial) < 0
  }
  // Pré-release instalado só atende quando a faixa tem pré-release na mesma tupla M.m.p.
  if (inst.pre !== '' && (alvo.pre === '' || comparar(inst.v, alvo.v) !== 0)) return false
  let teto
  if (operador === '~') teto = alvo.n === 1 ? [M + 1, 0, 0] : [M, m + 1, 0]
  else if (M > 0 || alvo.n === 1) teto = [M + 1, 0, 0]
  else if (m > 0 || alvo.n === 2) teto = [0, m + 1, 0]
  else teto = [0, 0, p + 1]
  return compararCompleto(inst, alvo) >= 0 && comparar(inst.v, teto) < 0
}

function lerJson(caminho) {
  return JSON.parse(readFileSync(caminho, 'utf8'))
}

function pastasDoWorkspace(raiz) {
  const arquivo = join(raiz, 'pnpm-workspace.yaml')
  if (!existsSync(arquivo)) return []
  const linhas = readFileSync(arquivo, 'utf8').split('\n')
  const pastas = []
  let dentro = false
  for (const linha of linhas) {
    if (/^packages:\s*$/.test(linha)) dentro = true
    else if (dentro && /^\s+-\s+/.test(linha)) {
      const entrada = linha.replace(/^\s+-\s+/, '')
      if (/#/.test(entrada) || /[*?![\]{}]/.test(entrada)) {
        throw new Error(
          `pnpm-workspace.yaml: entrada com glob ou comentario na linha nao e suportada: ${linha.trim()}`,
        )
      }
      pastas.push(entrada.replace(/['"\s]/g, ''))
    } else if (dentro && /^\S/.test(linha)) dentro = false
  }
  return pastas
}

// Devolve a lista de problemas: { pasta, pacote, declarada, instalada }.
export function conferir(raiz) {
  const pastas = ['.', ...pastasDoWorkspace(raiz)]
  const problemas = []
  for (const pasta of pastas) {
    const manifesto = join(raiz, pasta, 'package.json')
    if (!existsSync(manifesto)) continue
    const pkg = lerJson(manifesto)
    for (const secao of SECOES) {
      for (const [nome, declarada] of Object.entries(pkg[secao] ?? {})) {
        if (!nome.startsWith(ESCOPO)) continue
        if (!NOME_VALIDO.test(nome)) {
          throw new Error(`nome de pacote invalido em ${manifesto}: ${nome}`)
        }
        const instaladoEm = join(raiz, pasta, 'node_modules', nome, 'package.json')
        const instalada = existsSync(instaladoEm) ? (lerJson(instaladoEm).version ?? null) : null
        if (instalada === null) {
          problemas.push({ pasta, pacote: nome, declarada, instalada: 'ausente' })
        } else if (atende(instalada, declarada) === false) {
          problemas.push({ pasta, pacote: nome, declarada, instalada })
        }
      }
    }
  }
  return problemas
}

export function mensagem(problemas) {
  const linhas = problemas.map(
    (p) => `  pasta ${p.pasta}: ${p.pacote} declarado ${p.declarada}, instalado ${p.instalada}`,
  )
  return [
    'node_modules defasado do package.json (pacotes @metricas-dspd):',
    ...linhas,
    'Rode: pnpm install',
  ].join('\n')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const raiz = resolve(process.argv[2] ?? join(fileURLToPath(import.meta.url), '..', '..'))
  let problemas
  try {
    problemas = conferir(raiz)
  } catch (erro) {
    console.error(`checar-pacotes: ${erro.message}`)
    process.exit(1)
  }
  if (problemas.length > 0) {
    console.error(mensagem(problemas))
    process.exit(1)
  }
}
