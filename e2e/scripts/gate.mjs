#!/usr/bin/env node
// Gate do autor: fronteiras + tamanho do bundle. O hash da base mock fica fora (sem linha de base neste repositório; pnpm run hash-base usa o pacote @metricas-dspd/mock). Node puro.
// Pré-requisito: na raiz, pnpm run pronto (ou pnpm run check e pnpm run build). Uso: cd e2e && pnpm run gate
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const etapas = [
  ['fronteiras', 'verificar-fronteiras.mjs', []],
  ['tamanho do bundle', 'tamanho-bundle.mjs', []],
];
const res = [];
for (const [nome, arq, args] of etapas) {
  const r = spawnSync(process.execPath, [join(aqui, arq), ...args], { encoding: 'utf8' });
  const ok = r.status === 0;
  const linhas = `${r.stdout || ''}${r.stderr || ''}`.trim().split('\n').filter(Boolean);
  res.push({ nome, ok });
  console.log(`\n## ${nome}: ${ok ? 'APROVADO' : 'REPROVADO'}`);
  for (const l of ok ? linhas.slice(-6) : linhas.slice(-25)) console.log(`   ${l}`);
}
const falhas = res.filter((x) => !x.ok);
console.log(`\nGATE DO AUTOR: ${falhas.length ? 'REPROVADO (' + falhas.map((f) => f.nome).join(', ') + ')' : 'APROVADO'}`);
process.exit(falhas.length ? 1 : 0);
