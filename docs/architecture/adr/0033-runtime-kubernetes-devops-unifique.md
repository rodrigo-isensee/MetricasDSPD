# 0033 - Runtime de homologação e produção no Kubernetes do DevOps da Unifique

Estado: proposta. Data: 2026-11-18.
Propósito: fixar onde a aplicação roda em homologação e produção e separar o que é da aplicação do que é da plataforma. Público: dono, time (tech-lead, node-backend, react-frontend, devops-engineer, security-engineer, qa-engineer) e o DevOps da Unifique (via ficha). Revisão: 2026-12-18.

- Pedido: `docs/pedidos/110-ship-to-production.md`, etapa E2.3. Decisão do dono: P-110-1 = A (DECISÃO DO DONO 2026-11-18 10:03, no bloco de decisões do pedido).
- Base: triagem `docs/devops/110-ship-to-production-triagem.md` (E1.1) e plano `docs/devops/110-plano.md` (E2.1), dimensões 1 a 9 e listas A, B e C.
- Regras de referência: skill `ship-to-production` do claude-dev (R01 a R10, GR01), citadas pelo ID e não copiadas para o projeto (R-COPIA).
- Substitui parcialmente: ADR 0010, ADR 0013, ADR 0014 (revisão 2) e ADR 0018, e encerra o formato VM do pedido 105 e o cartão K-340, na medida exata da seção "O que esta ADR substitui". Essas ADRs não são editadas por esta proposta; as marcas de "substituída parcialmente" entram nelas só quando esta ADR passar a vigente.

## Contexto

- Hoje a produção prevista é uma VM com Docker Compose e timers do systemd: `docker-compose.prod.yml`, `deploy/systemd/*.service|*.timer`, roteiro `docs/devops/105-implantacao-vm.md` e o serviço `migrate` rodando `vm-preparar` (plano 110, dimensões 1, 4 e 5). A homologação é um segundo projeto Compose na máquina do dono, em loopback (ADR 0018).
- O DevOps da Unifique devolve pedido de VM: pela skill `ship-to-production`, o runtime de homologação e produção é Kubernetes (R01) e a VM, o Compose e o agendador de host não são aceitos como runtime (GR03). A triagem marcou "Topologia", "Dados e migrations", "Jobs agendados" e "CI e ambientes" como ❌ por esse motivo.
- As ADRs vigentes apontam para outros alvos e se contradizem entre si: a 0010 deixou Kubernetes como opção "se a Unifique já opera"; a 0013 fixou AWS (Lambda, RDS, CDK) e virou "alvo futuro"; a 0014 rev. 2 fixou "custo zero, tudo em Compose local, nenhuma implantação em nuvem agora" e prometeu "uma ADR nova escolhe entre contêiner e Lambda"; a 0018 fixou homologação local e "no futuro, infraestrutura corporativa com os mesmos scripts".
- O dono escolheu A em P-110-1: homologação e produção rodam no Kubernetes do DevOps da Unifique; a VM, o Compose de produção e o K-340 se encerram; o time escreve esta ADR.

## Decisão

1. **Runtime.** Homologação e produção do MetricasDSPD rodam em contêineres no Kubernetes operado pelo DevOps da Unifique: várias réplicas, pods efêmeros, nenhum servidor fixo (R01). Esta é a "ADR nova" prometida pela 0014 rev. 2: a escolha é **contêiner**, não Lambda; a AWS da 0013 deixa de ser alvo.
2. **Compose só local.** Docker Compose continua para desenvolvimento e para a homologação local da ADR 0018 enquanto P-110-6 não for decidida (R01); `docker-compose.prod.yml` deixa de ser runtime e fica no repositório como referência histórica até o dono pedir a remoção.
3. **Deployables** (plano 110, "Os deployables"; HA01 pendente para o worker):
   - imagem do back-end (uma imagem, um comando direto de `node` por papel, R02): `api` (serviço contínuo HTTP), `worker` (serviço contínuo, existência em produção a confirmar pelo dono, lista B item 4);
   - comandos que terminam, da mesma imagem: `migrar` (R04) e as rotinas de coleta BusinessMap, coleta Acelerato, releitura do Acelerato e referências (R03, agendadas em `America/Sao_Paulo` pela plataforma);
   - imagem do front-end separada: `web` (nginx servindo `web/dist`, R02).
