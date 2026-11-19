---
tipo: revisao-devops
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-lote5a-imagem
commit: 0dfb92cc
parecer: aprovado
revisor: forge:devops-engineer
data: 2026-11-18
---
# Review de devops: lote 5a da imagem do server (E2.129)

## Achados
- A1 (recomendado) server/Dockerfile:5 · base `node:24-slim` ainda por tag, sem digest (sem rede na entrega, valor não inventado); o assistente fixa os dois `FROM` com `docker buildx imagetools inspect node:24-slim`.
- A3 (recomendado) server/Dockerfile:12-20 · a cópia seletiva depende do `--frozen-lockfile` aceitar manifestos de `web`, `e2e` e `tools/*` sem o código; só o build no CI prova (seção abaixo).

## Detalhes
- Resolvido (E2.130): docker-compose.yml · `healthcheck: { disable: true }` em `migrate`, `worker` e `coleta` do compose de desenvolvimento, como em prod e homolog; o `healthcheck` da `api` fica.
Sem docker, pnpm, actionlint nem workflow rodados (brief: só Edit/Write). Commit do frontmatter: head `0dfb92cc` (Revisar-sha).

- `server/Dockerfile`: `COPY . .` removido. Estágio `deps` copia manifestos e lockfile, `packages`, `server`, `tools/pesquisa` (devDependency do server, instalada pelo filtro `server...`) e `docs/architecture/fontes`. Imagem final leva `server/{node_modules,src,migrations,package.json,tsconfig.json}` (sem `tests`), mais `tsconfig.base.json` (os pacotes o estendem). `ENV NODE_ENV=production`, `USER node` e o `CMD` com os dois `--import` (tsx e `apm-partida.ts`) intactos. `HEALTHCHECK` em `/health/live` por `node -e fetch`, forma exec (sem shell, sem curl).
- `.dockerignore`: acrescenta `.github`, `.githooks`, `deploy`, `scripts`, `/*.md`, `**/*.log`. `web`, `e2e` e `tools` não entram de propósito (manifestos e `tools/pesquisa` são copiados). `.env*` e `.git` já estavam.
- `docker-compose.prod.yml`: `healthcheck: { disable: true }` em `migrate` e `coleta` (não há `worker` em produção). `docker-compose.homolog.yml`: o mesmo em `migrate` e `worker`. O `healthcheck` da `api` (`/health/ready`) fica como está e segue sendo o do `depends_on`.
- Segredo: nada em `ARG`/`ENV`; `.env` fora do contexto.

## O que o CI deve provar (seção 6 do desenho, bloco back-end 5a)
1. `docker build -f server/Dockerfile .` sem erro (inclui o `pnpm install --frozen-lockfile` com manifestos parciais, A3); `docker run --rm <imagem> id -u` diferente de 0.
2. `api` com Postgres de serviço: `/health/live` e `/health/ready` 200; `docker inspect` com `Health.Status=healthy` em até 60 s.
3. `vm-preparar`/`migrar`, `coleta` e `worker` na mesma imagem terminam como esperado e `docker inspect` não mostra `Health` (prova do `disable`).
4. `docker compose -f docker-compose.prod.yml config` e `-f docker-compose.homolog.yml config` com variáveis fictícias, rc 0.
5. A coleta lê `docs/architecture/fontes/*` e a migração acha `server/migrations` na imagem (caminhos relativos intactos).
6. `trivy image` e `osv-scanner` gratuitos; achado crítico bloqueia.
