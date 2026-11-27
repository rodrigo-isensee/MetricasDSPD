#!/bin/bash
# Teste do scripts/test-pg.sh sem banco nem Docker real (K-534): prova que o script não leva valor do .env ao compose nem ao comando de teste.
# Numa pasta temporária: .env falso com todos os nomes que o script e o compose usam, docker e pnpm de fachada. O docker de fachada registra as
# chamadas e, no up, pede ao docker real só o compose config (sem subir nada) com os mesmos argumentos globais; o pnpm de fachada registra o ambiente.
# Casos: sem PG_TESTE_URL (sobe o descartável) e com PG_TESTE_URL (CI). SCRIPT_SOB_TESTE troca o script (usado na prova do mutante).
set -uo pipefail
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
SCRIPT="${SCRIPT_SOB_TESTE:-$RAIZ/scripts/test-pg.sh}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
FALHAS=0
ok() { if "$@"; then :; else echo "FALHOU: $*"; FALHAS=$((FALHAS+1)); fi; }
tem() { grep -q -- "$1" "$2"; }
nao_tem() { ! grep -q -- "$1" "$2"; }

W="$TMP/w"; mkdir -p "$W/scripts" "$W/bin"
cp "$SCRIPT" "$W/scripts/test-pg.sh"; cp "$RAIZ/docker-compose.yml" "$W/"
printf '%s\n' POSTGRES_PASSWORD=ENV_FALSO_PGADMIN DSPD_PWD_MIGRADOR=ENV_FALSO_MIGRADOR DSPD_PWD_COLETOR=ENV_FALSO_COLETOR \
  DSPD_PWD_API=ENV_FALSO_API DSPD_PWD_REF=ENV_FALSO_REF DSPD_PWD_WEBHOOK=ENV_FALSO_WEBHOOK DSPD_PWD_AUTOMACAO=ENV_FALSO_AUTOMACAO \
  DSPD_PWD_PESQUISA=ENV_FALSO_PESQUISA DSPD_PWD_APONTAMENTO=ENV_FALSO_APONT WEBHOOK_BM_SEGREDO=ENV_FALSO_SEGREDO \
  PG_TESTE_URL=postgres://ENV_FALSO_URL COMPOSE_PROJECT_NAME=ENV_FALSO_PROJ > "$W/.env"
DOCKER_REAL="$(command -v docker || true)"
cat > "$W/bin/docker" <<'EOS'
#!/bin/bash
echo "docker $*" >> "$LOG"
case " $* " in
  *" up "*) if [ -n "$DOCKER_REAL" ]; then
      args=(); for a in "$@"; do [ "$a" = up ] && break; args+=("$a"); done
      "$DOCKER_REAL" "${args[@]}" config >> "$LOG.cfg" 2>&1
    fi;;
esac
exit 0
EOS
cat > "$W/bin/pnpm" <<'EOS'
#!/bin/bash
echo "pnpm PG_TESTE_URL=${PG_TESTE_URL:-vazia}" >> "$LOG"
env | grep ENV_FALSO >> "$LOG.pnpm"
echo "$*" >> "${ARGS_LOG:-/dev/null}"
exit 0
EOS
chmod +x "$W"/bin/*

roda() { # roda [VAR=valor]...; log em $TMP/log, config do compose em $TMP/log.cfg, ambiente do pnpm em $TMP/log.pnpm
  : > "$TMP/log"; : > "$TMP/log.cfg"; : > "$TMP/log.pnpm"
  ( cd "$W" && env -u PG_TESTE_URL -u COMPOSE_PROJECT_NAME -u PG_PORT -u POSTGRES_PASSWORD PATH="$W/bin:$PATH" LOG="$TMP/log" DOCKER_REAL="$DOCKER_REAL" "$@" bash scripts/test-pg.sh ) > "$TMP/out" 2>&1
  echo $? > "$TMP/rc"
}

roda
ok test "$(cat "$TMP/rc")" = 0
ok tem "up -d --wait postgres" "$TMP/log"
ok tem "--env-file /dev/null" "$TMP/log"
ok nao_tem "ENV_FALSO" "$TMP/log"
ok test ! -s "$TMP/log.pnpm"
ok nao_tem "ENV_FALSO" "$TMP/out"
ok tem "PG_TESTE_URL=postgres://dspd_migrador:migrador_dev@127.0.0.1:" "$TMP/log"
# Todo docker compose do script (up e down) leva --env-file /dev/null.
ok test "$(grep -c '^docker' "$TMP/log")" = "$(grep -c '^docker compose --env-file /dev/null' "$TMP/log")"
if [ -n "$DOCKER_REAL" ]; then
  ok test -s "$TMP/log.cfg"
  ok nao_tem "ENV_FALSO" "$TMP/log.cfg"
else
  echo "aviso: docker real ausente, config do compose não conferida"
fi

roda PG_TESTE_URL=postgres://ci_ambiente
ok test "$(cat "$TMP/rc")" = 0
ok tem "PG_TESTE_URL=postgres://ci_ambiente" "$TMP/log"
ok nao_tem "^docker" "$TMP/log"
ok test ! -s "$TMP/log.pnpm"

# K-700 (A1): os argumentos chegam ao vitest, com e sem "--" inicial (o pnpm 10 repassa o "--" ao script). Só CI (PG_TESTE_URL), sem banco.
roda_args() { # roda_args arg...; o pnpm de fachada grava os argumentos em $TMP/log.args
  : > "$TMP/log"; : > "$TMP/log.args"
  ( cd "$W" && env -u COMPOSE_PROJECT_NAME PG_TESTE_URL=postgres://ci_ambiente PATH="$W/bin:$PATH" LOG="$TMP/log" ARGS_LOG="$TMP/log.args" bash scripts/test-pg.sh "$@" ) > "$TMP/out" 2>&1
  echo $? > "$TMP/rc"
}
roda_args src/db/x.pg.test.ts
ok test "$(cat "$TMP/rc")" = 0
ok test "$(cat "$TMP/log.args")" = "--filter @metricas-dspd/server run test:pg src/db/x.pg.test.ts"
roda_args -- src/db/x.pg.test.ts
ok test "$(cat "$TMP/log.args")" = "--filter @metricas-dspd/server run test:pg src/db/x.pg.test.ts"
roda_args
ok test "$(cat "$TMP/log.args")" = "--filter @metricas-dspd/server run test:pg"
roda_args src/a.pg.test.ts -- src/b.pg.test.ts
ok test "$(cat "$TMP/log.args")" = "--filter @metricas-dspd/server run test:pg src/a.pg.test.ts -- src/b.pg.test.ts"

[ "$FALHAS" -eq 0 ] && echo "test-pg.test: ok" || { echo "test-pg.test: $FALHAS falha(s)"; exit 1; }
