# Plano ship-to-production: MetricasDSPD (pedido 110, E2.1)

Nível 2 das 9 dimensões da skill `ship-to-production` do claude-dev (só leitura; nada copiado para o projeto, R-COPIA), sobre `origin/develop` (git show e git grep). Parte da triagem `docs/devops/110-ship-to-production-triagem.md` (E1.1). Nada foi aplicado, executado ou commitado. Guardrails: GR01 (nenhum manifesto, chart ou pipeline de plataforma neste plano; só o que vive dentro da imagem da aplicação), GR02 (nenhum `.env` com valor lido; só blobs `.env*.example`), GR03 (não proponho VM, Compose, serviço de SO nem agendador de host como runtime), GR04 (nenhum chamado aberto), GR05 (sem commit), GR06 (nenhum ✅ sem evidência).

Correções à triagem, vistas ao aprofundar: (a) `docker-compose.prod.yml:22,60,77` usa `tsx` em quatro comandos, não só no `Dockerfile`; (b) o worker roda com `tarefas: []` (`server/src/entradas/worker.ts:16-18`): hoje só consome a outbox, não agenda coleta; (c) `docker/web/nginx.conf` e o `Dockerfile` do front já são da aplicação (GR01), então ajustá-los é do time.

## Convenções

- Quem faz: **time** (código, Dockerfile, `.env.example`, docs do repositório, via fluxo normal `feature/*` → `develop`), **dono** (decisão ou ação que só ele pode tomar: GitLab, janela, regra de negócio, ADR, `R-CONFORMIDADE`), **DevOps Unifique** (cluster, manifestos, pipeline, segredos reais, APM, banco, rede, hostname).
- Custo: R$ zero para o time em tudo (só código e texto; nenhuma nuvem, runner ou serviço pago por nossa conta). O custo de infraestrutura é do DevOps da Unifique e fica fora do `R-CUSTO` do projeto.
- Mudança em `Dockerfile*` ou `compose*` pede parecer de devops (meu) e code review; mudança em `.github/` só em branch `melhoria/*` e pede o rótulo `afrouxa-regra` do dono.

## Os deployables (base de tudo)

| Deployable | Tipo (skill) | Comando hoje | Evidência |
|---|---|---|---|
| `api` | serviço contínuo | `node --import tsx src/entradas/api.ts` (CMD padrão) | `server/Dockerfile:24` |
| `worker` | serviço contínuo (consumidor da outbox, sem tarefas agendadas) | `node --import tsx src/entradas/worker.ts` | `docker-compose.prod.yml:60`, `worker.ts:16-24` |
| `migrar` (hoje `vm-preparar`) | tarefa única por versão | `node --import tsx src/entradas/vm-preparar.ts` | `docker-compose.prod.yml:22` |
| coleta BusinessMap, Acelerato, releitura, referências | jobs agendados | `coleta-businessmap.ts incremental --projetar`; `coleta.ts ac`; `coleta.ts ac --releitura`; quatro `ref-sync-*.ts` | `deploy/systemd/*.service:14-20` |
| `web` | serviço contínuo, imagem própria | nginx servindo `web/dist` | `docker/web/Dockerfile:13-16` |

Pergunta aberta do HA01 (ao dono, lista C): o worker precisa existir em produção? Se a única função é consumir a outbox de "coleta concluída" (`consumidorColetaConcluida`), confirmar que há efeito real; sem efeito, não vira deployable na ficha. Com mais de uma réplica ele já usa `pg_try_advisory_lock` (`server/src/plataforma/worker.ts:24`), então é seguro replicar; confirmar com o `node-backend`.

---

## 1. Topologia (triagem ❌)

- **Hoje:** produção em VM com Compose e systemd (`docker-compose.prod.yml:1`, `deploy/systemd/metricas-coleta-acelerato.service:14`), documentada em `docs/devops/105-implantacao-vm.md`. Estado só no Postgres; nada em disco local por réplica (ver dimensão 4).
- **Deve fazer:** cada deployable como contêiner replicável e efêmero; nenhuma réplica depende de arquivo local nem de passo humano no deploy.
- **Mudança concreta (time):**
  1. Nenhuma mudança de código para a topologia em si. O que falta é remover a dependência de host (dimensões 3, 4 e 5).
  2. `docs/devops/105-implantacao-vm.md`: marcar no topo que a VM é o formato devolvido pelo DevOps da Unifique e não o runtime-alvo (texto, sem apagar; GR: artefatos de servidor ficam salvo pedido do dono).
  3. Registrar a decisão em ADR nova (ver conflitos), pelo `software-architect`.
