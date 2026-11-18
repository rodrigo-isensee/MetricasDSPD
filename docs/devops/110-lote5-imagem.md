# Desenho do lote 5 (imagem): pedido 110, E2.37

Só leitura e desenho; nada implementado, nenhum docker ou pnpm rodado, sem commit. Base: `origin/develop` (git show), `docs/devops/110-plano.md` dimensão 2, a worktree `110-l3` (passo 2 da divisão: `docs/architecture/110-prova-passo2-pacotes.md`, `packages/empacotar.mjs`), a worktree `110-l5-apm` (partida do APM), a worktree `110-l4-worker` (worker fora da produção) e a worktree `front` (repositório `metricas-dspd-frontend`). Decisões do dono que valem aqui: P-110-17 (chamado aberto com o servidor em `tsx` como pendência; o compilar corre em paralelo), P-110-1 e P-110-11 (VM provisória agora, Kubernetes depois), P-110-3 (front em repositório próprio), P-110-13 (homologação na VM), P-110-23 (2 réplicas de api e web). Custo de dinheiro: zero em tudo (`R-CUSTO`); só código e texto do time.

## Correção ao plano (item 5 do plano, `.dockerignore`)

O plano dizia "não verifiquei se já está". Verificado em `origin/develop:.dockerignore`: já exclui `.env`, `.env.*` (com `!.env.example`), `.git`, `docs/*` (com `!docs/architecture/fontes`), `e2e/test-results`, `e2e/playwright-report`, `.claude`, `node_modules`, `dist`, `coverage`. O que falta é pouco (seção 4).

## 1. Compilar o server para JS ou manter `tsx`

### O que já está provado e o que não está

Provado pelo passo 2 (worktree `110-l3`, ainda sem merge; a prova cobre só os três pacotes):
- `tsc` com emit e `packages/empacotar.mjs` (40 linhas, sem dependência nova, só reescreve `./x` para `./x.js` e `./pasta` para `./pasta/index.js`) gera `dist/` carregável em Node ESM puro para `contratos`, `metricas` (sem `coletor`) e `mock`; estrutura de arquivos 1 para 1, sem duplicar módulo.
- A escolha de `tsc` em vez de `tsup`/esbuild foi justificada ali: esbuild é dependência nova (ADR 0034 item 3, `security-engineer`) e exige `splitting` para não duplicar módulos.
- O roteiro do passo 2 declara a decisão do servidor "não afetada": o server segue no fonte por `workspace:*`.

Medido agora no `origin/develop` (grep, sem executar):
- O server tem 537 imports relativos fora de teste, **todos com extensão `.js`** (nenhum `.ts`, nenhum sem extensão), e a pasta `server/migrations` tem 0 import relativo sem extensão. Ou seja, diferente dos pacotes, o código do server já é "Node-correto": o `tsc` emite sem precisar do `empacotar.mjs`. Este é o dado que torna o compilar barato.
- `import.meta.url` relativo a `docs/architecture/fontes` e a `server/migrations` aparece em cerca de 17 arquivos (`entradas/*.ts`, `modulos/businessmap/conferencia.ts`, `dicionario.ts`, `dominio-businessmap.ts`, `plataforma/db/migrar.ts:8`). Todos contam níveis a partir de `server/src/...`. Se o `outDir` for `server/dist` com `rootDir` `server/src` (dist no lugar de src, mesma profundidade), **nenhum caminho muda**. Se o emit incluir `migrations` e `src` num mesmo `rootDir` (dist/src e dist/migrations), a profundidade muda e quebra tudo. Regra do desenho: `rootDir: src`, `outDir: dist`.
- As migrações (43 arquivos em `server/migrations`) são `.ts` carregadas por `node-pg-migrate` a partir de `DIR_MIGRACOES`. Compilado, precisam virar `.js` em `server/dist-migrations` (ou equivalente), apontado por `DIR_MIGRACOES`, e `checksums.json` e os `.sql` que houver precisam ser copiados. É o único caminho que muda de lugar.

