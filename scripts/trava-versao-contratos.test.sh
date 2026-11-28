#!/bin/bash
# Teste do scripts/trava-versao-contratos.sh (K-551) num repositório descartável, sem rede: uma homolog com a 0.5.0 publicada
# e uma develop que muda packages/contratos/src depois dela. Casos: mudou sem subir (falha, rc 1); mudou e subiu (passa); desceu a version (falha, rc 1);
# só teste mudou (passa); homolog com push posterior na mesma versão (a conta é contra a primeira publicação); ref ausente (rc 2).
# K-560: src mudado no próprio commit da 0.5.0 (a conta para no mais antigo com a version, não vai à história toda); [commit]
# diferente de HEAD; subida só de patch (passa); alvo ausente e version ausente ou JSON inválido (rc 2); a mesma version em
# commits não contíguos da homolog (a conta para na primeira troca de version, não pula para a ocorrência mais antiga).
# K-835: docs/api/openapi.json mudado sem subir (falha, rc 1); exports e publishConfig.exports mudados sem subir (falha,
# rc 1); outro campo do package.json mudado (passa). --arvore: src mudado sem commit e arquivo novo fora do índice (falha,
# rc 1), version subida na árvore (passa), exports e package.json inválido lidos da árvore, árvore limpa (passa).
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
mkdir -p "$R/scripts" "$R/packages/contratos/src" "$R/docs/api"
cp "$SCRIPT" "$R/scripts/trava-versao-contratos.sh"
cd "$R" || exit 1
git init -q -b develop .
git config commit.gpgsign false
versao 0.4.0; echo 'export const a = 1;' > packages/contratos/src/index.ts; echo '{"openapi":"3.1.0"}' > docs/api/openapi.json
git add -A && git commit -q -m '0.4.0'
git branch homolog
versao 0.5.0; echo 'export const z = 0;' >> packages/contratos/src/index.ts # src muda junto da 0.5.0 (review A2 do K-551)
git add -A && git commit -q -m '0.5.0'
git switch -q homolog && git merge -q --no-ff --no-edit develop && git switch -q develop # publica a 0.5.0
PUB1="$(git rev-parse homolog)"

trava; verifica "src igual à publicada passa" $?

# K-835: --arvore confere a árvore de trabalho, não o commit.
echo 'export const w = 1;' >> packages/contratos/src/index.ts
trava; verifica "mudança só na árvore não pesa no HEAD" $?
trava --arvore; rc=$?
[ "$rc" -eq 1 ] && grep -q 'packages/contratos/src/index.ts' "$TMP/out"
verifica "--arvore com src mudado e não commitado falha (rc 1)" $?
versao 0.6.0
trava --arvore; verifica "--arvore com a version subida na árvore passa" $?
git checkout -q -- .
echo 'export const n = 1;' > packages/contratos/src/novo.ts
trava --arvore; rc=$?
[ "$rc" -eq 1 ] && grep -q 'packages/contratos/src/novo.ts' "$TMP/out"
verifica "--arvore com arquivo novo fora do índice falha (rc 1)" $?
rm packages/contratos/src/novo.ts
printf '{\n  "version": "0.5.0",\n  "exports": { ".": "./x" }\n}\n' > packages/contratos/package.json
trava --arvore; rc=$?
[ "$rc" -eq 1 ] && grep -q '(exports)' "$TMP/out"
verifica "--arvore lê os exports do package.json da árvore" $?
echo '{ "version": ' > packages/contratos/package.json
trava --arvore; rc=$?
[ "$rc" -eq 2 ]; verifica "--arvore com package.json inválido na árvore sai com 2" $?
git checkout -q -- .
trava --arvore; verifica "--arvore com a árvore limpa passa" $?

echo 'export const b = 2;' >> packages/contratos/src/index.ts
git add -A && git commit -q -m 'contrato muda sem subir'
trava; rc=$?
[ "$rc" -eq 1 ] && grep -q 'packages/contratos/src/index.ts' "$TMP/out"
verifica "mudou sem subir falha (rc 1) e nomeia o arquivo" $?

# [commit] diferente de HEAD (QA A4 do K-551): HEAD falha, mas o commit publicado passado como argumento passa.
trava "$PUB1"; verifica "[commit] diferente de HEAD é o que a trava confere" $?
trava nao-existe; rc=$?
[ "$rc" -eq 2 ] && grep -q 'commit nao-existe ausente' "$TMP/out"
verifica "commit alvo ausente sai com 2 e diz qual" $?