- **Quem:** time (ADR e texto), dono (aceitar Kubernetes como runtime e aposentar o cartão K-340 da VM), DevOps Unifique (cluster, réplicas, manifestos).
- **Dependências:** decisão do dono sobre o runtime; dimensões 2 a 5.
- **Custo e risco:** custo zero para o time. Risco médio: o time hoje opera a VM (pedido 105); trocar o runtime invalida o roteiro `105-implantacao-vm.md` e o cartão K-340.
- **Conflitos:** ADR 0013 (alvo AWS futuro) e ADR 0010 (cita "Kubernetes se a Unifique já opera") ficam desatualizadas; ADR 0014 rev. 2 e ADR 0018 fixam "custo zero, Compose local, nenhuma implantação em nuvem agora". Pedido 105 (VM) e K-340. Nada disso se resolve por inferência: o dono decide (lista B).

## 2. Imagem (triagem ⚠️)

- **Hoje:** `server/Dockerfile:1-24` (uma imagem, três papéis pelo `command`, `USER node` na linha 20, base `node:24-slim` sem digest, sem HEALTHCHECK, `COPY . .` no estágio de build); TS executado por `tsx` em produção (`Dockerfile:24`, `docker-compose.prod.yml:22,60,77`); `docker/web/Dockerfile:1-16` (nginx como root, `nginx:alpine` sem digest, sem HEALTHCHECK); `docker/web/nginx.conf:5-6` com `proxy_pass http://api:3000` (nome de serviço Compose); `.dockerignore` existe e cobre `node_modules` e `dist`.
- **Deve fazer:** Dockerfile como prova de build; um comando direto por serviço; JS compilado no build, sem `tsx` em produção (⚠️ pela referência Node); front e back em imagens separadas (já é); front chama a API por caminho relativo ou por variável, nunca por host fixo no servidor web.
- **Mudança concreta (time):**
  1. `server/Dockerfile`: estágio de build que gera JS (ver nota de viabilidade), imagem final só com o resultado e as dependências de produção; `ENV NODE_ENV=production`; `CMD`/comandos `node dist/entradas/api.js` etc.; digest fixado da base; `HEALTHCHECK` da API.
  2. Viabilidade (a confirmar pelo `node-backend` antes de prometer): `server/tsconfig.json` é `noEmit` com `moduleResolution: Bundler` e `allowImportingTsExtensions`, e os pacotes workspace exportam `.ts` direto (`packages/metricas/package.json:7-16`). `tsc` puro não gera saída executável aqui; o caminho realista é um empacotador (esbuild ou tsup) por entrada, o que adiciona uma dependência de desenvolvimento nova. Alternativa aceita pela skill: manter `tsx` e registrar ⚠️ na ficha. Risco real: a coleta lê arquivos de `docs/architecture/fontes` por caminho relativo ao código (`Dockerfile:17-18`; ex.: `server/src/modulos/referencia/calendario.ts:120`), que muda de lugar com o `dist`.
  3. `docker/web/nginx.conf`: trocar `http://api:3000` por upstream vindo de variável de ambiente no `envsubst` da imagem nginx (`/etc/nginx/templates`), com `API_UPSTREAM` fornecido pelo DevOps; `docker/web/Dockerfile`: `nginxinc/nginx-unprivileged` (porta 8080) ou usuário não root e `HEALTHCHECK`. Mantém o `Host` original (`nginx.conf:4`, exigência da ADR 0020 rev. 4 para a aba Apontamento).
  4. `docker-compose.prod.yml` e `docker-compose.homolog.yml`: os `command` passam a apontar o novo caminho; compose de homologação local continua (ADR 0018).
  5. `.dockerignore`: adicionar `.env*` (exceto `.env.example`), `docs/**` exceto `docs/architecture/fontes`, `e2e`, `.git` (evita segredo por `COPY . .`); não verifiquei se já está, a conferir no lote.
- **Quem:** time (tudo acima); DevOps da Unifique usa o Dockerfile como referência e constrói a imagem final.
- **Dependências:** decisão sobre compilar (item 2); define o comando da ficha.
- **Custo e risco:** custo zero. Risco médio-alto no item 2 (empacotamento muda o comportamento de caminhos e de `import.meta.url`; exige a suíte e um smoke da imagem; `docker build` e smoke só no CI, pois eu não executo docker aqui).
- **Conflitos:** `CLAUDE.md` fixa `pnpm run pronto` como comando de pronto, que não muda; ADR 0014 (stack do back-end, "tsx") pode precisar de revisão; ADR 0003 (orçamento de performance) não é tocada.

## 3. Config e segredos (triagem ⚠️)

