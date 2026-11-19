#!/bin/bash
# Roda o comando recebido numa vaga da fila de testes (flock): por padrão duas suítes ao mesmo tempo, em todas as worktrees.
# Uso: bash scripts/suite-unica.sh <comando> [argumentos...]
# Vagas ocupadas: avisa no terminal (com cada vaga e quem a segura) e espera a primeira que liberar (não falha).
# Quem segura: o texto escrito na própria vaga, ou fuser /tmp/claude-<uid>/metricas-dspd-suite-<n>.lock
# As vagas ficam em /tmp/claude-<uid> (o diretório do TMPDIR dos agentes, que o sandbox grava; o dono no terminal
# usa o mesmo caminho, pois ele não depende da variável TMPDIR): uma fila por estação.
# METRICAS_DSPD_SUITE_VAGAS define quantas vagas (padrão 2, inteiro de 1 a 16).
# METRICAS_DSPD_SUITE_GRUPO escolhe a fila: suite (padrão, usa as vagas acima) ou outro nome, que tem UMA vaga própria, separada: pg (test:pg; o banco de teste é compartilhado, até o K-392)
# e e2e (test:e2e; o Playwright usa portas fixas 4173, 4174 e 4175).
# Não aninha: se este processo (ou um ancestral) já segura uma vaga, roda o comando direto.
# METRICAS_DSPD_SUITE_LOCK troca o prefixo do arquivo da vaga (<prefixo>-<n>.lock) e METRICAS_DSPD_SUITE_DIR troca
# só o diretório (os dois são usados só pelo teste do script, para não disputar as vagas que o próprio pronto segura).
# METRICAS_DSPD_SUITE_ESPERA_MAX é o teto da espera em segundos (padrão 3600, de 1 a 86400): estourado, sai com rc=1.
# Cada espera é registrada em <prefixo>-esperas.log: data, pid, comando, quem segurava e quantos segundos esperou.
set -uo pipefail

[ "$#" -ge 1 ] || { echo "uso: suite-unica.sh <comando> [argumentos...]" >&2; exit 2; }

# Marca posta pelo próprio script: já seguramos uma vaga, roda direto.
if [ "${METRICAS_DSPD_SUITE_SEGURA:-}" = "1" ]; then
  exec "$@"
fi

command -v flock >/dev/null || { echo "suite-unica: flock não encontrado (util-linux)" >&2; exit 1; }

GRUPO="${METRICAS_DSPD_SUITE_GRUPO:-suite}"
case "$GRUPO" in
  '' | *[!A-Za-z0-9_-]*) echo "suite-unica: METRICAS_DSPD_SUITE_GRUPO inválido: $GRUPO" >&2; exit 2 ;;
esac
if [ "$GRUPO" = "suite" ]; then
  VAGAS="${METRICAS_DSPD_SUITE_VAGAS:-2}"
  case "$VAGAS" in
    [1-9] | 1[0-6]) ;;
    *) echo "suite-unica: METRICAS_DSPD_SUITE_VAGAS inválido: $VAGAS (use de 1 a 16)" >&2; exit 2 ;;
  esac
else
  VAGAS=1
fi
ESPERA_MAX="${METRICAS_DSPD_SUITE_ESPERA_MAX:-3600}"
case "$ESPERA_MAX" in
  '' | *[!0-9]* | 0*) echo "suite-unica: METRICAS_DSPD_SUITE_ESPERA_MAX inválido: $ESPERA_MAX (use de 1 a 86400)" >&2; exit 2 ;;
esac
[ "$ESPERA_MAX" -le 86400 ] || { echo "suite-unica: METRICAS_DSPD_SUITE_ESPERA_MAX inválido: $ESPERA_MAX (use de 1 a 86400)" >&2; exit 2; }

if [ -n "${METRICAS_DSPD_SUITE_LOCK:-}" ]; then
  BASE="$METRICAS_DSPD_SUITE_LOCK"
  [ "$GRUPO" = "suite" ] || BASE="$BASE-$GRUPO"
else
  DIR_TRAVA="${METRICAS_DSPD_SUITE_DIR:-/tmp/claude-$(id -u)}"
  [ -L "$DIR_TRAVA" ] && { echo "suite-unica: $DIR_TRAVA é um link simbólico; recusado" >&2; exit 1; }
  mkdir -p -m 700 "$DIR_TRAVA" 2>/dev/null || [ -d "$DIR_TRAVA" ] || { echo "suite-unica: não consegui criar $DIR_TRAVA" >&2; exit 1; }
  BASE="$DIR_TRAVA/metricas-dspd-$GRUPO"
fi

# Recusa link simbólico em qualquer vaga.
n=1
while [ "$n" -le "$VAGAS" ]; do
  [ -L "$BASE-$n.lock" ] && { echo "suite-unica: $BASE-$n.lock é um link simbólico; recusado" >&2; exit 1; }
  n=$((n + 1))
done

# Tenta cada vaga sem esperar; devolve 0 com o fd 9 preso à vaga em $VAGA.
tenta_vaga() {
  local k=1
  while [ "$k" -le "$VAGAS" ]; do
    VAGA="$BASE-$k.lock"
    exec 9>>"$VAGA" || { echo "suite-unica: não consegui abrir $VAGA" >&2; exit 1; }
    flock -n -E 99 9
    case "$?" in
      0) return 0 ;;
      99) ;;
      *) echo "suite-unica: flock falhou em $VAGA (sistema de arquivos sem suporte?); recusado" >&2; exit 1 ;;
    esac
    exec 9>&-
    k=$((k + 1))
  done
  return 1
}

QUEM=""
INICIO=$SECONDS
if ! tenta_vaga; then
  {
    echo "suite-unica: as $VAGAS vaga(s) estão ocupadas; esperando a primeira livre (teto ${ESPERA_MAX}s)"
    k=1
    while [ "$k" -le "$VAGAS" ]; do
      quem="$(head -c 300 "$BASE-$k.lock" 2>/dev/null | tr '\n' ' ')"
      echo "  vaga $k ($BASE-$k.lock) segurada por: $quem"
      QUEM="${QUEM}[$k] $quem"
      k=$((k + 1))
    done
  } >&2
  until tenta_vaga; do
    [ $((SECONDS - INICIO)) -lt "$ESPERA_MAX" ] || { echo "suite-unica: espera passou de ${ESPERA_MAX}s; desisti" >&2; exit 1; }
    sleep 0.3
  done
  # Registra a espera (só acrescenta; falha de gravação não derruba a suíte).
  LOG_ESPERAS="$BASE-esperas.log"
  [ -L "$LOG_ESPERAS" ] || printf '%s pid %s esperou %ss por %s: %s\n' "$(date +%FT%T)" "$$" "$((SECONDS - INICIO))" "$QUEM" "$*" >>"$LOG_ESPERAS" 2>/dev/null || true
fi
# Registra quem segura (o aviso de quem espera lê isto); o fd 9 continua na vaga.
printf 'pid %s em %s: %s\n' "$$" "$PWD" "$*" >"$VAGA" 2>/dev/null || true

# Sem exec: o fd 9 (a vaga) fica só com este processo; o filho o recebe fechado (9>&-), então um órfão dele
# não segura a vaga depois do fim. A marca de não aninhar vale só no ambiente do filho, não no deste script.
METRICAS_DSPD_SUITE_SEGURA=1 "$@" 9>&-
exit "$?"
