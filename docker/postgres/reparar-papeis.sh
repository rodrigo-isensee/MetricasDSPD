#!/bin/bash
# Repara um volume ANTIGO do Postgres (criado antes das migrações 0013 e do pedido 059) sem apagá-lo: cria os papéis `dspd_pesquisa`,
# `dspd_api_apontamento` e `dspd_api_capacidade` (pedido 119, L9) se faltarem e concede CONNECT nos databases. Idempotente (rodar de novo não muda nada). Roda como administrador; o init do
# Compose só roda em volume novo, e o migrador (`dspd_migrador`) não pode criar papel nem conceder CONNECT.
# Uso: DSPD_PWD_PESQUISA=... DSPD_PWD_APONTAMENTO=... DSPD_PWD_CAPACIDADE=... bash docker/postgres/reparar-papeis.sh [banco ...]   (padrão: metricas metricas_test)
# Dentro do contêiner de dev: docker compose exec -e DSPD_PWD_PESQUISA=... -e DSPD_PWD_APONTAMENTO=... -e DSPD_PWD_CAPACIDADE=... -T postgres bash -s < docker/postgres/reparar-papeis.sh
set -euo pipefail

: "${DSPD_PWD_PESQUISA:?defina DSPD_PWD_PESQUISA (a senha do papel dspd_pesquisa)}"
: "${DSPD_PWD_APONTAMENTO:?defina DSPD_PWD_APONTAMENTO (a senha do papel dspd_api_apontamento)}"
: "${DSPD_PWD_CAPACIDADE:?defina DSPD_PWD_CAPACIDADE (a senha do papel dspd_api_capacidade)}"
USUARIO="${POSTGRES_USER:-postgres}"
BANCOS=("$@")
[ ${#BANCOS[@]} -gt 0 ] || BANCOS=(metricas metricas_test)

psql -v ON_ERROR_STOP=1 --username "$USUARIO" --dbname postgres -v pwd_pesquisa="$DSPD_PWD_PESQUISA" -v pwd_apontamento="$DSPD_PWD_APONTAMENTO" \
  -v pwd_capacidade="$DSPD_PWD_CAPACIDADE" <<'SQL'
SELECT 'CREATE ROLE dspd_pesquisa LOGIN PASSWORD ' || quote_literal(:'pwd_pesquisa')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'dspd_pesquisa')
\gexec
SELECT 'CREATE ROLE dspd_api_apontamento LOGIN PASSWORD ' || quote_literal(:'pwd_apontamento')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'dspd_api_apontamento')
\gexec
SELECT 'CREATE ROLE dspd_api_capacidade LOGIN PASSWORD ' || quote_literal(:'pwd_capacidade')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'dspd_api_capacidade')
\gexec
SQL

# Homologação (pedido 119, L9, E1.267): o deploy acerta sozinho a senha do papel dspd_api_capacidade num banco que já existe (o init só roda em volume vazio e o
# CREATE acima não troca senha de papel que já existe). Só com DSPD_AMBIENTE=homologacao, que apenas o serviço `papeis` do docker-compose.homolog.yml define;
# em qualquer outro ambiente (dev, produção) a senha de papel existente não é tocada. A senha vem de DSPD_PWD_CAPACIDADE (fixa e não secreta na homologação).
if [ "${DSPD_AMBIENTE:-}" = "homologacao" ]; then
  psql -v ON_ERROR_STOP=1 --username "$USUARIO" --dbname postgres -v pwd_capacidade="$DSPD_PWD_CAPACIDADE" <<'SQL'
SELECT format('ALTER ROLE dspd_api_capacidade LOGIN PASSWORD %L', :'pwd_capacidade')
\gexec
SQL
fi

for banco in "${BANCOS[@]}"; do
  [[ "$banco" =~ ^[a-z_][a-z0-9_]*$ ]] || { echo "nome de banco inválido: $banco" >&2; exit 1; }
  psql -v ON_ERROR_STOP=1 --username "$USUARIO" --dbname postgres -c "GRANT CONNECT ON DATABASE $banco TO dspd_pesquisa, dspd_api_apontamento, dspd_api_capacidade"
done