- **Hoje:** `server/src/plataforma/config.ts:11-158` valida com zod e derruba a partida (ok, R08). Lidas no código e fora do `.env.example`: `PORT`, `HOST` (`config.ts:35,39`), `WORKER_INTERVALO_MS` (`:68`), `DSPD_MODO_MOCK` (`:38`), `WORKER_FONTES`, `DB_HOST`/`DB_NOME`/`DB_PORT`/`DB_CA_ARQUIVO` (só no compose, `docker-compose.prod.yml:25`), `DSPD_BACKUP_DIR` e `DSPD_BACKUP_CONFIRMADO` (`vm-preparar.ts:30`). Segredo por arquivo de host: `/etc/metricas-dspd/coleta.env` (`docker-compose.prod.yml:79-81`), `/segredos` (`:88`), CA do banco (`:31,45,66,89`), PEM do Acelerato por caminho (`server/src/modulos/acelerato/config.ts:31`, leitura em `tls.ts:33`). Variáveis do exemplo que o código lê só em modo de teste: `PG_TESTE_URL`, `DSPD_SCHEMA_PREFIXO_SEED`, `MOCK_SEMENTE`, `DADOS_FONTE` (⚠️, remover ou rotular como "só local").
- **Deve fazer:** tudo por variável de ambiente; certificado e PEM por conteúdo na variável, gravados em arquivo temporário na partida; `.env.example` como contrato completo; sem default de desenvolvimento que sirva em produção.
- **Mudança concreta (time):**
  1. `.env.example` (raiz) e o do `server/`: acrescentar as variáveis lidas e ausentes; separar um bloco "só desenvolvimento"; remover o que o código não lê.
  2. `server/src/modulos/acelerato/config.ts` e `tls.ts`: aceitar `ACELERATO_MYSQL_TLS_CERT` (PEM em texto) além de `..._CERT_FILE`; se vier o conteúdo, grava em arquivo temporário com modo 600 e segue o caminho de hoje. A impressão SHA-256 continua sendo a autoridade (ADR 0023 §3), nada muda na verificação.
  3. CA do banco: `NODE_EXTRA_CA_CERTS` é lido antes do código, então a CA interna não pode vir só por variável de conteúdo. Opção do time: `criarPool` (`server/src/plataforma/db/pool.ts:61`) passar `ssl.ca` a partir de `PG_CA_CERT` (conteúdo); a outra é o DevOps embutir a CA na imagem (a skill prevê, em "Pontos para o DevOps"). Escolha do dono/DevOps (lista B e C).
  4. Retirar de `docker-compose.prod.yml` os `env_file` e volumes de host (`:79-91`) só depois que as variáveis forem entregues por outro meio; o arquivo vira referência local, não runtime.
  5. As nove URLs `PG_*_URL` montadas no compose (`:25-27,39-40,63,84-85`) hoje juntam senha e host dentro do YAML; na ficha vão como variáveis prontas por deployable, sem montagem no repositório.
- **Quem:** time (1, 2, 3 com a opção escolhida, 4); DevOps da Unifique (cofre, valores reais, `NODE_EXTRA_CA_CERTS` se for na imagem); dono (valores que só ele tem: `BUSINESSMAP_APIKEY`, senha e impressão do MySQL do Acelerato, `PESSOA_ELIMINADA_SAL`, entregues ao DevOps por canal seguro, nunca em texto de chamado).
- **Dependências:** dimensão 5 (quais jobs recebem quais segredos: só a coleta recebe apikey, senha do MySQL e sal, `docker-compose.prod.yml:72-73`; manter essa separação por papel no cofre).
- **Custo e risco:** custo zero. Risco baixo nos itens 1 e 2; médio no 3 (TLS do banco; erro derruba a coleta e a API). Teste obrigatório: partida falha com a variável ausente.
- **Conflitos:** `CLAUDE.md` ("credenciais só em `.env`, nunca no código") continua valendo para o ambiente local; em produção o equivalente é o cofre do DevOps, sem contradição mas vale registrar na ADR. Regras de pessoa (allow-list do coletor, `dspd_api` sem coluna de pessoa) não mudam.

## 4. Dados e migrations (triagem ❌)

