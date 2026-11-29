#!/bin/bash
# Lint só dos arquivos alterados: eslint nos .ts/.tsx/.js/.mjs que diferem do merge-base com a develop, com a mesma
# configuração do lint completo (eslint.config.js da raiz). O lint completo segue existindo (pnpm run lint) e é o da CI.
# "Alterado" = commits da branch, mudanças no índice e na árvore de trabalho e arquivos novos não rastreados
# (assim a checagem não dá verde em branco antes do commit). Arquivos apagados são ignorados.
# Base: LINT_BASE se definida; senão o primeiro entre gitlab-front/develop e origin/develop que existir.
# Fallback: sem base ou sem merge-base, roda o lint inteiro. Sem nenhum .ts/.tsx/.js/.mjs alterado, pula o lint.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1

base=""
if [ -n "${LINT_BASE:-}" ]; then
  base="$LINT_BASE"
else
  for cand in gitlab-front/develop origin/develop; do
    if git rev-parse --verify -q "refs/remotes/$cand" >/dev/null; then
      base="$cand"
      break
    fi
  done
fi
if [ -z "$base" ] || ! git rev-parse --verify -q "refs/remotes/$base" >/dev/null; then
  echo "lint-alterados: base ${base:-develop} inexistente; fallback para o lint inteiro (pnpm run lint)." >&2
  exec pnpm run lint
fi
if ! mb="$(git merge-base "refs/remotes/$base" HEAD 2>/dev/null)"; then
  echo "lint-alterados: sem merge-base com $base; fallback para o lint inteiro (pnpm run lint)." >&2
  exec pnpm run lint
fi

arquivos=()
# Listagem com -z e leitura por NUL: nome com espaço, aspas ou quebra de linha chega inteiro.
while IFS= read -r -d '' f; do
  [ -n "$f" ] || continue
  [ -f "$f" ] || continue
  arquivos+=("$f")
done < <({
  git diff -z --name-only --diff-filter=d "$mb" -- '*.ts' '*.tsx' '*.js' '*.mjs'
  git ls-files -z --others --exclude-standard -- '*.ts' '*.tsx' '*.js' '*.mjs'
} | sort -zu)

if [ "${#arquivos[@]}" -eq 0 ]; then
  echo "lint-alterados: nenhum .ts/.tsx/.js/.mjs alterado contra $base; lint pulado (a CI roda o lint inteiro)."
  exit 0
fi

echo "lint-alterados: eslint em ${#arquivos[@]} arquivo(s) alterado(s) contra $base."
pnpm exec eslint --cache --cache-location node_modules/.cache/eslint --no-warn-ignored -- "${arquivos[@]}"
rc=$?
if [ "$rc" -eq 0 ]; then
  echo "lint-alterados: ok."
else
  echo "lint-alterados: falhou (eslint saiu com $rc)." >&2
fi
exit "$rc"
