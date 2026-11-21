#!/bin/bash
# Teste do K-120: o e2e/playwright.config.ts só reaproveita um `vite preview` já de pé com E2E_REUSAR=1 e fora da CI.
# Sem ela, um preview órfão de outra worktree na 4173 faz o Playwright falhar no início, em vez de testar o build errado.
# Avalia a configuração (não lê o texto da fonte) com ambiente limpo; sem rede, sem navegador.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1

falhas=0
reuso() { # variáveis extras (NOME=valor ...) -> imprime "true,true" ou "false,false" (um valor por webServer)
  env -i PATH="$PATH" HOME="$HOME" "$@" node -e \
    "import('./playwright.config.ts').then(m => console.log(m.default.webServer.map(w => w.reuseExistingServer).join(',')))"
}
verifica() { # descrição, esperado, obtido
  if [ "$2" = "$3" ]; then echo "ok - $1"; else echo "FALHOU - $1 (espera: $2, obtido: $3)"; falhas=$((falhas + 1)); fi
}

verifica "sem E2E_REUSAR não reaproveita" "false,false" "$(reuso)"
verifica "E2E_REUSAR=1 fora da CI reaproveita" "true,true" "$(reuso E2E_REUSAR=1)"
verifica "E2E_REUSAR=1 na CI não reaproveita" "false,false" "$(reuso E2E_REUSAR=1 CI=1)"
verifica "E2E_REUSAR=0 não reaproveita" "false,false" "$(reuso E2E_REUSAR=0)"
verifica "E2E_REUSAR=true não reaproveita (só o valor 1 liga)" "false,false" "$(reuso E2E_REUSAR=true)"

[ "$falhas" -eq 0 ] || { echo "$falhas falha(s)"; exit 1; }
echo "reuso-servidor: ok"
