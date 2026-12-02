# SPA servida por nginx, com proxy de /api para a API. Contexto de build: a RAIZ do repositório do front-end.
# O @metricas-dspd/* vem do registry npm do GitDev (.npmrc da raiz, sem token). O token de leitura entra só como
# segredo de build, nunca como ARG/ENV nem camada da imagem:
#   docker build -f docker/web/Dockerfile --secret id=npmrc,src=$HOME/.npmrc -t metricas-dspd-web .
# Base do build fixada por digest (18/11/2026).
FROM node:24-slim@sha256:dc26ae92c9fb15cf6b1d63e20f0944b2efe0f115b20e00be48fb23fceb061c54 AS build
ENV CI=true
RUN corepack enable
WORKDIR /repo
# Fonte dos dados da SPA (api|mock). Padrão `api` (pedido 060): o painel só lê a base real e mostra "Sem dado real" onde não há fonte.
# O mock só por --build-arg VITE_FONTE=mock explícito: o compose de homologação o declara (demonstração fictícia, com selo global).
ARG VITE_FONTE=api
ENV VITE_FONTE=$VITE_FONTE
# Marcas e avisos de mudança de critério (T2.6): padrão desligadas (decisão 42a do dono). A produção precisa do --build-arg VITE_MARCAS_CRITERIO=ligada (DevOps) antes de publicar.
ARG VITE_MARCAS_CRITERIO=desligada
ENV VITE_MARCAS_CRITERIO=$VITE_MARCAS_CRITERIO
COPY . .
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc pnpm install --frozen-lockfile --filter "@metricas-dspd/web..." && pnpm --filter @metricas-dspd/web build

# Sem root, na 8080. Base fixada por digest (18/11/2026); para atualizar: docker buildx imagetools inspect (docs/devops/110-front-lote5.md).
FROM nginxinc/nginx-unprivileged:alpine@sha256:b5047b9b76845eac124358373c6852377c52e4b05834a47647e955dd91cb8f1e
# Endereço da API atrás do proxy, com esquema. Troca por ambiente via environment (compose) ou ConfigMap (Kubernetes).
ENV API_UPSTREAM=http://api:3000
# nginx.conf = o da base + gzip no http (K-722). Gerado do nginx-unprivileged@digest acima; ao trocar o digest, refazer a partir do nginx.conf da nova base.
COPY docker/web/nginx.conf /etc/nginx/nginx.conf
COPY docker/web/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /repo/web/dist /usr/share/nginx/html
EXPOSE 8080
# Só o próprio nginx (/); /health faria proxy para a API e misturaria as duas camadas.
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 CMD wget -q --spider http://127.0.0.1:8080/ || exit 1
