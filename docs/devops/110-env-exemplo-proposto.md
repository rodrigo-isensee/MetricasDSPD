# Proposta dos .env.example completos (pedido 110, E2.5, lote 1)

Gerado a partir de `git show HEAD:.env.example` e `HEAD:server/.env.example` (nenhum `.env` aberto). O assistente aplica; cada bloco abaixo substitui o arquivo inteiro. Fontes das variáveis novas: `server/src/plataforma/config.ts:35-68` (PORT, HOST, DSPD_MODO_MOCK, WORKER_*), `server/src/entradas/vm-preparar.ts:30` e `server/src/plataforma/db/trava-down.ts:31-38` (DSPD_BACKUP_*), `docker-compose.prod.yml` (DB_*, já descritas no `.env.example` da raiz). Todas as novas ficam comentadas (têm padrão ou valor do DBA); nenhum valor real de segredo.

Fora desta proposta: remover ou manter `PG_TESTE_URL`, `DSPD_SCHEMA_PREFIXO_SEED`, `MOCK_SEMENTE`, `DADOS_FONTE` (o código só as lê em teste; ficam rotuladas "só desenvolvimento", sem apagar). `ACELERATO_MYSQL_TLS_CERT` (PEM por conteúdo) entra no lote 2, junto do código. Nota: `DSPD_BACKUP_CONFIRMADO` é a data de hoje (AAAA-MM-DD, Brasília), lida em `vm-preparar.ts:30`.

## `.env.example` (raiz)

````
# Copie para .env (nunca versionado). Valores abaixo são só para desenvolvimento local (Docker Compose).
PG_PORT=5432
POSTGRES_PASSWORD=troque-me-postgres
DSPD_PWD_MIGRADOR=migrador_dev
DSPD_PWD_COLETOR=coletor_dev
DSPD_PWD_API=api_dev
DSPD_PWD_REF=ref_dev
DSPD_PWD_WEBHOOK=webhook_dev
DSPD_PWD_AUTOMACAO=automacao_dev
# Usada por db:migrate (mantenha as senhas iguais às de cima)
PG_MIGRADOR_URL=postgres://dspd_migrador:migrador_dev@127.0.0.1:5432/metricas
# Usadas por pnpm dev (api e worker fora do contêiner); no Compose são montadas pelo próprio docker-compose.yml
PG_API_URL=postgres://dspd_api:api_dev@127.0.0.1:5432/metricas
PG_COLETOR_URL=postgres://dspd_coletor:coletor_dev@127.0.0.1:5432/metricas
# Papel de referência: só o comando ac:ref-sync (grava ref_dominio com vigência); nunca a api nem o worker
PG_REF_URL=postgres://dspd_ref:ref_dev@127.0.0.1:5432/metricas
# Webhook do BusinessMap (S-12): defina um segredo longo (>= 16 caracteres) para ligar POST /webhooks/businessmap.
# WEBHOOK_BM_SEGREDO=
# PG_WEBHOOK_URL=postgres://dspd_webhook:webhook_dev@127.0.0.1:5432/metricas   # só para pnpm dev (api fora do contêiner)
# LOG_LEVEL=info  API_PORT=3000  WEB_PORT=8080
DSPD_PWD_PESQUISA=
DSPD_PWD_APONTAMENTO=
# Aba Apontamento (pedido 059, ADR 0020 revisão 4): a rota GET /api/apontamento só existe com PG_APONTAMENTO_URL (papel dspd_api_apontamento).
# APONTAMENTO_NOMES: 0 (padrão, "Pessoa n") ou 1 (nome real); com 1, a partida exige HOST em 127.0.0.1, ::1 ou APONTAMENTO_REDE_LOCAL
# (um IPv4 privado), ou HOST=0.0.0.0 com APONTAMENTO_PUBLICACAO_LOOPBACK=1 (porta publicada só em 127.0.0.1). Nunca em CI ou produção; a homologação do DevOps liga com as duas listas abaixo (P-110-36).
# PG_APONTAMENTO_URL=postgres://dspd_api_apontamento:apontamento_dev@127.0.0.1:5432/metricas
# APONTAMENTO_NOMES=0
# APONTAMENTO_REDE_LOCAL=
# APONTAMENTO_PUBLICACAO_LOOPBACK=
# P-110-36 (ADR 0020 revisão 8), só homologação, as duas juntas e sem valor padrão: faixas CIDR IPv4 privadas separadas por vírgula. REDE_INTERNA = quem pode ver o nome real;
# PROXIES = saltos de proxy entre a borda e a API (prefixo mínimo /16). Com APONTAMENTO_NOMES=1 e APONTAMENTO_HOSTS, a partida exige as duas.
# APONTAMENTO_REDE_INTERNA=
# APONTAMENTO_PROXIES=
# Coletor do BusinessMap (pedido 052): só a máquina do dono tem valor; aqui ficam só os nomes.
# A chave é a do dono (pode alterar o quadro): nunca em log, nunca versionada.
BUSINESSMAP_URL_BASE=
BUSINESSMAP_APIKEY=
BUSINESSMAP_QUADROS_IDS=
BUSINESSMAP_LIMITE_POR_MINUTO=
BUSINESSMAP_TIMEOUT_MS=
BUSINESSMAP_PAGINA_TAMANHO=
# Sal do HMAC da lista de supressão da carga do Apontamento (pedido 059, ADR 0020 R4-6): texto secreto de 32 caracteres ou mais, gerado por quem instala
# (por exemplo `openssl rand -hex 32`). Sem ele a carga do Apontamento não roda; trocá-lo depois invalida a lista de supressão. Só no .env, nunca aqui.
PESSOA_ELIMINADA_SAL=
# Coletor do Acelerato (pnpm coleta ac; pedido 056, ADR 0023): leitura só leitura da tabela MySQL, só na máquina do dono.
# Sem valor padrão (exceto os dois últimos): preencha só no .env, nunca aqui. Host, porta, banco, usuário e senha em variáveis
# separadas (nunca URL com senha). A impressão SHA-256 e o PEM do certificado do servidor são obrigatórios (TLS fixado).
# ACELERATO_MYSQL_HOST=
# ACELERATO_MYSQL_PORT=
# ACELERATO_MYSQL_DATABASE=
# ACELERATO_MYSQL_USER=
# ACELERATO_MYSQL_PASSWORD=
# ACELERATO_MYSQL_TLS_SHA256=
# ACELERATO_MYSQL_TLS_CERT_FILE=
# ACELERATO_MYSQL_MAX_EXEC_MS=120000
# ACELERATO_MYSQL_MARGEM_HORAS=24

