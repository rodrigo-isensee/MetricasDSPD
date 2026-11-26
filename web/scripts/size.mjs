// Orçamento de bundle (ADR 0003, F6 a F9; F8 em F8a e F8b pela emenda do pedido 111). Rode depois do `pnpm run build`.
// Classifica os chunks de dist/assets (gzip) em inicial, rota, gráficos e mock/biblioteca.
import { readdirSync, readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { join } from 'node:path'
import { medirF9 } from './size-f9.mjs'

const dir = new URL('../dist/assets/', import.meta.url).pathname
const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8')
const iniciais = new Set([...html.matchAll(/assets\/([^"']+\.js)/g)].map((m) => m[1]))
const KB = 1024
const limites = {
  inicial: 200,
  rota: 60,
  graficosBib: 130,
  graficosProprio: 12.5,
  mock: 120,
  exportar: 150,
}

const arquivos = readdirSync(dir).filter((f) => f.endsWith('.js'))
const linhas = arquivos.map((f) => {
  const codigo = readFileSync(join(dir, f), 'utf8')
  const gz = gzipSync(codigo).length / KB
  let tipo = 'rota'
  if (iniciais.has(f)) tipo = 'inicial'
  else if (/^graficos-/.test(f)) tipo = 'graficos-bib'
  else if (/^charts-/.test(f)) tipo = 'graficos-proprio'
  else if (/^(exportar-pdf|desenhista)-/.test(f)) tipo = 'exportar'
  // Dependências opcionais do jsPDF (html(), SVG): nunca pedidas pelo app; só informativas.
  else if (/^(purify\.es|html2canvas|index\.es)-/.test(f)) tipo = 'opcional'
  // O núcleo do mock (chunk do Worker e fallback em processo, ADR 0021) é mock/biblioteca (F9), nunca inicial (F6).
  else if (
    /^(mock|metrics|nucleoMock(\.worker)?)-/.test(f) ||
    /gerarBaseMock|mulberry32/.test(codigo)
  )
    tipo = 'mock'
  return { f, tipo, gz }
})
const soma = (t) => linhas.filter((l) => l.tipo === t).reduce((s, l) => s + l.gz, 0)

let falhou = false
console.log('Chunk'.padEnd(44), 'Tipo'.padEnd(9), 'gzip (KB)')
for (const l of linhas.sort((a, b) => a.tipo.localeCompare(b.tipo)))
  console.log(l.f.padEnd(44), l.tipo.padEnd(9), l.gz.toFixed(2))
const ini = soma('inicial')
console.log(
  `\nF6 inicial (todos os chunks do index.html): ${ini.toFixed(2)} KB (< ${limites.inicial}) ${ini < limites.inicial ? 'ok' : 'FALHOU'}`,
)
if (ini >= limites.inicial) falhou = true
for (const l of linhas.filter((x) => x.tipo === 'rota')) {
  const alerta = l.gz >= limites.rota
  if (alerta) console.log(`F7 alerta: ${l.f} ${l.gz.toFixed(2)} KB (>= ${limites.rota})`)
}
const gb = soma('graficos-bib')
const gp = soma('graficos-proprio')
const temBib = linhas.some((l) => l.tipo === 'graficos-bib')
const temProprio = linhas.some((l) => l.tipo === 'graficos-proprio')
console.log(
  `F8a biblioteca de gráficos (graficos-*): ${gb.toFixed(2)} KB (< ${limites.graficosBib}) ${temBib && gb < limites.graficosBib ? 'ok' : 'FALHOU'}`,
)
console.log(
  `F8b código próprio dos gráficos (charts-*): ${gp.toFixed(2)} KB (< ${limites.graficosProprio}) ${temProprio && gp < limites.graficosProprio ? 'ok' : 'FALHOU'}`,
)
console.log(`F8 total (informativo): ${(gb + gp).toFixed(2)} KB`)
if (!temBib) console.log('F8a FALHOU: nenhum chunk graficos-* no build: a medida não leu nada')
if (!temProprio) console.log('F8b FALHOU: nenhum chunk charts-* no build: a medida não leu nada')
if (!temBib || gb >= limites.graficosBib) falhou = true
if (!temProprio || gp >= limites.graficosProprio) falhou = true
const x = soma('exportar')
console.log(
  `F11 exportar-pdf (jsPDF + desenhista): ${x.toFixed(2)} KB (< ${limites.exportar}; só sob demanda) ${x < limites.exportar ? 'ok' : 'FALHOU'}`,
)
if (x >= limites.exportar || linhas.some((l) => l.tipo === 'exportar' && iniciais.has(l.f))) {
  console.log('F11 FALHOU: chunk acima do orçamento ou no bundle inicial')
  falhou = true
}
const f9 = medirF9(linhas)
const m = f9.pior
console.log(
  `F9 mock + biblioteca, pior caminho (Worker ${f9.worker.toFixed(2)} KB ou fallback ${f9.fallback.toFixed(2)} KB, nunca os dois): ${m.toFixed(2)} KB (< ${limites.mock}; fora do inicial, alerta de tamanho) ${m < limites.mock ? 'ok' : 'alerta'}`,
)
if (linhas.some((l) => l.tipo === 'mock' && iniciais.has(l.f))) {
  console.log('F9 FALHOU: mock no bundle inicial')
  falhou = true
}
process.exit(falhou ? 1 : 0)
