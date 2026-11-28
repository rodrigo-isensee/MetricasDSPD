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

# isenções (K-585 A3): cada uma tem o seu caso, para que tirar uma só derrube um teste
passa() { # nome: arquivo (relativo à raiz), conteúdo; a árvore precisa sair com 0
  nova "$1"
  mkdir -p "$(dirname "$TMP/$1/$2")"
  printf '%s\n' "$3" >"$TMP/$1/$2"
  roda "$1"
  rc=$?
  verifica "$1 sai com 0" "$([ "$rc" -eq 0 ] && echo 0 || echo 1)"
}
passa iso-teste "$M/a.test.ts" 'export const t = Date.now()'
passa iso-teste-mock packages/mock/src/a.test.ts 'export const t = Math.random()'
passa iso-linha "$M/c.ts" '// usa Date.now() so no comentario'
passa iso-bloco-linha "$M/c.ts" '/* new Date() */'
passa iso-bloco-abre "$M/c.ts" '/* Math.random() mora aqui'
passa iso-bloco-meio "$M/c.ts" '/*
 * d.getHours() no meio do bloco
 */'
passa iso-codigo-bloco "$M/c.ts" 'export const u = 1 /* Date.now() fora do codigo */'
passa iso-codigo-linha "$M/c.ts" 'export const u = 1 // Math.random() fora do codigo'
passa iso-indentado "$M/c.ts" '    // d.getDay() com indentação'
# a isenção não vaza: código com comentário no fim, ou teste com import cruzado, continua violação
cai nao-iso-fim "$M/g.ts" 'export const t = Date.now() // hora do sistema' 'g.ts:1'
cai nao-iso-fim-bloco "$M/g.ts" 'export const t = Date.now() /* hora */' 'g.ts:1'
cai nao-iso-teste-import "$M/businessmap/x.test.ts" "import { a } from '../acelerato/a'" 'businessmap -> acelerato: packages/metricas/src/businessmap/x.test.ts'
# E6.720: // e /* dentro de string não são comentário; linha que começa com * e é código (multiplicação) não é comentário
cai str-url "$M/g.ts" 'export const u = "http://x"; export const t = Date.now()' 'g.ts:1'
cai str-aspa-simples "$M/g.ts" "export const u = 'a // b'; export const t = Math.random()" 'g.ts:1'
cai str-bloco "$M/g.ts" 'export const u = "/*"; export const t = Date.now()' 'g.ts:1'
cai str-crase "$M/g.ts" 'export const u = `http://x`; export const t = Date.now()' 'g.ts:1'
cai str-escape "$M/g.ts" 'export const u = "a\" // b"; export const t = Date.now()' 'g.ts:1'
cai multiplicacao "$M/g.ts" 'export const k = 2
  * Date.now()' 'g.ts:2'
cai import-apos-url "$M/businessmap/u.ts" "export const u = 'http://x'; import('../acelerato/a')" 'businessmap -> acelerato: packages/metricas/src/businessmap/u.ts'
# e o comentário de verdade continua isento, também depois de uma string
passa iso-apos-string "$M/c.ts" 'export const u = "http://x" // Date.now() no comentario'
passa iso-string-no-bloco "$M/c.ts" '/* "http://x" Date.now() */'
# K-832: os números de linha sobrevivem à retirada dos comentários; aspa simples sem fechar acaba na linha; crase segue por várias linhas
cai linha-apos-bloco "$M/g.ts" '/*
 * texto
 */
export const t = Date.now()' 'g.ts:4'
cai linha-apos-comentario "$M/g.ts" '// comentario
export const t = Date.now()' 'g.ts:2'
passa iso-aspa-sem-fechar "$M/c.ts" "export const u = 'sem fechar
// Date.now() no comentario"
cai crase-varias-linhas "$M/g.ts" 'export const u = `a
// b`; export const t = Date.now()' 'g.ts:2'
# globais só valem em metricas e mock: o mesmo código em outro pacote (contratos) não é violação
nova fora
mkdir -p "$TMP/fora/packages/contratos/src"
printf 'export const r = Math.random()\n' >"$TMP/fora/packages/contratos/src/g.ts"
roda fora
rc=$?
verifica "global em pacote fora de metricas e mock não conta (sai com 0)" "$([ "$rc" -eq 0 ] && echo 0 || echo 1)"

if [ "$falhas" -eq 0 ]; then echo "fronteiras.test: tudo ok"; else echo "fronteiras.test: $falhas falha(s)"; exit 1; fi
