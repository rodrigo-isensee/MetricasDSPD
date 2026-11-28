#!/bin/bash
# K-847: verificações que o job `verificacoes` da CI (e o portão local) rodam por um comando único: pnpm run ci:verificar.
# Roda em ordem e PARA na primeira etapa vermelha (rc 1, com o nome da etapa). Sem segredo, sem Postgres, sem rede, sem navegador.
# Etapas: (1) build dos pacotes e do web; (2) gate do e2e (fronteira BM x AC, hash da base congelada, tamanho do bundle);
# (3) cobertura do mock (100%); (4) suíte unit do server (o projeto `pg` e o `filho` ficam de fora).
# Saída final: uma linha por etapa (APROVADO, REPROVADO ou NÃO EXECUTADO) com o tempo.
# METRICAS_DSPD_CIV_ETAPAS (só o teste do script usa): etapas "nome::comando", uma por linha, no lugar das reais.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

ETAPAS=(
  "build dos pacotes e do web::pnpm --filter @metricas-dspd/contratos --filter @metricas-dspd/metricas --filter @metricas-dspd/mock run build && pnpm run build"
  "gate do e2e (fronteiras e base congelada)::pnpm --filter @metricas-dspd/e2e run gate"
  "cobertura do mock (100%)::pnpm --filter @metricas-dspd/mock run cobertura"
  "suite unit do server::pnpm --filter @metricas-dspd/server exec vitest run --project unit"
)
if [ -n "${METRICAS_DSPD_CIV_ETAPAS:-}" ]; then
  ETAPAS=()
  while IFS= read -r linha; do
    [ -n "$linha" ] && ETAPAS+=("$linha")
  done <<<"$METRICAS_DSPD_CIV_ETAPAS"
fi

RESUMO=()
FALHOU=""
INICIO_TOTAL=$SECONDS
for etapa in "${ETAPAS[@]}"; do
  nome="${etapa%%::*}"
  comando="${etapa#*::}"
  if [ -n "$FALHOU" ]; then
    RESUMO+=("NÃO EXECUTADO  $nome")
    continue
  fi
  echo
  echo "== $nome =="
  inicio=$SECONDS
  if TZ=UTC bash -c "$comando"; then
    RESUMO+=("APROVADO       $nome ($((SECONDS - inicio)) s)")
  else
    RESUMO+=("REPROVADO      $nome ($((SECONDS - inicio)) s)")
    FALHOU="$nome"
  fi
done

echo
echo "== ci:verificar =="
printf '%s\n' "${RESUMO[@]}"
if [ -n "$FALHOU" ]; then
  echo "ci:verificar REPROVADO na etapa: $FALHOU ($((SECONDS - INICIO_TOTAL)) s)"
  exit 1
fi
echo "ci:verificar APROVADO ($((SECONDS - INICIO_TOTAL)) s)"
