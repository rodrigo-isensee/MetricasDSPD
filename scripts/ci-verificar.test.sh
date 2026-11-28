#!/bin/bash
# Teste do scripts/ci-verificar.sh (K-847): etapa vermelha derruba o comando (rc 1), para no primeiro vermelho e verde passa (rc 0).
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
FALHAS=0
confere() { # descrição, condição (0 = ok)
  if [ "$2" -eq 0 ]; then echo "ok   $1"; else echo "FALHOU $1"; FALHAS=$((FALHAS + 1)); fi
}

SAIDA=$(METRICAS_DSPD_CIV_ETAPAS=$'um::true\ndois::true' bash scripts/ci-verificar.sh 2>&1)
RC=$?
confere "todas verdes: rc 0" "$((RC == 0 ? 0 : 1))"
echo "$SAIDA" | grep -q 'ci:verificar APROVADO'
confere "todas verdes: diz APROVADO" "$?"

SAIDA=$(METRICAS_DSPD_CIV_ETAPAS=$'um::true\ndois::false\ntres::echo rodou-tres' bash scripts/ci-verificar.sh 2>&1)
RC=$?
confere "etapa vermelha: rc 1" "$((RC == 1 ? 0 : 1))"
echo "$SAIDA" | grep -q 'REPROVADO      dois'
confere "etapa vermelha: nomeia a etapa" "$?"
echo "$SAIDA" | grep -q 'NÃO EXECUTADO  tres'
confere "para no primeiro vermelho" "$?"
echo "$SAIDA" | grep -q '^rodou-tres'
confere "a etapa seguinte nao rodou" "$((($? == 0) ? 1 : 0))"

[ "$FALHAS" -eq 0 ] || { echo "$FALHAS falha(s)"; exit 1; }
echo "ci-verificar.test: ok"