- **Hoje:** Postgres 17 da empresa, separado (`docker-compose.prod.yml:1`) e ok quanto a R04. O serviço `migrate` roda `vm-preparar`, que encadeia migração, listas de referência, reprojeções do Acelerato e critérios, parando no primeiro erro (`docker-compose.prod.yml:20-22`; `server/src/entradas/vm-preparar.ts:39-52`). Há trava humana: `DSPD_BACKUP_CONFIRMADO` (`vm-preparar.ts:30`; `docker-compose.prod.yml:28`) e `DSPD_PERMITIR_DOWN` (`server/src/plataforma/db/cli.ts:11-12`). A migração em si é idempotente e usa lock consultivo do runner (`server/src/plataforma/db/migrar.ts:74`, `lock_timeout` em `:83`), o que satisfaz "segura com dois pods". Backup no repositório: `scripts/db-backup.sh`, `scripts/db-restaurar-verificada.sh`. Há reprojeção que exige coleta parada (`docs/devops/105-implantacao-vm.md:110-112`, migração 0040). Arquivos persistentes: não encontrei escrita de arquivo de negócio em disco (leituras de `docs/architecture/fontes` são de dados versionados na imagem); o DevOps deve receber "Arquivos: nenhum".
- **Deve fazer:** `migrar` como comando próprio, sem confirmação humana, que roda a cada pod novo do componente dono (a API); seed e cargas e reprojeções como comandos únicos separados; backup fora do caminho de implantação (é do DevOps/DBA); mudança destrutiva em expandir/contrair.
- **Mudança concreta (time, a validar com o dono):**
  1. Novo comando de migração puro (`server/src/entradas/migrar.ts` já existe como `start:migrar`, `server/package.json:49`): usá-lo como `migrar` da ficha e deixar de usar `vm-preparar` no deploy.
  2. Separar do `vm-preparar` o que não é migração: listas de referência (`ref-sync-*`), reprojeções e critérios viram comandos únicos de "preparo", declarados como jobs/tarefas na ficha (dimensão 5), idempotentes.
  3. Retirar `DSPD_BACKUP_CONFIRMADO` do caminho de deploy e transferir a garantia de backup ao DBA (declarado na ficha, linha "Migration pesada/destrutiva", com janela). A trava de `down` (`DSPD_PERMITIR_DOWN`) permanece, pois `down` nunca roda no deploy.
  4. `docs/devops/105-implantacao-vm.md`: o passo de backup manual e o `up` encadeado deixam de ser o roteiro de produção; o texto vira histórico local.
  5. Declarar na ficha: PostgreSQL 17, banco único, papéis `dspd_migrador`, `dspd_api`, `dspd_api_apontamento`, `dspd_coletor`, `dspd_ref` (`docker-compose.prod.yml:25-40,63,84-85`; `deploy/sql/00_papeis_e_banco.sql`, `9000_grants.sql`), TLS `verify-full`. Os papéis e o banco são criados pelo DBA a partir de `deploy/sql/` (já é assim, `docs/devops/105-gerador-sql-seguro.md`); a criação de papéis fica fora da migração da aplicação (ela só aplica o schema como `dspd_migrador`).
- **Quem:** time (1 a 5, com a decisão do dono no item 3); dono (retirar a trava de backup do deploy; regra de expandir/contrair para migração destrutiva; autorizar uma janela de coleta parada para reprojeções que exigem); DevOps da Unifique/DBA (provisionar banco e papéis, executar `deploy/sql`, backup e restauração, TLS).
- **Dependências:** dimensão 5 (preparo como jobs); decisão do dono sobre K-396 ("a subida deixa a base pronta") e sobre a trava de backup (C2).
- **Custo e risco:** custo zero. Risco alto: a decisão K-396 do dono foi justamente deixar a subida migrar e preparar; desfazê-la muda a operação. Risco da coleta rodando em paralelo à reprojeção (`105-implantacao-vm.md:110`): hoje mitigado por procedimento humano, que a skill proíbe no deploy; precisa de proteção em código (lock consultivo ou recusa da reprojeção com coleta ativa), a confirmar com o `node-backend`.
- **Conflitos:** decisão do dono K-396 e trava C2 (backup antes de migrar) contradizem R04 "sem confirmação humana"; migrações 0040 a 0042 foram escritas sob o roteiro da VM (`docs/devops/105-t3-habilitador.md`, `105-t8-sprint-real.md`: dependência 0041 antes da 0042). Marcado como decisão do dono.

## 5. Jobs agendados (triagem ❌)

- **Hoje:** timers do host em `America/Sao_Paulo`: BusinessMap 06:00, Acelerato 06:30, releitura do Acelerato domingo 07:30, referências domingo 05:00 (`deploy/systemd/*.timer`, `OnCalendar`), cada um chamando `docker compose --profile coleta run --rm coleta <script>` (`*.service:14-20`), com `TimeoutStartSec=2h` e alerta de falha por `aviso-falha.sh` (`metricas-coleta-falha@.service:8`). O `coleta` do Compose recebe segredos por `env_file` e volumes de host (`docker-compose.prod.yml:72-91`). O worker não agenda nada (`worker.ts:16`).
- **Deve fazer:** cada rotina é um comando da imagem que termina (exit 0/≠0), idempotente, tolerante a execução perdida, tratando SIGTERM sem transação aberta, com datas em `America/Sao_Paulo` explícitas no código; falha = código de saída, sem alerta próprio.
- **Mudança concreta (time):**
  1. Verificar por teste (não por leitura) que os quatro comandos satisfazem o contrato: idempotência após falha, marca d'água persistida (a ADR 0022/0023 prevê coleta incremental com marca d'água no banco), SIGTERM, saída ≠ 0 em erro. Onde houver lacuna, corrigir no código do coletor (`node-backend`).
  2. Um comando agregador para as referências (hoje quatro `ExecStart` em sequência, `metricas-referencias.service:17-20`): `ref-sync-tudo.ts` que roda os quatro passos e para no primeiro erro, como a skill prefere.
  3. Datas "ontem"/"dia útil" com fuso explícito: conferir `server/src/modulos/**` (a ADR 0027 trata calendário por domínio; verificar uso de `America/Sao_Paulo`).
  4. Ficha: uma linha por job, com cron em horário de Brasília, tempo máximo (2 h) e ordem ("ref-sync antes da coleta, quando houver mudança de lista"). Comandos diretos de `node`, nunca `pnpm`.
  5. `deploy/systemd/*` permanecem no repositório como histórico (a skill manda apagar só a pedido); nenhum novo timer.
