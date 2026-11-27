#!/bin/bash
# Teste do tools/fronteiras/verificar-fronteiras.mjs (K-577 L1): árvore temporária (FRONTEIRAS_RAIZ). Árvore limpa sai com 0;
# import de businessmap em acelerato (e o inverso) sai com 1 e cita o arquivo; global proibido sai com 1 e cita a linha.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
CLI="$PWD/tools/fronteiras/verificar-fronteiras.mjs"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
falhas=0
verifica() { if [ "$2" -eq 0 ]; then echo "ok - $1"; else echo "FALHOU - $1"; falhas=$((falhas + 1)); fi; }
# resultado: 0 se o comando dado como argumentos passa
quando() { "$@" >/dev/null 2>&1 && echo 0 || echo 1; }

nova() { # nome: árvore limpa em $TMP/nome
  local s="$TMP/$1/packages/metricas/src"
  mkdir -p "$s/acelerato" "$s/businessmap"
  printf 'export const a = 1\n' >"$s/acelerato/a.ts"
  printf "import { a } from '../acelerato-comum'\nexport const b = a\n" >"$s/businessmap/b.ts"
}
roda() { FRONTEIRAS_RAIZ="$TMP/$1" node "$CLI" >"$TMP/$1.out" 2>&1; }

nova limpa
roda limpa
rc=$?
verifica "árvore limpa sai com 0" "$([ "$rc" -eq 0 ] && echo 0 || echo 1)"

nova ac
printf "import { b } from '../businessmap/b'\n" >"$TMP/ac/packages/metricas/src/acelerato/x.ts"
roda ac
rc=$?
verifica "acelerato importando businessmap sai com 1" "$([ "$rc" -eq 1 ] && echo 0 || echo 1)"
verifica "cita acelerato -> businessmap e o arquivo" "$(quando grep -q 'acelerato -> businessmap: packages/metricas/src/acelerato/x.ts' "$TMP/ac.out")"

nova bm
printf "export * from '../acelerato/a'\n" >"$TMP/bm/packages/metricas/src/businessmap/y.ts"
roda bm
rc=$?
verifica "businessmap importando acelerato sai com 1" "$([ "$rc" -eq 1 ] && echo 0 || echo 1)"
verifica "cita businessmap -> acelerato e o arquivo" "$(quando grep -q 'businessmap -> acelerato: packages/metricas/src/businessmap/y.ts' "$TMP/bm.out")"

nova gl
printf 'export const t = 1\nexport const r = Math.random()\n' >"$TMP/gl/packages/metricas/src/g.ts"
roda gl
rc=$?
verifica "global proibido sai com 1" "$([ "$rc" -eq 1 ] && echo 0 || echo 1)"
verifica "cita a linha (g.ts:2)" "$(quando grep -q 'g.ts:2' "$TMP/gl.out")"

# casos que devem falhar: nome, arquivo (relativo à raiz), conteúdo, trecho esperado na saída
cai() {
  nova "$1"
  mkdir -p "$(dirname "$TMP/$1/$2")"
  printf '%s\n' "$3" >"$TMP/$1/$2"
  roda "$1"
  rc=$?
  verifica "$1 sai com 1" "$([ "$rc" -eq 1 ] && echo 0 || echo 1)"
  verifica "$1 cita $4" "$(quando grep -qF "$4" "$TMP/$1.out")"
}
M=packages/metricas/src
cai g-now "$M/g.ts" 'export const t = Date.now()' 'g.ts:1'
cai g-new "$M/g.ts" 'export const t = new Date()' 'g.ts:1'
cai g-hours "$M/g.ts" 'export const t = d.getHours()' 'g.ts:1'
cai g-day "$M/g.ts" 'export const t = d.getDay()' 'g.ts:1'
cai g-date "$M/g.ts" 'export const t = d.getDate()' 'g.ts:1'
cai g-month "$M/g.ts" 'export const t = d.getMonth()' 'g.ts:1'
cai g-year "$M/g.ts" 'export const t = d.getFullYear()' 'g.ts:1'
cai g-min "$M/g.ts" 'export const t = d.getMinutes()' 'g.ts:1'
cai mock-global packages/mock/src/g.ts 'export const t = Math.random()' 'packages/mock/src/g.ts:1'
cai mock-ac packages/mock/src/acelerato/x.ts "import { b } from '../businessmap/b'" 'acelerato -> businessmap: packages/mock/src/acelerato/x.ts'
cai dinamico "$M/businessmap/d.ts" "export const m = () => import('../acelerato/a')" 'businessmap -> acelerato: packages/metricas/src/businessmap/d.ts'
cai pacote "$M/businessmap/p.ts" "import { a } from '@metricas-dspd/metricas/acelerato'" 'businessmap -> acelerato: packages/metricas/src/businessmap/p.ts'
cai outro-pacote packages/contratos/src/acelerato/x.ts "import { b } from '../businessmap/b'" 'acelerato -> businessmap: packages/contratos/src/acelerato/x.ts'

# zero arquivo lido não é verde (raiz inexistente, vazia ou pastas renomeadas)
mkdir -p "$TMP/vazia"
roda vazia
rc=$?
verifica "raiz vazia sai com 1" "$([ "$rc" -eq 1 ] && echo 0 || echo 1)"
FRONTEIRAS_RAIZ="$TMP/nao-existe" node "$CLI" >/dev/null 2>&1
rc=$?
verifica "raiz inexistente sai com 1" "$([ "$rc" -eq 1 ] && echo 0 || echo 1)"

# isenções: arquivo de teste e linha de comentário não contam
nova iso
printf 'export const t = Date.now()\n' >"$TMP/iso/$M/a.test.ts"
printf '// usa Date.now() so no comentario\n/* new Date() */\nexport const u = 1\n' >"$TMP/iso/$M/c.ts"
roda iso
rc=$?
verifica "teste e comentário com global não contam (sai com 0)" "$([ "$rc" -eq 0 ] && echo 0 || echo 1)"

# globais só valem em metricas e mock: o mesmo código em outro pacote (contratos) não é violação
nova fora
mkdir -p "$TMP/fora/packages/contratos/src"
printf 'export const r = Math.random()\n' >"$TMP/fora/packages/contratos/src/g.ts"
roda fora
rc=$?
verifica "global em pacote fora de metricas e mock não conta (sai com 0)" "$([ "$rc" -eq 0 ] && echo 0 || echo 1)"

if [ "$falhas" -eq 0 ]; then echo "fronteiras.test: tudo ok"; else echo "fronteiras.test: $falhas falha(s)"; exit 1; fi
