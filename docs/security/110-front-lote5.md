---
tipo: revisao-seguranca
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-front-lote5
commit: 661b7bb6696044a16a1586009286c37f29ab12f9
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-18
---
# Review de segurança: lote 5 do front, imagem (pedido 110, E2.78)

Intervalo lido (só leitura): `ca063160..661b7bb6` no repositório do front (5 arquivos). Desenho: `docs/devops/110-lote5-imagem.md` (repositório do back-end), seções 2 a 4 e 6. Medida do assistente: `fila408-ASSISTENTE-front-lote5.txt` (digests por `docker pull`; imagem não construída, sem BuildKit no WSL).

## Gatilhos
Gatilhos: imagem de contêiner (base, usuário, digest), segredo de build (token do registro npm), proxy reverso que repassa `Host` à validação de Host/Origin da aba Apontamento (ADR 0020 rev. 4 R4-5, P-110-27).

## Achados
- A1 (recomendado) docker/web/Dockerfile:15 · Imagem nunca construída: não root, ausência de token nas camadas (`docker history` e busca do host do registro) e `$host` literal no `default.conf` gerado não têm prova executada. Exigir os itens 1 a 3 do job de imagem do desenho no CI do MR do front.
- A2 (recomendado) docker/web/Dockerfile:18 · Digest fixo sem atualizador automático no GitLab (sem Dependabot/Renovate): a base para de receber correções de segurança. Definir cadência de renovação (ou Renovate) e `trivy image` no pipeline do front.
- A3 (recomendado) docker/web/default.conf.template:7 · `Host $host` só vale se o Ingress/proxy repassar o Host original. Se reescrever para o nome do Service, a aba dá 421; não pôr nome interno em `APONTAMENTO_HOSTS` para contornar (alarga a lista da P-110-27).
- A4 (recomendado) docker/web/Dockerfile:21 · Com `readOnlyRootFilesystem` no Kubernetes o envsubst da imagem pula o template e o nginx sobe com o `default.conf` da base (sem `/api/`, sem `try_files`). Falha fechada, mas silenciosa: montar `emptyDir` em `/etc/nginx/conf.d` e `/tmp`.

## Sondas

## Detalhe dos achados
**Conferido sem achado (evidência):**
- Sem root: `docker/web/Dockerfile:18` troca `nginx:alpine` (root, porta 80) por `nginxinc/nginx-unprivileged:alpine` fixada por digest; `listen 8080` (`default.conf.template:4`) e `EXPOSE 8080` (`:23`) coerentes com a porta não privilegiada.
- Digest das bases: as duas `FROM` (`:6` e `:18`) com `@sha256:`, valores iguais aos da medida do assistente (`docker pull` + `RepoDigests`). Não reconferi o digest contra o registro (sem rede/docker, por restrição do brief); a prova fica no build do CI (A1).
- Segredo de build: inalterado em relação ao parecer anterior. Token só por `RUN --mount=type=secret,id=npmrc` (`:15`), sem `ARG`/`ENV` de credencial; o estágio final copia só o template (`:21`) e `web/dist` (`:22`); `.npmrc` versionado (`.npmrc:1`) só mapeia o escopo `@metricas-dspd` para o projeto 893, sem token; continua no contexto, como o desenho (seção 4) pede.
- `.dockerignore:13-15`: acrescenta `.githooks`, `.gitleaksignore` e `**/*.md`; mantém `.env`, `.env.*` (`:6-8`), `.git`, `docs`, `.claude`. O build do `web` não lê `.md` (as ocorrências em `web/src` e `web/vite.config.ts` são comentários).
- Template e envsubst: `API_UPSTREAM` tem padrão na imagem (`:20`) e vem do operador (environment/ConfigMap), não de requisição; sem caminho de injeção por usuário. O script de envsubst da imagem só troca variáveis definidas no ambiente, então `$host`, `$request_id` e `$uri` ficam literais (prova no CI, A1). `proxy_pass` sem URI preserva o caminho `/api/...` como antes.
- `Host` repassado (P-110-27): `default.conf.template:7` mantém `proxy_set_header Host $host` em `/api/`, igual ao `nginx.conf` removido. A API compara o nome do `Host` (sem porta) e do `Origin` contra lista fechada e exata (`server/src/modulos/apontamento/hosts.ts:29-35`, develop `acb62951`), e o hook da aba recusa com 421 antes de tudo (`server/src/modulos/apontamento/rotas.ts:59-63`). Um ataque de DNS rebinding chega com `Host` do nome do atacante e é recusado; o nginx não injeta nem fixa nome aceito. `APONTAMENTO_HOSTS` (E2.73) ainda não está na develop `acb62951`: o lado do front não depende dele e não muda quando entrar.
- `HEALTHCHECK` (`:25`) bate só no próprio nginx em `127.0.0.1:8080/`, sem proxy para a API nem dado sensível.
- `location /health` sem `Host` explícito: o nginx envia o nome do upstream; a rota não está sob a validação da aba. Sem impacto.