- **Quem:** time (1 a 4); DevOps da Unifique (agendamento, concorrência, retentativa, alerta de falha e a entrega das variáveis ao job); dono (confirmar horários e se a releitura semanal e as referências continuam).
- **Dependências:** dimensão 3 (variáveis de jobs), dimensão 2 (comando da imagem final), dimensão 4 (reprojeções).
- **Custo e risco:** custo zero. Risco médio: a coleta do Acelerato fala MySQL com TLS fixado por impressão e precisa de saída de rede do cluster ao host do Acelerato e ao BusinessMap, o que é do DevOps (ver Pontos para o DevOps). A regra "BusinessMap e Acelerato nunca se misturam" (`CLAUDE.md`) exige que os dois jobs recebam só as variáveis da própria fonte: separar no cofre.
- **Conflitos:** ADR 0006 e 0022 (agendamento no processo) já foram substituídas; ADR 0023 §1 item 2 (coleta agendada no servidor interno com conta compartilhada) precisa de nova revisão (agendador sai do servidor interno). `CLAUDE.md` descreve o Acelerato pela API pública e só GET; a ADR 0023 (vigente) lê a tabela MySQL: a ficha declara MySQL (saída de rede para o banco do time de ciência de dados), e o texto do `CLAUDE.md` do projeto está desatualizado em relação à ADR (decisão do dono pedida para alinhar; não decido aqui).

## 6. Saúde e ciclo de vida (triagem ✅)

- **Hoje (evidência):** `/health/live` sem tocar o banco, `/health/ready` e `/health` com `SELECT 1` e 503 se falhar (`server/src/plataforma/saude.ts:9-26`); SIGTERM no api e no worker (`api.ts:27`, `worker.ts:21`); configuração inválida derruba a partida (`config.ts:123-128`); comandos diretos `node ...` sem `npm start` (`server/Dockerfile:24`). Worker e jobs: não HTTP, isentos de endpoint.
- **Deve fazer:** manter; declarar `/health/live` e `/health/ready` na ficha; o worker sai com código ≠ 0 se perder o banco e não se recuperar (conferir: ao perder o pool, ele logou e repetiu ou saiu? não verifiquei `server/src/plataforma/worker.ts` além da linha 24).
- **Mudança concreta (time):** nenhuma para a API. Verificar o comportamento do worker sem banco e o tempo de SIGTERM (~30 s); só corrigir se falhar. O `HEALTHCHECK` do Dockerfile (dimensão 2) usa `/health/live` ou `/health/ready` conforme o papel.
- **Quem:** time (verificação). **Custo e risco:** zero e baixo. **Conflitos:** nenhum.

## 7. Logs e APM (triagem ⚠️)

- **Hoje:** pino na saída padrão (`server/package.json:63`); teto de log do Docker no compose (`docker-compose.prod.yml:12-15`), que é do host; sem `elastic-apm-node` (busca em `server/package.json` e `pnpm-lock.yaml` vazia); sem endpoint `/metrics`.
- **Deve fazer:** stdout/stderr em uma linha por evento (JSON, já); agente Elastic APM iniciado antes de qualquer import, configurado só por `ELASTIC_APM_*` (valores do DevOps), inativo sem as variáveis; sem corpo de requisição com segredo ou pessoa.
- **Mudança concreta (time):**
  1. Adicionar `elastic-apm-node` ao `server/package.json` e `pnpm-lock.yaml` (nova dependência de produção, passa por parecer de segurança/cadeia de suprimentos do `security-engineer`; `R-SEGURANCA` tem gatilho em dependência nova).
  2. Primeira linha de `api.ts`, `worker.ts` e das entradas de coleta/jobs: `import 'elastic-apm-node/start.js'` (ou `node -r elastic-apm-node/start` no comando), ativado só com `ELASTIC_APM_SERVER_URL`; configurar `captureBody: 'off'`.
  3. Redação de log: conferir `opcoesLog` (`server/src/plataforma/log.ts`) para garantir que nunca saem apikey, senha, URL com senha, e-mail, nome, `usuarioKey`, descrição ou título (regra do `CLAUDE.md`); o `vm-preparar.ts:15-16` já evita URL e senha, mas conferir as demais entradas.
  4. Remover o `logging:` do compose de produção só quando o compose deixar de ser runtime; no local mantém.
