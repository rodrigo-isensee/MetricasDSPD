---
tipo: revisao-devops
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-front-lote5
commit: 661b7bb6
parecer: aprovado
revisor: devops-engineer
data: 2026-11-18
---

# Parecer de devops: lote 5 do front (imagem do web)

Desenho: `docs/devops/110-lote5-imagem.md` (repositório do back-end), seções 2, 3, 4 e 6. O `commit` acima é o head revisado (`661b7bb6`, revalidação curta E2.79). Na árvore de trabalho há uma edição sem commit no `HEALTHCHECK` (`wget -q --spider`, ver "Revalidação"); ela precisa entrar num commit e o campo `commit` ser atualizado para ele.

## O que mudou

- `docker/web/nginx.conf` virou `docker/web/default.conf.template`: `listen 8080` e `proxy_pass ${API_UPSTREAM}` em `/api/` e `/health`; `proxy_set_header Host $host` e `X-Request-Id` mantidos (ADR 0020 rev. 4).
- `docker/web/Dockerfile`: base final `nginxinc/nginx-unprivileged:alpine` (sem root, 8080), `ENV API_UPSTREAM=http://api:3000`, template em `/etc/nginx/templates/`, `EXPOSE 8080`, `HEALTHCHECK` com `wget` em `http://127.0.0.1:8080/` (não em `/health`, que faz proxy para a API). O segredo de build `npmrc` não mudou.
- `.dockerignore`: acrescentados `.githooks`, `.gitleaksignore` e `**/*.md`. `.npmrc` continua no contexto (o build precisa dele; o versionado não traz token).

## Digests (resolvido no 661b7bb6)

A lacuna da primeira passada (sem rede) foi fechada pelo assistente (fila408, `docker pull` + `RepoDigests`, imagens oficiais), nos dois `FROM` do `docker/web/Dockerfile`:

- `nginxinc/nginx-unprivileged:alpine@sha256:b5047b9b76845eac124358373c6852377c52e4b05834a47647e955dd91cb8f1e`
- `node:24-slim@sha256:dc26ae92c9fb15cf6b1d63e20f0944b2efe0f115b20e00be48fb23fceb061c54`

Não reconferi os valores contra o registro (sem rede/docker nesta passada). A imagem não foi construída: o WSL não tem BuildKit e o Dockerfile usa `RUN --mount=type=secret`; o build e o teste ficam para o pipeline do DevOps. `docker`, `actionlint` e `hadolint` ausentes: nada construído nem executado.

## Revalidação (E2.79): recomendados dos outros pareceres

Condição de release e pendência do DevOps, nesta ordem:

1. **Prova da imagem no CI** (segurança A1; QA V1 a V6). No job de imagem do front, com BuildKit: build com `--secret id=npmrc`; V1 `id -u` diferente de 0; V2 `/` e rota de SPA inexistente com 200; V3 `$host`, `$request_id` e `$uri` literais no `default.conf` gerado e `API_UPSTREAM` trocado; V4 `Health.Status=healthy` em até 60 s (com upstream inalcançável); V5 sem token em `docker history` nem em `/root/.npmrc`, busca do host do registry nas camadas vazia; V6 troca de upstream chega ao eco com `Host` original. Condição de merge/release.
2. **Atualização do digest e trivy** (segurança A2). Digest fixo sem atualizador no GitLab: cadência de renovação registrada aqui (revisão do digest a cada release e ao alerta de CVE da base) ou Renovate no GitLab; `trivy image` no pipeline do front com achado crítico bloqueando (gratuito, `R-CUSTO`). Pendência do DevOps.
3. **Ingress repassando o Host original** (segurança A3). O Ingress do web não usa `upstream-vhost` nem reescrita de `Host`; se reescrever para o nome do Service a aba dá 421. Não pôr nome interno em `APONTAMENTO_HOSTS` para contornar (alarga a lista da P-110-27). Condição de release.
4. **`emptyDir` com `readOnlyRootFilesystem`** (segurança A4). No Kubernetes, montar `emptyDir` em `/etc/nginx/conf.d` e em `/tmp`; sem isso o envsubst pula o template e o nginx sobe com o `default.conf` da base (sem `/api/`, sem `try_files`), falha silenciosa. Condição de release.
5. **`wget --spider`** (review A2). Aplicado no `HEALTHCHECK` (`docker/web/Dockerfile:25`: `wget -q --spider http://127.0.0.1:8080/ || exit 1`); edição trivial, sem commit, não construída. Continua sem depender da API.

Também seguem valendo o aviso da porta 8080 (Compose, proxy reverso, `Service`, probes) e o contrato `API_UPSTREAM`, acima.

## Aviso ao DevOps: porta do contêiner 80 para 8080

A porta do contêiner do web passa de 80 para 8080 (nginx sem root não escuta abaixo de 1024). Devem apontar para 8080: o `ports`/mapeamento do Compose (`:8080` no lado do contêiner), o proxy reverso da empresa, o `Service` e as probes do Kubernetes (readiness em `/`). Novo contrato de configuração: `API_UPSTREAM` (esquema incluso, padrão `http://api:3000`), por ambiente via `environment` ou ConfigMap. Com `readOnlyRootFilesystem` no Kubernetes, o nginx-unprivileged precisa de `emptyDir` em `/tmp` (e no diretório de configuração gerado pelo envsubst).

## Riscos conhecidos

1. O nome do host em `API_UPSTREAM` é resolvido uma vez na partida; se não resolver, o nginx não sobe (reinício no Kubernetes; `depends_on: service_healthy` no Compose). Não se usa `resolver`.
2. O envsubst da imagem só troca variáveis definidas no ambiente; `$host`, `$request_id`, `$uri` permanecem. Provar no CI (abaixo).
3. `.gitlab-ci.yml` e o repositório do back-end não foram tocados (fora do escopo). O parecer de segurança `docs/security/110-front-raiz.md:29` cita `nginx.conf`; fica desatualizado e é do `security-engineer`.

## O que o CI do front deve provar (seção 6 do desenho)

1. `docker build -f docker/web/Dockerfile --secret id=npmrc,src=...` sem erro; sem token na imagem (`docker history` e busca do host do registry no conteúdo).
2. Contêiner roda como não root (`docker run --rm <imagem> id -u` diferente de 0), escuta na 8080 e `docker inspect` mostra `Health.Status=healthy`.
3. Com `API_UPSTREAM` apontando para uma API de teste: `/` responde 200 (SPA), `/api/health/ready` e `/health` chegam na API, e o `Host` recebido pela API é o original (`curl -H 'Host: x.hml'`, conferido no log ou num eco). Dentro da imagem, `grep '\$host' /etc/nginx/conf.d/default.conf` acha o literal.
4. Trocar `API_UPSTREAM` e reiniciar: o proxy segue o valor novo.
5. Com a API fora do ar, o web continua `healthy` (o healthcheck não depende dela).
6. `trivy image` sobre a imagem (gratuito, `R-CUSTO`): achado crítico bloqueia.

## Parecer

Aprovado no estático para o `661b7bb6`: digests fixados; a prova de CI (itens da seção "O que o CI do front deve provar" e V1 a V6) e os itens 2 a 4 da revalidação são condição de merge/release e pendência do DevOps.
