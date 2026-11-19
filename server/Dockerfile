# Imagem única do servidor (ADR 0014): várias entradas (api, worker, migrar) pelo comando.
# Contexto de build: a RAIZ do repositório.  docker build -f server/Dockerfile -t metricas-dspd-server .
# Base node:24-slim fixada por digest nos dois FROM (mesmo valor). A troca do digest é manual, pela revisão semanal de dependências
# (docs/engineering/praticas.md, seção 10.1), por MR `chore/` que troca os dois FROM juntos (`docker buildx imagetools inspect node:24-slim`).
FROM node:24-slim@sha256:dc26ae92c9fb15cf6b1d63e20f0944b2efe0f115b20e00be48fb23fceb061c54 AS deps
ENV CI=true
RUN corepack enable
WORKDIR /repo
# Cópia seletiva (sem `COPY . .`). Manifestos e lockfile do workspace primeiro: os package.json dos demais projetos entram só como manifesto,
# para o --frozen-lockfile enxergar os mesmos importadores do pnpm-lock.yaml. Depois, só o que o servidor usa.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY web/package.json ./web/
COPY e2e/package.json ./e2e/
COPY tools/docs-contratos/package.json ./tools/docs-contratos/
COPY tools/homolog/package.json ./tools/homolog/
COPY tools/spec-check/package.json ./tools/spec-check/
COPY tools/pesquisa ./tools/pesquisa
COPY packages ./packages
COPY server ./server
# Só o servidor e os pacotes workspace de que ele depende; versões fixadas pelo pnpm-lock.yaml.
RUN pnpm install --frozen-lockfile --filter "@metricas-dspd/server..."

FROM node:24-slim@sha256:dc26ae92c9fb15cf6b1d63e20f0944b2efe0f115b20e00be48fb23fceb061c54
ENV NODE_ENV=production
WORKDIR /repo
COPY --from=deps --chown=node:node /repo/node_modules ./node_modules
COPY --from=deps --chown=node:node /repo/packages ./packages
# Só o que a api, a migração e a coleta executam (sem tests, vitest.config nem eslint.config do servidor).
COPY --from=deps --chown=node:node /repo/server/node_modules ./server/node_modules
COPY --from=deps --chown=node:node /repo/server/src ./server/src
COPY --from=deps --chown=node:node /repo/server/migrations ./server/migrations
COPY --from=deps --chown=node:node /repo/server/package.json /repo/server/tsconfig.json ./server/
# Listas e dicionários versionados que a coleta lê em tempo de execução (../../docs/architecture/fontes a partir de server/src).
COPY --chown=node:node docs/architecture/fontes ./docs/architecture/fontes
COPY --chown=node:node package.json pnpm-workspace.yaml tsconfig.base.json ./
USER node
WORKDIR /repo/server
EXPOSE 3000
# /health/live não toca o banco: banco fora não marca o contêiner como doente. O /health/ready fica no healthcheck da api, no Compose.
# A imagem é única: onde o processo não escuta a 3000 (migrate, coleta, worker), o Compose desliga com `healthcheck: { disable: true }`.
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/health/live').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
# Padrão: a API. O Compose troca o comando para o worker e para a migração.
CMD ["node", "--import", "tsx", "--import", "./src/entradas/apm-partida.ts", "src/entradas/api.ts"]