- **Quem:** time (1 a 4); DevOps da Unifique (valores `ELASTIC_APM_*`, coleta de log, alertas); `security-engineer` (parecer da dependência).
- **Dependências:** dimensão 2 (empacotamento pode interagir com o `-r` do agente).
- **Custo e risco:** custo zero para o time (agente gratuito, servidor é do DevOps). Risco baixo-médio: o agente instrumenta HTTP e pg; verificar impacto de tempo de partida e que não captura pessoa (regra de LGPD do projeto).
- **Conflitos:** `CLAUDE.md` proíbe pessoa em staging; APM não pode capturar parâmetros de consulta com dado de pessoa (`captureBody off`, e conferir a captura de SQL). ADR 0010 previa alerta por falha de coleta e 5xx; isso passa a ser do APM/alerta do DevOps.

## 8. CI e ambientes (triagem ❌)

- **Hoje:** `origin` é GitHub (`https://github.com/rodrigo-isensee/MetricasDSPD.git`); CI em `.github/workflows/ci.yml`, `homolog.yml`, `homolog-aprovada.yml`, `homolog-reavalia.yml`, `restauracao.yml`; fluxo `feature/*` → `develop` → `homolog` → `main` (`CLAUDE.md`); homologação local em Compose (`docker-compose.homolog.yml`, ADR 0018, `package.json:47-50`). Comandos únicos de lint e teste existem: `pnpm run lint` (`package.json:12`), `pnpm test` (`:14`), `pnpm run pronto` (`:20`).
- **Deve fazer:** o projeto vive no GitLab da empresa (GitDev), `homolog` publica em homologação e `main` em produção; pipeline é do DevOps; o que o workflow valida vira comando declarado na ficha.
- **Mudança concreta:**
  1. **Dono:** criar o projeto no GitDev com as branches `homolog` e `main`, migrar o histórico e a proteção de branch; decidir o destino do GitHub (espelho não conta para entrega, `R-FLUXO`/`R-CONFORMIDADE`).
  2. **Time:** declarar na ficha lint = `pnpm run lint` e teste = `pnpm test` (e `pnpm run pronto` como portão completo), com o que precisam (Node 24, pnpm 10.34.6 via corepack, `package.json:7,66`; o teste de banco `pnpm run test:pg` exige um Postgres, o que o DevOps provê ou o teste fica como suíte local). Acrescentar `.nvmrc` ou conferir `engines` (a referência prefere os dois; hoje só `engines`, `package.json:7`).
  3. **Time (devops-engineer):** deixar os workflows do GitHub como estão até o dono decidir a migração (eles continuam sendo o portão de qualidade do fluxo atual, `homolog-aprovada` etc.); quando o GitDev entrar, um cartão para portar o que for portável (nunca no mesmo passo de migração de repositório). Nada de editar `.github/` agora.
  4. **Time:** `docs/engineering/fluxo-homologacao.md` (e ADR 0018) ganha nota: homologação local não substitui a homologação do DevOps (a skill é explícita).
  5. **DevOps da Unifique:** pipeline de GitDev, publicação de `homolog` e `main`, promoção.
- **Quem:** dono (1), time (2 a 4), DevOps (5).
- **Dependências:** 1 bloqueia 5 e a ficha; todas as demais dimensões só ficam "prontas" para o chamado com isto decidido.
- **Custo e risco:** custo zero para o time; migração de repositório é trabalho do dono e perde a automação `homolog-aprovada` e o fluxo de PR do GitHub (`R-FLUXO`, `R-CONFORMIDADE` mencionam GitHub). Risco alto de governança: todo o processo da fábrica (hooks, `gh`, catraca, checks) hoje assume GitHub.
- **Conflitos:** `CLAUDE.md` ("O hook `.githooks/pre-push`... protegidas no GitHub"), `docs/engineering/fluxo-homologacao.md`, ADR 0018 (homologação local, "trocar de GitHub para o Git corporativo não refaz a homologação"; ela previu isso), ADR 0010 (CI GitHub Actions). A ADR 0018 já antecipa a troca; o `CLAUDE.md` e as regras de fábrica precisam de revisão pelo dono. Mudanças de fábrica seguem `R-CONTRIB` (vão ao Forge, não ao projeto).

## 9. Exposição (triagem ⚠️, declaração pendente)

