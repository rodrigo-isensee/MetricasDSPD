---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-lote5a-imagem
commit: 0dfb92cc851b8eae6768a65a2fa06475aa9de07b
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-18
---
# Parecer de QA: lote 5a da imagem do server (E2.132)

QA estático (só leitura; sem docker, pnpm nem CI). Diff lido: `git diff 258ad0bd..0dfb92cc` (`server/Dockerfile`, `.dockerignore`, três compose, `docs/devops/110-lote5a.md`). A prova dinâmica é o roteiro abaixo, a rodar no CI.

## Escopo
Coberto: HEALTHCHECK da imagem, `healthcheck: disable` dos serviços sem HTTP, e o que o runtime lê por caminho contra o que a imagem final carrega. Fora: suíte (check-run `bateria` do CI do PR), varredura de vulnerabilidade (devops/segurança), digest da base (A1 do review de devops).

## Critério -> verificação -> resultado
| Critério | Verificação | Resultado | Fronteira protegida |
|---|---|---|---|
| HEALTHCHECK na rota que existe, porta certa | `server/src/plataforma/saude.ts:13` registra `GET /health/live`; `config.ts:45` `PORT` padrão 3000 e `config.ts:49` `HOST` padrão `0.0.0.0`; o check usa `127.0.0.1:3000/health/live`, forma exec, sem curl | ok | porta/rota; `PORT` mudada por env quebraria o check (padrão 3000 nos três compose, nenhum a altera) |
| Sem HTTP -> healthcheck desligado, nos três compose | `migrate`+`worker`+`coleta` em `docker-compose.yml` (linhas 38, 74, 98); `migrate`+`worker` em homolog (43, 76; não há coleta); `migrate`+`coleta` em prod (33, 82; não há worker, E2.27). Todos os serviços da imagem sem HTTP cobertos; `api` mantém o `/health/ready` próprio | ok | serviço novo sem HTTP sobre esta imagem nasceria com check falso |
| Nada que o runtime lê fica fora da imagem | `import.meta.url` em `server/src`: `migrations` (copiada), `docs/architecture/fontes/*.json` (copiada), `.env` raiz (opcional: `existsSync`/`try`, o Compose injeta o ambiente), `tsconfig.base.json` (copiado, os pacotes o estendem), `packages` (copiados). Sem leitura de `deploy`, `scripts`, `.github`, `web`, `e2e` | ok | caminhos relativos a `server/src` (`../../../` = `/repo`) |
| Cópia seletiva instala como o lockfile | manifestos dos 6 importadores do `pnpm-workspace.yaml` (`packages/*` entra inteiro, `server`, `tools/*`, `web`, `e2e`) estão no estágio `deps`; sem `patches/` nem `.npmrc` na raiz | ok no papel; prova só no build (roteiro 1) | `--frozen-lockfile` com importador faltando falha |

## Achados
- A1 (recomendado) server/src/entradas/openapi.ts:7 · lê `docs/api/openapi.json`, fora da imagem (`.dockerignore` exclui `docs/*`); só o script `openapi:gerar|verificar` usa, nunca as entradas do contêiner. Não rode esse script na imagem.
- A2 (recomendado) server/Dockerfile:26 · `COPY --from=deps /repo/packages` leva `tests`/`vitest.config` dos pacotes, e `server/node_modules/@metricas-dspd/pesquisa` fica como link para `tools/pesquisa`, ausente na imagem final. Só `server/tests` o importa, então não quebra o runtime; o roteiro 5 prova.

## Roteiro que o CI deve rodar na imagem
1. Build: `docker build -f server/Dockerfile -t metricas-dspd-server:ci .` rc 0, com o `pnpm install --frozen-lockfile` do estágio `deps` (falha aqui = manifesto de importador faltando).
2. Usuário: `docker run --rm --entrypoint id metricas-dspd-server:ci -u` imprime valor diferente de `0` (esperado 1000, `USER node`).
3. Caminhos da imagem: `docker run --rm --entrypoint sh metricas-dspd-server:ci -c 'test -d /repo/server/migrations && test -s /repo/docs/architecture/fontes/calendario.json && test -f /repo/tsconfig.base.json && ! test -e /repo/server/tests'` rc 0.
4. API com Postgres de serviço (`docker compose -f docker-compose.yml up -d --wait api`): `curl -fsS localhost:3000/health/live` e `/health/ready` 200; `docker inspect -f '{{.State.Health.Status}}'` do contêiner da api igual a `healthy` em até 60 s (laço com teto de 60 s, sem `sleep` fixo); derrubar o Postgres mantém `/health/live` 200 e `/health/ready` 503.
5. Imagem sem o `healthcheck` do compose (`docker run -d --env-file ... <imagem>`): `Health.Status` da própria imagem chega a `healthy` em até 60 s (prova o HEALTHCHECK do Dockerfile e a ausência de erro do link `pesquisa`, A2).
6. `migrate` e `coleta`: `docker compose run --rm migrate` termina rc 0 e `docker compose run --rm coleta <script>` roda; `docker inspect` de ambos devolve `.State.Health` nulo (nunca `unhealthy`); idem `worker` do `docker-compose.yml` e do homolog.
7. `docker compose -f docker-compose.prod.yml config` e `-f docker-compose.homolog.yml config` com variáveis fictícias, rc 0, e o JSON mostra `healthcheck.disable: true` em `migrate` e `coleta` (prod) e em `migrate` e `worker` (homolog).

## Resultado
Aprovado no estático: zero bugs; dois achados recomendados, nenhum bloqueante. A aprovação final depende do roteiro acima verde no CI do PR (head `0dfb92cc`).
