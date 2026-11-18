# Divisão do monorepo em dois projetos no GitDev (pedido 110, E2.2)

Estado: **proposta** (nada movido, nada commitado). Data: 2026-11-18. Autor: software-architect.
Origem: DECISÃO DO DONO de 2026-11-18 09:56 no pedido 110 ("esse que te passei vai ser de back end, vou te passar um para front porque o padrao pede separado"). Destinos: `protheus/metricas-dspd` (back-end, já recebeu o monorepo inteiro) e `protheus/metricas-dspd-frontend` (front-end, link a caminho).
Relacionados: `docs/devops/110-plano.md` (E2.1), ADR 0002, 0003, 0007, 0010, 0011, 0018, 0030.

**Base da leitura e limite.** Li a árvore de trabalho da branch `docs/jarvis-2026-10-23` (base `ae009a75`). Ela não tem `deploy/`, `docker-compose.prod.yml`, `vm-preparar.ts` nem as entradas de coleta que o plano E2.1 cita a partir da `origin/develop`; essas peças estão classificadas abaixo pela evidência do E2.1. Não executei `git ls-tree origin/develop` nem `forge-check` (sem shell nesta sessão). **Antes do passo 3 da ordem, o `tech-lead` roda `git ls-tree -r --name-only origin/develop | cut -d/ -f1-2 | sort -u` e confere cada pasta contra a tabela da seção 1**; pasta fora da tabela volta para cá.

Constituição: `docs/constituicao.md` não existe; conferido contra as regras invioláveis do `CLAUDE.md` (seção 2 e 8).

---

## 0. Fato que decide quase tudo

Pela ADR 0030, a web de uso diário (`VITE_FONTE=api`) **não calcula nada**: mostra o DTO da API ou "Sem dado real". `@metricas-dspd/metricas` e `@metricas-dspd/mock` só entram no front no modo mock (testes Vitest, E2E `@mock`, homologação local, paridade do núcleo do Worker), por `import()` dinâmico em `web/src/data/mock/**` (6 arquivos, todos de teste ou do núcleo mock). O que o front usa em produção é `@metricas-dspd/contratos` (138 arquivos de `web/src` importam; schemas zod, `META_*`, `METRICAS_ORIGEM_REAL`).

Consequência: o único cálculo de produção roda no back-end. A divisão não cria um segundo calculador; o risco à regra "todo cálculo passa pela biblioteca única" fica restrito a **versões diferentes da mesma biblioteca** entre o modo mock do front e a API.

## 1. O que vai para cada lado