4. **Fronteira aplicação × plataforma (GR01).** O repositório entrega e mantém o que vive dentro das imagens; o DevOps da Unifique entrega o que roda as imagens. O repositório não terá manifesto Kubernetes, chart, configuração de pipeline de plataforma nem configuração de proxy/gateway da plataforma, e nenhuma ADR ou doc do projeto descreve o processo interno do DevOps.
5. **Regras que a aplicação passa a cumprir** (detalhe e ordem no plano 110, lotes 1 a 6):
   - R02 e R06: Dockerfiles do back e do front como prova de build; um comando por serviço; o Dockerfile final é do DevOps.
   - R03: cada rotina agendada é comando da imagem que termina, idempotente e reexecutável; sem agendador dentro do processo nem no host.
   - R04: banco provisionado pelo DevOps/DBA, separado da aplicação (PostgreSQL 17, papéis de `deploy/sql/`); `migrar` é comando próprio, idempotente e seguro com execução concorrente; carga e reprojeção são comandos únicos separados. A retirada da trava de backup e do preparo encadeado do caminho de deploy (K-396, C2) **depende de decisão do dono** (plano 110, lista B item 3) e não é decidida aqui.
   - R05: configuração e segredos só por variável de ambiente lida em tempo de execução; `.env.example` é o contrato; nenhum valor de segredo no repositório nem na ficha. O `.env` do `CLAUDE.md` continua valendo para o ambiente local; em homologação e produção o equivalente é o cofre do DevOps. A separação por fonte (credenciais do BusinessMap só no job do BusinessMap, do Acelerato só no job do Acelerato) e a allow-list de pessoa do coletor não mudam.
   - R07: o SCM de entrega é o GitDev; `homolog` publica em homologação e `main` em produção, depois da homologação validada. A migração do repositório e do fluxo de branches é tratada no pedido 110 (E2.2 e decisão do GitDev), não nesta ADR.
   - R08: `/health/live` e `/health/ready` na API (já existem); worker e jobs saem com código diferente de zero quando não podem trabalhar; SIGTERM tratado; configuração inválida derruba a partida.
   - R09: logs em stdout/stderr (pino, já); agente Elastic APM configurado só por `ELASTIC_APM_*`, sem captura de corpo nem de dado de pessoa. A dependência nova passa antes pelo `security-engineer` (R-SEGURANCA).
   - R10: a aplicação escuta em `0.0.0.0:<porta>`, HTTP simples, sem TLS. Audiência (interna proposta), hostname e autenticação são declarados pelo dono na ficha; esta ADR não os decide.
6. **O que é do DevOps da Unifique** (plano 110, lista C; fora do repositório): cluster, manifestos, réplicas, recursos e probes; agendamento, concorrência e retentativa dos jobs; pipeline no GitDev, build da imagem final e promoção `homolog` → `main`; cofre e entrega de segredos por deployable; banco, papéis, TLS, backup e restauração com o DBA; rede de entrada e de saída (BusinessMap, MySQL do Acelerato, Postgres), hostname, DNS, TLS do proxy e SSO; APM, coleta de log e alertas (substituem `aviso-falha.sh` e os timers). Custo dessa infraestrutura é do DevOps e fica fora do custo do projeto.
7. **Ficha.** A entrega ao DevOps é `docs/implantacao.txt` (nível 4 da skill), escrita só sem lacunas, depois dos lotes 2 a 5 e das respostas do dono; o chamado é aberto pelo dono (GR04).

## O que esta ADR substitui

Nada abaixo é editado agora; vale quando esta ADR passar a vigente.