- **Hoje:** HTTP simples em `HOST` padrão `0.0.0.0`, porta 3000 (`config.ts:35,39`), nginx na porta 80 sem TLS (`docker/web/nginx.conf:2`); `APONTAMENTO_NOMES=0` em produção (`docker-compose.prod.yml:41`) e a aba Apontamento só em loopback/rede local (`config.ts:46-54`; ADR 0020 rev. 4); webhook do BusinessMap desligado (ADR 0018 D-2); sem autenticação própria nesta fase (ADR 0009 prevê SSO).
- **Deve fazer:** escutar `0.0.0.0:<porta>` HTTP, sem TLS; o dono declara interno × externo, hostname e autenticação; rotas que não podem ser públicas; webhook de entrada (se houver); dependências de saída.
- **Mudança concreta (time):**
  1. Declaração na ficha: público **interno** (rede corporativa; externo exigiria justificativa e fica fora da proposta); hostname sugerido a definir pelo dono; autenticação: **declarar que não há login no sistema hoje** e perguntar ao dono se precisa de SSO corporativo (Microsoft Entra ID via OIDC, que é o padrão da empresa) na frente, pois os painéis têm dado de equipes e a regra de "nenhuma métrica para avaliação individual" depende de quem enxerga o quê (ADR 0009 já trata autorização; verificar o que está implementado).
  2. Rotas a proteger: `/api/v1/apontamento*` (nunca públicas; `APONTAMENTO_NOMES` fica `0`) e o endpoint de webhook, se um dia ligado; `/health/*` só para a plataforma. Conferir o rótulo exato das rotas em `server/src/modulos/**` antes de escrever na ficha.
  3. Saídas: BusinessMap (HTTPS 443, `BUSINESSMAP_URL_BASE`), MySQL do Acelerato (host e porta de `ACELERATO_MYSQL_HOST/PORT`, TLS fixado), Postgres da empresa (TLS `verify-full`). Os hosts reais vêm do dono/DBA.
  4. Nenhuma mudança de código; `PORT`/`HOST` já vêm por variável.
- **Quem:** dono (audiência, hostname, autenticação), time (texto da ficha), DevOps (proxy, TLS, DNS, SSO).
- **Dependências:** nenhuma de código; bloqueia o fechamento da ficha.
- **Custo e risco:** custo zero. Risco de produto/segurança: dado de métricas de equipes sem login e sem papéis; decisão do dono, com parecer do `security-engineer` (`R-SEGURANCA` tem gatilho em exposição e autenticação).
- **Conflitos:** ADR 0009 (autenticação e autorização) e o ponto D-1 do ADR 0018 ("loopback até o SSO"): produção na rede interna deixa de ser loopback; D-1 precisa ser reaberto pelo dono.

---

## Ordem em lotes (por arquivo)

- **Lote 0, decisões do dono (sem arquivo, bloqueiam o resto):** runtime Kubernetes e destino da VM/K-340; GitDev; K-396 e a trava de backup; audiência e autenticação; worker necessário ou não; CA do banco por conteúdo ou na imagem; escolha de compilar (empacotador) ou aceitar `tsx` como ⚠️.
- **Lote 1, só `.env.example` e docs (baixo risco, pode ir já):** `.env.example` e `server/.env.example` (variáveis faltantes, bloco só-dev); nota no topo de `docs/devops/105-implantacao-vm.md` e em `docs/engineering/fluxo-homologacao.md`; ADR nova de runtime e entrega (`docs/architecture/adr/`), rascunho do `software-architect`.
- **Lote 2, config sem mudança de comportamento:** `server/src/modulos/acelerato/config.ts`, `tls.ts` (PEM por conteúdo), `server/src/plataforma/db/pool.ts` (`PG_CA_CERT`, se escolhido) e os testes de partida.
- **Lote 3, jobs e migração:** `server/src/entradas/ref-sync-tudo.ts` (agregador), conferência de idempotência e SIGTERM nos coletores, separar `vm-preparar.ts` em migrar + preparo, proteção contra reprojeção com coleta ativa; atualizar `package.json` (scripts) e a doc 105.
- **Lote 4, logs e APM:** `server/package.json`, `pnpm-lock.yaml`, `api.ts`, `worker.ts`, entradas de coleta, `log.ts`; parecer do `security-engineer` antes.
- **Lote 5, imagem:** `server/Dockerfile`, `docker/web/Dockerfile`, `docker/web/nginx.conf`, `.dockerignore`, compose prod e homolog (command), `HEALTHCHECK`; parecer de devops (meu) e smoke da imagem no CI.
- **Lote 6, ficha:** `docs/implantacao.txt` (texto simples, uma tela, só entrada de configuração: sem tabela nem evidência), construída depois dos lotes 2 a 5, com as respostas do dono; é o nível 4 da skill e só é escrita sem lacunas.
- **Lote 7 (DevOps da Unifique, fora do repositório):** tudo da lista C.