Da partida do APM (worktree `110-l5-apm`, parecer de devops aprovado, `1a01ae22`):
- `apm-partida.ts` já importa `../plataforma/apm.js` (com `.js`) e registra o loader do agente por `register('elastic-apm-node/loader.mjs', import.meta.url)` dentro de um `--import`. Compilado vira `node --import ./dist/entradas/apm-partida.js dist/entradas/api.js`: o `--import tsx` some, o resto é igual. O loader do agente só precisa estar registrado antes de `pg`/`fastify` e depende do pacote em `node_modules`, não do `tsx`. Sem a URL do APM nada carrega.
- O `.env` na raiz que `apm-partida.ts` tenta ler (`process.loadEnvFile`, relativo a `../../../`) continua válido pela regra do `rootDir` acima (e na imagem ele não existe, o `catch` cobre).

### O que NÃO está provado (o risco real)

1. **Os pacotes dentro da imagem.** O server importa `@metricas-dspd/{contratos,metricas,mock}` e `@metricas-dspd/metricas/coletor` (3 usos em `server/src`). No monorepo o `exports` de topo aponta para `src/*.ts`, que o Node puro não carrega (extensão ausente nos pacotes). O build dos pacotes do passo 2 gera `dist` só para a publicação e **exclui `src/coletor`** de propósito (ADR 0020: o coletor não sai no pacote). Logo a imagem do server não pode consumir o `dist` publicável como está: precisa de uma segunda configuração de build, só da imagem, que emita também o `coletor` e exponha `./coletor` (por exemplo `tsconfig.build.imagem.json` e `exports` de imagem trocados no estágio de build, sem tocar o `package.json` versionado), ou outro caminho (`pnpm deploy`, que usa o que o pnpm empacota e precisa ser conferido por prova se aplica `publishConfig.exports`). Isto o passo 2 não provou.
2. O `tsc` do server: `noEmit` e `allowImportingTsExtensions` hoje no `tsconfig.json`; o build precisa de tsconfig próprio (`noEmit: false`, sem `allowImportingTsExtensions`, `exclude` de `tests`). Risco conhecido do passo 2: `TS2742` e `TS6059`, que se corrigem anotando o tipo, não trocando a ferramenta.
3. `esbuild` direto (bundle por entrada) **não** serve: o bundle coloca o código no arquivo da entrada e os 17 `new URL('../../../...', import.meta.url)` passam a resolver a partir de `dist/entradas`, errando o caminho. É mais uma razão para ficar com `tsc` (estrutura 1 para 1), como o passo 2 já decidiu.
4. `server/package.json` tem 30 scripts `tsx` (`bm:*`, `ac:*`, `db:*`); eles ficam em `tsx` para desenvolvimento e operação local. A imagem só precisa das entradas que roda: `api`, `worker` (só homologação e dev depois do lote do worker), `vm-preparar`/`migrar`, `coleta-businessmap`, `coleta` (Acelerato) e os `ref-sync-*` e `reprojetar-*` que o `vm-preparar` encadeia. Antes de prometer, o `node-backend` lista as entradas que o `vm-preparar` e os jobs chamam (`docs/devops/110-crons-coleta.md`).
5. `tsx` sai de `dependencies` do server só se nenhuma entrada de produção o chamar; se algum job ainda usar `tsx`, ele fica e a pendência continua (ver opção A).

### Opções, custo e risco

| Opção | O que é | Custo (time) | Risco | Observação |
|---|---|---|---|---|
| A. Manter `tsx` como ⚠️ | Dockerfile como está, mais o `--import` do APM e o `HEALTHCHECK` | Zero a mais; já é o que o chamado leva (P-110-17) | Baixo para o deploy; o dono assume ⚠️ na ficha (referência Node: TS executado em runtime, mais memória e partida lenta, `esbuild` binário na imagem) | Não bloqueia nada |
| B. `tsc` com emit (recomendada) | Estágio de build com `tsc -p server/tsconfig.build.json` (`rootDir src`, `outDir dist`), migrações compiladas, pacotes com a configuração de build da imagem; imagem final só com `dist`, `node_modules` de produção, `migrations` compiladas e `docs/architecture/fontes` | 1 lote médio, sem dependência nova (`tsc` já é do projeto, ao contrário de `tsup`/esbuild que exigiriam `security-engineer`, ADR 0034 item 3); ajuste de ADR 0014 (que cita `tsx`) | Médio, concentrado nos itens 1 e 2 acima; a suíte do server segue em `tsx` (nada muda no `pnpm run pronto`) e a prova nova é o smoke da imagem | Elimina o `--import tsx`, reduz imagem e tempo de partida; deixa de ser ⚠️ |
| C. Bundle por entrada (esbuild/tsup) | Um arquivo por entrada | Dependência nova e aprovação de segurança | Alto: quebra os caminhos de `import.meta.url` (item 3); descartada | Só voltaria se a ADR 0034 mudasse |