**ADR 0010 (implantação, ambientes e CI)**
- Tabela de ambientes, linhas "homologação" e "produção" (`infra Unifique (I-1)`): passam a ser o Kubernetes do DevOps da Unifique, publicados por `homolog` e `main` no GitDev.
- Alternativa "Kubernetes: se a Unifique já opera... sem cluster existente, VM com Docker Compose é suficiente": fechada em Kubernetes; a VM deixa de ser aceita.
- "Artefatos": "segredos em `.env` no host com permissão restrita ou cofre (I-11)" passa a ser só o cofre do DevOps; "imagem nginx... que também faz proxy de `/api`" fica, mas o upstream deixa de ser nome de serviço do Compose (`http://api:3000`) e vem por variável (plano 110, dimensão 2).
- Jobs de pipeline `imagem` (build e push para o registro I-10) e `deploy` (runner self-hosted I-9, `migrar`, `ref:sync`, troca de imagens): saem do repositório; publicação e promoção são do pipeline do DevOps.
- "Migrações em produção: ... por um job dedicado... Backup lógico antes de cada migração": `migrar` passa a ser comando que roda a cada pod novo do componente dono (R04); o backup sai do caminho de implantação e vai ao DBA, condicionado à decisão do dono sobre K-396 e C2.
- "Observabilidade" (alertas por falha de coleta, 5xx) e "Backup" (dump diário e binlog): passam ao APM, aos alertas e ao DBA do DevOps.
- Continuam valendo: migrações compatíveis com a versão anterior (expandir → migrar → contrair), logs JSON no stdout, `/health/ready`, e os jobs de qualidade do time (`check`, `db`, `e2e`, `openapi`) até a decisão sobre o CI no GitDev.

**ADR 0013 (monólito modular, serverless na AWS)**
- §1 (duas Lambdas e a função `migrar` invocada pelo pipeline), §5 linhas "Runtime" e "IaC" no que tocam Lambda e CDK, §6 (infraestrutura na AWS) inteira, §7 (ambientes AWS de homologação e produção e o `deploy` por OIDC com `cdk deploy`), e as perguntas P5, P11 e P14: deixam de ser alvo, futuro ou não. `infra/` e CDK não voltam.
- Alternativa "Contêiner sempre ligado (ECS Fargate, ou a VM com Docker Compose)": o contêiner é adotado, no Kubernetes da Unifique; Fargate e VM saem.
- Continuam valendo: monólito modular, módulos e fronteiras (§2, §3, §9) e "sem barramento nem fila".

**ADR 0014, revisão 2 (stack do back-end)**
- "Execução: Docker Compose local" como único ambiente e a frase "Nuvem adiada... uma ADR nova escolhe entre contêiner e Lambda. Nada de `infra/` agora": resolvida por esta ADR (contêiner em Kubernetes; `infra/` continua fora do repositório porque é do DevOps).
- Restrição "custo zero" (Contexto e "Não muda" da 0018): continua para o que o time contrata; a infraestrutura operada pelo DevOps da Unifique não entra nesse custo.
- Serviço `migrate` do Compose (migrações, grants, `ref:sync` antes de `api` e `worker`): em homologação e produção, `migrar` vira comando próprio (R04) e `ref:sync` vira comando único/job separado (R03).
- Linha `worker` da tabela de execução ("agenda diária das coletas, varredura semanal"): em homologação e produção não há agenda no processo; cada rotina é um job agendado pela plataforma (R03). O poller da outbox fica no `worker`, se o dono o mantiver.
- CI "Sem deploy": o deploy existe e é do pipeline do DevOps no GitDev.
- Continuam valendo: Node 24, Fastify 5, PostgreSQL 17, pnpm, outbox, uma imagem do servidor com várias entradas (compatível com R02), separação de privilégio entre `api` e `worker`, papéis por pool e o Compose de desenvolvimento.

**ADR 0018 (ambiente de homologação)**
- Decisão 3 ("o ambiente persistente roda na máquina do usuário") e o trecho "no futuro, em infraestrutura corporativa, com os mesmos scripts" da decisão 4: a homologação oficial passa a ser a do DevOps no Kubernetes, publicada pela branch `homolog`. A homologação local não substitui a do DevOps.
- "Não muda: custo zero (ADR 0014)": ajustado como na 0014 acima.
- "Não muda: loopback até o SSO (D-1)": em homologação e produção no cluster a aplicação deixa de estar em loopback (R10); D-1 precisa ser reaberta pelo dono junto com audiência e autenticação. Esta ADR não a decide.
- Fica em aberto, sem decisão aqui: se a homologação local e o executor efêmero da CI continuam como portão do time (P-110-6) e como o fluxo `develop` → `homolog` → `main` fica no GitDev.

