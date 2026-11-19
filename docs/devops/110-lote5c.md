---
tipo: revisao-devops
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-lote5c-imagem-compilada
commit: 21f1eaf8
parecer: aprovado
revisor: forge:devops-engineer
data: 2026-11-19
---
# Review de devops: lote 5c da imagem do server, código compilado (E2.235, volta E2.242)

## Achados
- A4 (recomendado) server/package.json:19 · scripts `start:*` e `bm:*` seguem com `tsx` (valem em desenvolvimento; a imagem não os usa); sem ação.

## O que mudou
- Resolvidos: A1 (`comandoDoFilho` em `dist/entradas/<x>.js`), A2 (`tsx` em `devDependencies`), A3 (units e docs em `dist/entradas/*.js`), A1 do parecer de segurança e A4 do parecer de review (abaixo).
- `server/Dockerfile`: o `chown -R node:node /out` saiu da `montagem` e o `--chown=node:node` saiu do `COPY --from=montagem` da imagem final. Os arquivos ficam com dono root (legíveis e não graváveis por `node`); `USER node` e `WORKDIR /repo/server` seguem. Conferido por busca: nenhuma entrada de produção (`api`, `worker`, `migrar`, `vm-preparar`, `coleta*`, `ref-sync-*`, `apontamento-businessmap`) grava em pasta da imagem; os gravadores de arquivo (`openapi`, `checksums-cli`, `spike-businessmap`) são ferramentas de desenvolvimento, fora de todo compose. Por isso nenhuma pasta precisa ficar com `node`. Opcional não adotado: `read_only: true` com `tmpfs` no compose (fica como recomendação).
- `docs/devops/runbook-coleta-diaria.md`: a prosa das linhas 19 e 59 agora cita `dist/entradas/coleta-businessmap.js` e `dist/entradas/ref-sync-apontamento.js`.

## Resumo
- `server/Dockerfile`: cinco estágios, todos `node:24-slim` pelo mesmo digest. `deps` -> `build` (`pnpm run build:servidor`) ; `prod` (`--prod --filter server...`) ; `montagem` (junta só `node_modules` de produção, `server/{dist,dist-migrations,package.json}`, pacotes compilados, `package.json` da raiz e `docs/architecture/fontes`) ; final (`COPY --from=montagem`, dono root). `NODE_ENV=production`, `DIR_MIGRACOES=/repo/server/dist-migrations`, `USER node`, `HEALTHCHECK` em `/health/live` mantidos. Segredo: nada em `ARG`/`ENV`.
- Compose de desenvolvimento, homologação e produção chamam `node dist/entradas/*.js`; produção usa `vm-preparar.js` no `migrate` e a `coleta` com `--import ./dist/entradas/apm-partida.js`, sem `worker`.
- `.dockerignore`: sem mudança.

## Provas (resultado do assistente, fora do sandbox; eu não rodei docker nem pnpm)
1. Build da imagem: rc 0.
2. API de `dist`: `GET /health/live` 200.
3. Migração de `dist-migrations`: 42 migrações aplicadas e execução repetida idempotente (o 43 do roteiro original era contagem a maior; vale o resultado real, 42).
4. `tsx` ausente na imagem.
5. Conteúdo da imagem conferido (`dist`, `dist-migrations`, sem `src` nem `tests`).
6. `docker compose config` dos três compose (dev, homologação e produção): rc 0.
7. `trivy image` e `osv-scanner`: não instalados; lacuna registrada, sem varredura de imagem nesta entrega (o CI do projeto roda as varreduras).

Não verificado por mim: a prova de ownership root da imagem depois desta mudança do Dockerfile (o build e o `docker run --entrypoint id` e `stat /repo/server/dist` ficam para o assistente repetir; esperado `uid=1000` para o processo e `root` para `/repo/server/dist`). Sem actionlint nem workflow tocado. Commit do frontmatter: head da worktree `21f1eaf8`, com a entrega ainda sem commit; `forge-check parecer delta` revalida no commit real.
