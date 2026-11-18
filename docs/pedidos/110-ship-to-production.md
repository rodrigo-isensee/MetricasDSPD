# Pedido 110: ship-to-production do claude-dev

- **Modo:** investigar
- **Objetivo:** rodar a triagem (nível 1) da skill ship-to-production do plugin claude-dev do time DevOps da Unifique sobre o MetricasDSPD e mostrar ao dono o que falta para homologação e produção no Kubernetes.
- **Clareza:** 1 confirmado; 0 técnico; 0 suposição; 0 perguntas
- **Depende de:** nada.

## Escopo
- E1. Triagem nível 1 da skill /home/rodrigoisensee/claude-dev/packages/claude-dev/skills/ship-to-production/SKILL.md, só leitura, com a tabela das 9 dimensões e a pergunta do GATE ao dono · `confirmado`

- E2. Plano de tudo o que falta e execução do que é do time (ordem do dono, 18/11) · `confirmado`

## Etapas
- E1.1 (devops-engineer): triagem nível 1, só leitura, em docs/devops/110-ship-to-production-triagem.md.
- E2.1 (devops-engineer): plano completo das 9 dimensões em docs/devops/110-plano.md: nível 2 de cada uma, o que muda, quem faz (time, dono ou DevOps da Unifique), ordem, custo e o que conflita com ADR e decisões já registradas.
- E2.2 (software-architect): plano da divisão do monorepo em dois projetos no GitDev (protheus/metricas-dspd para o back-end e protheus/metricas-dspd-frontend para o front-end): o que vai para cada lado, a biblioteca packages/metricas, o contrato da API, os testes e2e, a história do git e a ordem, sem mover nada.
- E2.3 (software-architect): ADR nova do runtime em Kubernetes (P-110-1 = A), como proposta, com o que ela substitui nas ADRs 0010, 0013, 0014 e 0018 e no pedido 105 (VM, K-340).
- E2.4 (software-architect): ADR da biblioteca publicada no registry npm do GitDev (P-110-2 = A), como proposta, reabrindo a ADR 0011 (TS-fonte sem build), com o plano do empacotamento em JS e .d.ts dos três pacotes na mesma versão.
- E2.5 (devops-engineer): lote 1 do plano 110 na worktree ~/MetricasDSPD-wt/110-l1 (feature/110-l1-env-e-docs): variáveis faltantes dos .env.example propostas em docs/devops/110-env-exemplo-proposto.md (o assistente aplica) e notas nos docs da VM e da homologação.
- E2.6 (node-backend): lote 2 do plano 110 na worktree ~/MetricasDSPD-wt/110-l2 (feature/110-l2-pem-acelerato): PEM do Acelerato por conteúdo de variável (config.ts e tls.ts) com testes de partida.
- E2.7 (node-backend): volta 1 do lote 2: a lista de variáveis faltantes da coleta ac deixou de citar o certificado quando nem FILE nem PEM existem (coleta-nomes-env.test.ts:27).
- E2.8 (node-backend): passo 2 da divisão (docs/architecture/110-divisao-repositorios.md e ADR 0034): empacotar contratos, metricas e mock em JS e .d.ts, versão única, e provar no monorepo que a web funciona consumindo os pacotes empacotados (pnpm pack, sem registry), com o mesmo número de testes e o mesmo hash da base mock.
- E2.9 (node-backend): volta 2 do lote 2: lint barrou o envio (acelerato-config-tls.test.ts:99 e :120, _arquivo sem uso).
- E2.10 (tech-lead): review do lote 1 (feature/110-l1-env-e-docs, e31d2081).
- E2.11 (qa-engineer): QA do lote 1 no mesmo head.
- E2.12 (security-engineer): segurança do lote 1 (gatilho .env.example) no mesmo head.
- E2.13 (tech-lead): review do lote 2 (feature/110-l2-pem-acelerato, 49967f0a).
- E2.14 (qa-engineer): QA do lote 2 no mesmo head.
- E2.15 (security-engineer): segurança do lote 2 (TLS do Acelerato e .env.example) no mesmo head.
- E2.16 (software-architect): volta do lote 2 pelo A1 bloqueante do review (ADR 0023 §3 com nota datada: exatamente uma fonte do certificado, FILE ou PEM) e o A3 (plano 110 e docs de devops 105, 061 e runbook alinhados ao _CERT_PEM em memória) e o A1 da segurança.
- E2.17 (node-backend): volta 1 do passo 2 da divisão: TS18003 no build de contratos (include, exclude, outDir e rootDir declarados só na base herdada resolvem a partir de packages/).
- E2.18 (tech-lead): delta do review do lote 2 depois da volta de documentação (ADR 0023 §3, 105, 061 e runbook; diff sem commit sobre 49967f0a).
- E2.19 (devops-engineer): normalização do GitDev: inventário de tudo no repositório que depende do GitHub (.github, gh nos scripts, hooks, docs, CLAUDE.md, fila de merge) e proposta do que muda; lista das configurações do projeto no GitDev (branch padrão, branches protegidas, regras de MR, rótulos) para o dono ou o assistente aplicar; sem escrever pipeline (é do DevOps da Unifique).
- E2.20 (software-architect): HA01 do worker: o que o consumidor da outbox (consumidorColetaConcluida) faz de fato em produção, se tem efeito real e se o worker vira deployable na ficha; recomendação com evidência.
- E2.21 (node-backend): volta 2 do passo 2: o lint do pronto não enxerga packages/empacotar.mjs e packages/provar-empacotado.mjs (parsing error do project service).
- E2.22 (node-backend): worker fora da produção (docs/architecture/110-worker.md) na worktree ~/MetricasDSPD-wt/110-l4-worker.
- E2.23 (security-engineer): parecer prévio da dependência nova elastic-apm-node (lote 4), antes de entrar no server.
- E2.24 (node-backend): lote 4, agente Elastic APM no server pela configuração obrigatória de docs/security/110-elastic-apm.md, na worktree ~/MetricasDSPD-wt/110-l5-apm.
- E2.25 (node-backend): volta 3 do passo 2: tirar ./coletor do publishConfig.exports de metricas (ADR 0020: o coletor não pode ser público; o servidor segue no workspace) e ajustar o roteiro e o provar-empacotado.mjs para não importar metricas/coletor.
- E2.26 (tech-lead): review do worker fora da produção (classe C, 4805196d).
- E2.27 (qa-engineer): QA do worker no mesmo head.
- E2.28 (security-engineer): segurança do worker no mesmo head.
- E2.29 (devops-engineer): devops do worker no mesmo head (docker-compose.prod.yml).
- E2.30 (node-backend): volta 1 do worker com os achados dos portões: A1 bloqueante do review (drenar no finally, antes do pool.end, nas 3 entradas), A2 do review (worker.ts usa consumidoresBusinessMap), A1 e A2 do QA (teste de que as 3 entradas drenam, inclusive com erro interno, e teste pg com a outbox real).
- E2.31 (devops-engineer): A3 do review e A1 da segurança: docs/devops/105-implantacao-vm.md sem o worker em produção (linhas 94, 225, 243, 244 e 262), depois da E2.30.
- E2.32 (tech-lead): review do APM (feature/110-apm, d6e29b4b).
- E2.33 (qa-engineer): QA do APM no mesmo head.
- E2.34 (security-engineer): segurança do APM no mesmo head (dependência nova e configuração obrigatória).
- E2.35 (security-engineer): K-420, encurtar a sonda S4 de docs/security/107-runs-on-proprio.md (worktree 110-k420).
- E2.36 (node-backend): volta 1 do APM com os achados dos três portões: A1 bloqueante do review (partida por --import com o loader do agente, instrumentação de fastify e pg provada por teste com URL falsa) e A2 a A4; A2 do QA (teste que prende a ordem de partida); A1 e A2 da segurança.
- E2.37 (devops-engineer): desenho do lote 5 (imagem): compilar o server para JS (com o que o passo 2 da divisão já provou nos pacotes) ou manter tsx como ⚠️, HEALTHCHECK, nginx com upstream por variável, front sem root, .dockerignore; recomendação com custo, risco e a ordem, sem implementar.
- E2.38 (node-backend): volta 4 do passo 2: os 3 testes da ADR 0020 ainda falham porque o "!dist/coletor" do files do package.json de metricas contém a palavra coletor; tirar o coletor do pacote sem citar o nome no package.json.
- E2.39 (devops-engineer): plano do ambiente de homologação na VM provisória (P-110-13 = A): segundo ambiente ao lado da produção, alimentado pela branch homolog do GitDev; o que existe (docker-compose.homolog.yml, homolog:subir, roteiro 105) e o que falta; o passo a passo para o dono, o que é do DBA e o que o time faz.
- E2.40 (node-backend): volta 2 do worker: outbox-drenar.pg.test.ts:27 falha (o evento do teste fica pendente porque o lote de 20 pega pendentes de outros testes no banco compartilhado).
- E2.41 (node-backend): tirar "private": true de packages/contratos, metricas e mock (ordem do dono: o pipeline está em homologação e os pacotes não podem ser privados), mantendo o coletor fora do pacote e a versão única.
- E2.42 (tech-lead): delta do review do APM (d6e29b4b..1a01ae22).
- E2.43 (qa-engineer): delta do QA do APM no mesmo intervalo.
- E2.44 (security-engineer): delta da segurança do APM no mesmo intervalo.
- E2.45 (devops-engineer): devops do APM (classe C agora: Dockerfile e os dois compose com --import), no head 1a01ae22.
- E2.46 (tech-lead): delta do review do worker (4805196d..e6b944cf).
- E2.47 (qa-engineer): delta do QA do worker.
- E2.48 (security-engineer): delta da segurança do worker.
- E2.49 (devops-engineer): delta do devops do worker.
- E2.50 (tech-lead): review dos pacotes da biblioteca (feature/110-l3-pacotes, 26eb2852).
- E2.51 (qa-engineer): QA dos pacotes no mesmo head.
- E2.52 (security-engineer): segurança dos pacotes no mesmo head (pacotes públicos, ADR 0020, nada do coletor no .tgz).
- E2.53 (node-backend): volta 1 dos pacotes com os achados dos três portões: A1 bloqueante da segurança (publishConfig.registry do GitDev nos 3 package.json, sem token), A1 bloqueante do review e A4 da segurança (roteiro sem private), A2 (path do coletor no mock), A3 da segurança (prepack com build).
- E2.54 (react-frontend): passo 4 da divisão: raiz nova do repositório do front-end (package.json com web e e2e, eslint, tsconfig base, prettier, .npmrc do registro do GitDev sem token, CLAUDE.md mínimo, .githooks, docker/web com contexto na raiz) na worktree do front, sobre a história filtrada.
- E2.55 (devops-engineer): lote 6, ficha de implantação docs/implantacao.txt (nível 4 da skill ship-to-production), com as respostas do dono e a lista do que ainda falta.
- E2.56 (devops-engineer): comandos dos jobs agendados de coleta real (BusinessMap e Acelerato) para o Kubernetes e para a VM provisória.
- E2.57 (devops-engineer): ficha de implantação atualizada com as respostas do dono (P-110-12 a P-110-24) e a lista do que ainda falta para virar docs/implantacao.txt.
- E2.58 (devops-engineer): ficha com o contato (Rodrigo Isensee, Coordenador de Sistemas Corporativos) e o sal por ambiente (P-110-25).
- E2.59 (react-frontend): volta 1 da raiz do front: format:check (tirar e2e como no monorepo ou formatar), regras próprias do eslint do monorepo que o web/src/test/lint.meta.test.ts confere (22 falhas), e2e/tests-api sem importar server/, .githooks/pre-push sem os scripts do back-end, .dockerignore (K-424).
- E2.60 (software-architect): ref-sync-sle.ts entra na rotina semanal das referências ou não (quarta pendência da ficha); recomendação com evidência.
- E2.61 (devops-engineer): ficha com o link do front (develop do metricas-dspd-frontend) e o ref-sync-sle no preparo de cada versão (docs/architecture/110-ref-sync-sle.md); corrigir docs/devops/110-crons-coleta.md:95.
- E2.62 (tech-lead): lote B da normalização do GitDev (docs/devops/110-gitdev-normalizar.md): docs de engenharia sem GitHub (fluxo-homologacao, README, guia-do-desenvolvedor, praticas, operacao-banco, ci-metricas) e o CLAUDE.md com o fluxo no GitDev e o Acelerato pela tabela MySQL (ADR 0023, decisão do dono), na worktree ~/MetricasDSPD-wt/110-docs.
- E2.63 (tech-lead): review da raiz do front (301e0d56..0679f037).
- E2.64 (qa-engineer): QA da raiz do front no mesmo intervalo.
- E2.65 (security-engineer): segurança da raiz do front (.npmrc, .gitleaksignore, Dockerfile com segredo montado, dependências) no mesmo intervalo.
- E2.66 (tech-lead): review independente do MR !7 (docs do GitDev e CLAUDE.md, e9e5a24b), por instância que não foi a autora.
- E2.67 (tech-lead): volta 1 do MR !7: proteção das branches no GitDev escrita como alvo, não como feita (A1 bloqueante em CLAUDE.md:61, praticas.md:121, guia-do-desenvolvedor.md:163, fluxo-homologacao.md:189), A3 (homolog.yml e rodada noturna no presente em praticas.md:136-137) e A4 (título "feito pelo dono" em fluxo-homologacao.md:174).
- E2.68 (tech-lead): mesma classe do A1 em docs/engineering/praticas.md:129 (develop e homolog dadas como protegidas).
- E2.69 (tech-lead): delta do review do MR !7 depois das voltas, por instância independente.
- E2.70 (tech-lead): review do MR !4 do front (pre-push sem os scripts do back-end, P-110-26), de ca063160 (outro repositório) a 92ae74fd (outro repositório).
- E2.71 (qa-engineer): QA do MR !4 do front no mesmo intervalo.
- E2.72 (devops-engineer): lote 5 do front (docs/devops/110-lote5-imagem.md, seções 2, 3, 4 e 6): template do nginx com API_UPSTREAM, nginx-unprivileged na 8080 por digest, HEALTHCHECK, .dockerignore e parecer de devops, na branch feature/110-front-lote5.
- E2.73 (node-backend): APONTAMENTO_HOSTS (P-110-27): lista de nomes aceitos por ambiente, lida em runtime, comparação exata de Host e Origin, com testes e .env.example.
- E2.74 (software-architect): revisão da ADR 0020 rev. 4 (R4-5) e da ADR 0018 (D-1) para a P-110-27.
- E2.76 (tech-lead): review do lote 5 do front, de ca063160 (outro repositório) a 661b7bb6 (outro repositório).
- E2.77 (qa-engineer): QA do lote 5 do front no mesmo intervalo.
- E2.78 (security-engineer): segurança do lote 5 do front no mesmo intervalo.
- E2.79 (devops-engineer): revalidação curta do parecer de devops do lote 5 do front no 661b7bb6 (outro repositório) (digests fixados), com os recomendados da segurança (A1 a A4) e do review (A2) registrados para o pipeline e o Kubernetes.
- E2.80 (devops-engineer): ficha com o endereço de produção metricas-dspd.prd.redeunifique.com.br (P-110-28) e o APONTAMENTO_HOSTS de produção.
- E2.81 (react-frontend): K-424 no front: renomear a função local da spec 069-l9a, .prettierignore e .env.example na raiz, format:check cobrindo e2e (ou e2e fora dele, como no monorepo, escrito), scripts gate/hash-base-mock/verificar-fronteiras sem caminhos de packages e docs/qa que não existem no front.
- E2.82 (tech-lead): review do APONTAMENTO_HOSTS (709e15e2..bb4d317e) e da coerência com as ADRs da branch docs/110-adr-apontamento-hosts.
- E2.83 (qa-engineer): QA do APONTAMENTO_HOSTS no mesmo head.
- E2.84 (security-engineer): segurança do APONTAMENTO_HOSTS no mesmo head, com as ADRs.
- E2.85 (node-backend): volta 1 do APONTAMENTO_HOSTS com os achados dos três portões: recusar IP na variável (R7-2), recusar APONTAMENTO_NOMES=1 com APONTAMENTO_HOSTS preenchida (R7-4), testes R7-5 que faltam, docs/api/apontamento.md.
- E2.86 (software-architect): ADR 0020 revisão 7: R7-4 de recomendação a regra e a normalização de espaços em volta de cada item escrita na R7-2.
- E2.87 (qa-engineer): roteiro de smoke da homologação no cluster (metricas-dspd.homol.redeunifique.com.br), para o dono e o DevOps rodarem depois de cada promoção: painéis abrem, aba Apontamento 200 com APONTAMENTO_HOSTS e 421 com Host forjado, front na 8080 com API_UPSTREAM, health, sem dado de pessoa visível.
- E2.88 (tech-lead): review do K-424 do front, de c96ae08a (outro repositório) a f9d55eb9 (outro repositório).
- E2.89 (qa-engineer): QA do K-424 do front no mesmo intervalo.
- E2.90 (node-backend): worker depois do merge da develop (86e798f0): cobertura de branches do server 99.97% (4697/4698) reprova o pronto; achar o ramo descoberto e cobri-lo com teste, sem baixar o limite.
- E2.91 (react-frontend): K-426 no front: F8 de gráficos com a mesma medida no gate.mjs e no pronto, hash-base do e2e/package.json resolvido, verificar-fronteiras sem verificação que passa vazia.
- E2.92 (node-backend): marco zero da T2.6 em 2026-11-19 (P-110-29 = A): versões de critério anteriores ao marco não geram marcação nos gráficos; o registro delas fica; a partir do marco, toda mudança volta a marcar.
- E2.93 (tech-lead): delta do review do APONTAMENTO_HOSTS (bb4d317e..696d4e9f) e alinhamento com a ADR 0020 R7 da branch docs/110-adr-apontamento-hosts.
- E2.94 (qa-engineer): delta do QA do APONTAMENTO_HOSTS no mesmo intervalo.
- E2.95 (security-engineer): delta da segurança do APONTAMENTO_HOSTS no mesmo intervalo.
- E2.96 (tech-lead): delta do review do worker: o teste novo de server/tests/outbox-drenar.test.ts (282c69f7, sobre o merge da develop) que cobre o ramo processar ?? processarOutbox de drenar.ts.
- E2.97 (tech-lead): review do K-426 do front, de d2c24572 (outro repositório) a f2ecd021 (outro repositório).
- E2.98 (qa-engineer): QA do K-426 do front no mesmo intervalo.
- E2.99 (software-architect): desenho do lote 3 (jobs e migração) pronto para implementar logo depois de worker e APM na develop: separar vm-preparar em migrar e preparo de uma vez por versão (com o ref-sync-sle), agregador ref-sync-tudo, contrato dos jobs (idempotência, SIGTERM, código de saída, marca d'água, fuso America/Sao_Paulo), proteção contra reprojeção com coleta ativa, K-422 (WORKER_FONTES e o consumidor do Acelerato) e as partes de servidor do K-423; arquivos por lote, testes e a ordem.
- E2.100 (node-backend): fatia F6 do lote 3 (docs/architecture/110-lote3-jobs.md, seção 4): dia civil de America/Sao_Paulo por hojeEmBrasilia nas entradas ref-sync-* e criterios-*, com o teste de fuso.
- E2.101 (tech-lead): revisão do desenho do lote 3 (docs/architecture/110-lote3-jobs.md) antes das fatias F0 a F5 e F7: contrato de job, cortes por arquivo, riscos e classe de cada fatia.
- E2.75 (devops-engineer): docs de implantação em dia: ficha (hostname real de homologação, APONTAMENTO_HOSTS, API_UPSTREAM e porta 8080 do front), K-421 (roteiros do dono sem o worker em produção) e a parte de docs do K-423 (linha do APM por --import, ref-sync-sle por release).

## Fora do escopo
- Níveis 2, 3 e 4 (explicação, mudança de código e ficha) até o dono escolher a dimensão.
- Copiar a skill para o projeto (R-COPIA) e abrir chamado no Acelerato.

## Suposições

## Perguntas na fila

## Decisões do usuário (registro literal)
ORDEM DO DONO (2026-11-18 09:47): triagem nível 1 da skill, só leitura; os níveis seguintes só com a escolha do dono → "execute o ship to production do claude dev"
ORDEM DO DONO (2026-11-18 09:51): plano das 9 dimensões da triagem; executar o que é do time; listar ao dono o que depende dele ou de outras equipes → "Gere em um plano com tudo que precisa ser feito, faca o que voce consegue e o que nao me avisa."
ORDEM DO DONO (2026-11-18 09:54): conectar o repositório ao GitLab (GitDev), atualizar com o que entrou no GitHub depois da migração e seguir o plano do ship-to-production → "eu migrei para o git lab e o proejto esta no link, me aju de a conectar la e atualizar o projeto e fazer as mudancas | https://gitdev02.redeunifique.com.br/protheus/metricas-dspd"
PERGUNTA AO DONO (2026-11-18 09:56): plano docs/devops/110-plano.md, lista B → "P-110-1: o runtime de homologação e produção passa a ser o Kubernetes do DevOps da Unifique (A: sim, a VM, o Compose de produção e o K-340 se encerram, e o time escreve a ADR nova) ou fica a VM (B: o chamado volta do DevOps)? Recomendação: A."
DECISÃO DO DONO (2026-11-18 09:56): gitdev02 protheus/metricas-dspd recebe o back-end; um segundo projeto no GitDev recebe o front-end (link a caminho) → "esse que te passei vai ser de back end, vou te passar um para front porque o padrao pede separado" · atributos: confere=seguro; forge=0.47.4
DECISÃO DO DONO (2026-11-18 10:03): P-110-1: o runtime de homologação e produção passa a ser o Kubernetes do DevOps da Unifique; a VM, o Compose de produção e o K-340 se encerram; o time escreve a ADR nova → "A" · atributos: confere=seguro; forge=0.47.4
PERGUNTA AO DONO (2026-11-18 10:03): docs/architecture/110-divisao-repositorios.md → "P-110-2: a biblioteca de cálculo (contratos, metricas, mock) vai para o front-end como pacote publicado no registry npm do GitDev a partir do back-end (A, recomendado), ou como dependência git por tag (B)?"
DECISÃO DO DONO (2026-11-18 10:08): P-110-2: a biblioteca (contratos, metricas, mock) vai ao front-end como pacote publicado no registry npm do GitDev a partir do back-end, os três na mesma versão → "A" · atributos: confere=seguro; forge=0.47.4
PERGUNTA AO DONO (2026-11-18 10:08): docs/architecture/110-divisao-repositorios.md → "P-110-4: no projeto do front-end, preservar a história do git (cópia filtrada só com web e e2e, A, recomendado) ou começar com um commit único (B)?"
DECISÃO DO DONO (2026-11-18 10:11): P-110-4: o projeto do front-end nasce com a história do git preservada (cópia filtrada só com web e e2e, git filter-repo num clone descartável) → "A" · atributos: confere=seguro; forge=0.47.4
PERGUNTA AO DONO (2026-11-18 10:11): docs/architecture/110-divisao-repositorios.md; a pergunta é ao DevOps da Unifique pelo dono → "P-110-7: o pipeline do front-end poderá baixar a imagem da API do registry de contêiner do GitDev para rodar os testes e2e que conferem a API (A, recomendado; sem isso esses controles saem do portão do front), ou não (B)?"
DECISÃO DO DONO (2026-11-18 10:13): P-110-7: o pipeline do front-end usa a imagem da API do registry do GitDev; os testes e2e que conferem a API rodam com Testcontainers → "A, roda tudo com testcontainers" · atributos: confere=seguro; forge=0.47.4
PERGUNTA AO DONO (2026-11-18 10:13): fila de merge está segura no GitHub desde 09:56 → "P-110-9: a partir de quando o GitDev passa a ser o único lugar de trabalho? A (recomendado): agora; o GitHub congela só para leitura, a fila de merge e o CI passam ao GitDev depois de trazer para lá o que entrou no GitHub. B: só depois da divisão em dois projetos; até lá, tudo segue no GitHub."
DECISÃO DO DONO (2026-11-18 10:14): P-110-9: o GitDev passa a ser o único lugar de trabalho agora; trazer ao GitDev o que entrou no GitHub depois da migração; o GitHub congela só para leitura; fila de merge e CI passam ao GitDev → "A" · atributos: confere=seguro; forge=0.47.4
PERGUNTA AO DONO (2026-11-18 11:17): fila352-ASSISTENTE-comparacao → "P-110-10: o GitDev tem só uma cópia sem história da main de 17/11 (2 commits do Matheus). A: juntar sem force, com um merge que traz toda a história do GitHub por cima da cópia e preserva os 2 commits (recomendado; a main você empurra). B: substituir por force push, apagando os 2 commits (o time não usa force; teria de ser você, liberando force nas branches protegidas)."
DECISÃO DO DONO (2026-11-18 11:18): P-110-10: juntar sem force (merge --allow-unrelated-histories da origin/X sobre a gitlab/X em main, homolog e develop); develop e homolog o assistente envia; main o dono envia → "A, temos que levar os fontes mais atualizados para la ja com tudo que esta na main, homolog e dev. Para continuar o trabalho." · atributos: confere=seguro; forge=0.47.4
DECISÃO DO DONO (2026-11-18 12:31): P-110-3: back-end e front-end em repositórios separados no GitDev (protheus/metricas-dspd e protheus/metricas-dspd-frontend), não só pipelines separados → "repositorios separados conforme te mandei" · atributos: confere=seguro; forge=0.47.4
ORDEM DO DONO (2026-11-18 12:44): prioridade: lotes do plano 110 (ship-to-production) e deixar o projeto no GitDev normalizado (configurações, proteção de branches, referências ao GitHub no repositório) → "foque em fazer as coisas que o cluade dev pediu e normalizar o gitlab"
PERGUNTA AO DONO (2026-11-18 12:44): mensagem do dono depois da decisão P-110-1 = A → "P-110-11: 'em cima da main do git lab vai rodar a producao em uma vm' muda a decisão do Kubernetes (P-110-1 = A)? A: a VM é a produção provisória agora, a partir da main do GitDev, e o Kubernetes do DevOps vem depois (o plano 110 segue). B: a VM é a produção definitiva; o Kubernetes sai, e a ADR 0033 e os lotes de imagem e ficha mudam."
DECISÃO DO DONO (2026-11-18 12:49): P-110-11: a VM é a produção provisória agora, a partir da main do GitDev; o Kubernetes do DevOps da Unifique vem depois; o plano 110 segue → "A" · atributos: confere=seguro; forge=0.47.4
PERGUNTA AO DONO (2026-11-18 12:50): K-396 e trava C2 contra a regra R04 da skill → "P-110-12: no Kubernetes, a migração do banco roda sozinha a cada versão nova, sem a confirmação manual de backup, e o backup antes da troca fica com o DBA ou o DevOps (A, recomendado; na VM provisória a trava manual continua como hoje), ou a confirmação manual continua também no Kubernetes (B; o DevOps tende a devolver o chamado)?"
ORDEM DO DONO (2026-11-18 13:29): prioridade agora: ambiente de homologação → "foque em montar um ambeinte de hml"
PERGUNTA AO DONO (2026-11-18 13:29): ordem do dono de focar no ambiente de homologação → "P-110-13: onde a homologação deve rodar? A: na VM provisória, como um segundo ambiente ao lado da produção (outro projeto do Compose, outra porta e outro banco), alimentado pela branch homolog do GitDev (recomendado: fica pronto com o que já existe). B: só local, na máquina do dono (pnpm run homolog:subir, que já existe). C: no Kubernetes do DevOps (depende deles)."
DECISÃO DO DONO (2026-11-18 13:31): P-110-13: a homologação roda na VM provisória, como segundo ambiente ao lado da produção (outro projeto do Compose, outra porta, outro banco), alimentada pela branch homolog do GitDev → "A" · atributos: confere=seguro; forge=0.47.4
ORDEM DO DONO (2026-11-18 13:37): tirar private dos package.json de contratos, metricas e mock (branch feature/110-l3-pacotes), para o pipeline do DevOps publicar; o coletor continua fora do pacote (ADR 0020) → "a pipeline esta em hml, porem os pacotes estao como private, tire"
DECISÃO DO DONO (2026-11-18 13:45): o pipeline do GitDev roda primeiro sem os testes e os testes entram depois; até lá os MRs aprovados nos portões são mesclados com o pipeline atual verde, e o assistente segue rodando a suíte local antes de cada merge como registro → "rode primeiro sem testes, depois colocamos os testes" · atributos: confere=rapido; forge=0.47.4
DECISÃO DO DONO (2026-11-18 13:49): respostas à lista do DevOps: 1 os testes entram no pipeline na próxima etapa; 2 a publicação dos pacotes sai do pipeline do back-end; 3 o front instala os pacotes pelo GitLab; 4 Kubernetes, 5 banco e 6 cofre ficam com o DevOps; 7 a rede é interna; 8 os valores do APM vão no cofre; 9 não há ferramenta da empresa para vigiar dependências → "1- sim na proxima vai rodar por enquanto nao e necessario, 2 -sim, 3- sim vai instalar pelo kitlab,4 5 e 6 o devs vao fazer.7 -sim interno, 8- sim vai no cofre, 9- nao tem ferramenta." · atributos: confere=seguro; forge=0.47.4
ORDEM DO DONO (2026-11-18 13:54): pelo assistente do app: o 110-l3 (pacotes sem private) foi enviado sem a prova final (o pronto com os 3 testes da ADR 0020 não rodou nesta versão); os portões ainda precisam passar antes do merge → "envie os pacotes / salte a prova e envie agora"
DECISÃO DO DONO (2026-11-18 13:55): a biblioteca continua publicada a partir do back-end (sem terceiro repositório); reconfirma a P-110-2 → "A" · atributos: confere=seguro; forge=0.47.4
ORDEM DO DONO (2026-11-18 14:05): prioridade: subir o código do front-end para protheus/metricas-dspd-frontend antes do resto (passo 4 da divisão antes da publicação dos pacotes); depois terminar a ficha de implantação (lote 6) → "preciso que por primeiro suba o codigo do front end | ai termine a ficha de implantacao"
ORDEM DO DONO (2026-11-18 14:06): comandos dos jobs agendados de coleta real (BusinessMap e Acelerato) para o Kubernetes (CronJob) e para a VM provisória, com horário, fuso, variáveis e comportamento em falha → "tambem crie os comandos para rodar os crons que buscam os dados reais do acelerato e do Bm"
DECISÃO DO DONO (2026-11-18 14:09): P-110-12: no Kubernetes a migração roda sozinha a cada versão nova, sem confirmação manual, e o backup antes da troca fica com o DBA ou o DevOps; na VM provisória a confirmação manual de backup continua → "A" · atributos: confere=seguro; forge=0.47.4
DECISÃO DO DONO (2026-11-18 14:09): P-110-14 (pergunta 3 da ficha): sem login por enquanto; o sistema fica disponível só na rede interna; SSO fica para depois → "B, neste momento nao precisa esta disponivel so na rede interna" · atributos: confere=seguro; forge=0.47.4
DECISÃO DO DONO (2026-11-18 14:10): P-110-15 (pergunta 2 da ficha): endereços internos metricasdsps.prod (produção) e metricasdsps.hml (homologação); grafia dsps a confirmar com o dono (o projeto é DSPD) → "metricasdsps.prod ou .hml" · atributos: confere=seguro; forge=0.47.4
DECISÃO DO DONO (2026-11-18 14:12): P-110-16 (pergunta 11 da ficha): o Acelerato é lido pela tabela MySQL com TLS fixado (ADR 0023, como o código faz), só leitura; o CLAUDE.md é atualizado com o ok do dono → "A" · atributos: confere=seguro; forge=0.47.4
DECISÃO DO DONO (2026-11-18 14:13): P-110-17 (pergunta 10 da ficha): abrir o chamado agora com o servidor ainda em tsx declarado como pendência na ficha; o lote 5 (compilar) corre em paralelo → "A" · atributos: confere=rapido; forge=0.47.4
PERGUNTA AO DONO (2026-11-18 14:13): fila385-ASSISTENTE-k420-bloqueio → "P-110-18: o pipeline de MR do GitDev termina failed sem nenhum job (o único job do DevOps, publish-homolog, não roda em MR). A: até o DevOps acertar, mesclar quando o pipeline de MR for exatamente esse caso (0 jobs, sem erro de YAML, conferido a cada MR) e a suíte local estiver verde e anexada ao MR, e pedir ao DevOps um job ou regra para MR (recomendado). B: esperar o DevOps acertar o pipeline de MR antes de qualquer merge."
DECISÃO DO DONO (2026-11-18 14:15): P-110-18: até o DevOps acertar o pipeline de MR, mesclar quando o pipeline de MR for exatamente o caso failed sem nenhum job e sem erro de YAML (conferido a cada MR) e a suíte local verde estiver anexada ao MR; pedir ao DevOps um job ou regra para MR → "A" · atributos: confere=rapido; forge=0.47.4
DECISÃO DO DONO (2026-11-18 14:16): P-110-19: para instalar os pacotes do registro do GitDev, usar só durante o install o token que o glab do dono já guarda (variável de ambiente no momento do comando, nunca em arquivo do repositório nem em mensagem) → "B" · atributos: confere=rapido; forge=0.47.4
DECISÃO DO DONO (2026-11-18 14:17): P-110-15 corrigida: endereços internos metricasdspd.prod (produção) e metricasdspd.hml (homologação), com D → "A" · atributos: confere=seguro; forge=0.47.4
DECISÃO DO DONO (2026-11-18 14:17): P-110-20 (pergunta 6 da ficha): a homologação na VM roda com coleta real desde o início (fase 2 do docs/devops/110-homologacao-vm.md), com banco separado do DBA e senhas diferentes das da produção → "B" · atributos: confere=seguro; forge=0.47.4
DECISÃO DO DONO (2026-11-18 14:18): P-110-21 (pergunta 7 da ficha): horários mantidos em America/Sao_Paulo, em produção e homologação: BusinessMap 06:00 diário, Acelerato 06:30 diário, releitura do Acelerato domingo 07:30, referências domingo 05:00 → "A" · atributos: confere=seguro; forge=0.47.4
DECISÃO DO DONO (2026-11-18 14:19): P-110-22 (pergunta 8 da ficha): o dono autoriza janelas de reprocessamento do Acelerato fora do horário de coleta (ex.: 20h às 05h), com aviso de 1 dia útil; a coleta do Acelerato fica parada só durante a janela → "A" · atributos: confere=seguro; forge=0.47.4
DECISÃO DO DONO (2026-11-18 14:20): P-110-23 (pergunta 9 da ficha): 2 réplicas da api e 2 da web no Kubernetes; os jobs de coleta sem réplica → "A" · atributos: confere=seguro; forge=0.47.4
DECISÃO DO DONO (2026-11-18 14:21): P-110-24 (perguntas 1 e 5 da ficha): o dono é o dono técnico e contato; ele fornece ao cofre os valores do BusinessMap e do MySQL do Acelerato; o certificado do Acelerato entra como variável (ACELERATO_MYSQL_TLS_CERT_PEM); senhas dos papéis pelo DBA, sal gerado uma vez, APM pelo DevOps → "1- Eu, 2- Eu, 3 - como variavel" · atributos: confere=seguro; forge=0.47.4
DECISÃO DO DONO (2026-11-18 14:24): P-110-25: PESSOA_ELIMINADA_SAL diferente por ambiente (homologação e produção), gerado uma vez cada e guardado no cofre do DevOps → "A" · atributos: confere=seguro; forge=0.47.4
DECISÃO DO DONO (2026-11-18 14:25): campo Dono / contato da ficha: Rodrigo Isensee, Coordenador de Sistemas Corporativos → "Sou Coordenador de Sistemas Corporativos" · atributos: confere=seguro; forge=0.47.4
DECISÃO DO DONO (2026-11-18 15:10): P-110-26: no front, o .githooks/pre-push deixa de chamar os dois scripts do back-end (front e back independentes); nada é copiado. → "A" · atributos: confere=seguro; forge=0.47.4
PERGUNTA AO DONO (2026-11-18 15:24): P-110-27: a aba Apontamento em https://metricas-dspd.homol.redeunifique.com.br dá HTTP 421 porque a API só aceita a aba em localhost/127.0.0.1/::1 ou um IP privado (ADR 0020 rev. 4, R4-5, proteção contra DNS rebinding; ADR 0018 D-1 loopback até o SSO). Pergunta ao dono: A) liberar a aba nos endereços oficiais de homolog e produção por configuração (lista fechada, nomes de pessoa desligados, revisão de segurança); B) manter a aba fechada fora da máquina local até haver SSO. Recomendação A. O endereço real de homolog também difere do da ficha (metricasdspd.hml). → "porque estou com esse erro em hml?"
DECISÃO DO DONO (2026-11-18 15:25): P-110-27 = A: a aba Apontamento passa a aceitar, além de localhost/127.0.0.1/::1 e APONTAMENTO_REDE_LOCAL, os nomes de APONTAMENTO_HOSTS (lista por ambiente, lida em runtime, comparação exata de Host e Origin, sem sufixo nem curinga); o proxy do DevOps repassa o Host original. Revisa ADR 0020 rev. 4 R4-5 e ADR 0018 D-1. → "Precisamos de uma variável com os nomes aceitos (ex.: APONTAMENTO_HOSTS=metricas-dspd.homol.redeunifique.com.br), lida em runtime, para cadastrarmos por ambiente. Comparação exata continua valendo." · atributos: confere=seguro; forge=0.47.4
DECISÃO DO DONO (2026-11-18 16:03): P-110-28: endereço de produção é metricas-dspd.prd.redeunifique.com.br (homologação metricas-dspd.homol.redeunifique.com.br); entra na ficha e no APONTAMENTO_HOSTS de produção. → "metricas-dspd.prd.redeunifique.com.br" · atributos: confere=seguro; forge=0.47.4
PERGUNTA AO DONO (2026-11-18 16:48): P-110-29: a regra inviolável T2.6 manda marcar nos gráficos toda mudança de critério com data. Leituras: A) as mudanças de critério registradas durante o desenvolvimento deixam de contar; o marco zero do sistema passa a ser 2026-11-19 e só mudanças a partir dele geram o aviso (recomendado); B) o aviso some de vez (contra a T2.6, exigiria mudar a regra do briefing); C) a data das mudanças atuais passa a ser 2026-11-19 (o aviso some hoje e volta nas séries que cruzarem amanhã). → "retire o aviso Esta série atravessa uma mudança de critério. Não compare antes e depois diretamente das metricas ele deve comecar a valer a partir de amanha."
DECISÃO DO DONO (2026-11-18 16:50): P-110-29 = A: 2026-11-19 é o marco zero do sistema para a T2.6: as mudanças de critério registradas antes dele (desenvolvimento) não geram mais o aviso 'Esta série atravessa uma mudança de critério'; o registro delas fica (nunca sobrescrever histórico); mudanças a partir de 2026-11-19 voltam a gerar o aviso. → "A" · atributos: confere=seguro; forge=0.47.4
DECISÃO DO DONO (2026-11-18 17:12): P-110-30: o banco de homologação (separado da produção) já foi criado pelo DBA e as senhas estão no cofre; sai da lista de pendências do dono e da ficha. → "Pedir ao DBA o banco de homologação e cuidar das senhas no cofre.: isso ja esta certo o dba fez la" · atributos: confere=seguro; forge=0.47.4
ORDEM DO DONO (2026-11-18 17:14): O-110-31: prioridade ao pedido 110 (ship-to-production do claude-dev) antes de qualquer outro trabalho; a fila antiga e o porte das entregas antigas para o front ficam para depois. Contexto: o dono informou que a produção já está sendo feita (DevOps). → "preciso acabar as mudancas do claude-dev antes"
PERGUNTA AO DONO (2026-11-18 17:23): P-110-32: o pacote de gráficos do front tem 134 KB comprimido, acima do teto de 130 KB da ADR 0003 (estouro antigo, escondido por uma medição estreita). A) reduzir o pacote até caber em 130 KB (tarefa do time, sem mexer no teto); B) subir o teto para 135 KB com registro na ADR 0003 (recomendado: 4 KB é cerca de 3%, impacto de carregamento desprezível na rede interna, e libera o 110 sem retrabalho). → "(pergunta do Jarvis)"

