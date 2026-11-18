---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-front-lote5
commit: 661b7bb6696044a16a1586009286c37f29ab12f9
parecer: aprovado
revisor: tech-lead
data: 2026-11-18
---

# Code review: lote 5 do front, imagem do web (E2.76)

Intervalo `ca063160..661b7bb6` na `feature/110-front-lote5` do repositório do front (1 commit, `661b7bb feat(web): imagem do front sem root, upstream por variável e HEALTHCHECK (110 lote 5)`). Lido só com `git diff` e `git log`. Desenho: `docs/devops/110-lote5-imagem.md` do repositório do back-end, seções 2, 3, 4 e 6. Parecer de devops: `docs/devops/110-front-lote5.md` (aprovado).

Ferramentas citadas, sem refazer (medida do assistente, `fila408-ASSISTENTE-front-lote5.txt`): `pnpm run pronto` do front rc 0 (web com 100% de linhas); digests obtidos por `docker pull` e `docker inspect RepoDigests`. A imagem **não** foi construída (sem BuildKit no WSL; o Dockerfile usa `RUN --mount=type=secret`). O `.gitlab-ci.yml` do front não tem job de imagem, e não há PR/MR aberto: não há CI de head para citar.

## O que conferi

- **Faz o que o desenho pede, nem mais.** Os 4 itens do lote do front (seção 6) estão no commit: template, Dockerfile, `.dockerignore`, parecer de devops. Nada fora deles; o `docker/web/` e os compose do back-end não foram tocados (seção 3: não divergir até o P-110-3).
- **Template do nginx.** `docker/web/default.conf.template` é o `nginx.conf` anterior com `listen 8080` e `proxy_pass ${API_UPSTREAM};` nos dois `location`; sem URI no `proxy_pass`, então `/api/...` segue inteiro como antes. `proxy_set_header Host $host` e `X-Request-Id $request_id` mantidos (ADR 0020 rev. 4, R4-5). O envsubst da imagem só troca variáveis definidas no ambiente; `$host`, `$request_id` e `$uri` são minúsculas e não colidem com nenhuma variável de ambiente da imagem. Copiado para `/etc/nginx/templates/` com o nome `default.conf.template`, o arquivo gerado substitui o `default.conf` de fábrica da imagem (que também escuta na 8080), sem servidor duplicado.
- **Sem root.** Base final `nginxinc/nginx-unprivileged:alpine` por digest, `EXPOSE 8080`, `ENV API_UPSTREAM=http://api:3000` (padrão com esquema, troca por ambiente). Base do build `node:24-slim` por digest. Os dois digests batem com a medida do assistente.
- **HEALTHCHECK.** `wget` do busybox em `http://127.0.0.1:8080/`, só o próprio nginx, não `/health` (que faz proxy para a API): segue a seção 2 e não mistura as camadas.
- **Segredo.** O `RUN --mount=type=secret,id=npmrc` do install não mudou; nada de `ARG`/`ENV` com token. `.dockerignore` acrescenta `.githooks`, `.gitleaksignore` e `**/*.md`, e mantém `.npmrc` no contexto (seção 4). Nenhum arquivo `.md` é importado pelo build do `web` (`git grep` sem `import ... .md` nem `?raw`), então o `**/*.md` não quebra o build.
- **Porta 80 para 8080 sem quebra hoje.** Os compose do back-end (`docker-compose.prod.yml:95-96`, `docker-compose.homolog.yml:77-79`) constroem o `docker/web/Dockerfile` do próprio back-end, ainda na 80; esta imagem nova não é usada por eles. A troca de porta do lado do contêiner fica para quando o back-end passar a usar a imagem do front, e o parecer de devops já avisa.
- **Regras invioláveis.** Nada de cálculo, dado de pessoa nem fonte no diff; mudança só de empacotamento.

## Achados

- A1 (recomendado) docs/devops/110-front-lote5.md:6 · parecer de devops com `commit: ca063160` e a lacuna de digest (`:22-24`), já fechada no commit (os dois `FROM` por digest). Revalidação curta do devops no `661b7bb6`.
- A2 (recomendado) docker/web/Dockerfile:25 · o `wget -qO- ... >/dev/null` baixa o `index.html` inteiro a cada 30 s; `wget -q --spider http://127.0.0.1:8080/` confere o mesmo sem corpo. Ganho pequeno, não bloqueia.
- A3 (recomendado) docs/security/110-front-raiz.md:29 · o parecer de segurança cita `nginx.conf` e as linhas `:16-19` do Dockerfile, que mudaram. Atualização do `security-engineer`, já apontada no parecer de devops (risco 3).

## Pendente

- `pendente:` prova da imagem (seção 6 do desenho, itens 1 a 4, e o `trivy image` do parecer de devops): build com o segredo, `id -u` diferente de 0, `Health.Status=healthy`, `/` 200, proxy de `/api/` e `/health` com o `Host` original, `$host` literal no `default.conf` gerado e troca de `API_UPSTREAM`. Hoje não há job de imagem no `.gitlab-ci.yml` do front nem BuildKit no WSL; nada disso foi executado. A aprovação é do código; a prova da imagem é condição de release, no pipeline.
- `pendente:` portas no lado do contêiner (`:80` para `:8080`) nos compose do back-end, no proxy reverso da empresa e no `Service`/probes do Kubernetes, no dia em que a imagem do front substituir o `docker/web/` do back-end (P-110-3).

## Pode seguir?

Sim. Aprovado no `661b7bb6`: o diff segue o desenho e não tem defeito provado. Os achados são recomendados e as pendências ficam para o pipeline da imagem.