| Hoje (monorepo) | Vai para | Observação |
|---|---|---|
| `server/` | back-end | inteiro, inclusive `server/Dockerfile` e a exportação `./eventos` |
| `packages/contratos`, `packages/metricas`, `packages/mock` | back-end (dono e fonte) | publicados (seção 2); o front consome a versão publicada |
| `web/` | front-end | inteiro, inclusive `web/scripts/size.mjs` e `sem-mock.mjs` (G1 da ADR 0030) |
| `e2e/` | front-end | testa pela UI (ADR 0002); ver seção 4. Exceção: `e2e/scripts/verificar-fronteiras.mjs` e `hash-base-mock.mjs` |
| `e2e/scripts/verificar-fronteiras.mjs` | back-end **e** front-end | a parte BM × AC de `packages/metricas` e `packages/mock` fica no back-end; a regra "painel não calcula" (linha 65) fica no front |
| `e2e/scripts/hash-base-mock.mjs` | back-end (determinismo do gerador) e cópia no front (hash da base que o E2E usa) | os dois têm de dar o mesmo hash para a mesma versão de `mock` |
| `docker/web/` (`Dockerfile`, `nginx.conf`) | front-end | o contexto de build passa a ser a raiz do repositório do front (hoje `COPY . .` da raiz do monorepo) |
| `docker/postgres/`, `docker-compose.yml`, `docker-compose.prod.yml`, `deploy/` | back-end | banco, papéis, systemd (histórico, E2.1 dimensão 5) |
| `docker-compose.homolog.yml`, `tools/homolog` | back-end | passa a usar a imagem do front publicada em vez de construir `docker/web` (pergunta P6) |
| `tools/docs-contratos` | back-end | depende de `server`, `metricas`, `mock`, `contratos` |
| `tools/pesquisa` | back-end | carga em PostgreSQL; `server` a usa em teste |
| `tools/spec-check` | back-end | confere `docs/especificacao`, que fica no back-end |
| `scripts/` (`db*.sh`, `test-pg.sh`, `lib-pg.sh`, `com-api-mock.sh`, `db-restaurar-verificada.sh`, `dev.sh`) | back-end | `dev.sh` perde a parte do front; o front ganha seu `dev` (Vite) |
| `docs/` inteiro (briefing, proposta, ADRs, `architecture/`, `api/openapi.json`, `contratos/`, `qa/`, `reviews/`, `devops/`, `engineering/`, `especificacao/`) | back-end | fonte única da governança; o front não duplica ADR nem regra |
| `docs/ux/` | back-end | o UX é do produto, não do repositório; o front referencia por link |
| `docs/pedidos/`, `docs/briefs/`, `KANBAN.md` | back-end | um quadro e um registro de pedidos para o produto todo (pergunta P4) |
| `CLAUDE.md`, `.claude/settings.json`, `.forge/` | back-end (principal) e um par mínimo no front | o `CLAUDE.md` do front aponta para o do back-end e repete só as regras invioláveis que tocam a UI; sem `.claude/agents/` nem `.claude/skills/` nos dois (regra do `CLAUDE.md`) |
| `.githooks/pre-push` | os dois | mesmo hook (bloqueio da `main`) |
| `.github/` | back-end, como está | o E2.1 (dimensão 8, item 3) manda não editar agora; no GitDev não roda. O front não recebe `.github/` |
| raiz: `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `eslint.config.js`, `tsconfig.base.json`, `.prettierrc`, `.prettierignore`, `.dockerignore`, `.env*.example` | os dois, cada um com o seu | o back-end remove `web`/`e2e` do workspace; o front nasce com `web` e `e2e`; o `eslint.config.js` único se divide pelos blocos de cada lado (tabela de fronteiras da ADR 0002) |

Workspace do back-end depois da divisão: `packages/*`, `server`, `tools/*`. Workspace do front: `web`, `e2e`.

## 2. A biblioteca compartilhada

Consumidores depois da divisão: back-end (produção, seed, paridade D15, `docs-contratos`) e front (`contratos` em produção; `metricas` e `mock` só no modo mock e em teste).

| Opção | Biblioteca única? | Custo | Risco |
|---|---|---|---|
| **A. Pacote publicado no registry npm do GitDev** (recomendada) | sim: uma fonte (back-end), uma versão por publicação, o front fixa a versão | médio: build dos três pacotes para JS + `.d.ts`, `version`/`publishConfig`, job de publicação, `.npmrc` com token por variável | token de leitura no CI e na estação; o escopo `@metricas-dspd` pode não ser aceito pelo endpoint escolhido (a confirmar com o DevOps: o endpoint de instância do GitLab exige escopo igual ao grupo raiz, `@protheus`; os endpoints de projeto e de grupo, não) |
| B. Dependência git com tag (`git+https://…#v0.x&path:/packages/metricas`) | sim | baixo: sem publicação | o pnpm baixa o repositório inteiro do back-end a cada instalação; TS-fonte em `node_modules` (ver nota); mesmo token de leitura; pacotes com dependência entre si (`mock` → `metricas` → `contratos`) por git ficam frágeis |
| C. Cópia versionada no front (`vendor/`) | **não**: duas árvores do mesmo código, a do front editável | baixo agora, alto depois | divergência silenciosa; viola o espírito do T2.5 e da ADR 0011 D1. Só aceitável com checagem de soma contra a versão publicada, o que já é a opção A com mais passos |
| D. Submódulo git do back-end dentro do front | sim | médio | o workspace pnpm sobre submódulo, o `git archive` da homologação (ADR 0018 item 3) e os hooks não seguem submódulo; agentes esquecem `submodule update`. Descartada |

**Recomendação: A, com os três pacotes publicados juntos, na mesma versão (versão única por publicação).** O front declara `@metricas-dspd/contratos` como dependência e `@metricas-dspd/metricas` e `@metricas-dspd/mock` como `devDependencies` (o build de produção com `VITE_FONTE=api` não os inclui; a G1 da ADR 0030 continua provando isso). Com versão única, "mock do front" e "API" usam a mesma biblioteca sempre que o front fixar a mesma versão que a API em execução publica (seção 3).

Nota técnica que pesa contra B e a favor de compilar em A: hoje os pacotes exportam `.ts` (ADR 0011 D2). Em `node_modules`, o `tsc` do consumidor checa esse fonte com as opções do consumidor, e Vite/Vitest precisam transpilar dependência em TS. A ADR 0011 já previu a troca: "Pacote compilado ... revisitar se surgir consumidor fora do monorepo". **Esse fato aconteceu.** A viabilidade de emitir com o `tsconfig` atual (`allowImportingTsExtensions`, `moduleResolution: bundler`) é do `node-backend` confirmar; o E2.1 (dimensão 2, item 2) levanta a mesma dúvida para o servidor, e as duas decisões devem sair juntas (mesmo empacotador ou `tsc` com `rewriteRelativeImportExtensions`).

Dentro do back-end, `server` continua consumindo os pacotes por `workspace:*` (fonte), então a paridade D15 e a regra "SQL não calcula" não mudam.

## 3. Contrato da API entre os dois

- **Fonte do contrato:** os schemas zod de `@metricas-dspd/contratos` (ADR 0007, sem mudança). O front valida a resposta com a versão publicada que fixou.
- **OpenAPI:** continua gerado das rotas no back-end e versionado em `docs/api/openapi.json`, com o job que compara gerado × versionado (`openapi:verificar`). O arquivo passa a ir **dentro** do pacote `contratos` publicado (`@metricas-dspd/contratos/openapi.json`), copiado no build de publicação, para o front, o QA e o DevOps lerem o contrato da mesma versão. O caminho `../../../docs/api/openapi.json` em `server/src/entradas/openapi.ts:7` não muda (fica no back-end).
- **Compatibilidade (regras da ADR 0007, já vigentes):** prefixo `/api/v1`; campo novo opcional é compatível (resultados em `strip`); remover ou mudar tipo é incompatível e vai para `/api/v2` em paralelo; entrada `.strict()`.
- **Ordem de implantação (nova consequência da divisão):** back-end antes do front. O front só sobe a versão de `contratos` depois que a API com essa versão estiver no ambiente. Mudança incompatível: `/api/v2` publicado, front migra, `/api/v1` sai numa release seguinte.
- **Não proponho** cabeçalho ou campo de versão de contrato em `/health` agora: o existente (versão fixada + `safeParse` no front que vira estado de erro do cartão) já denuncia o desencontro. Reabre se: um desencontro de versão chegar à homologação sem falha de teste.

## 4. Testes e2e que sobem os dois

| Grupo (`e2e/playwright.config.ts`) | Precisa de | Depois da divisão |
|---|---|---|
| `chromium`, `chromium-semente-alt`, `perf`, `firefox`/`webkit` `@smoke` | só a SPA com mock (`vite preview`) | front, sem mudança além de caminhos |
| `chromium-api`, `chromium-api-grafias`, `perf-api` (inclui a G3 da ADR 0030 e o A1 da ADR 0003) | SPA com `VITE_FONTE=api` + API com `DSPD_MODO_MOCK` + PostgreSQL semeado (hoje `scripts/com-api-mock.sh`) | front; a API vem da **imagem do back-end publicada no registry de contêiner do GitDev**, na tag que corresponde à versão de `contratos` fixada, com um Postgres de serviço no pipeline |
| Paridade D15 (mock × API sobre o seed) | `mock`, `server`, Postgres | back-end, sem mudança |
| `nucleoMock.paridade.test.ts` (web) | `metricas` + `mock` publicados | front |
| Diagramas Mermaid (`docs:mermaid` via Chromium do E2E) | `docs/` + Playwright | back-end (o `@mermaid-js/mermaid-cli` sai do `e2e/package.json` para `tools/docs-contratos`) |

Enquanto o pipeline do GitDev não existir (é do DevOps da Unifique), os `*-api` rodam localmente com a imagem do back-end construída do clone vizinho; isso é transição, não destino. **Critério de aceite da divisão para o E2E:** mesmo número de testes por projeto Playwright antes e depois, e mesmo hash da base mock (`hash-base-mock`) nos dois repositórios, o mesmo oráculo da extração da ADR 0002 (passo 4).

## 5. História do git

- **Back-end (`protheus/metricas-dspd`): história inteira preservada, sem reescrita.** O dono já empurrou o monorepo para lá. A remoção de `web/`, `e2e/` e `docker/web/` é um commit normal (por MR, fluxo `feature/*` → `develop`). Os SHAs citados em ADRs, pedidos, briefs e no quadro continuam válidos, o que é a razão principal para não reescrever.
- **Front-end (`protheus/metricas-dspd-frontend`): história filtrada.** Num clone novo e descartável (nunca na pasta de trabalho), `git filter-repo --path web/ --path e2e/ --path docker/web/ --path .githooks/` sobre o commit de corte, mais `--path-rename` nenhum (as pastas mantêm o nome). A história anterior à ADR 0002 (cálculo em `web/src/lib/metrics`, mock em `web/src/mock`) entra junto, porque estava em `web/`; isso é aceitável (é o mesmo código, sem segredo) e não cria segundo calculador, pois esses caminhos não existem no commit de corte.
- `git filter-repo` não está instalado na estação (não verifiquei; é Python, ferramenta nova). Alternativa sem ferramenta nova: `git subtree split --prefix=web` gera a história de uma pasta só; para três pastas, exige três splits e uma fusão, mais trabalhoso. Alternativa mais simples: front nasce com um commit único que aponta o SHA de corte do back-end (pergunta P3).
- Varredura de segredos (`gitleaks`, job `seguranca` de hoje) roda sobre a história filtrada antes do primeiro push do front.

## 6. Ordem segura

Cada passo termina verde antes do próximo; nenhum passo mexe nos dois repositórios ao mesmo tempo.

0. **Decisões do dono** (seção 9) e do DevOps da Unifique (registry npm e de contêiner, endpoint e escopo, token de CI).
1. **ADR nova** (software-architect): "dois repositórios e biblioteca publicada", substituindo ADR 0011 D2 e as partes de estrutura e lint da ADR 0002; parecer do `security-engineer` (gatilhos na seção 8).
2. **Ainda no monorepo, no back-end** (`node-backend`, branch `feature/*`): `contratos`, `metricas` e `mock` geram JS + `.d.ts` e ficam publicáveis (sem `private`, `version` única, `publishConfig`); publicação manual de uma `0.x` de prova no registry; **a `web/` do próprio monorepo troca `workspace:*` pela versão publicada** e roda `pnpm run pronto` + E2E inteiro. Isso prova o consumo pelo registry sem ter dividido nada. Oráculo: mesmo número de testes e mesmo hash da base mock do commit anterior.
3. **Commit de corte** na `develop`: quadro sem cartão em andamento que toque `web/` ou `e2e/` (o `tech-lead` congela essas pastas); tag `pre-divisao` no SHA.
4. **Front** (`tech-lead` + `react-frontend`): clone descartável, filtro da seção 5, raiz nova (`package.json` com `web` e `e2e`, lock, `eslint.config.js` com os blocos de `web/**` e `e2e/**` da ADR 0002, `tsconfig.base.json`, `.prettierrc`, `.npmrc` com token por variável, `CLAUDE.md` mínimo, `.githooks`), `docker/web/Dockerfile` com contexto na raiz do front. Oráculo: `pnpm run pronto` verde, contagem de testes e hash iguais aos do passo 2, `gitleaks` limpo. Push para `protheus/metricas-dspd-frontend` só com o parecer do QA.
5. **Back-end** (`tech-lead` + `node-backend`, MR para `develop`): remove `web/`, `e2e/`, `docker/web/`; tira `web`/`e2e` do workspace e dos scripts da raiz (`dev`, `build`, `typecheck`, `e2e`, `format`); leva `verificar-fronteiras` (parte BM × AC) e `hash-base-mock` para `tools/`; `docker-compose.homolog.yml` usa a imagem do front. Oráculo: `pnpm run pronto` verde, `test:pg` verde, mesma contagem de testes do lado back-end.
6. **Homologação local e docs** (`devops-engineer`): `tools/homolog` com as duas imagens; `docs/engineering/fluxo-homologacao.md` e `CLAUDE.md` ajustados (este último pelo dono, `R-DECISAO`).
7. **Retomada do E2.1**: o lote 5 (imagem) e o lote 6 (ficha) passam a ser por repositório; a ficha `docs/implantacao.txt` fica no back-end e cita os dois projetos (ou duas fichas, conforme o padrão do DevOps).
8. **GitHub**: arquivamento só depois do primeiro ciclo completo `develop` → `homolog` → `main` nos dois projetos do GitDev (decisão do dono).

Passos 2 e 4 podem ser desfeitos sem perda: o 2 é uma troca de versão revertível; o 4 é um repositório novo que se apaga. O 5 é o único que tira código do back-end e vem por último.

## 7. Riscos e custo

- **Custo:** R$ zero para o time (registry e pipeline são do GitDev/DevOps da Unifique). Esforço relativo: médio-alto, concentrado nos passos 2 (build dos pacotes) e 4 (raiz nova e E2E `*-api` contra imagem).
- **Versões desencontradas** entre o mock do front e a API: mitigado por versão única dos três pacotes, fixação exata no front e ordem "back-end antes".
- **Mudança de schema passa a ser em dois tempos** (publica no back-end, sobe no front). Hoje é um PR; depois são dois MRs. Mais lento para mudanças pequenas de contrato.
- **Fronteiras de lint** hoje num `eslint.config.js` único e no meta-teste `web/src/test/lint.meta.test.ts`: cada lado fica só com as suas; a regra "painel não calcula" passa a ser também de dependência (o front não tem `metricas` em `dependencies`).
- **Governança em dois repositórios:** pedidos, quadro, briefs e QA ficam no back-end; uma entrega de front referencia SHA de outro repositório. O Forge hoje supõe um repositório por projeto (hooks, `forge-check`, catraca); isso é melhoria de fábrica (seção 10), não deste projeto.
- **Homologação (ADR 0018):** `git archive` de `origin/homolog` passa a ser de dois remotos; "o que está em homologação" vira um par de SHAs.
- **`tsx` em produção e build dos pacotes** (E2.1 dimensão 2): se o servidor passar a ser empacotado, a decisão de compilar os pacotes sai junto; decidir separado gera dois mecanismos de build.

## 8. Conflitos com ADRs e com o `docs/devops/110-plano.md`

| Onde | Conflito | Encaminhamento |
|---|---|---|
| ADR 0002 | monorepo único, workspace com `web` e `e2e`, lint de fronteiras único, `e2e` sem pacote interno | ADR nova substitui a estrutura; fronteiras continuam, divididas |
| ADR 0011 D2 | "TS-fonte, sem build próprio" | revisão prevista pela própria ADR (consumidor fora do monorepo) |
| ADR 0007 | "servidor e web importam os mesmos objetos" | passa a ser "a mesma versão publicada"; OpenAPI ganha cópia no pacote |
| ADR 0010 | CI no GitHub Actions | já em revisão pelo E2.1 (dimensão 8) |
| ADR 0018 | homologação constrói as duas imagens do mesmo `git archive` | dois remotos, imagem do front publicada (pergunta P6) |
| ADR 0030 | G1 no `pronto` da web, G3 no `chromium-api` | G1 vai com o front; G3 depende da imagem da API no pipeline do front |
| ADR 0003 | `perf-api` (A1) precisa da API | igual à G3 |
| `CLAUDE.md` | "Projeto full-stack: `server/`, `web/`, `e2e/`", `pnpm run pronto` único, "protegidas no GitHub" | dono revisa (`R-DECISAO`); `pronto` vira um por repositório |
| `110-plano.md` dim. 8 item 1 | "criar **o** projeto no GitDev e migrar o histórico" | agora são dois; o histórico do back-end já está lá; o do front segue a seção 5 |
| `110-plano.md` dim. 8 item 3 | não editar `.github/` | mantido: `.github/` fica no back-end intocado; o front não recebe workflow |
| `110-plano.md` dim. 2 itens 3 e 5 | `docker/web/Dockerfile` e `.dockerignore` com contexto na raiz do monorepo | executar no repositório do front, depois do passo 4 |
| `110-plano.md` dim. 8 item 2 e lote 6 | ficha com lint/teste únicos (`pnpm run lint`, `pnpm test`) | um par de comandos por repositório |

**Afrouxa?** Não, se a ordem for seguida: nenhuma regra de `docs/regras/`, nenhum item de `tests/config.json` e nenhum controle sai; a G1, a G3, o lint de fronteiras, a paridade e o `openapi:verificar` mudam de lugar e continuam rodando. Se o pipeline do front ficar sem os `*-api` por falta da imagem da API, **sim, ADR 0030 G3 e ADR 0003 A1** deixam de rodar no portão do front, e isso vai ao dono antes.

**Segurança (`R-SEGURANCA`), gatilhos para o `security-engineer`:** dependência nova de origem (registry do GitDev), token de leitura e de publicação no CI e na estação (`.npmrc` só com variável, nunca valor), reescrita de história com varredura de segredos antes do push, CI nova nos dois projetos.

## 9. Por que o existente não basta (mecanismos novos: publicação no registry, filtro de história)

- **Workspace `workspace:*`** é o que garante a biblioteca única hoje; ele só funciona dentro de um repositório. Com dois projetos (decisão do dono), o front não enxerga `packages/`. Evidência: `web/package.json:23-25` declara os três pacotes como `workspace:*`; fora do workspace o `pnpm install` não os resolve.
- **Exports em `.ts`** (`packages/metricas/package.json:7-14`) dependem de o consumidor compilar o fonte com o mesmo `tsconfig.base.json`; fora do monorepo esse arquivo não existe no consumidor.
- **História:** `git subtree split` (já disponível no git) cobre uma pasta; o front tem três (`web/`, `e2e/`, `docker/web/`).
- Evidência de execução: **não produzida** nesta sessão (sem shell). O passo 2 da ordem é a prova: a `web/` consumindo a versão publicada dentro do monorepo, com o mesmo número de testes e o mesmo hash. Sem essa linha, o passo 4 não começa.

**Critério de reversão:** o passo 2 não fecha (contagem de testes ou hash diferentes, ou o registry do GitDev indisponível para o escopo) → volta-se a discutir com o dono a opção de um repositório com dois pipelines (pergunta P2), sem dividir.

## 10. Perguntas ao dono

- **P-110-2 (biblioteca):** os pacotes `contratos`, `metricas` e `mock` passam a ser publicados no registry npm do GitDev a partir do back-end, e o front consome a versão fixada (A: recomendado), ou dependência git por tag (B), cópia no front (C) ou submódulo (D)? Recomendação: **A**.
- **P-110-3 (o que o padrão exige):** o padrão do DevOps exige repositórios separados ou só imagens e pipelines separados? Se bastarem pipelines separados, um repositório com dois pipelines evita os passos 2 a 5 inteiros. Recomendação: perguntar ao DevOps antes do passo 2.
- **P-110-4 (história do front):** preservar a história de `web/`, `e2e/` e `docker/web/` com `git filter-repo` (A, instala ferramenta nova na estação), ou o front nasce com um commit único que cita o SHA de corte (B)? Recomendação: **A**, se a instalação for aceita; B não perde nada que o back-end não guarde.
- **P-110-5 (governança):** pedidos, quadro, briefs, ADRs, QA e UX ficam só no repositório do back-end (recomendado), e o front tem só `CLAUDE.md` mínimo e README apontando para lá?
- **P-110-6 (homologação local, ADR 0018):** a homologação local continua (com a imagem do front publicada) ou se encerra quando o DevOps publicar homologação no Kubernetes (P-110-1 A)?
- **P-110-7 (E2E com API no front):** aceita que o pipeline do front puxe a imagem da API do registry de contêiner do GitDev para rodar a G3 e o A1? Sem isso, esses controles saem do portão do front (afrouxa, ver seção 8).
- **P-110-8 (escopo):** se o registry só aceitar o escopo do grupo, aceita renomear `@metricas-dspd/*` para `@protheus/metricas-*` (troca mecânica de imports nos dois lados)?
- **P-110-9 (GitHub):** quando arquivar o `rodrigo-isensee/MetricasDSPD` (proposta: depois do primeiro ciclo completo até a `main` nos dois projetos)?

## 11. Divisão de tarefas

| Passo | Agente | Paralelo com |
|---|---|---|
| 1 ADR nova | software-architect; parecer security-engineer | pergunta ao DevOps (P-110-3, P-110-8) |
| 2 pacotes publicáveis e prova no monorepo | node-backend; review tech-lead; QA | decisão de build do servidor (E2.1 dim. 2) |
| 3 corte e congelamento | tech-lead | nada |
| 4 repositório do front | tech-lead (filtro, raiz), react-frontend (ajustes de config e E2E), qa-engineer | nada no back-end |
| 5 limpeza do back-end | node-backend, tech-lead, qa-engineer | — (depois do 4 verde) |
| 6 homologação e docs | devops-engineer; `CLAUDE.md` pelo dono | — |
| 7 ficha por repositório | devops-engineer | — |

Melhoria de fábrica percebida: o Forge supõe um repositório por projeto (quadro, pedidos, briefs, hooks e `forge-check` vivem na raiz do repositório); um produto em dois repositórios não tem lugar previsto. Vai pela skill `contribuir-com-o-forge`, com consulta ao AQ, e não muda nada neste projeto.
