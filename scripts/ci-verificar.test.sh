#!/bin/bash
# Teste do scripts/ci-verificar.sh (K-847): etapa vermelha derruba o comando (rc 1), para no primeiro vermelho e verde passa (rc 0).
# K-930/K-891: recusa de VITEST_MAX_WORKERS não numérico, de zero etapas e de etapas trocadas com CI; aviso; pipefail.
# O CI é removido do ambiente dos casos que trocam as etapas, porque o script recusa a troca com CI definido.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.." || exit 1
FALHAS=0
confere() { # descrição, condição (0 = ok)
  if [ "$2" -eq 0 ]; then echo "ok   $1"; else echo "FALHOU $1"; FALHAS=$((FALHAS + 1)); fi
}

SAIDA=$(env -u CI METRICAS_DSPD_CIV_ETAPAS=$'um::true\ndois::true' bash scripts/ci-verificar.sh 2>&1)
RC=$?
confere "todas verdes: rc 0" "$((RC == 0 ? 0 : 1))"
echo "$SAIDA" | grep -q 'ci:verificar APROVADO'
confere "todas verdes: diz APROVADO" "$?"
echo "$SAIDA" | grep -q 'AVISO: METRICAS_DSPD_CIV_ETAPAS ativa'
confere "etapas trocadas: imprime aviso" "$?"

SAIDA=$(env -u CI METRICAS_DSPD_CIV_ETAPAS=$'um::true\ndois::false\ntres::echo rodou-tres' bash scripts/ci-verificar.sh 2>&1)
RC=$?
confere "etapa vermelha: rc 1" "$((RC == 1 ? 0 : 1))"
echo "$SAIDA" | grep -q 'REPROVADO      dois'
confere "etapa vermelha: nomeia a etapa" "$?"
echo "$SAIDA" | grep -q 'NÃO EXECUTADO  tres'
confere "para no primeiro vermelho" "$?"
echo "$SAIDA" | grep -q '^rodou-tres'
confere "a etapa seguinte nao rodou" "$((($? == 0) ? 1 : 0))"

SAIDA=$(CI=1 METRICAS_DSPD_CIV_ETAPAS=$'um::true' bash scripts/ci-verificar.sh 2>&1)
RC=$?
confere "etapas trocadas com CI definido: recusa (rc 2)" "$((RC == 2 ? 0 : 1))"

SAIDA=$(env -u CI METRICAS_DSPD_CIV_ETAPAS=$'\n\n' bash scripts/ci-verificar.sh 2>&1)
RC=$?
confere "zero etapas: recusa (rc 2)" "$((RC == 2 ? 0 : 1))"
echo "$SAIDA" | grep -q 'sem nenhuma etapa'
confere "zero etapas: mensagem clara" "$?"

for valor in '2; echo X' '2 || true' 'abc' '0' '-1' '2 3'; do
  SAIDA=$(env -u CI VITEST_MAX_WORKERS="$valor" METRICAS_DSPD_CIV_ETAPAS=$'um::true' bash scripts/ci-verificar.sh 2>&1)
  RC=$?
  confere "VITEST_MAX_WORKERS '$valor': recusa (rc 2)" "$((RC == 2 ? 0 : 1))"
  echo "$SAIDA" | grep -q 'VITEST_MAX_WORKERS deve ser'
  confere "VITEST_MAX_WORKERS '$valor': mensagem clara" "$?"
done

SAIDA=$(env -u CI VITEST_MAX_WORKERS=3 METRICAS_DSPD_CIV_ETAPAS=$'um::true' bash scripts/ci-verificar.sh 2>&1)
RC=$?
confere "VITEST_MAX_WORKERS numérico: aceita (rc 0)" "$((RC == 0 ? 0 : 1))"

SAIDA=$(env -u CI METRICAS_DSPD_CIV_ETAPAS=$'pipe::false | true' bash scripts/ci-verificar.sh 2>&1)
RC=$?
confere "pipefail na etapa: pipe com falha reprova (rc 1)" "$((RC == 1 ? 0 : 1))"

[ "$FALHAS" -eq 0 ] || { echo "$FALHAS falha(s)"; exit 1; }
echo "ci-verificar.test: ok"
