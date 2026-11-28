#!/bin/bash
# Teste do .githooks/pre-push: repositório descartável e pnpm falso, o hook real lendo as refs pela entrada padrão
# como o git faz. Casos: erro de lint plantado em arquivo de server/ recusa o envio (K-317); não rastreado fora do que o
# lint lê não suja a árvore (K-776); envio só de docs/ e .md pula lint e typecheck, e só ele (PREPUSH-DOCS).
# PREPUSH_HOOK aponta outro hook (testar uma versão proposta antes de aplicá-la); sem ele, o hook do repositório.
set -uo pipefail
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
HOOK="${PREPUSH_HOOK:-$RAIZ/.githooks/pre-push}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

mkdir -p "$TMP/bin"
cat >"$TMP/bin/pnpm" <<'EOS'
#!/bin/bash
# eslint falso: erro de lint = arquivo com a marca ERRO_LINT; o eslint da raiz ignora server/**.
case "$*" in
  *"--filter @metricas-dspd/server exec eslint"*)
    for a in "$@"; do case "$a" in *.ts | *.tsx) grep -q ERRO_LINT "server/$a" && exit 1 ;; esac; done ;;
  *"exec eslint"*)
    for a in "$@"; do case "$a" in server/*) ;; *.ts | *.tsx) grep -q ERRO_LINT "$a" && exit 1 ;; esac; done ;;
esac
exit 0
EOS
chmod +x "$TMP/bin/pnpm"
export PATH="$TMP/bin:$PATH"
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t
unset GIT_DIR GIT_INDEX_FILE GIT_WORK_TREE

falhas=0
verifica() { if [ "$2" -eq 0 ]; then echo "ok - $1"; else echo "FALHOU - $1"; falhas=$((falhas + 1)); fi; }
ZERO=0000000000000000000000000000000000000000

novo_repo() { # nome; repo com o hook e os scripts reais, origin/develop no commit base
  mkdir -p "$TMP/$1/scripts" "$TMP/$1/.githooks" "$TMP/$1/server/src"
  cp "$RAIZ"/scripts/lint-alterados.sh "$RAIZ"/scripts/typecheck-alterados.sh "$TMP/$1/scripts/"
  cp "$HOOK" "$TMP/$1/.githooks/pre-push"
  cd "$TMP/$1" || exit 1
  git init -q -b develop .
  echo a >server/src/s.ts
  # Como o repositório real: node_modules/ ignorado. O selo do cache (K-745) grava node_modules/.cache/eslint-selo; sem o
  # ignore, o arquivo sujaria a árvore e o hook, que só avisa com árvore suja, deixaria o erro de lint passar.
  echo 'node_modules/' >.gitignore
  git add -A
  git commit -qm base
  git update-ref refs/remotes/origin/develop HEAD
}
# hook REF_LOCAL SHA_LOCAL REF_REMOTA SHA_REMOTO: o que o git entrega ao hook, uma linha por ref
hook() { saida="$(printf '%s\n' "$1 $2 $3 $4" | bash .githooks/pre-push 2>&1)"; rc=$?; }

# 1) K-317: erro de lint plantado em arquivo de server/ alterado recusa o envio.
novo_repo lint-server
git switch -q -c feature/x
echo ERRO_LINT >>server/src/s.ts
git commit -qam erro-server
hook refs/heads/feature/x "$(git rev-parse HEAD)" refs/heads/feature/x "$ZERO"
[ "$rc" -ne 0 ] && grep -q 'corrija antes de enviar' <<<"$saida"
verifica "erro de lint em server/ alterado recusa o envio" $?

git revert --no-edit HEAD >/dev/null
hook refs/heads/feature/x "$(git rev-parse HEAD)" refs/heads/feature/x "$ZERO"
[ "$rc" -eq 0 ]
verifica "server/ sem erro de lint segue" $?

PULO='lint e typecheck pulados'

# 2) K-776: arquivo não rastreado que o lint não lê (brief, relatório) não suja a árvore; o erro do commit recusa.
novo_repo k776-docs
git switch -q -c feature/x
echo ERRO_LINT >>server/src/s.ts
git commit -qam erro-server
mkdir -p docs && echo nota >docs/nota.md
hook refs/heads/feature/x "$(git rev-parse HEAD)" refs/heads/feature/x "$ZERO"
[ "$rc" -ne 0 ] && grep -q 'corrija antes de enviar' <<<"$saida"
verifica "K-776: não rastreado fora do lint não suja a árvore; erro de lint recusa" $?

# 3) K-776, ramo mantido: .ts novo não rastreado é lido pelo lint, então a árvore segue suja e o hook só avisa.
echo b >server/src/novo.ts
hook refs/heads/feature/x "$(git rev-parse HEAD)" refs/heads/feature/x "$ZERO"
[ "$rc" -eq 0 ] && grep -q 'árvore suja' <<<"$saida"
verifica "K-776: .ts não rastreado suja a árvore e o hook só avisa" $?

# 4) Só docs, branch nova: pula lint e typecheck, mesmo com .ts com erro na árvore (o que vale é o envio).
novo_repo docs-nova
git switch -q -c docs/x
mkdir -p docs && echo d >docs/a.md && echo r >README.md
git add -A && git commit -qm docs
echo ERRO_LINT >server/src/fora.ts
hook refs/heads/docs/x "$(git rev-parse HEAD)" refs/heads/docs/x "$ZERO"
[ "$rc" -eq 0 ] && grep -q "$PULO" <<<"$saida" && ! grep -q 'lint-alterados:' <<<"$saida"
verifica "envio só de docs/ e .md pula lint e typecheck" $?

# 5) Só docs sobre branch remota existente: o alcance é remoto..local, não o merge-base (o erro já está no remoto).
novo_repo docs-existente
git switch -q -c feature/y
echo ERRO_LINT >>server/src/s.ts
git commit -qam erro-server
remoto="$(git rev-parse HEAD)"
mkdir -p docs && echo d >docs/a.md && git add -A && git commit -qm docs
hook refs/heads/feature/y "$(git rev-parse HEAD)" refs/heads/feature/y "$remoto"
[ "$rc" -eq 0 ] && grep -q "$PULO" <<<"$saida"
verifica "só docs sobre branch remota existente compara com o remoto e pula" $?

# 6) Misto: docs e server/ com erro no mesmo envio não pula e recusa.
novo_repo misto
git switch -q -c feature/x
mkdir -p docs && echo d >docs/a.md && echo ERRO_LINT >>server/src/s.ts
git add -A && git commit -qm misto
hook refs/heads/feature/x "$(git rev-parse HEAD)" refs/heads/feature/x "$ZERO"
[ "$rc" -ne 0 ] && ! grep -q "$PULO" <<<"$saida" && grep -q 'corrija antes de enviar' <<<"$saida"
verifica "envio com docs e código não pula e recusa o erro" $?

# 7) Renomear server/s.ts para docs/s.md remove um .ts: não é só docs.
novo_repo renomeia
git switch -q -c feature/x
mkdir -p docs && git mv server/src/s.ts docs/s.md && git commit -qm move
hook refs/heads/feature/x "$(git rev-parse HEAD)" refs/heads/feature/x "$ZERO"
! grep -q "$PULO" <<<"$saida" && grep -q 'lint-alterados:' <<<"$saida"
verifica "renomear .ts para docs/*.md não conta como só docs" $?

# 8) Branch nova sem origin/develop (sem merge-base): alcance desconhecido, não pula.
novo_repo sem-base
git switch -q -c docs/x
mkdir -p docs && echo d >docs/a.md && git add -A && git commit -qm docs
git update-ref -d refs/remotes/origin/develop
hook refs/heads/docs/x "$(git rev-parse HEAD)" refs/heads/docs/x "$ZERO"
! grep -q "$PULO" <<<"$saida" && grep -q 'lint-alterados:' <<<"$saida"
verifica "sem origin/develop o envio só de docs não pula" $?

# 9) Alcance vazio (tag nova no commit de origin/develop): nada muda, não pula.
novo_repo tag-vazia
hook refs/tags/v1 "$(git rev-parse HEAD)" refs/tags/v1 "$ZERO"
! grep -q "$PULO" <<<"$saida" && grep -q 'lint-alterados:' <<<"$saida"
verifica "alcance vazio não conta como só docs" $?

[ "$falhas" -eq 0 ]