# ---------------------------------------------------------------------------
# Servidor (api e worker), lidas por server/src/plataforma/config.ts. Todas opcionais (têm padrão).
# ---------------------------------------------------------------------------
# Porta e endereço de escuta da API. Padrão: PORT=3000, HOST=0.0.0.0 (use HOST=127.0.0.1 em máquina de desenvolvimento; ver APONTAMENTO_NOMES acima).
# PORT=3000
# HOST=0.0.0.0
# Worker (consumidor da outbox): fontes atendidas (lista separada por vírgula: businessmap,acelerato) e intervalo de consulta em ms (mínimo 1000).
# WORKER_FONTES=businessmap,acelerato
# WORKER_INTERVALO_MS=15000
# Modo mock da API: só aceita o valor `homologacao`, e só no ambiente de homologação. Vazio (padrão) = a API serve apenas dado real. Nunca em produção.
# DSPD_MODO_MOCK=

# Produção na VM (docker-compose.prod.yml; só nomes, valores em /etc/metricas-dspd/compose.env com permissão 600): sem padrão, o Compose falha se faltar.
# DB_HOST= (o nome que consta no certificado do banco)  DB_PORT=5432  DB_NOME=metricas  DB_CA_ARQUIVO= (PEM da CA do banco, montado só leitura)
# TLS: as URLs levam sslmode=verify-full fixo; no pg 8, `require` já valia isso. Nunca baixe o modo (disable, no-verify). Senhas só com caracteres seguros para URL (openssl rand -hex 32).
# DSPD_PWD_MIGRADOR= DSPD_PWD_API= DSPD_PWD_APONTAMENTO= DSPD_PWD_COLETOR= DSPD_PWD_REF=   (webhook, automação e pesquisa: NOLOGIN)
# Trava de backup do `vm:preparar` (antes de migrar sobre base com dados): DSPD_BACKUP_DIR é a pasta onde scripts/db-backup.sh grava `ultimo-backup-ok`;
# DSPD_BACKUP_CONFIRMADO é a data de hoje (AAAA-MM-DD, Brasília) e, se definida, vale mais que o arquivo. Sem valor real aqui.
# DSPD_BACKUP_DIR=
# DSPD_BACKUP_CONFIRMADO=

# ---------------------------------------------------------------------------
# SÓ DESENVOLVIMENTO E TESTE LOCAL (nunca em servidor; o código só as lê em teste)
# ---------------------------------------------------------------------------
# Testes de banco (pnpm run test:pg): por padrão sobem um Postgres descartável e NÃO leem esta variável do .env.
# Só vale se definida no ambiente do shell/CI (PG_TESTE_URL=... pnpm run test:pg); então nada é subido.
# PG_TESTE_URL=postgres://dspd_migrador:migrador_dev@127.0.0.1:5432/metricas_test
# DSPD_SCHEMA_PREFIXO=   # vazio fora dos testes
# DSPD_SCHEMA_PREFIXO_SEED=   # opcional: liga o modo de duas bases (F6). Com ela, DSPD_SCHEMA_PREFIXO aponta a base real e esta, a base do seed; use um prefixo diferente do DSPD_SCHEMA_PREFIXO
# MOCK_SEMENTE=1
# DADOS_FONTE=mock   # mock (padrão) ou real: só em mock as extensões das métricas complementares entram
````

## `server/.env.example`

````
# Servidor (api e worker): o código carrega o .env da raiz; veja o .env.example da raiz para a descrição de cada variável. Aqui só o que é do server/.
# Todas opcionais, com padrão; nenhum valor real de segredo.
# PORT=3000
# HOST=0.0.0.0
# WORKER_FONTES=businessmap,acelerato
# WORKER_INTERVALO_MS=15000
# DSPD_MODO_MOCK=
# DB_HOST=
# DB_PORT=5432
# DB_NOME=metricas
# DB_CA_ARQUIVO=
# DSPD_BACKUP_DIR=
# DSPD_BACKUP_CONFIRMADO=

# ---------------------------------------------------------------------------
# SÓ DESENVOLVIMENTO E TESTE LOCAL
# ---------------------------------------------------------------------------
# Testes de banco (opcional; sem isto ficam pulados). Veja o .env.example da raiz.
PG_TESTE_URL=postgres://dspd_migrador:migrador_dev@127.0.0.1:5432/metricas_test
````
