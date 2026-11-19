# Imagem única do servidor (ADR 0014): várias entradas (api, worker, migrar, coleta) pelo comando. Código COMPILADO (lote 5c, pedido 110): sem tsx na execução.
# Contexto de build: a RAIZ do repositório.  docker build -f server/Dockerfile -t metricas-dspd-server .
# Base node:24-slim fixada por digest nos cinco FROM (mesmo valor). A troca do digest é manual, pela revisão semanal de dependências
# (docs/engineering/praticas.md, seção 10.1), por MR `chore/` que troca os cinco FROM juntos (`docker buildx imagetools inspect node:24-slim`).
# Estágios: deps (instala tudo) -> build (tsc dos pacotes e do servidor, migrações); prod (só dependências de produção); montagem (junta); final.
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

FROM node:24-slim@sha256:dc26ae92c9fb15cf6b1d63e20f0944b2efe0f115b20e00be48fb23fceb061c54 AS build
ENV CI=true
RUN corepack enable
WORKDIR /repo
COPY --from=deps /repo ./
# Compila os pacotes (contratos, metricas COM o coletor, mock; troca o `exports` dos package.json para dist, só nesta cópia) e depois o servidor
# (tsc de tsconfig.build.json em server/dist; migrações .js em server/dist-migrations com checksums.json). Ordem: pacotes antes do servidor.
RUN pnpm run build:servidor

FROM node:24-slim@sha256:dc26ae92c9fb15cf6b1d63e20f0944b2efe0f115b20e00be48fb23fceb061c54 AS prod
ENV CI=true
RUN corepack enable
WORKDIR /repo
# Mesmos manifestos do estágio deps, mas instalado só com dependências de produção (sem tsc, vitest, eslint nem @metricas-dspd/pesquisa).
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY web/package.json ./web/
COPY e2e/package.json ./e2e/
COPY tools/docs-contratos/package.json ./tools/docs-contratos/
COPY tools/homolog/package.json ./tools/homolog/
COPY tools/spec-check/package.json ./tools/spec-check/
COPY tools/pesquisa/package.json ./tools/pesquisa/
COPY packages ./packages
COPY server/package.json ./server/
RUN pnpm install --frozen-lockfile --prod --filter "@metricas-dspd/server..."

FROM node:24-slim@sha256:dc26ae92c9fb15cf6b1d63e20f0944b2efe0f115b20e00be48fb23fceb061c54 AS montagem
# Só o que roda: server/dist, server/dist-migrations, pacotes compilados (package.json trocado, dist e node_modules de produção), fontes e node_modules de produção.
COPY --from=prod /repo/node_modules /out/node_modules
COPY --from=prod /repo/server/node_modules /out/server/node_modules
COPY --from=prod /repo/packages /prod/packages
COPY --from=build /repo/packages /build/packages
COPY --from=build /repo/server/dist /out/server/dist
COPY --from=build /repo/server/dist-migrations /out/server/dist-migrations
COPY --from=build /repo/server/package.json /out/server/package.json
COPY --from=build /repo/package.json /out/package.json
# Listas e dicionários versionados que a coleta lê em tempo de execução (../../docs/architecture/fontes a partir de server/dist).
COPY docs/architecture/fontes /out/docs/architecture/fontes
RUN set -eu; for p in contratos metricas mock; do \
      mkdir -p "/out/packages/$p"; \
      cp "/build/packages/$p/package.json" "/out/packages/$p/package.json"; \
      cp -a "/build/packages/$p/dist" "/out/packages/$p/dist"; \
      if [ -d "/prod/packages/$p/node_modules" ]; then cp -a "/prod/packages/$p/node_modules" "/out/packages/$p/node_modules"; fi; \
    done

FROM node:24-slim@sha256:dc26ae92c9fb15cf6b1d63e20f0944b2efe0f115b20e00be48fb23fceb061c54
ENV NODE_ENV=production
WORKDIR /repo
# Código com dono root e só leitura para o usuário node: nenhuma entrada de produção grava em pasta da imagem, então um processo comprometido não reescreve dist nem node_modules.
COPY --from=montagem /out/ ./
# A imagem compilada aponta as migrações .js; sem a variável o código usa server/migrations (.ts), que só roda com tsx no desenvolvimento.
ENV DIR_MIGRACOES=/repo/server/dist-migrations
USER node
WORKDIR /repo/server
EXPOSE 3000
# /health/live não toca o banco: banco fora não marca o contêiner como doente. O /health/ready fica no healthcheck da api, no Compose.
# A imagem é única: onde o processo não escuta a 3000 (migrate, coleta, worker), o Compose desliga com `healthcheck: { disable: true }`.
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/health/live').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
# Padrão: a API, com o APM carregado antes (`--import`, compilado). O Compose troca o comando para o worker, a migração e a coleta (dist/entradas/*.js).
CMD ["node", "--import", "./dist/entradas/apm-partida.js", "dist/entradas/api.js"]
