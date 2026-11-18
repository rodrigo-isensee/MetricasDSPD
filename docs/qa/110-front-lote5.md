---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-front-lote5
commit: 661b7bb6696044a16a1586009286c37f29ab12f9
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-18
---

# Parecer de QA - lote 5 do front, imagem do web (E2.77)

Intervalo lido (só leitura): `ca063160..661b7bb6`, 5 arquivos (`.dockerignore`, `docker/web/Dockerfile`, `docker/web/default.conf.template`, `docker/web/nginx.conf` apagado, `docs/devops/110-front-lote5.md`). Sem execução: sem docker, sem pnpm (restrição do brief) e o WSL não tem BuildKit; a imagem não foi construída. Medida do assistente (`fila408`), citada e não reproduzida: pronto do front rc 0. Não há PR nem check-run `bateria`: a suíte e a prova da imagem ficam para o CI.

## Critério -> verificação -> resultado (estático)
| Obrigação (desenho `110-lote5-imagem.md` seções 2 a 4 e 6) | Evidência | Fronteira protegida | Resultado |
|---|---|---|---|
| Variáveis do nginx não destruídas pelo envsubst | O template usa `$host`, `$request_id`, `$uri` e só `${API_UPSTREAM}` como variável de ambiente; o `20-envsubst-on-templates` da imagem troca só as definidas no ambiente. Resíduo: só se o ambiente definir `host`, `uri` ou `request_id` em minúsculas (improvável) | `$host` literal (ADR 0020 rev. 4) | ok, prova de CI pendente (V4) |
| Porta 8080 coerente | `listen 8080` (template), `EXPOSE 8080`, `HEALTHCHECK` em `127.0.0.1:8080` | porta sem root | ok |
| HEALTHCHECK não depende da API | `wget -qO- http://127.0.0.1:8080/` (`/` serve `index.html`; `/health` faria proxy e ficaria de fora); `wget` do busybox existe na base alpine | camada web separada da API | ok |
| Build não perde nem vaza o segredo `npmrc` | `RUN --mount=type=secret,id=npmrc,target=/root/.npmrc` intacto no diff; sem ARG/ENV de token; `.npmrc` versionado só com escopo e URL (sem token) e fora do `.dockerignore`, então o build o recebe | token em camada | ok |
| `.dockerignore` novo não quebra o build | `**/*.md`, `.githooks`, `.gitleaksignore`: `git grep` de import de `.md` em `web`, `packages`, `package.json`, `pnpm-workspace.yaml` vazio; `docker/` e `.npmrc` seguem no contexto; `.env*` e `docs` já excluídos | contexto de build | ok |
| Bases fixadas por digest | os 2 `FROM` levam `@sha256:` (node `dc26ae92…`, nginx-unprivileged `b5047b9b…`) | base sem tag solta | ok (digests vêm da medida do assistente; conferir no CI) |
| Upstream por variável | `ENV API_UPSTREAM=http://api:3000`; `proxy_pass ${API_UPSTREAM}` sem URI, o caminho `/api/...` segue inteiro | troca por ambiente | ok |
| Imagem sem root | base `nginx-unprivileged` e nenhum `USER root` no estágio final | `id -u` diferente de 0 | ok, prova de CI pendente (V1) |

## Roteiro que o pipeline deve rodar na imagem (nada foi executado aqui)
Pré-condição: `docker build -f docker/web/Dockerfile --secret id=npmrc,src=<arquivo só com o token do projeto 893> -t web:t .` com rc 0.
- V1: `docker run --rm --entrypoint id web:t -u` imprime número diferente de `0`.
- V2: `docker run -d --name w -e API_UPSTREAM=http://127.0.0.1:9 -p 18080:8080 web:t` (upstream inalcançável por IP literal para o nginx subir sem DNS); `curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:18080/` imprime `200`. Uma rota de SPA inexistente (`/qualquer`) também 200 (`try_files`).
- V3: `docker exec w grep -c '\$host' /etc/nginx/conf.d/default.conf` maior que 0; o mesmo para `$request_id` e `$uri`; `grep -c 'API_UPSTREAM' /etc/nginx/conf.d/default.conf` igual a 0 e `proxy_pass http://127.0.0.1:9;` presente (variável trocada).
- V4: `docker inspect -f '{{.State.Health.Status}}' w` igual a `healthy` em até 60 s (laço de 5 s, 12 tentativas); falhar se terminar `unhealthy` ou sem resposta no prazo. Com a API fora do ar o estado continua `healthy` (V2 já cobre: o upstream é inalcançável).
- V5: sem token na imagem: `docker history --no-trunc web:t` e `docker run --rm --entrypoint sh web:t -c 'ls /root/.npmrc'` sem token nem arquivo; busca do host do registry no conteúdo das camadas vazia.
- V6: troca de upstream: reiniciar com outro `API_UPSTREAM` (eco de teste) e conferir que `/api/x` chega nele com `Host` original (`curl -H 'Host: x.hml'`). `trivy image` sem achado crítico.

## Achados
- A1 (recomendado) docs/devops/110-front-lote5.md:10 · o parecer de devops ficou defasado: diz "commit ca063160", "na árvore de trabalho, sem commit" e "Lacuna declarada: digests... bases por tag", mas o commit já fixou os dois digests. Atualizar `commit:` para o sha revisado e fechar a lacuna.
- A2 (recomendado) docs/security/110-front-raiz.md:29 · cita `nginx.conf` e o estágio final antigo; passou a ser `default.conf.template`. Dono: `security-engineer`, já sinalizado em `110-front-lote5.md:34`.

## Observação

Sem achado bloqueante: nenhum defeito provado e sem gatilho de segurança declarado no brief. Aprovado no estático; a prova real da imagem (V1 a V6) é condição do CI antes do merge. Pendências fora do lote, já no desenho: o compose do back-end ainda mapeia o contêiner do web na 80 (passa a 8080) e precisa de `API_UPSTREAM`.

## Vermelho antes do verde e mutação
Sem teste novo de correção ou de regra (só imagem e configuração): não se aplica. Mutação não aplicável (sem código de produção alterado).

## Acessibilidade
Sem mudança de interface: n/a.