Ordem de risco/dependência: 0 → 1 → 2 → 3 → 4 → 5 → 6; 4 e 3 podem andar juntos se tocarem arquivos distintos. A ficha e o chamado (GR04: a abertura é do dono) são o último passo.

## Três listas finais

### A. O que o time faz já (sem decisão nova)

1. Lote 1: completar `.env.example` (raiz e `server/`) com `PORT`, `HOST`, `WORKER_INTERVALO_MS`, `WORKER_FONTES`, `DSPD_MODO_MOCK`, `DB_*`, `DSPD_BACKUP_*`, e marcar o que é só desenvolvimento; notas de histórico nas docs da VM e da homologação local.
2. Verificar (teste, não leitura) contrato dos jobs: idempotência, SIGTERM, saída ≠ 0, marca d'água, fuso `America/Sao_Paulo`, e o comportamento do worker sem banco; corrigir lacunas.
3. Agregador `ref-sync-tudo` das referências e separação do preparo em comandos de uma vez só (código pronto, mas só ligado ao deploy depois do dono decidir K-396).
4. PEM do Acelerato por conteúdo na variável (lote 2), com testes.
5. Conferir `opcoesLog` e demais entradas para garantir que nenhuma credencial e nenhum dado de pessoa vai ao log; preparar a dependência `elastic-apm-node` e o parecer de cadeia de suprimentos.
6. Compilar o servidor ou manter `tsx`: prova de conceito do empacotamento (esbuild/tsup) em branch descartável com a suíte e o smoke, para a decisão do dono ter dado real.
7. `nginx.conf` com upstream por variável e imagem do front não root com `HEALTHCHECK` (lote 5, depois da escolha de empacotamento).
8. Rascunho da ADR de runtime e entrega, e do texto da ficha (nível 4), com tudo o que já está claro.

### B. O que o dono decide ou faz

1. Aceitar Kubernetes (Unifique) como runtime e encerrar o formato VM (pedido 105, K-340) e Compose de produção; reabrir a restrição de "custo zero/Compose local" da ADR 0014 rev. 2 só para o que o DevOps da Unifique opera.
2. Criar o projeto no GitDev com `homolog` e `main`, migrar o repositório e a proteção de branch; decidir o destino do GitHub e das regras de fábrica que o citam; alinhar o `CLAUDE.md`.
3. K-396 e C2: aceitar retirar a trava de backup e a subida encadeada do deploy, passando backup ao DBA; regra de expandir/contrair para migração destrutiva; janela de coleta parada para reprojeções (0040 e similares).
4. Worker em produção: necessário ou não.
5. Audiência (interna proposta), hostname, autenticação (SSO Entra ID ou nenhum), e reabrir D-1 do ADR 0018 (loopback até o SSO).
6. Entregar ao DevOps, por canal seguro, as credenciais reais (BusinessMap apikey, MySQL do Acelerato e impressão SHA-256 do certificado, `PESSOA_ELIMINADA_SAL`) e pedir ao DBA os papéis e o banco; decidir se a CA do banco entra por variável ou na imagem.
7. Escolha entre compilar (empacotador novo) ou aceitar `tsx` como ⚠️ declarado.
8. Alinhar o `CLAUDE.md` (Acelerato pela API) com a ADR 0023 (tabela MySQL).
9. Abrir o chamado no Acelerato com a ficha (GR04: o agente não abre) e rotular `afrouxa-regra` onde houver mudança em `.github/`.

### C. O que é do DevOps da Unifique (manifestos, pipeline, ficha, chamado)

1. Cluster, namespaces, manifestos ou charts, réplicas, recursos, probes (`/health/live`, `/health/ready`), `CronJob`/agendamento dos jobs com `America/Sao_Paulo`, concorrência e retentativa.
2. Pipeline no GitDev: lint, teste, build da imagem final (a partir dos Dockerfiles do repositório como referência), publicação de `homolog` em homologação e `main` em produção, promoção.
3. Cofre de segredos e entrega por deployable (separando BusinessMap e Acelerato), variáveis de ambiente, certificado (CA do banco; impressão e PEM do Acelerato).
4. Banco: PostgreSQL 17, banco `metricas`, papéis e GRANTs a partir de `deploy/sql/`, TLS `verify-full`, backup, restauração e janela de migração pesada, com o DBA.
5. Rede: saída ao BusinessMap (443), ao MySQL do Acelerato e ao Postgres; entrada, hostname, DNS, TLS do proxy, SSO se decidido.
6. APM e logs: `ELASTIC_APM_*`, coleta de stdout, alertas (falha de job por código de saída, 5xx, coleta atrasada) no lugar de `aviso-falha.sh` e dos timers.
7. Recebe a ficha `docs/implantacao.txt` (o chamado é aberto pelo dono).
