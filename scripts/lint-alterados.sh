#!/bin/bash
# Lint do pre-push: eslint só nos .ts/.tsx alterados, com cache. A CI segue com o eslint inteiro (pnpm run lint).
# "Alterado" = o que difere do merge-base com origin/develop: commits da branch, mudanças no índice e na árvore
# de trabalho, e arquivos novos não rastreados (assim a checagem não dá verde em branco antes do commit).
# Arquivos de server/ vão ao eslint do pacote server (o eslint.config.js da raiz ignora server/**, K-317); o resto, ao da raiz.
# Sem nenhum arquivo desses, pula o lint.
# Fallback: se origin/develop não existir (clone raso, remoto sem a ref) ou não houver merge-base, roda o lint inteiro.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1

base="origin/develop"
if ! git rev-parse --verify -q "refs/remotes/$base" >/dev/null; then
  echo "lint-alterados: $base inexistente; fallback para o lint inteiro (pnpm run lint)." >&2
  exec pnpm run lint
fi
if ! mb="$(git merge-base "refs/remotes/$base" HEAD 2>/dev/null)"; then
  echo "lint-alterados: sem merge-base com $base; fallback para o lint inteiro (pnpm run lint)." >&2
  exec pnpm run lint
fi

raiz=()
servidor=()
# Listagem com -z e leitura por NUL: nome com quebra de linha, aspas ou barra invertida chega inteiro (K-322).
while IFS= read -r -d '' f; do
  [ -n "$f" ] || continue
  case "$f" in
    server/*) servidor+=("${f#server/}") ;;
    *) raiz+=("$f") ;;
  esac
done < <({
  git diff -z --name-only --diff-filter=d "$mb" -- '*.ts' '*.tsx'
  git ls-files -z --others --exclude-standard -- '*.ts' '*.tsx'
} | sort -zu)

if [ "${#raiz[@]}" -eq 0 ] && [ "${#servidor[@]}" -eq 0 ]; then
  echo "lint-alterados: nenhum .ts/.tsx alterado contra $base; lint pulado (a CI roda o lint inteiro)."
  exit 0
fi

# K-745: o cache do eslint guarda resultado (inclusive erro de tipo) de quando as dependências eram outras e não sabe que
# um pacote do workspace mudou. Selo = hash do pnpm-lock.yaml, de todo package.json rastreado e do estado da instalação
# (node_modules/.modules.yaml da raiz e do server: um pnpm install que só completa o node_modules não muda o lockfile,
# K-679); se mudou desde a última execução, os dois caches são apagados (o eslint os refaz). Sem mudança, o cache segue valendo.
selo="$({ cat pnpm-lock.yaml node_modules/.modules.yaml server/node_modules/.modules.yaml 2>/dev/null; git ls-files -z -- 'package.json' '*/package.json' | sort -z | xargs -0 cat 2>/dev/null; } | sha256sum | cut -d' ' -f1)"
arq_selo="node_modules/.cache/eslint-selo"
if [ "$(cat "$arq_selo" 2>/dev/null)" != "$selo" ]; then
  echo "lint-alterados: dependências mudaram desde o último lint; cache do eslint invalidado."
  rm -rf node_modules/.cache/eslint server/node_modules/.cache/eslint
  mkdir -p node_modules/.cache && printf '%s\n' "$selo" > "$arq_selo"
fi

rc=0
if [ "${#raiz[@]}" -gt 0 ]; then
  echo "lint-alterados: eslint da raiz em ${#raiz[@]} arquivo(s) alterado(s) contra $base."
  pnpm exec eslint --cache --cache-location node_modules/.cache/eslint --no-warn-ignored -- "${raiz[@]}" || rc=1
fi
if [ "${#servidor[@]}" -gt 0 ]; then
  echo "lint-alterados: eslint do server em ${#servidor[@]} arquivo(s) alterado(s) contra $base."
  pnpm --filter @metricas-dspd/server exec eslint --cache --cache-location node_modules/.cache/eslint -- "${servidor[@]}" || rc=1
fi
exit "$rc"