**Pedido 105 (VM) e K-340**
- Formato VM como runtime: `docs/devops/105-implantacao-vm.md`, as entregas de "implantação na VM" e "produção da VM" do pedido 105 (E7.244 a E7.293), `docker-compose.prod.yml`, `deploy/systemd/*` e o uso de `vm-preparar` como passo de implantação deixam de ser o caminho de produção. Os arquivos ficam no repositório como histórico, sem apagar, até pedido do dono; `deploy/sql/` continua como fonte dos papéis e GRANTs entregues ao DBA.
- K-340 ("Ações do dono na VM pelo Compose": `PG_REF_URL` no serviço `coleta`, clone em `/opt/metricas-dspd`, build com `--profile coleta`, K-216 pelo Compose): encerra-se. O defeito de fundo (o job de referências exige `PG_REF_URL`) volta como requisito de variável do job de referências na ficha (R05), não como ação na VM.

## Alternativas

- **B de P-110-1: manter a VM** (Compose de produção, systemd, K-340). Recusada pelo dono; o DevOps devolve pedido de VM (GR03), então o chamado voltaria.
- **AWS (ADR 0013: Lambda, RDS, CDK).** Exige conta, custo e operação próprios do time, fora do padrão do DevOps da Unifique; a Lambda também trava a coleta em 15 min. Fora.
- **Homologação só local, produção no Kubernetes.** Quebra R07 (homologação validada antes de produção no mesmo padrão) e mantém o notebook como único ambiente de validação. Fora como homologação oficial; o uso local como portão do time fica para P-110-6.

## Consequências

- **Melhora:** o runtime sai da máquina do dono e de uma VM operada pelo time; réplicas, agendamento, segredos, backup, alertas e TLS passam a quem opera a plataforma; as quatro ADRs deixam de apontar alvos diferentes.
- **Piora / custo de mudança:** lotes 1 a 6 do plano 110 no código e na imagem (variáveis faltantes, PEM do Acelerato e CA do banco por conteúdo, separação de `vm-preparar` em `migrar` + comandos únicos, agregador das referências, APM, Dockerfiles sem dependência de host, upstream do nginx por variável); o roteiro 105 e o K-340 viram histórico; a operação de reprojeção com coleta parada (migração 0040) precisa de proteção em código, não de procedimento humano.
- **A manter:** regras invioláveis do `CLAUDE.md` (BusinessMap e Acelerato nunca se misturam, agora também na separação de segredos por job; pessoa fora do staging e do APM; histórico nunca sobrescrito); a `main` é do dono.
- **Segurança:** muda exposição, segredos, banco e dependência nova (agente APM): gatilhos de `R-SEGURANCA`; o `security-engineer` dá parecer nos lotes 2, 4 e 5 e na declaração de exposição antes da ficha.
- **Decisões do dono que esta ADR não toma** (plano 110, lista B): K-396 e trava de backup; worker em produção; audiência, hostname, autenticação e D-1; CA do banco por variável ou na imagem; compilar o servidor ou aceitar `tsx` (⚠️); GitDev e destino do GitHub; P-110-6.
- **Afrouxa regra:** não. Nenhum texto de `docs/regras/`, de `tests/config.json` ou de controle é retirado ou trocado por esta ADR.

## Por que o existente não basta

Não se aplica: a decisão escolhe o runtime e não cria hook, regra, ferramenta, campo nem agente.

## Critério de reversão

O DevOps da Unifique informar, por escrito no chamado de implantação, que não hospedará o MetricasDSPD no Kubernetes em homologação ou em produção (chamado devolvido por motivo de plataforma, não por pendência da ficha).

## Leituras

| Data | Medida | Veredito (manter, ajustar, reverter) |
|---|---|---|
| 2026-12-18 | resposta do DevOps ao chamado com a ficha (aceito, devolvido por pendência, devolvido por plataforma) | pendente |