**Recomendação: B, em dois passos, com A como rede de segurança.** O chamado sai agora com A (já decidido, P-110-17). O lote 5a entrega a parte que vale para A e B (`HEALTHCHECK`, front, `.dockerignore`, digest); o lote 5b entrega o compilar e só troca o `CMD` depois que o smoke da imagem compilada passa no CI. Se o item 1 do risco não fechar em uma volta, a imagem continua em A sem prejuízo e a pendência fica declarada.

## 2. HEALTHCHECK nas imagens do server e do web

Já existe `/health/live` (não toca o banco) e `/health/ready` (consulta o banco, 503 se cair) em `server/src/plataforma/saude.ts`. O `docker-compose.prod.yml` e o de homologação já declaram `healthcheck` da `api` com `/health/ready`, com `start_period: 5s`.

Server (`server/Dockerfile`):
- `HEALTHCHECK` no Dockerfile com `node -e "fetch('http://127.0.0.1:3000/health/live')..."` (a imagem `node:slim` não tem `curl`; `wget` também não). **`live`, não `ready`**, na imagem: banco indisponível não deve marcar o contêiner como doente e disparar reinício em laço; o `ready` continua no `healthcheck` da `api` do Compose, que é o que o `depends_on: service_healthy` do `web` usa.
- **Risco certo:** a imagem é única para api, worker, migrate e coleta. Um `HEALTHCHECK` no Dockerfile vale para todos os papéis e, nos que não escutam a 3000 (worker, `vm-preparar`, `coleta`), ficariam `unhealthy`. Correção no mesmo lote: `healthcheck: { disable: true }` nos serviços `migrate`, `worker`, `coleta` dos três compose (ou `HEALTHCHECK NONE` por serviço). Para os que terminam (`migrate`, `coleta`) isso é só higiene; para o `worker` de homologação evita um falso `unhealthy`.
- No Kubernetes `HEALTHCHECK` é ignorado: ali valem as probes do manifesto (liveness `/health/live`, readiness `/health/ready`), que são do DevOps da Unifique. O desenho entrega a rota e o comando para eles usarem (GR01: nenhum manifesto aqui).

Web (`metricas-dspd-frontend`, `docker/web/Dockerfile`):
- `HEALTHCHECK` com `wget -qO- http://127.0.0.1:8080/` (busybox `wget` existe na `nginx:alpine` e na `nginx-unprivileged`), conferindo só o próprio nginx. Não usar `/health`: o `location /health` do `nginx.conf` faz proxy para a API, e o web ficaria `unhealthy` quando a API cai, o que mistura as duas camadas e quebra o `depends_on` do Compose.
- Mesma observação do Kubernetes: a probe de readiness do web é do DevOps (`/`).

## 3. nginx com upstream por variável e front sem root

Estado hoje (nos dois repositórios, idêntico): `nginx:alpine` como root, escutando na 80, `proxy_pass http://api:3000;` fixo (nome de serviço do Compose) em `/api/` e `/health`, e `proxy_set_header Host $host` (ADR 0020 rev. 4, exigência da aba Apontamento; não pode sair).

O front agora mora em `metricas-dspd-frontend` (worktree `front`), com `docker/web/Dockerfile` e `docker/web/nginx.conf` próprios; o `server/Dockerfile` e os compose ficam no repositório do back-end. O lote 5 do front é, portanto, **um lote por repositório** (seção 6). No repositório do back-end, `docker/web/` sai quando o front sair (P-110-3); até lá não se mexe nele para não divergir.