## Histórico
- 2026-11-18 09:47: brief selado docs/briefs/110-ship-to-production-devops-engineer-1.md a33b625d3635cdc1699b4d806d6fffa44ccc8a31ffca558f36a1b856049572dc
- 2026-11-18 09:51: brief selado docs/briefs/110-ship-to-production-devops-engineer-2.md cf0699b0ddaf034b45a5ebf6f2850b8b7b108c55f4932377b77be25842482b35
- 2026-11-18 09:56: Link do front-end no GitDev passado pelo dono: https://gitdev02.redeunifique.com.br/protheus/metricas-dspd-frontend
- 2026-11-18 09:57: brief selado docs/briefs/110-ship-to-production-software-architect-1.md cdef9774eae419de97c8fba91294958253c68ac9ad6eb2959d3c3e42bf53889b
- 2026-11-18 10:03: brief selado docs/briefs/110-ship-to-production-software-architect-2.md 55fb475645bec258dd4cb900c627fe832840015146c85ecea019cf99caeb1dd2
- 2026-11-18 10:06: E2.3 entregue (software-architect-2): ADR do runtime em Kubernetes como proposta. O Jarvis renumerou para 0033, porque o plano 098 reserva a 0031 e a 0032; arquivo docs/architecture/adr/0033-runtime-kubernetes-devops-unifique.md.
- 2026-11-18 10:18: brief selado docs/briefs/110-ship-to-production-software-architect-3.md 14ebf59514fa4e1a0b3f8ae63481a12d412786fc65f2ce74c5c8612270fc1386
- 2026-11-18 11:46: GitDev sincronizado sem force (fila354-ASSISTENTE): develop ab7c0dae e homolog b5d15db5 com a árvore igual ao GitHub e os 2 commits do Matheus na história; 9 branches de trabalho e 4 tags enviadas. main pronta em c4b1fb3d, à espera do push do dono.
- 2026-11-18 12:24: main no GitDev por MR !1 (sync/github-main), aberto pelo assistente a pedido do dono; o dono aprova e mescla. Dono liberou ~/MetricasDSPD-wt; worktrees dos lotes 1 e 2 pedidas (fila357).
- 2026-11-18 12:24: Dono respondeu 'pronto' sobre o MR !1 da main no GitDev; pedida a conferência e a troca do origin para o GitDev (fila358).
- 2026-11-18 12:25: brief selado docs/briefs/110-ship-to-production-devops-engineer-3.md fd1c4ff63c0554d7026b314e2e071618576bc5a5025810f4140ef4dd335b7934
- 2026-11-18 12:25: brief selado docs/briefs/110-ship-to-production-node-backend-1.md 9ed3960e95cab01ecfbf8437f49ca06690c6cd2c01341ac04719dfd57f712266
- 2026-11-18 12:30: brief selado docs/briefs/110-ship-to-production-node-backend-2.md 455ef365eed60797bbc2d2876f309b96586eb5a251c04d84e279a38a2ad91317
- 2026-11-18 12:32: brief selado docs/briefs/110-ship-to-production-node-backend-3.md 80218aa4518830ac894f1b41731c47870ebaf3699fda553397185c5c1fbfab63
- 2026-11-18 12:32: brief selado docs/briefs/110-ship-to-production-node-backend-4.md a46ccab2d23ed3784147c44717c5937fe8b1e886ebccf35fad9fbca992eff85c
- 2026-11-18 12:35: brief selado docs/briefs/110-ship-to-production-tech-lead-1.md 8ab7e0ce8a7cd660aec40bb4c3b91c48b25125c9fe02207aaeeb216329779204
- 2026-11-18 12:36: brief selado docs/briefs/110-ship-to-production-qa-engineer-1.md 698f46950f3429c3c36fb657f369869e6a68f8739efdce3eb0e5bd35365d1d24
- 2026-11-18 12:36: brief selado docs/briefs/110-ship-to-production-security-engineer-1.md 4b5b6f5c24670f64f7c4b911a34d43265817a480ce971172b480b7a5dc302361
- 2026-11-18 12:36: brief selado docs/briefs/110-ship-to-production-tech-lead-2.md c9567ebe862e8d45156ac2090c67c19e97823ed1215bd4f7fef844cb034ebc81
- 2026-11-18 12:36: brief selado docs/briefs/110-ship-to-production-qa-engineer-2.md ceb3fde6f80cf11b4f61549fd0582c2642f16b141624912368049a1a5b10c0a0
- 2026-11-18 12:36: brief selado docs/briefs/110-ship-to-production-security-engineer-2.md a7dcbc2d44b6cdec607cb27794419e09f9f79332390169c78d0abd39c8c88d7d
- 2026-11-18 12:41: brief selado docs/briefs/110-ship-to-production-software-architect-4.md d46e40d7a0ee0aee71e5bde468ceabc72d64e9d8c39e47f8018ab5a37682d9a3
- 2026-11-18 12:41: brief selado docs/briefs/110-ship-to-production-node-backend-5.md 4cea4662f62c226aa5b9c36614adcf5706bf41a24196e1edeb5220e8634ec0d5
- 2026-11-18 12:42: brief selado docs/briefs/110-ship-to-production-tech-lead-3.md 88b7f41fe928406a3eefa10946889ea721f7f72eaab2f9bfe23ecc1372a2b494
- 2026-11-18 12:44: brief selado docs/briefs/110-ship-to-production-devops-engineer-4.md b24e7c911e4a6faa2b677c29a0115f83950329b2d0c5deb1f88f54b3d6ccbd3e
- 2026-11-18 12:51: brief selado docs/briefs/110-ship-to-production-software-architect-5.md 87edf5d2c4c8d2da44b26103fee709d45348defb7936e29201a622ce2c1068e4
- 2026-11-18 12:53: prova do passo 2 da divisão (fila366-ASSISTENTE): oráculo IGUAL. Web 119 arquivos e 1928 testes com os pacotes .tgz, os três hashes da base mock iguais, Node ESM e tsc nodenext rc 0. Só o lint do pronto falhou nos dois .mjs novos.
- 2026-11-18 12:53: brief selado docs/briefs/110-ship-to-production-node-backend-6.md 1a2998a911aeb513c26fd696ab3b30b1dd6ed11ce7ace6ab33c92feda9ec8a02
- 2026-11-18 12:59: brief selado docs/briefs/110-ship-to-production-node-backend-7.md bc0f32d64861c4ccac6ac3dc361c6f8428070d273df824d7cccf8225a73cd9c2
- 2026-11-18 12:59: brief selado docs/briefs/110-ship-to-production-security-engineer-3.md 89ddd604e9c1ba95da945f990f45a784ad12893eda95917c9ea7664816560ce7
- 2026-11-18 13:04: brief selado docs/briefs/110-ship-to-production-node-backend-8.md 7c6cd3a5321141fba18a2707ccda11542d183cc5318c8f80a9081b5d6d12de62
- 2026-11-18 13:10: brief selado docs/briefs/110-ship-to-production-node-backend-9.md ee7a841235a903c20b15faf20ad61fceea68992c4fa74644d57fa5565b9b80ed
- 2026-11-18 13:12: brief selado docs/briefs/110-ship-to-production-tech-lead-4.md 7f92c2cd9ca9d4134c7ff2065cc4f3e5ba842e632a2748334f5df068ef6fe396
- 2026-11-18 13:12: brief selado docs/briefs/110-ship-to-production-qa-engineer-3.md 00d55df48721005c1de2c6b3c5cad82d0511d9e3dda45fb325114e0ef265e476
- 2026-11-18 13:13: brief selado docs/briefs/110-ship-to-production-security-engineer-4.md 4e174944125da7c4579103e31960111daaeb6901803e1a024fedc97a14f06221
- 2026-11-18 13:13: brief selado docs/briefs/110-ship-to-production-devops-engineer-5.md 094a9e835b8841e7b0b50da2e4db950055c3a8f2bbee58031d2659ae92635419
- 2026-11-18 13:16: brief selado docs/briefs/110-ship-to-production-node-backend-10.md 77ce647ec9281afde0278b1390943b0bf237aa826abb834c7a6d38864bd197c7
- 2026-11-18 13:17: brief selado docs/briefs/110-ship-to-production-tech-lead-5.md a03e2430da5e7ae004d2f1ab6914c2cca11e59ae46527f502be1e1ac9ba227e0
- 2026-11-18 13:17: brief selado docs/briefs/110-ship-to-production-qa-engineer-4.md 1f4618e0e75a53f1b6744f0d048a3535942b5d299be4c9f3bed021dce62228c0
- 2026-11-18 13:17: brief selado docs/briefs/110-ship-to-production-security-engineer-5.md 7124abd39f166aa5db2b1318dba13b1f6c7b8e80b1024b0c9ff7e43cbcb96247
- 2026-11-18 13:18: brief selado docs/briefs/110-ship-to-production-devops-engineer-6.md e6d8e2d09af6139499cd537105d5233827a366c46f934e89ffad1c9faef92186
- 2026-11-18 13:21: O DevOps (Kleberson Sartori) mesclou na develop do GitDev o .gitlab-ci.yml (7891f61f, MR ci-pipeline), que inclui o pipeline mantido em devops/pipelines (protheus/metricas-dspd/index.yml); conferência dos jobs pedida ao assistente (fila375).
- 2026-11-18 13:22: brief selado docs/briefs/110-ship-to-production-security-engineer-6.md eabc563d7028178841a8f652cb871ee706ed5098cc15efab67307856efa202a7
- 2026-11-18 13:24: brief selado docs/briefs/110-ship-to-production-node-backend-11.md 8aeb1724d88e9c7f9501557a80b12a5c46f9ce0ca58c0cebb054f1e9916b51ec
- 2026-11-18 13:29: brief selado docs/briefs/110-ship-to-production-devops-engineer-7.md 5d204506cbb7464851b7e3f7ddf0cb9d4423fabecd8d5ea20c6abc7920227d42
- 2026-11-18 13:30: brief selado docs/briefs/110-ship-to-production-node-backend-12.md 2b64a615dc7cd12a07b63c6729c80f3b7ba2feda64b0165076f40eb420747194
- 2026-11-18 13:31: brief selado docs/briefs/110-ship-to-production-devops-engineer-8.md 76d3748d1b7d3bcb33c40e131fb3f3fe85ed7636733042cb436b0b251de9494b
- 2026-11-18 13:34: brief selado docs/briefs/110-ship-to-production-node-backend-13.md 4d0cb4cc3efd671d5a0f6ff87aeff846d7f1fd7c5ff958d9c9645354fc6f059c
- 2026-11-18 13:38: brief selado docs/briefs/110-ship-to-production-node-backend-14.md 738d0d63fedc320b8b7271d596d303c409f789aa75d0619e1ee8de8fd6fb103b
- 2026-11-18 13:39: Dono: os pontos 1 a 4 da lista ao DevOps foram feitos com o DevOps (pipeline no GitDev, branches protegidas, registro npm e registro de imagens) - mensagem: com o devops foram feitos.
- 2026-11-18 13:39: Dono: o registro npm do GitDev não precisa de token (mensagem: 3- nao precisa de token).
- 2026-11-18 13:41: brief selado docs/briefs/110-ship-to-production-tech-lead-6.md e978f1412c6081b38d8863bd468537f096db2166387cf4ebf0eae5b8fdadeac8
- 2026-11-18 13:42: brief selado docs/briefs/110-ship-to-production-qa-engineer-5.md c53000998f7ab6bfb57a81a84d59254c74f85652a48c75aea297c53911f4c256
- 2026-11-18 13:42: brief selado docs/briefs/110-ship-to-production-security-engineer-7.md ffdee366d9c11ccc26662fe5f978cf4990645d58281d2c635cf355e67cc5aba7
- 2026-11-18 13:42: brief selado docs/briefs/110-ship-to-production-devops-engineer-9.md 99a634169727b640d835cfd3081a2074448a42d7ed06813dc96b9be557658789
- 2026-11-18 13:47: brief selado docs/briefs/110-ship-to-production-tech-lead-7.md 6db669921ab78267d8e79e2be4ab8f1be697bd69d5e2de3d2b0936eb14c26d92
- 2026-11-18 13:47: brief selado docs/briefs/110-ship-to-production-qa-engineer-6.md b2dbbe11e9b264f8e1d3a6a798b035c4569a779078e9eeceea0af83a6493e712
- 2026-11-18 13:47: brief selado docs/briefs/110-ship-to-production-security-engineer-8.md e37f387caf6bae4076279efd079bd1d272866e82027b29aeaabdaa450b69c614
- 2026-11-18 13:47: brief selado docs/briefs/110-ship-to-production-devops-engineer-10.md 1b173501a16081112f173d5aa61ee48b98a7a3c87c1f62d78be1ac15b931d388
- 2026-11-18 13:55: brief selado docs/briefs/110-ship-to-production-tech-lead-8.md de0191b46dfd17ecac26a562dfaab0ca36d003722456b0bf0a0022c362898dfc
- 2026-11-18 13:55: brief selado docs/briefs/110-ship-to-production-qa-engineer-7.md 19e7af7891a3e8570c2945e6b59a0d814598eb683d5ae801f12bd3947c5be9ef
- 2026-11-18 13:55: brief selado docs/briefs/110-ship-to-production-security-engineer-9.md 28b034841c3428a53224842695719142fae2cfd88c37776ef3a9aa8a35ea343a
- 2026-11-18 14:01: brief selado docs/briefs/110-ship-to-production-node-backend-15.md 19bab7a3dc19edfe9e35457f357fb7bb49779aa261c6115e5f30985bb1fb504a
- 2026-11-18 14:05: brief selado docs/briefs/110-ship-to-production-devops-engineer-11.md e317232ff7b5ca1383d719a12faac553b88b496ababc9d740626edd2b3a99e9b
- 2026-11-18 14:06: Assistente com glab: o pipeline do DevOps só tem o job publish-homolog (publica os pacotes), não roda os nossos testes; só a main está protegida (develop e homolog não); merge_method=merge, squash opcional; registro npm = projeto 893. O Kleberson mesclou feature/110-l3-pacotes direto na homolog (b54584d1) e o pipeline publicou contratos, metricas e mock 0.1.0; o assistente conferiu os 3 .tgz publicados: nada do coletor, nenhum teste, sem private (ADR 0020 respeitada). A homolog ficou à frente da develop.
- 2026-11-18 14:06: brief selado docs/briefs/110-ship-to-production-devops-engineer-12.md 9ab87302b9b2a6f2e77769c9361550ddbc28723b2baf82e936274de095ea8649
- 2026-11-18 14:11: brief selado docs/briefs/110-ship-to-production-react-frontend-1.md 6597ad4f6498b2aeca8ca38c92d75c93a8c3f530c3caa36a4549371a1d8598c9
- 2026-11-18 14:14: Raiz do front escrita (react-frontend-1, E2.54); pendências: .dockerignore, .githooks/pre-push com scripts do back-end, e2e tests-api importando server/, scripts gate e hash-base-mock e verificar-fronteiras apontando para packages e docs/qa, testcontainers nos projetos *-api (dependência nova, passa pela segurança).
- 2026-11-18 14:21: brief selado docs/briefs/110-ship-to-production-devops-engineer-13.md 54bb70abf9360284b501eb8fa1f27f9a64cafd62dfb6e433351e4ae6ab10c7d2
- 2026-11-18 14:25: brief selado docs/briefs/110-ship-to-production-devops-engineer-14.md ee3948efa8390cf6557bef45fdd0c2fba794bc806eec2f5ac2dcbf04c3651093
- 2026-11-18 14:31: brief selado docs/briefs/110-ship-to-production-react-frontend-2.md a902bb341e74b4ee026e5ce3b6600569696827f01e4b602111aa56b53b22b602
- 2026-11-18 14:32: Front no GitDev: protheus/metricas-dspd-frontend, branch develop b6e9faf5 (287 commits, história preservada, README do Kleberson mantido, sem force). Link: https://gitdev02.redeunifique.com.br/protheus/metricas-dspd-frontend/-/tree/develop. Falhas conhecidas no pronto vão na volta do react-frontend (E2.59).
- 2026-11-18 14:34: Volta 1 da raiz do front entregue (react-frontend-2): format:check sem e2e, eslint com as regras do monorepo (lint.meta 56/56), spec tests-api/sem-zero-ajuste-069-l9a com função local no lugar do import de server/ (atenção do review: lógica de cálculo duplicada num teste do front e spec que depende de stub do back-end; avaliar levar a spec ao back-end), .dockerignore. O .githooks/pre-push do front fica para o dono.
- 2026-11-18 14:43: brief selado docs/briefs/110-ship-to-production-software-architect-6.md 30b136ab5231b5442d7dffdab6bc5be858e46ae0293c4aa5a9b300ae371b3bf1
- 2026-11-18 14:45: E2.60: ref-sync-sle não entra na rotina semanal; roda uma vez por release no preparo da versão (vm:preparar na VM; no Kubernetes, no comando de preparo do lote 3), porque o arquivo de prazos vai dentro da imagem e só muda com release (docs/architecture/110-ref-sync-sle.md). Corrigir docs/devops/110-crons-coleta.md:95 no K-423.
- 2026-11-18 14:50: brief selado docs/briefs/110-ship-to-production-devops-engineer-15.md ab312e479587640d8095d9d73e37e373bcc0b70bfd0091033710104575be1cb2
- 2026-11-18 14:51: brief selado docs/briefs/110-ship-to-production-tech-lead-9.md 9b2fdde954806d096611ae33b83e3ca1f2081549fa1da3006815360a36a80322
- 2026-11-18 14:54: brief selado docs/briefs/110-ship-to-production-tech-lead-10.md ac5f552e0a8f500b0bc78deb646a1fd34aae7089f47f851550700beb930273aa
- 2026-11-18 14:54: brief selado docs/briefs/110-ship-to-production-qa-engineer-8.md 63a23eed25579ceafa402a49d8b6ad848d8ef49578689a0a064695dc04597ad6
- 2026-11-18 14:55: brief selado docs/briefs/110-ship-to-production-security-engineer-10.md 5d17d3642814407597a50a6abd234a1daaddc05c0bf5ad9dae2ed21f7274a55f
- 2026-11-18 14:56: E2.62 entregue (tech-lead-9, sem commit na 110-docs): CLAUDE.md (Acelerato pela tabela MySQL com TLS fixado, ADR 0023; fluxo no GitDev por MR; pipeline do DevOps sem testes e suíte local anexada ao MR), README e 5 docs de engenharia sem GitHub. MR para a develop vai ao dono antes do merge por causa do CLAUDE.md.
- 2026-11-18 14:58: brief selado docs/briefs/110-ship-to-production-tech-lead-11.md e618e7b867fd553b40e65be1606819823bf86c4112c892efd2f22d801216f6f2
- 2026-11-18 15:02: brief selado docs/briefs/110-ship-to-production-tech-lead-12.md 061a9a263691d78f5256aa8b2f686f1e4498e774baae67048bebd3358aa95acc
- 2026-11-18 15:03: brief selado docs/briefs/110-ship-to-production-tech-lead-13.md 530f3deeb0c0a145ae8871e8667e0b341e8512f98f6064b70a260bda79e90d19
- 2026-11-18 15:04: brief selado docs/briefs/110-ship-to-production-tech-lead-14.md 9ecb6bc7c786f7010a0d162401aadf530cf668de843327b8e9a788c3693c2381
- 2026-11-18 15:08: 2026-11-18 15:08 E2.69 delta do review do MR !7 aprovado (A1, A3, A4 resolvidos; A5 a A7 recomendados vão a cartão). fila401: assistente commita as voltas e o parecer e envia, sem mesclar.
- 2026-11-18 15:10: 2026-11-18 15:10 fila401: voltas e parecer do MR !7 commitados e enviados, head aea51356595431c9d466d465e9c1d3944aa87fd0 (outro repositório: GitDev); pipeline 191730 com 0 jobs e sem erro de yaml (caso P-110-18); não mesclado, aguardando o dono.
- 2026-11-18 15:11: 2026-11-18 15:11 fila402: assistente cria feature/110-front-prepush no front e tira do pre-push as chamadas aos scripts do back-end (P-110-26); MR para a develop do front sem mesclar, depois review.
- 2026-11-18 15:16: brief selado docs/briefs/110-ship-to-production-devops-engineer-16.md dc19eec02be6c2641fb254618e21299d9a6dc67922e3a5a9539741cc63a0dbe1
- 2026-11-18 15:20: 2026-11-18 15:20 E2.37: desenho do lote 5 em docs/devops/110-lote5-imagem.md: compilar o server com tsc em 5a/5b (tsx como rede), HEALTHCHECK live no server e / no web, nginx-unprivileged com API_UPSTREAM no front (lote no repositório do front), prova descartável antes do 5b (coletor fora do build dos pacotes, 43 migrações .ts).
- 2026-11-18 15:21: 2026-11-18 15:21 front: outra pessoa mesclou !3 (pipeline do front) e !1 develop->homolog apagando a develop; !2 fechado sem merge; homolog do front = ca063160 (outro repositório). Time recria a develop do front a partir da homolog (fila405); MR do pre-push (d0870eed, pronto verde) vai para a develop nova.
- 2026-11-18 15:31: brief selado docs/briefs/110-ship-to-production-node-backend-16.md aed2e6df6f1f57c3ae68bd6d360eeed690aec23601d0c119c070a872cef090f2
- 2026-11-18 15:33: brief selado docs/briefs/110-ship-to-production-tech-lead-15.md b767fce91bb693b58398a0f1036dc0e36217cc5da1ff45fcd757c67f94dabc94
- 2026-11-18 15:33: brief selado docs/briefs/110-ship-to-production-qa-engineer-9.md db10c18b140afcfea04ef0d3f105c3c2df67ae5cfaed24dc0a032202f05d7d51
- 2026-11-18 15:33: brief selado docs/briefs/110-ship-to-production-devops-engineer-17.md 307832fb576bb309b252f2b3e1da65d86e6efe259d5209f08a6c1a3d4dee358c
- 2026-11-18 15:34: 2026-11-18 15:34 E2.71: QA do MR !4 do front aprovado (0 bugs; main bloqueada rc 1, develop rc 0, bash -n ok); parecer docs/qa/110-front-prepush.md na pasta do front, sem commit.
- 2026-11-18 15:35: 2026-11-18 15:35 E2.70: review do MR !4 do front aprovado (A1 linha em branco dupla, A2 confirmar que o pipeline do front roda lint e typecheck: recomendados, vão ao K-424). fila407: assistente commita os pareceres e mescla o !4 na develop do front conforme o pipeline.
- 2026-11-18 15:35: 2026-11-18 15:35 E2.72: lote 5 do front implementado sem commit (template do nginx com API_UPSTREAM, nginx-unprivileged na 8080, HEALTHCHECK, .dockerignore, parecer de devops); digests não obtidos no sandbox. fila408: assistente fixa digests, prova a imagem, roda o pronto, commita e envia; depois os portões. docs/security/110-front-raiz.md:29 cita nginx.conf (security atualiza no portão).
- 2026-11-18 15:36: 2026-11-18 15:36 fila407: MR !4 do front mesclado na develop do front pela P-110-18 (pipeline 191761 com 0 jobs, pronto rc 0); develop do front = 8c1e3193 (outro repositório). P-110-26 entregue.
- 2026-11-18 15:41: brief selado docs/briefs/110-ship-to-production-devops-engineer-18.md f819b32568454513090a629d7de274902cb09fb1fef8b08710248feb497d61d7
- 2026-11-18 15:44: 2026-11-18 15:44 E2.75: ficha (homolog metricas-dspd.homol.redeunifique.com.br, APONTAMENTO_HOSTS, API_UPSTREAM, porta 8080 do front, Host original no proxy; hostname de produção pendente do dono) e 110-crons-coleta.md (APM por --import) atualizados. K-421 fica: os roteiros 104/105 só existem na branch docs/105-k411-roteiro-dono-texto, ainda não mesclada (fila394).
- 2026-11-18 15:49: brief selado docs/briefs/110-ship-to-production-software-architect-7.md 3564caff6d38e07de6b3817ba4c494bf3d834fc6d42f20a7576a6c3cc4bcce34
- 2026-11-18 15:53: brief selado docs/briefs/110-ship-to-production-tech-lead-16.md c7f0d1e35ce269bf79146f67b884fbcab8b5a59b1abde859dc3d3b7e95e8c1c4
- 2026-11-18 15:53: brief selado docs/briefs/110-ship-to-production-qa-engineer-10.md b2a7808a6a881c169208fa805f677b41142900f523b36f07067da18fe45af8d6
- 2026-11-18 15:53: brief selado docs/briefs/110-ship-to-production-security-engineer-11.md e6f864f8844e953f861cd291c3b67e8fa3f8ad2f654e6d63a824977b1e3a2a7e
- 2026-11-18 15:53: 2026-11-18 15:53 fila408: lote 5 do front com digests e pronto verde, feature/110-front-lote5 = 661b7bb6 (outro repositório); imagem não construída no WSL (sem BuildKit), prova no pipeline. E2.74: ADR 0020 revisão 7 e ADR 0018 revisão 1 da D-1 sem commit na worktree 110-adr-hosts (R7-2 regra de validação a alinhar no review do E2.73; R7-4 recomendação à segurança).
- 2026-11-18 15:54: 2026-11-18 15:54 fila410: ADRs 0020 e 0018 da P-110-27 commitadas, docs/110-adr-apontamento-hosts = 9f386816 (GitDev), revisão junto com o E2.73. E2.77: QA do lote 5 do front aprovado (estático, 0 bugs; roteiro V1-V6 para o pipeline; A1 parecer de devops defasado, A2 110-front-raiz.md:29; fora do lote: compose do back-end com web na 80 e sem API_UPSTREAM, vai ao lote 5a).
- 2026-11-18 15:56: 2026-11-18 15:56 E2.76: review do lote 5 do front aprovado no 661b7bb6 (outro repositório) (A1 parecer de devops a revalidar no head, A2 wget --spider, A3 110-front-raiz.md:29; prova da imagem é condição de release, sem job de imagem no front).
- 2026-11-18 15:56: 2026-11-18 15:56 E2.78: segurança do lote 5 do front aprovada no 661b7bb6 (outro repositório) (A1 prova da imagem no CI, A2 digest e trivy, A3 Ingress com Host original, A4 emptyDir com readOnlyRootFilesystem; 110-front-raiz.md:29 sem nota). Três portões verdes; E2.79 revalida o parecer de devops.
- 2026-11-18 15:56: brief selado docs/briefs/110-ship-to-production-devops-engineer-19.md edb676740e702859e1aee6df7830410b8e68c1c8527d481f0bc7bd99f8fd573f
- 2026-11-18 15:58: 2026-11-18 15:58 E2.79: parecer de devops do lote 5 do front revalidado no 661b7bb6 (outro repositório), pendências do DevOps (prova da imagem no CI, digest e trivy, Ingress com Host original, emptyDir) registradas; wget --spider aplicado no HEALTHCHECK. fila411: assistente commita, atualiza com a develop do front e mescla.
- 2026-11-18 16:03: brief selado docs/briefs/110-ship-to-production-devops-engineer-20.md f5a8d89222f72b004b521596a191b5278f5f746cf687d47ff40b292a76b34a00
- 2026-11-18 16:04: 2026-11-18 16:04 E2.80: ficha com produção metricas-dspd.prd.redeunifique.com.br (APONTAMENTO_HOSTS, exposição, pontos do DevOps). Pendências da ficha desatualizadas a revisar depois do merge do lote 5 do front (nginx do front e front já sobem no repositório separado).
- 2026-11-18 16:05: 2026-11-18 16:05 E2.73: APONTAMENTO_HOSTS implementado sem commit (config, hosts.ts, rota, testes 154 do módulo, pronto rc 0 com 100%). fila413: assistente commita e envia; depois review, QA e segurança no head, junto com as ADRs.
- 2026-11-18 16:07: 2026-11-18 16:07 fila411: lote 5 do front mesclado na develop do front pela P-110-18 (pipeline 191789 sem jobs, pronto rc 0); develop do front = c96ae08a (outro repositório). fila412: worktree front-k424 pronta para o K-424 (E2.81).
- 2026-11-18 16:07: brief selado docs/briefs/110-ship-to-production-react-frontend-3.md 690e5b0f40041ef1e91ee3701fa60f005643b67f4dc0a40caf2c77ef388d2364
- 2026-11-18 16:09: 2026-11-18 16:09 fila413: APONTAMENTO_HOSTS commitado e enviado, feature/110-apontamento-hosts = bb4d317e (9 arquivos, +78 -8). Portões E2.82 a E2.84 no mesmo head.
- 2026-11-18 16:09: brief selado docs/briefs/110-ship-to-production-tech-lead-17.md 0b4007c951c06c53630b864e1a9bb6ecbb5d080cb630e740078fbf5ef9ffdfa9
- 2026-11-18 16:09: brief selado docs/briefs/110-ship-to-production-qa-engineer-11.md 053a28b45c56d1ad989cb1324f588fda788031667eb7f7add56478c9c8bdd0a0
- 2026-11-18 16:09: brief selado docs/briefs/110-ship-to-production-security-engineer-12.md a58c85d46794f9d4a7b9a039e1d1d914bb728ed62b6a431f1f625b7f28f8407c
- 2026-11-18 16:11: 2026-11-18 16:11 E2.83: QA do APONTAMENTO_HOSTS reprovado: A1 bloqueante, config.ts:28 aceita IP (0.0.0.0, 10.1.2.3, 127.0.0.1) contra a R7-2; A2 recomendado, testes R7-5 que faltam. Caso do dono passa (200 com a variável, 421 sem). Volta única ao autor depois do review e da segurança.
- 2026-11-18 16:12: 2026-11-18 16:12 E2.82: review do APONTAMENTO_HOSTS reprovado: A1 regex aceita IP (R7-2), A2 e A3 testes R7-5 de partida e de rota, A4 docs/api/apontamento.md:100 e :111 sem APONTAMENTO_HOSTS; recomendados A5 (normalização de espaços explícita) e A6 (log do Origin recusado).
- 2026-11-18 16:15: 2026-11-18 16:15 E2.84: segurança do APONTAMENTO_HOSTS reprovada: A1 IP aceito (R7-2), A2 APONTAMENTO_NOMES=1 aceito com APONTAMENTO_HOSTS preenchida (R7-4 vira regra); A3 testes R7-5, A4 smoke do Host original no ambiente. Volta única E2.85 ao node-backend (instância nova, sem SendMessage nesta sessão) e E2.86 ao arquiteto na branch das ADRs, em paralelo.
- 2026-11-18 16:15: brief selado docs/briefs/110-ship-to-production-node-backend-17.md 4d290f6c0a8b915a741653b5dcaeffba102bc386297c4b12aff7b07e007b88e4
- 2026-11-18 16:15: brief selado docs/briefs/110-ship-to-production-software-architect-8.md 82e2cb188a9cd7b5b3f56ca14062363b8cbb885f650dd604b484524e692db812
- 2026-11-18 16:16: 2026-11-18 16:16 E2.86: ADR 0020 revisão 7 alinhada (R7-2 aparar espaços e recusar IP de qualquer forma; R7-4 vira regra; R7-5 com os casos novos e o smoke 200/421 no ambiente). fila414: assistente commita e envia.
- 2026-11-18 16:17: 2026-11-18 16:17 fila414: ADR 0020 alinhada commitada, docs/110-adr-apontamento-hosts = d4ff4dc2 (GitDev).
- 2026-11-18 16:20: 2026-11-18 16:20 fila de merges do back-end caiu às 15:57 sem merge (a guarda de lint órfão matou o grupo do teste do worker); o assistente relata que o dono liberou GUARDA_ISENTA=1 nos scripts longos de teste e merge dele, com a regra do preso >20 min mantida; fila religada às 16:19 na mesma ordem (worker, APM, K-420, lote 2, lote 1, K-416, fila antiga, pacotes).
- 2026-11-18 16:24: brief selado docs/briefs/110-ship-to-production-qa-engineer-12.md 1b3b9ebeaefa6b1b87fb626d72538838bae76aee5fac605ab26e42171a94530e
- 2026-11-18 16:24: 2026-11-18 16:24 E2.81: K-424 do front entregue sem commit em front-k424 (spec com dublê nomeado, .prettierignore e .env.example na raiz, format sem e2e como no monorepo, gate/fronteiras/hash-base sem packages e docs/qa; pronto rc 0). fila415: assistente commita; depois review e QA.
- 2026-11-18 16:25: 2026-11-18 16:25 fila415: K-424 do front commitado, feature/110-front-k424 = f9d55eb9 (outro repositório). Portões E2.88 e E2.89.
- 2026-11-18 16:25: brief selado docs/briefs/110-ship-to-production-tech-lead-18.md 21be3908ad097c3900152f1afd96ed3c95843ddb9ed19153cd7ceb722d7eb01c
- 2026-11-18 16:25: brief selado docs/briefs/110-ship-to-production-qa-engineer-13.md 813cb4ff0e041664a2fe8fa47eb3a722b3a21a0e4040289cb0bc9bc46397b94e
- 2026-11-18 16:26: 2026-11-18 16:26 E2.87: roteiro de smoke em docs/qa/110-smoke-homologacao.md (parte A no navegador, 10 passos; parte B curl e kubectl para o DevOps; homolog e produção por BASE). Não executado (sem acesso ao cluster).
- 2026-11-18 16:27: 2026-11-18 16:27 E2.89: QA do K-424 do front aprovado com ressalva: fronteiras rc 0, hash-base sem --mock rc 2 com mensagem clara; gate.mjs reprova F8 (133.81 KB contra 130) sobre o web/dist existente, enquanto o pronto do autor mediu F8 127.32 KB ok; diferença a investigar em cartão (pronto e gate devem concordar). Spec L9-a só roda com a API do back-end.
- 2026-11-18 16:28: 2026-11-18 16:27 E2.88: review do K-424 do front aprovado (A1 hash-base chamado sem --mock, A2 verificações BM x AC e de tempo do verificar-fronteiras olham pastas que o front não tem; recomendados, vão ao K-426 com a diferença do F8). fila416: assistente commita e mescla na develop do front.
- 2026-11-18 16:34: 2026-11-18 16:34 fila de merges: worker não mesclado; depois do merge da develop (86e798f0) o pronto do server reprova por cobertura de branches 99.97% (4697/4698); suíte pg verde (362). E2.90 ao node-backend.
- 2026-11-18 16:34: brief selado docs/briefs/110-ship-to-production-node-backend-18.md 0d647cbbcbd18e66d4ccaf32c6b380e44fa2cd80ad5d11629b2d3b2dc493b75c
- 2026-11-18 16:40: 2026-11-18 16:40 achado: fix/109-k416-alvo-toque, test/105-k413-slugs, feat/105-tamanho-sprints e test/105-k412-k414-t15-texto têm mudanças em web/ e e2e/, que agora vivem no repositório do front; mesclar só no back-end deixaria o front sem elas. fila419: o assistente porta a parte web/e2e de cada uma para feature/110-front-k417 no front (o K-417 vai na mesma branch, mesmo arquivo do K-416), com pronto e portões depois.
- 2026-11-18 16:40: 2026-11-18 16:40 fila416: K-424 do front mesclado (MR !6, P-110-18, pronto rc 0); develop do front = d2c24572 (outro repositório). fila420: worktree para o K-426.
- 2026-11-18 16:41: 2026-11-18 16:41 E2.85: volta 1 do APONTAMENTO_HOSTS entregue (recusa IP, R7-4 na partida, testes novos 176 do módulo, doc da API); server 2647 testes e 100%; pronto rc 1 só por percepcao.test.tsx do web sob carga (passa isolado, fora do diff). fila421: assistente commita, repete o pronto e envia.
- 2026-11-18 16:42: brief selado docs/briefs/110-ship-to-production-react-frontend-4.md da7f1258bdaee8281615131a519fe865775748ee912b45895e0e5f5c2f65d9b8
- 2026-11-18 16:53: brief selado docs/briefs/110-ship-to-production-node-backend-19.md f435b4d72aa3df7452d39a41bd7904fadac54e7d89f79fc60030a7a0df894986
- 2026-11-18 17:01: 2026-11-18 17:01 E2.91: K-426 entregue sem commit: F8 do gate somava charts-* (código do app, 6.82 KB) ao graficos-*; agora mede igual ao pronto (127.32 KB); hash-base usa @metricas-dspd/mock do node_modules; verificar-fronteiras lê web/src e falha se uma regra ler zero arquivos. Gate rc 0; pronto cortado por tempo na sandbox do agente. Se charts-* deve contar no F8 é decisão técnica do tech-lead no review (ADR 0003). fila423.
- 2026-11-18 17:05: 2026-11-18 17:05 fila421: volta 1 do APONTAMENTO_HOSTS commitada com os pareceres, feature/110-apontamento-hosts = 696d4e9f; pronto rc 1 (pacote e teste a confirmar, fila424). Deltas E2.93 a E2.95 em paralelo.
- 2026-11-18 17:05: brief selado docs/briefs/110-ship-to-production-tech-lead-19.md 1b4a47a55f9adac33e2b65efe343438fd1bf3de346ff7691a79e5c5e9431b0dc
- 2026-11-18 17:05: brief selado docs/briefs/110-ship-to-production-qa-engineer-14.md 8e7eea32c7b0355b9d410d2261f125397aec95d812ec3f97e4677676545ff9d7
- 2026-11-18 17:05: brief selado docs/briefs/110-ship-to-production-security-engineer-13.md c199e1666cd87b9ba3e96433ae1e1f3466d9b8bd0996b032e4c005aac2f4444e
- 2026-11-18 17:06: 2026-11-18 17:06 fila421: pronto rc 1 do APONTAMENTO_HOSTS veio do web (tatico.test.tsx T7 F1 e visao-geral/ramos.test.tsx:127, findByTestId), fora do diff; server inteiro verde (2647); vitest do web levou 747 s sob carga; isolado em fila425. Porte: o assistente parou por ver mudança staged na front-k417, que é o próprio porte do K-416 (5 arquivos web/e2e); liberado.
- 2026-11-18 17:07: 2026-11-18 17:07 fila425: tatico.test.tsx e visao-geral/ramos.test.tsx isolados no 696d4e9f: rc 0 (27 testes); o rc 1 do pronto foi tempo sob carga (família do K-418). Porte retoma depois do pronto do K-426.
- 2026-11-18 17:07: 2026-11-18 17:07 E2.94: delta do QA do APONTAMENTO_HOSTS aprovado no 696d4e9f (IP recusado em todas as formas, homol e prd aceitos, R7-4 coberta; 176 testes do módulo).
- 2026-11-18 17:09: 2026-11-18 17:09 E2.93: delta do review do APONTAMENTO_HOSTS aprovado no 696d4e9f (A1 a A6 resolvidos; A7 recomendado: literais ::, 'a, ,b' e 'a b.exemplo.com' nos testes). O erro do forge-check docs por 107-runs-on-proprio.md S4 é o K-420, já na fila de merges.
- 2026-11-18 17:11: 2026-11-18 17:11 E2.95: delta da segurança do APONTAMENTO_HOSTS aprovado no 696d4e9f (nove formas de IP recusadas, R7-4 com HOST em todas as formas, mensagens sem eco; recomendados A4 smoke no ambiente, A5 1º marcador da R7-4 na ADR, A6 literais nos testes, vão ao K-427). Três portões verdes. fila426: commit dos pareceres, MRs do código e das ADRs para a develop e promoção develop -> homolog.
- 2026-11-18 17:11: 2026-11-18 17:11 dono: "fiz os merges" (quais MRs: conferência pedida ao assistente na fila427).
- 2026-11-18 17:12: 2026-11-18 17:12 dono: "ja esta hml funcionando" (homologação no cluster em pé, com o banco do DBA e as senhas do cofre).
- 2026-11-18 17:13: 2026-11-18 17:13 E2.90: ramo descoberto era o.processar ?? processarOutbox em operacao/drenar.ts; teste novo em outbox-drenar.test.ts (sem commit); pronto rc 0 com 100% em statements, branches, functions e lines. Delta do review E2.96.
- 2026-11-18 17:14: 2026-11-18 17:14 fila427: o dono mesclou !7 (ce8760fb), !6 K-420 (f25e6ebf) e !3 lote 1 (b5b4f6b6) na develop do back-end; develop = b5b4f6b6, homolog = b54584d1, main = bf3a4deb. Dono: "a producao ja ta sendo feita". fila428: fila do assistente repriorizada para o 110.
- 2026-11-18 17:16: 2026-11-18 17:16 fila428: worker com o teste e o merge da develop enviado, feature/110-worker-fora-da-producao = 282c69f7; fila do assistente: fila426, worker após o delta, APM, lote 2, pacotes; porte e fila antiga pausados.
- 2026-11-18 17:16: brief selado docs/briefs/110-ship-to-production-tech-lead-20.md 310a74201519808df55ce41b93184a3e02320ec49fdc7d45dc67931b242345a5
- 2026-11-18 17:18: 2026-11-18 17:18 E2.96: delta do review do worker aprovado no 282c69f7 (merge da develop só trouxe o .gitlab-ci.yml; teste novo sem banco nem relógio; worker segue fora do compose de produção). fila429: worker liberado para a develop depois da fila426.
- 2026-11-18 17:18: 2026-11-18 17:18 fila423: K-426 commitado, feature/110-front-k426 = f2ecd021 (outro repositório); pronto do front rc 0, gate rc 0 (F8 127.32 KB). Portões E2.97 e E2.98.
- 2026-11-18 17:18: brief selado docs/briefs/110-ship-to-production-tech-lead-21.md 24718e3920611c9931b13bfae7390ca528407cf671cfbb550adb74ec6881565c
- 2026-11-18 17:18: brief selado docs/briefs/110-ship-to-production-qa-engineer-15.md dfb45f1b66e998d8f85bf482584a4852a6a3ad2e49f9d9e4a27a364d3363292c
- 2026-11-18 17:22: brief selado docs/briefs/110-ship-to-production-software-architect-9.md 0763b2a40bdf6138635237bcab3ee37a2f743b1e15c9389b6e2959eda5bfdfba
- 2026-11-18 17:23: 2026-11-18 17:23 E2.97: review do K-426 reprovado: pela ADR 0003:34 o F8 é Recharts + components/charts, então o charts-* conta; F8 real 134.14 KB contra teto 130 (estouro já existia; o pronto do web/scripts/size.mjs também mede só graficos-*). A1 bloqueante vira decisão do dono (reduzir o chunk ou mudar o teto); A2 recomendado (regra BM x AC lê 372 arquivos sem pasta acelerato/businessmap).
- 2026-11-18 17:23: 2026-11-18 17:23 E2.98: QA do K-426 aprovado (gate rc 0, fronteiras rc 0 e caminho de falha rc 1 provado, hash-base com @metricas-dspd/mock 0.1.0, F8 igual nas duas medidas). O K-426 fica parado na P-110-32 (F8 real 134.14 KB pela ADR 0003).
- 2026-11-18 17:29: 2026-11-18 17:29 E2.99: desenho do lote 3 em docs/architecture/110-lote3-jobs.md: contrato de job (saídas 0/1/2/3/4/143, SIGTERM com ROLLBACK, marca d água só no commit, dia civil de America/Sao_Paulo, flush do APM), 8 fatias F0 a F7 por arquivo; F6 (fuso) começa já, F5 depois do worker, F0 depois de worker e APM e bloqueia F1 a F4. Lacunas: projeção do Acelerato fora da trava (coleta.ts:29), reprojeções sem trava, migrar.ts sem try/catch, spawnSync sem repasse de SIGTERM, códigos de saída diferentes entre BM e AC. fila430: worktree da F6.
- 2026-11-18 17:30: brief selado docs/briefs/110-ship-to-production-node-backend-20.md bbf4fef997b82133d72ecf46646cfaf06ecf3e67b20683103d50070ae423726b
- 2026-11-18 17:35: brief selado docs/briefs/110-ship-to-production-tech-lead-22.md a99a580d7a8324372d82e217899dc6b6f8fd790055ad1c0b7544f786aec579cb