**A1** · severidade baixa (o texto estático está correto; falta a execução). Caminho: um erro de build (ex.: segredo montado em lugar que fica em camada, envsubst trocando `$host` por vazio) só apareceria em produção; `$host` vazio faria a aba dar 421 (falha fechada). Correção mínima: no job de imagem do front, `docker build --secret id=npmrc`, `docker history` + busca do host `gitdev02` no sistema de arquivos da imagem, `docker run --rm <imagem> id -u` ≠ 0, `grep '\$host' /etc/nginx/conf.d/default.conf` e `curl -H 'Host: x.hml'` chegando à API com o Host original. Esforço P. Dono: `devops-engineer` (pipeline em `devops/pipelines`, DevOps da Unifique).

**A2** · severidade baixa. Caminho: CVE publicada em `nginx`/`alpine` ou `node` fica na imagem enquanto ninguém renova o digest. Correção mínima: cadência registrada na ficha (`docs/devops/110-front-lote5.md`) ou Renovate no GitLab, e `trivy image` com achado crítico bloqueando. Esforço P. Dono: `devops-engineer`.

**A3** · informativa/baixa. Caminho: não é vulnerabilidade do lote; é o risco de alguém alargar `APONTAMENTO_HOSTS` com o nome interno do Service se o Ingress reescrever `Host`. Correção mínima: registrar na ficha do DevOps que o Ingress não usa `upstream-vhost`/reescrita de Host para o web. Esforço P. Dono: `devops-engineer`.

**A4** · informativa. Caminho: nenhum de ataque; é configuração errada silenciosa no Kubernetes. Correção mínima: nota na ficha com os volumes graváveis exigidos (`/etc/nginx/conf.d`, `/tmp`). Esforço P. Dono: `devops-engineer`.

**`docs/security/110-front-raiz.md:29`:** não precisa de nota. O parecer está preso ao commit `0679f037` e descreve aquele commit corretamente (`nginx.conf`, `:16-19`); editar mudaria um parecer já emitido. Este parecer substitui a parte da imagem a partir de `661b7bb6`. A observação informativa da linha 29 (o exemplo `:4` monta o `~/.npmrc` inteiro) continua válida, porque `Dockerfile:4` não mudou.

## Riscos aceitos e ferramentas
Nenhum risco aceito. Ferramentas no PATH: `gitleaks`, `osv-scanner`, `trivy` e `hadolint` não usados (ausentes ou fora do brief; não instalados); sem `docker` nem `pnpm` (restrição do brief). Suíte: não rodada aqui; medida do assistente cita `pnpm run pronto` do front rc 0; não há MR, então o CI do MR é quem prova (itens de A1). Aprovação vale para o texto do commit `661b7bb6`; build e smoke ficam no CI do MR.