Desenho do front:
1. `docker/web/nginx.conf` passa a `docker/web/default.conf.template` e a imagem final copia para `/etc/nginx/templates/`. A imagem oficial roda `envsubst` na partida e escreve `/etc/nginx/conf.d/default.conf`. A variável é `API_UPSTREAM` (valor completo com esquema, `http://api:3000` por padrão na própria imagem, `ENV API_UPSTREAM=http://api:3000`), usada como `proxy_pass ${API_UPSTREAM};`. Mesma forma de hoje (sem URI no `proxy_pass`, então o caminho `/api/...` segue inteiro).
2. Armadilha 1: o `envsubst` da imagem só substitui as variáveis **definidas no ambiente**, então `$host`, `$request_id` e `$uri` do nginx ficam intactos. Conferir no smoke que o `default.conf` gerado ainda contém `$host` literal.
3. Armadilha 2: com o `proxy_pass` literal (a variável é trocada antes do nginx subir, não é variável do nginx), o nome é resolvido uma vez na partida. Se o host da API não resolve, o nginx não sobe; no Compose o `depends_on: service_healthy` cobre; no Kubernetes o `Service` resolve por DNS antes do pod do web quando o DevOps ordenar, e um pod que cai e reinicia é o comportamento aceitável (readiness). Não usar `resolver` com variável do nginx agora (mudaria o comportamento de cache de DNS e não é pedido).
4. Mesmo `API_UPSTREAM` serve às 2 réplicas de web (P-110-23) e aos dois ambientes (homologação e produção); a diferença entre eles é só o valor, por configuração (paridade).
5. Sem root: trocar a base por `nginxinc/nginx-unprivileged` (escuta na **8080**, usuário `nginx` sem privilégio, `/etc/nginx/conf.d` e o diretório de cache graváveis por ele, o `envsubst` roda sem root) fixada por digest. Consequências: `EXPOSE 8080`; o Compose do back-end (`ports: ["127.0.0.1:${WEB_PORT:-8080}:80"]`, homologação `18080:80`) passa para `:8080` no lado do contêiner; o `HEALTHCHECK` e qualquer smoke usam a 8080. O proxy reverso da empresa e o Service do Kubernetes apontam para 8080 (informar o DevOps na ficha; é mudança de porta do contêiner, não da publicada).
6. `Host`: continua `$host` (sem porta). Com o web atrás de Ingress, o `Host` que a API vê é o do Ingress; é o que a ADR 0020 rev. 4 espera (hostnames `metricasdspd.prod`/`.hml`, P-110-15 corrigida).
7. Build: o estágio de build do front usa `--mount=type=secret,id=npmrc` para o registry do GitDev (já no Dockerfile da worktree); não muda. A base `node:24-slim` do build e a final por digest.

## 4. `.dockerignore`