# subida só de patch (QA A2 do K-551): 0.5.0 para 0.5.1 com src mudado passa.
git switch -q -c patch
versao 0.5.1; git add -A && git commit -q -m 'sobe 0.5.1'
trava; verifica "subida só de patch passa" $?
git switch -q develop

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

# K-835: docs/api/openapi.json vai ao pacote como dist/openapi.json (build); mudá-lo sem subir a version falha.
git switch -q -c openapi "$PUB1"
echo '{"openapi":"3.1.0","info":{"version":"x"}}' > docs/api/openapi.json
git add -A && git commit -q -m 'openapi muda sem subir'
trava; rc=$?
[ "$rc" -eq 1 ] && grep -q 'docs/api/openapi.json' "$TMP/out"
verifica "openapi.json mudou sem subir falha (rc 1) e nomeia o arquivo" $?

git switch -q -c exports "$PUB1"
printf '{\n  "version": "0.5.0",\n  "exports": { ".": "./src/index.ts" }\n}\n' > packages/contratos/package.json
git add -A && git commit -q -m 'exports muda sem subir'
trava; rc=$?
[ "$rc" -eq 1 ] && grep -q 'exports' "$TMP/out"
verifica "exports mudou sem subir falha (rc 1) e diz exports" $?
git switch -q -c publish-exports "$PUB1"
printf '{\n  "version": "0.5.0",\n  "publishConfig": { "exports": { "./openapi.json": "./dist/openapi.json" } }\n}\n' > packages/contratos/package.json
git add -A && git commit -q -m 'publishConfig.exports muda sem subir'
trava; rc=$?
[ "$rc" -eq 1 ] && grep -q 'publishConfig.exports' "$TMP/out"
verifica "publishConfig.exports mudou sem subir falha (rc 1) e diz qual" $?
git switch -q -c publish-registry "$PUB1"
printf '{\n  "version": "0.5.0",\n  "description": "x",\n  "publishConfig": { "registry": "https://r/" }\n}\n' > packages/contratos/package.json
git add -A && git commit -q -m 'outro campo do package.json muda'
trava; verifica "outro campo do package.json (fora dos exports) passa" $?

git switch -q -c so-teste "$PUB1"
echo 'it("x", () => {});' > packages/contratos/src/index.test.ts
git add -A && git commit -q -m 'só teste'
trava; verifica "só *.test.ts mudou passa" $?

TRAVA_VERSAO_REF=nao-existe bash scripts/trava-versao-contratos.sh >"$TMP/out" 2>&1; rc=$?
[ "$rc" -eq 2 ]; verifica "ref ausente sai com 2, sem passar em silêncio" $?
grep -q 'ref nao-existe ausente' "$TMP/out"; verifica "ref ausente diz qual ref falta" $?

# version ilegível no alvo, com src igual ao publicado (review A3 e QA A3 do K-551): rc 2, nunca "ok".
git switch -q -c sem-versao "$PUB1"
printf '{\n  "name": "@metricas-dspd/contratos"\n}\n' > packages/contratos/package.json
git add -A && git commit -q -m 'sem version'
trava; rc=$?
[ "$rc" -eq 2 ] && grep -q 'version ilegível' "$TMP/out"
verifica "package.json sem version no alvo sai com 2" $?
echo '{ "version": ' > packages/contratos/package.json
git add -A && git commit -q -m 'json inválido'
trava; rc=$?
[ "$rc" -eq 2 ]; verifica "package.json inválido no alvo sai com 2" $?

# a mesma version em commits não contíguos da homolog (QA A4 do K-551): 0.5.0 com src s1, volta a 0.4.0, de novo 0.5.0 com
# src s2. A publicação vigente é a da ponta; a conta não pula para a 0.5.0 mais antiga.
git switch -q --orphan nc-homolog && git rm -rqf . >/dev/null 2>&1
mkdir -p scripts packages/contratos/src && cp "$SCRIPT" scripts/trava-versao-contratos.sh
versao 0.5.0; echo 'export const s = 1;' > packages/contratos/src/index.ts; git add -A && git commit -q -m '0.5.0 s1'
versao 0.4.0; git add -A && git commit -q -m 'volta 0.4.0'
versao 0.5.0; echo 'export const s = 2;' > packages/contratos/src/index.ts; git add -A && git commit -q -m '0.5.0 s2'
TRAVA_VERSAO_REF=nc-homolog bash scripts/trava-versao-contratos.sh >"$TMP/out" 2>&1
verifica "mesma version em commits não contíguos conta da ocorrência mais nova" $?

[ "$falhas" -eq 0 ] && echo "trava-versao-contratos.test: tudo ok" || echo "trava-versao-contratos.test: $falhas falha(s)"
[ "$falhas" -eq 0 ]
