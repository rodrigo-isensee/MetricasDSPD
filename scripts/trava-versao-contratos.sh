#!/bin/bash
# Trava de versão dos contratos (K-551): falha se packages/contratos/src ou docs/api/openapi.json (vai ao pacote como
# dist/openapi.json, K-835) ou os campos exports e publishConfig.exports de packages/contratos/package.json (K-835) mudaram
# desde a última versão publicada sem que a version desse package.json tenha subido. Sem isso, a etiqueta publicada e o contrato deixam de bater.
# Registro de publicação: a branch homolog. Cada push nela publica os pacotes (pipeline do DevOps, docs/engineering/110-versao-0-4-0.md);
# o projeto não marca tag por versão de pacote e o CHANGELOG só junta na release. A versão publicada é a da ponta da homolog, e o
# commit publicado é o mais antigo da primeira linha da homolog com essa versão (o registro recusa republicar a mesma versão).
# Testes (*.test.ts) ficam fora da conta: não vão ao pacote (files: dist).
# Uso: bash scripts/trava-versao-contratos.sh [commit | --arvore]   (padrão HEAD; --arvore confere a árvore de trabalho,
# com o que não foi commitado e os arquivos novos fora do índice, K-835)
# TRAVA_VERSAO_REF troca a ref da homolog (padrão origin/homolog; o teste usa um repositório descartável).
# Saída: 0 passa; 1 mudou sem subir; 2 ref ausente ou versão ilegível (não passa em silêncio).
set -uo pipefail
cd "$(dirname "$0")/.." || exit 2
REF="${TRAVA_VERSAO_REF:-origin/homolog}"
ALVO="${1:-HEAD}"
PKG=packages/contratos/package.json
SRC=packages/contratos/src
OPENAPI=docs/api/openapi.json

pkg_em() { # commit ou --arvore -> package.json dos contratos
  if [ "$1" = --arvore ]; then cat "$PKG" 2>/dev/null; else git show "$1:$PKG" 2>/dev/null; fi
}
versao_em() { # commit ou --arvore -> version do package.json dos contratos
  pkg_em "$1" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{process.stdout.write(JSON.parse(s).version||"")}catch{}})'
}
campo_em() { # commit ou --arvore, campo.com.pontos -> JSON do campo no package.json dos contratos (vazio se ausente)
  pkg_em "$1" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{let v=JSON.parse(s);for(const k of process.argv[1].split("."))v=v==null?undefined:v[k];process.stdout.write(JSON.stringify(v)??"")}catch{}})' "$2"
}
maior() { # a b -> 0 se a > b (x.y.z numérico)
  node -e 'const p=v=>v.split("-")[0].split(".").map(Number);const[a,b]=[p(process.argv[1]),p(process.argv[2])];for(let i=0;i<3;i++){if(a[i]!==b[i])process.exit(a[i]>b[i]?0:1)}process.exit(1)' "$1" "$2"
}

git rev-parse -q --verify "$REF^{commit}" >/dev/null || { echo "trava-versao: ref $REF ausente; faça git fetch origin homolog" >&2; exit 2; }
[ "$ALVO" = --arvore ] || git rev-parse -q --verify "$ALVO^{commit}" >/dev/null || { echo "trava-versao: commit $ALVO ausente" >&2; exit 2; }
PUB_V="$(versao_em "$REF")"
ATUAL_V="$(versao_em "$ALVO")"
[ -n "$PUB_V" ] && [ -n "$ATUAL_V" ] || { echo "trava-versao: version ilegível em $REF ou $ALVO" >&2; exit 2; }

if maior "$ATUAL_V" "$PUB_V"; then
  echo "trava-versao: ok, $ATUAL_V sobe sobre a publicada $PUB_V"
  exit 0
fi

PUB_C=""
for c in $(git rev-list --first-parent "$REF" -- "$PKG"); do
  [ "$(versao_em "$c")" = "$PUB_V" ] || break
  PUB_C="$c"
done
[ -n "$PUB_C" ] || { echo "trava-versao: commit da publicação $PUB_V não achado em $REF" >&2; exit 2; }

CONTA=("$SRC" "$OPENAPI" ":(exclude)$SRC/*.test.ts")
if [ "$ALVO" = --arvore ]; then
  MUDOU="$(git diff --name-only "$PUB_C" -- "${CONTA[@]}"; git ls-files --others --exclude-standard -- "${CONTA[@]}")"
else
  MUDOU="$(git diff --name-only "$PUB_C" "$ALVO" -- "${CONTA[@]}")"
fi
for campo in exports publishConfig.exports; do
  [ "$(campo_em "$PUB_C" "$campo")" = "$(campo_em "$ALVO" "$campo")" ] || MUDOU="${MUDOU:+$MUDOU$'\n'}$PKG ($campo)"
done
if [ -n "$MUDOU" ]; then
  echo "trava-versao: o contrato mudou desde a $PUB_V publicada (${PUB_C:0:9}) e a version segue $ATUAL_V; suba a version:" >&2
  printf '%s\n' "$MUDOU" | sed 's/^/  /' >&2
  exit 1
fi
echo "trava-versao: ok, $SRC e $OPENAPI iguais à $PUB_V publicada (${PUB_C:0:9})"
exit 0