Back-end: já cobre `.env*`, `.git`, `docs/*` (menos `docs/architecture/fontes`), `e2e/*` de relatório, `.claude`. Acrescentar: `e2e` inteiro (o server não usa; hoje só os relatórios ficam fora), `web` (o contexto do server não precisa do front; sai do repositório de qualquer modo), `deploy` e `tools` se o `COPY` do build não os usa (conferir no `COPY . .` do estágio de dependências antes de excluir), `*.md` na raiz, `.github`, `.githooks`, `**/*.log`. Evitar `COPY . .` no estágio de build do server: copiar só `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `packages/`, `server/` e `docs/architecture/fontes`, o que melhora o cache e reduz o que um segredo esquecido poderia alcançar.

Front: o `.dockerignore` da worktree já cobre `.env*`, `.git`, `docs`, `e2e/test-results`, `e2e/playwright-report`, `.claude`. Acrescentar `.githooks`, `.gitleaksignore`, `**/*.md`, `.npmrc` **não** (o build precisa do `.npmrc` sem token; o token vem do segredo de build, nunca do arquivo, e conferir que o `.npmrc` versionado não traz token).

## 5. O que muda nos compose da VM provisória e o que fica para o Kubernetes

VM provisória (P-110-11 e P-110-13): produção (`docker-compose.prod.yml`) e homologação (`docker-compose.homolog.yml`, outro projeto, outra porta, outro banco). Nos dois, no back-end:

- `command`/`entrypoint` de `migrate`, `api` (via `CMD`) e `coleta`: opção A mantém `node --import tsx ...` e acrescenta o `--import ./src/entradas/apm-partida.ts` da worktree `110-l5-apm`; opção B troca para `node --import ./dist/entradas/apm-partida.js dist/entradas/api.js` e equivalentes (`dist/entradas/vm-preparar.js`, `dist/entradas/coleta-businessmap.js`). A mudança dos `command` entra no mesmo lote do Dockerfile, nunca separada (o Compose e a imagem andam juntos, senão o `command` aponta para um arquivo que a imagem não tem).
- **Sem serviço `worker` em produção** (lote do worker, worktree `110-l4-worker`: o bloco `worker` sai do `docker-compose.prod.yml` e cada job de coleta do BusinessMap drena a outbox da fonte ao terminar). O worker continua em `docker-compose.yml` (desenvolvimento) e `docker-compose.homolog.yml`. Consequência para o lote 5: o `--import` do APM e o `healthcheck: disable` do worker só valem no compose de homologação e no de desenvolvimento; no de produção só existem `migrate`, `api`, `coleta` e `web`. A resolução do conflito já registrada no parecer do APM (aceitar a remoção do `worker`) vale; **ordem: worker primeiro, APM depois, lote 5 por último**, para o lote 5 partir de um compose de produção estável.
- `web`: porta do contêiner passa a 8080 (seção 3); `API_UPSTREAM` no `environment` do `web` (`http://api:3000` na VM); o `healthcheck` da imagem substitui o que o Compose não declara hoje no `web`; o `depends_on: api` com `service_healthy` permanece.
- `migrate`, `coleta` (e `worker` onde existir): `healthcheck: { disable: true }` (seção 2).
- APM (parecer da worktree, A1): `api`, e `worker` de homologação, não recebem `ELASTIC_APM_*` hoje; incluir no `environment` com `${VAR:-}` e, havendo CA própria, o PEM em volume só leitura. Item do lote do APM, não deste; citado para não ficar duplicado.
- `build:` continua no Compose da VM (a VM constrói a imagem). O digest da base entra no Dockerfile, não no Compose.
- A confirmação manual de backup (`DSPD_BACKUP_CONFIRMADO`) permanece só na VM (P-110-12).

Fica para o Kubernetes (DevOps da Unifique; GR01, sem manifesto aqui): probes (liveness em `/health/live`, readiness em `/health/ready` para a API e em `/` para o web), `Service` e Ingress apontando para as portas 3000 (api) e 8080 (web), `API_UPSTREAM` por `ConfigMap`, réplicas (2 de api e 2 de web, P-110-23), jobs de coleta sem réplica, migração por job a cada versão (P-110-12), `securityContext` (somente leitura do sistema de arquivos e `runAsNonRoot`, que a imagem já permite: server com `USER node`, web não root após este lote; no front o nginx-unprivileged precisa de `emptyDir` em `/tmp` se o DevOps ligar `readOnlyRootFilesystem`), segredos pelo cofre, TLS e hostnames. O time entrega a imagem e a documentação do contrato (portas, variáveis, comandos, rotas de saúde); o resto é deles.

## 6. Ordem, lotes e o que o CI deve provar

### Ordem dos arquivos

Dependências entre lotes abertos (para não conflitar): o lote do worker (E2.22) e o do APM (E2.24) mexem em `docker-compose.prod.yml`; o passo 2 da divisão mexe nos `package.json` dos pacotes. O lote 5 vem **depois** dos três.

Back-end (`metricas-dspd`), **lote 5a** (vale com A e com B; baixo risco):
1. `server/Dockerfile`: digest na base, `ENV NODE_ENV=production`, `HEALTHCHECK` (`live`), `COPY` seletivo no lugar de `COPY . .`.
2. `.dockerignore`.
3. `docker-compose.prod.yml` e `docker-compose.homolog.yml` (e o de desenvolvimento só se tiver `healthcheck` herdado): `healthcheck: disable` em `migrate`, `worker`, `coleta`.
4. Parecer de devops em `docs/devops/` (meu) e code review.

Front (`metricas-dspd-frontend`), **lote 5 do front** (independente do back, pode andar em paralelo ao 5a):
1. `docker/web/default.conf.template` (substitui `nginx.conf`) com `API_UPSTREAM`.
2. `docker/web/Dockerfile`: `nginx-unprivileged` por digest, `ENV API_UPSTREAM`, `EXPOSE 8080`, `HEALTHCHECK`; base do build por digest.
3. `.dockerignore`.
4. Parecer de devops no repositório do front.

Back-end, **lote 5b** (só se o dono quiser sair do ⚠️; depois do smoke do 5a verde):
1. `server/tsconfig.build.json` e a configuração de build dos pacotes para a imagem (com `coletor`), migrações compiladas, `DIR_MIGRACOES` na imagem, ajuste de `server/package.json` (script `build`) e `.gitignore` do `dist`.
2. `server/Dockerfile`: estágio de build com `tsc`, imagem final só com `dist` e dependências de produção, `CMD` sem `tsx`.
3. Compose de produção e homologação: `command`/`entrypoint` novos (seção 5), no mesmo commit do Dockerfile.
4. ADR 0014 revisada (o `software-architect`), com a nota de que `tsx` continua só em desenvolvimento e na suíte.
5. Parecer de devops e `security-engineer` só se entrar dependência nova (não entra: `tsc` já existe).

Total: 2 lotes no back-end (5a e 5b) e 1 no front. A dependência do 5b é a prova de que os pacotes empacotados com `coletor` funcionam na imagem (risco 1 da seção 1); recomenda-se uma branch descartável de prova antes do 5b, com o smoke abaixo.

### O que o CI deve provar (job de imagem, no CI do repositório, nunca localmente)

Back-end:
1. `docker build -f server/Dockerfile` sem erro e a imagem roda como usuário não root (`docker run --rm <imagem> id -u` diferente de 0).
2. Subir `api` com um Postgres de serviço do job e as variáveis fictícias; `GET /health/live` 200 e `/health/ready` 200; `docker inspect` com `Health.Status=healthy` em até 60 s.
3. Subir o worker (homologação) e `vm-preparar` na mesma imagem e conferir que terminam como o esperado e que **não** ficam `unhealthy` (prova do `healthcheck: disable`).
4. Opção B, além do acima: `node dist/entradas/api.js` sobe sem `tsx` instalado (`pnpm ls tsx` na imagem final vazio quando for removido), a migração roda a partir de `dist-migrations` e aplica as 43 migrações em banco vazio, e uma coleta de teste lê `docs/architecture/fontes/*` (prova dos caminhos relativos).
5. APM: sem `ELASTIC_APM_*` nenhuma linha do agente e `/health/live` ok; com a URL e sem `SERVICE_NAME`, falha com a mensagem (já descrito no parecer do APM).
6. `docker compose -f docker-compose.prod.yml config` e `-f docker-compose.homolog.yml config` com variáveis fictícias, rc 0.
7. `osv-scanner`/`pnpm audit` e `trivy image` (gratuitos) sobre a imagem; achado crítico bloqueia.

Front:
1. `docker build` com o segredo de build (`--secret id=npmrc`), sem token na imagem (`docker history` e busca do host do registry no conteúdo).
2. Imagem como usuário não root, escuta na 8080, `Health.Status=healthy`.
3. Subir com `API_UPSTREAM` apontando para uma API de teste (a imagem da API do registry do GitDev, P-110-7) e conferir: `/` 200 (SPA), `/api/health/ready` chega na API, `/health` chega na API, e o `Host` recebido pela API é o original (`curl -H 'Host: x.hml'` e conferência no log da API ou num eco); `grep '\$host' /etc/nginx/conf.d/default.conf` dentro da imagem (envsubst não destruiu as variáveis do nginx).
4. Trocar `API_UPSTREAM` e reiniciar: o proxy segue o valor novo (prova da variável).

Lacunas desta passada: sem `docker`, `pnpm` nem `actionlint`; o digest das bases não foi obtido (precisa de `docker buildx imagetools inspect` no CI ou do Dependabot de `docker`; não inventei valor); o conteúdo de `pnpm deploy` com `publishConfig.exports` e a resolução do `coletor` na imagem ficam sem prova até a branch descartável; o Kubernetes não foi lido (DevOps da Unifique).
