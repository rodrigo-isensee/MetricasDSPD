# Triagem nível 1 (ship-to-production): MetricasDSPD

Pedido 110, etapa E1.1. Só leitura sobre `origin/develop` (e35334516d94, `git show` e `git grep`); o brief cita Base-sha ae009a75, a ponta atual é outra. Skill do claude-dev, nível 1, com `reference/anti-patterns.md` e `reference/stacks/node.md`. Nada foi editado nem executado (sem pnpm, sem docker).

## Pontos de partida

- Stack: Node.js >= 24 (`package.json:7`), pnpm 10 com `pnpm-lock.yaml`, TypeScript executado direto por `tsx` no servidor (⚠️ pela referência Node).
- Remote: `origin` = `https://github.com/rodrigo-isensee/MetricasDSPD.git` (GitHub, não GitDev). CI em `.github/workflows/` (GitHub Actions).
- `.env.example`, `.env.homolog.example`, `server/.env.example`, `web/.env.example` foram lidos como blobs do git (`git show origin/develop:<arquivo>`), sem abrir nenhum `.env` com valor real. A leitura não foi bloqueada, então o HA04 não se aplica; "Config e segredos" não fica ⚠️ por falta de leitura.
- Deployables (de `docker-compose.prod.yml` e `server/Dockerfile`):
  - `api` (Fastify, `server/src/entradas/api.ts`), imagem do servidor.
  - `worker` (laço com intervalo, `server/src/entradas/worker.ts`), mesma imagem do servidor, comando próprio.
  - `migrate` / `vm-preparar` (one-shot, `server/src/entradas/vm-preparar.ts`), mesma imagem.
  - `coleta` (one-shot agendado: BusinessMap, Acelerato, ref-sync, reprojeções; `server/src/entradas/coleta*.ts`), mesma imagem, profile `coleta`.
  - `web` (SPA React servida por nginx, `docker/web/Dockerfile`), imagem própria.
  - Banco: PostgreSQL 17 externo, da empresa (`docker-compose.prod.yml:1`).

## Tabela

