#!/bin/bash
# Teste do scripts/trava-versao-contratos.sh (K-551) num repositório descartável, sem rede: uma homolog com a 0.5.0 publicada
# e uma develop que muda packages/contratos/src depois dela. Casos: mudou sem subir (falha, rc 1); mudou e subiu (passa); desceu a version (falha, rc 1);
# só teste mudou (passa); homolog com push posterior na mesma versão (a conta é contra a primeira publicação); ref ausente (rc 2).
# SCRIPT_SOB_TESTE troca o script (usado na prova do mutante).
set -uo pipefail
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_COMMON_DIR GIT_PREFIX GIT_OBJECT_DIRECTORY GIT_ALTERNATE_OBJECT_DIRECTORIES
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
SCRIPT="${SCRIPT_SOB_TESTE:-$RAIZ/scripts/trava-versao-contratos.sh}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t GIT_CONFIG_NOSYSTEM=1 HOME="$TMP"

falhas=0
verifica() { if [ "$2" -eq 0 ]; then echo "ok - $1"; else echo "FALHOU - $1"; falhas=$((falhas + 1)); fi; }
versao() { printf '{\n  "name": "@metricas-dspd/contratos",\n  "version": "%s"\n}\n' "$1" > packages/contratos/package.json; }
trava() { TRAVA_VERSAO_REF=homolog bash scripts/trava-versao-contratos.sh "$@" >"$TMP/out" 2>&1; }

R="$TMP/repo"
mkdir -p "$R/scripts" "$R/packages/contratos/src"
cp "$SCRIPT" "$R/scripts/trava-versao-contratos.sh"
cd "$R" || exit 1
git init -q -b develop .
git config commit.gpgsign false
versao 0.4.0; echo 'export const a = 1;' > packages/contratos/src/index.ts
git add -A && git commit -q -m '0.4.0'
git branch homolog
versao 0.5.0; git add -A && git commit -q -m '0.5.0'
git switch -q homolog && git merge -q --no-ff --no-edit develop && git switch -q develop # publica a 0.5.0
PUB1="$(git rev-parse homolog)"

trava; verifica "src igual à publicada passa" $?

echo 'export const b = 2;' >> packages/contratos/src/index.ts
git add -A && git commit -q -m 'contrato muda sem subir'
trava; rc=$?
[ "$rc" -eq 1 ] && grep -q 'packages/contratos/src/index.ts' "$TMP/out"
verifica "mudou sem subir falha (rc 1) e nomeia o arquivo" $?

# push posterior na homolog com a mesma versão (e package.json tocado sem subir): o registro guarda a primeira publicação,
# a conta não zera.
sed -i 's/"version": "0.5.0"/"version": "0.5.0",\n  "description": "x"/' packages/contratos/package.json
git add -A && git commit -q -m 'package.json muda, version não'
git switch -q homolog && git merge -q --no-ff --no-edit develop && git switch -q develop
trava homolog; rc=$?
[ "$rc" -eq 1 ]; verifica "homolog com a mesma 0.5.0 mas src novo ainda falha" $?

versao 0.6.0; git add -A && git commit -q -m 'sobe 0.6.0'
trava; verifica "mudou e subiu passa" $?
grep -q '0.6.0 sobe sobre a publicada 0.5.0' "$TMP/out"; verifica "diz a versão nova e a publicada" $?

# version diferente mas abaixo da publicada, com src mudado: não é subida, falha (só "maior" conta, não "diferente").
versao 0.4.9; git add -A && git commit -q -m 'desce para 0.4.9'
trava; rc=$?
[ "$rc" -eq 1 ] && grep -q 'version segue 0.4.9' "$TMP/out"
verifica "version menor que a publicada com src mudado falha (rc 1)" $?

git switch -q -c so-teste "$PUB1"
echo 'it("x", () => {});' > packages/contratos/src/index.test.ts
git add -A && git commit -q -m 'só teste'
trava; verifica "só *.test.ts mudou passa" $?

TRAVA_VERSAO_REF=nao-existe bash scripts/trava-versao-contratos.sh >"$TMP/out" 2>&1; rc=$?
[ "$rc" -eq 2 ]; verifica "ref ausente sai com 2, sem passar em silêncio" $?
grep -q 'ref nao-existe ausente' "$TMP/out"; verifica "ref ausente diz qual ref falta" $?

[ "$falhas" -eq 0 ] && echo "trava-versao-contratos.test: tudo ok" || echo "trava-versao-contratos.test: $falhas falha(s)"
[ "$falhas" -eq 0 ]