| Dimensão | Status | Evidência | O que a aplicação deve fazer |
|---|---|---|---|
| Topologia | ❌ | `docker-compose.prod.yml:1,17-100` (produção em VM com Compose); `deploy/systemd/metricas-coleta-acelerato.service:15` (host executa `docker compose`); sem estado local por réplica visto (estado no Postgres) | Rodar como contêiner em Kubernetes e declarar os deployables na ficha; Compose de produção e unidades systemd não são o runtime-alvo |
| Imagem | ⚠️ | `docker/web/Dockerfile:1-16` (front separado, nginx); `server/Dockerfile:1-24` (imagem única com vários papéis, `USER node`, sem HEALTHCHECK, base `node:24-slim` sem digest); `server/Dockerfile:24` e `docker-compose.prod.yml:22,60` (`node --import tsx`, TS em produção); `docker/web/Dockerfile:13-16` (nginx como root, sem HEALTHCHECK) | Um comando por serviço (api, worker, migrar, coleta) já existe pelo `command`; compilar TS no build em vez de `tsx` em produção; `proxy_pass http://api:3000` (`docker/web/nginx.conf:5-6`) amarra o front ao nome do serviço Compose, passar a base da API por variável ou caminho relativo no ambiente-alvo |
| Config e segredos | ⚠️ | `server/src/plataforma/config.ts:11-158` (zod, falha na partida, lê `process.env`); `.env.example:1-63` (cobre PG_*, DSPD_PWD_*, BUSINESSMAP_*, ACELERATO_MYSQL_*, PESSOA_ELIMINADA_SAL, LOG_LEVEL); lidas no código e ausentes do exemplo: `PORT`, `HOST` (`config.ts:35,39`), `WORKER_INTERVALO_MS` (`config.ts:68`), `DSPD_MODO_MOCK` (`config.ts:38`); no exemplo e com nome divergente: `API_PORT`/`WEB_PORT` (só Compose); segredo em arquivo de host: `docker-compose.prod.yml:79-88` (`/etc/metricas-dspd/*.env`, `/segredos` montado do host) e CA do banco por arquivo de host (`docker-compose.prod.yml:31`) | Ler tudo por variável de ambiente (já é o caso no código); completar o `.env.example` com as variáveis faltantes; substituir env files e diretórios do host por variáveis (CA do banco e PEM do Acelerato por conteúdo na variável, gravado em arquivo temporário na partida, como a referência Node orienta) |
| Dados e migrations | ❌ | `docker-compose.prod.yml:18-33` (`migrate` como serviço separado, `vm-preparar` encadeia migração, listas de referência, reprojeções e critérios); `docker-compose.prod.yml:28` e `server/src/entradas/vm-preparar.ts:30` (`DSPD_BACKUP_CONFIRMADO`, passo humano); `server/src/plataforma/db/cli.ts:11-12` (`DSPD_PERMITIR_DOWN`, confirmação de backup); `scripts/db-backup.sh`, `scripts/db-restaurar-verificada.sh` (backup no repositório) | Migração idempotente e segura com duas réplicas, como comando do componente dono, sem confirmação humana nem variável "estou ciente"; seed e cargas de referência como comandos one-shot separados; retirar o backup do caminho de implantação (é do DevOps/DBA) |
| Jobs agendados | ❌ | `deploy/systemd/metricas-coleta-acelerato.timer:4-5` (timer do host, 06:30 America/Sao_Paulo) e `*-releitura.timer`; `deploy/systemd/aviso-falha.sh` (alerta de falha pelo host); `server/src/entradas/worker.ts:23` (laço interno com `WORKER_INTERVALO_MS`, é serviço contínuo, não job) | Cada rotina de coleta como comando da imagem que termina, idempotente e reexecutável, com o horário declarado na ficha (America/Sao_Paulo); agendador do host sai; falha = código de saída diferente de zero |
| Saúde e ciclo de vida | ✅ | `server/src/plataforma/saude.ts:9-23` (`/health/live`, `/health/ready`, `/health`); `server/src/entradas/api.ts:27` e `worker.ts:21` (SIGTERM); `config.ts:123-128` (config inválida derruba a partida); comandos diretos `node ...` sem `npm start` (`server/Dockerfile:24`) | Manter; declarar `/health/live` e `/health/ready` na ficha |
| Logs e APM | ⚠️ | `server/package.json:63` (pino, saída padrão); `docker-compose.prod.yml:12-15` (json-file com rotação do Docker, não é da aplicação); sem `elastic-apm-node` (busca vazia em `server/src` e `server/package.json`); sem endpoint `/metrics` próprio | Instalar `elastic-apm-node` iniciado antes de qualquer import, lendo `ELASTIC_APM_*` (valores do DevOps); manter log em stdout |
| CI e ambientes | ❌ | `git remote -v` (GitHub); `.github/workflows/ci.yml`, `homolog.yml`, `homolog-aprovada.yml`, `restauracao.yml` (CI de outra plataforma); `docker-compose.homolog.yml` (homologação em Compose); fluxo `feature/*` → `develop` → `homolog` → `main` (`CLAUDE.md`), `homolog` existe | Projeto no GitLab da empresa (GitDev) com `homolog` publicando em homologação e `main` em produção; declarar na ficha os comandos de lint e teste (`pnpm run lint`, `pnpm run pronto`); workflows do GitHub não valem como entrega |
| Exposição | ⚠️ | `server/src/plataforma/config.ts:39` (`HOST` padrão `0.0.0.0`, HTTP simples); `docker-compose.prod.yml:46,96` (portas publicadas só em `127.0.0.1`, de Compose, não da aplicação); `docker/web/nginx.conf:2` (porta 80, sem TLS) | Declaração pendente do dono: interno × externo, hostname desejado e autenticação (a aba Apontamento exige cuidado: `APONTAMENTO_NOMES=1` só em loopback ou rede local, `config.ts:46-54`; em produção fica `0`) |

## Observações para a ficha (HA02, sem decisão aqui)

- Ponto para o DevOps: a aplicação tem uma coleta que só roda na máquina/ambiente do dono com segredos da API do BusinessMap e acesso MySQL do Acelerato com TLS fixado por impressão SHA-256 e PEM (`.env.example:48-59`); rede e certificado dependem da plataforma.
- Ponto para o DevOps: o servidor aceita `NODE_EXTRA_CA_CERTS` para a CA do banco (`docker-compose.prod.yml:24`); a referência Node manda embutir CA pública corporativa na imagem e declarar.
- Dependência de nome interno: o nginx do front fala com `api:3000`; no Kubernetes o nome do serviço será outro.
- Regras do projeto que continuam valendo em qualquer ambiente: BusinessMap e Acelerato nunca se misturam; coletor aplica allow-list e dado de pessoa não chega ao staging (`CLAUDE.md`).
- Não há texto de implantação pedindo servidor/VM fora do próprio Compose de produção e de `docs/devops/105-implantacao-vm.md` (citado em `docker-compose.prod.yml:3`). O formato "VM com Compose e systemd" é o que o DevOps da Unifique devolve; vale o parágrafo da skill: em homologação e produção a aplicação roda em contêineres no Kubernetes, sem servidor dedicado.

## GATE

Por qual dimensão começamos? Ordem sugerida: Topologia → Imagem → Config e segredos → Dados e migrations → Jobs agendados → Saúde e ciclo de vida → Logs e APM → CI e ambientes → Exposição.

## Lacunas desta triagem

- Não confirmei o conteúdo de `docker-compose.homolog.yml`, `docs/devops/105-implantacao-vm.md` nem `.github/workflows/*` além do nome; a classificação de "CI e ambientes" vem do remote e da existência dos arquivos.
- `actionlint`, `shellcheck` e `docker build` não foram usados (fora do escopo de leitura).
- Triagem de segurança dos workflows (permissions, SHA) não faz parte do nível 1.
