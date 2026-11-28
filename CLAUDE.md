# MetricasDSPD

Sistema de métricas ágeis do DSPD: coleta dados do BusinessMap (fluxo de projeto) e do Acelerato (sustentação), mantém uma base analítica e publica painéis em três níveis (FL1 operacional, FL2 tático, FL3 estratégico) mais o de sustentação.

Projeto full-stack: back-end em Node.js (`server/`), front-end em React (`web/`) e testes E2E (`e2e/`).

## Fonte da verdade

- `docs/briefing-execucao-metricas.md`: **briefing de execução**. É a especificação: regras de cálculo, catálogo de métricas, frentes WS1 a WS6, tarefas e critérios de pronto. Leia só as seções que a tarefa exige (o pedido de delegação do Jarvis aponta quais); as regras invioláveis abaixo valem sempre e não dependem dessa leitura.
- `docs/proposta-metricas-ageis.md`: proposta original, com a justificativa de cada métrica. Use para entender o porquê; em caso de conflito, vale o briefing.
- `docs/referencia/`: os HTML originais dos dois documentos.

## Regras invioláveis (do briefing)

- **Nenhuma métrica pode servir para avaliação individual.** Não implementar ranking individual como visão principal, metas por pessoa nem comparação entre times. Se aparecer como requisito, recusar e sinalizar ao usuário.
- **Exceção 1: aba Apontamento** (decisão do dono de 2026-11-01, pedido 059; briefing §7.1). Só nessa aba, e só com o worklog do BusinessMap (`GET /loggedTime`), o painel mostra o nome de quem apontou e a visão por pessoa (horas, capacidade, utilização, distribuição do tempo e qualidade do apontamento), visíveis a qualquer usuário do painel. As horas apontadas servem ali só para capacidade, utilização e distribuição do tempo do time e de cada pessoa; nunca como esforço de entrega, velocidade, custo de card ou meta. Continua proibido, inclusive na aba: meta por pessoa, comparação entre times e uso das horas ou da visão por pessoa em qualquer outra aba, métrica, exportação ou cálculo, salvo a exceção 2. O comentário do apontamento nunca chega à base: é classificado na fronteira do coletor e descartado. O Acelerato fica fora da exceção. O controle técnico (papel de banco dedicado, rota única) será registrado na revisão da ADR 0020 da fatia de código da aba. A lista de pessoas vem em ordem neutra (alfabética); ordenar por total é escolha de quem lê. A utilização por pessoa não tem semáforo, faixa de bom ou ruim, nem comparação com a média. Percentual por pessoa aparece a partir de 1 apontamento; abaixo de 20 apontamentos, sempre com o aviso de amostra pequena e quantos apontamentos entraram (cláusula o3, decisão 18b do dono, 2026-11-23, que estende a 11a à aba; antes, abaixo de 20 só soma e contagem). A mudança trata só do tamanho da amostra: a visão por pessoa continua fora da tela principal, sem ranking, sem meta por pessoa e sem avaliação individual. A aba fica fora da exportação do painel. A visão diária por pessoa (horas apontadas por dia de cada pessoa) também está dentro da exceção (decisão do dono de 2026-11-27, K-627): só na aba Apontamento, para a gestão, com as mesmas travas: sem ranking, sem meta por pessoa e sem comparação entre pessoas.
- **Exceção 2: aba Capacidade do Tático** (decisões do dono de 2026-11-27 21:40 e 2026-11-28 07:29 e 07:30, pedido 119). Só nessa aba o painel mostra o nome das pessoas e a visão por pessoa, além do total do time: capacidade, horas apontadas, horas extras (P7: o que passar de 8h48 no dia, mais o trabalho em feriado e fim de semana) e ausências (P8: o que faltar para 8h48 no dia útil; o dia útil sem apontamento conta inteiro). O CSV exportado da aba sai com os nomes (P13); é a única exportação com nome. O Como ler da aba traz o aviso "ausência = dia útil sem apontamento; não é controle de ponto". A aba mantém o Placar esforço x resultado, como no protótipo, com a coluna Leitura e as frases automáticas (P2, decisão do dono de 2026-11-27 21:41). A aba usa os chamados do Acelerato ao lado das horas do BusinessMap, como no protótipo: incidentes, MTTR e reincidência (P4, decisão do dono de 2026-11-27 21:45). É uma exceção à regra das duas fontes restrita a esta aba: lado a lado não é cálculo combinado, e nenhum número da aba junta dados das duas fontes num mesmo cálculo, histograma, percentil ou previsão; fora desta aba, BusinessMap e Acelerato continuam sem se misturar em nenhum cálculo, histograma, percentil ou previsão. O Acelerato segue lido só por GET, com a lista fechada de campos (allow-list) na fronteira. É só para ver: continua proibido, inclusive na aba, ranking, meta por pessoa, comparação entre times, uso como avaliação individual ou controle de ponto, e levar os nomes ou a visão por pessoa a outra aba, métrica ou exportação. A aba só vai à homologação e à produção com parecer de segurança aprovado.
- Métricas proibidas (seção 7.1): produtividade individual, velocidade em pontos como meta, comparação entre times, percentual de conclusão de tarefa, média de tempo de ciclo sem percentis, horas apontadas como esforço.
- **BusinessMap e Acelerato nunca se misturam** em nenhum cálculo, histograma, percentil ou previsão. Na aba Capacidade do Tático as duas fontes aparecem lado a lado, sem cálculo combinado (exceção 2, P4).
- Story, frente e projeto **nunca no mesmo histograma**.
- Tempo em horas/dias úteis; percentis 50/85/95 em janela móvel de 12 semanas; **abaixo de 20 itens a estatística sai com o aviso "amostra pequena, use com cuidado" e quantos itens entraram, nunca sem eles**, a partir de 1 item e em todas as métricas (decisões 4a e 11a do dono, 2026-11-23; mudança de critério registrada, T2.6; ADR 0039). Os mínimos de anonimato da pesquisa (respondentes por grupo) não mudam. Antes de 2026-11-23 a regra era "abaixo de 20 itens, não publicar".
- Carga incremental: **nunca sobrescrever histórico**; cards arquivados e excluídos permanecem na base.
- Todo cálculo de tempo, percentil e Monte Carlo passa pela biblioteca compartilhada (T2.5); nenhuma métrica com cálculo próprio.
- Mudança de critério de cálculo é registrada com data e marcada nos gráficos (T2.6).
- Dúvida de regra de negócio **não se resolve por inferência**: vira pergunta ao usuário, nunca decisão no código.
- Ordem obrigatória: configuração (WS1, WS4) → coleta (WS2, WS5) → painéis (WS3).
- Credenciais (apikey do BusinessMap, usuário e senha do MySQL do Acelerato, usuários do PostgreSQL) só em `.env`, nunca no código. O Acelerato é lido somente pela tabela MySQL do time de ciência de dados, com TLS exigido e o certificado do servidor fixado pela impressão SHA-256, em transação só de leitura (ADR 0023; decisão do dono P-110-16); nada é escrito no Acelerato. Essa tabela traz dados de pessoa (nome, e-mail, ids de usuário) e texto livre (título, descrição): o coletor aplica uma lista fechada de campos (allow-list) na fronteira, e nome, e-mail, `usuarioKey`, descrição e título do chamado nunca chegam ao staging nem a outra tabela. A API do projeto (papel `dspd_api`) não lê colunas de pessoa (GRANT por coluna).

## O que é código e o que não é

Frentes de implementação pelo time: WS2 (coletor e base analítica), WS3 (painéis do fluxo), WS5 (painéis de sustentação) e as automações externas da T4.3. As frentes WS1, WS4 e WS6 são configuração de ferramenta e governança feitas por pessoas; o time pode gerar apoio (relatórios, roteiros de teste, consultas), mas não as executa.

## Fábrica Forge

Este projeto é desenvolvido pela fábrica **Forge** (plugin `forge@forge`, https://github.com/rodrigo-isensee/Forge). O Jarvis (`forge:jarvis`, agente principal em `.claude/settings.json`) e o time (`forge:tech-lead`, `forge:software-architect`, `forge:ux-designer`, `forge:node-backend`, `forge:react-frontend`, `forge:qa-engineer`, `forge:agile-coach`), as skills e o processo geral vêm do Forge. Este arquivo guarda só o que é **deste sistema**: regras invioláveis, fluxo de branches e homologação, e as exceções locais abaixo.

**Fábrica × projeto:** mudanças em agentes, skills, fluxo e práticas gerais vão para o repositório Forge, nunca para este projeto. Não crie `.claude/agents/` nem `.claude/skills/` aqui: eles teriam prioridade sobre o Forge e divergiriam da fábrica.

**Exceções locais às regras da fábrica:**

- Teto de recursos: o do Forge (estação WSL com 8 GB e 8 núcleos) vale como está.
- Orçamento de performance: ADR 0003.
- Branches: `feature/*` → `develop` → `homolog` → `main` (abaixo), em vez do fluxo padrão da fábrica.
- Repositório: a origem do trabalho é o GitDev (`origin`, `protheus/metricas-dspd`; o front-end em `protheus/metricas-dspd-frontend`), por merge request (MR). O GitHub (remote `github`) está congelado, só leitura (decisão do dono P-110-9); `.github/` não roda mais e sai depois que o pipeline do GitDev cobrir o que ele fazia.
- Pipeline: mantido pelo DevOps da Unifique em `devops/pipelines` (o `.gitlab-ci.yml` só o inclui; mudança de pipeline é pedido ao DevOps). Os testes ainda não rodam nele (decisão do dono, 2026-11-18): a suíte local verde (`pnpm run pronto`) é rodada antes de cada merge e anexada ao MR. Enquanto o pipeline de MR terminar `failed` sem nenhum job, o MR só é mesclado se for exatamente esse caso (0 jobs, sem erro de YAML, conferido a cada MR) e com a suíte local anexada (P-110-18).
- Comando de pronto: `pnpm run pronto`.
- Lint da raiz (`pnpm run lint`): roda com heap de 4 GB (`--max-old-space-size=4096` no script), porque o eslint com regras de tipo sobre web, packages, tools e e2e estoura o heap padrão do Node (bug FORGE0442-001). O server tem lint próprio.

## Fluxo de uma demanda

**Upstream (discovery)** — `ux-designer` e `software-architect` juntos: o UX conduz Design Thinking (empatizar → definir → idear → prototipar) e o arquiteto avalia em paralelo viabilidade, dados, integrações e riscos → **validação do usuário no protótipo** (ponto de compromisso).

**Trabalho em paralelo por padrão:** o discovery corre à frente da entrega (UX e arquiteto adiantam as próximas fases enquanto os desenvolvedores constroem a atual), e na entrega tudo o que não depende entre si roda ao mesmo tempo. Limite: 1 cartão em andamento por agente.

**Downstream (entrega)**

1. `software-architect` + `tech-lead`: plano técnico, modelagem, ADRs e práticas.
2. `tech-lead` cria a branch; `node-backend` e `react-frontend` implementam; `qa-engineer` prepara os testes em paralelo.
3. `tech-lead` faz code review de toda entrega.
4. `qa-engineer` testa — **todo desenvolvimento passa pelo QA**, sem exceção. Nenhuma branch é enviada sem o parecer do QA em `docs/qa/`; "enviada" quer dizer o merge request para a `develop`, que só abre com esse parecer. O push da feature branch para o remoto é liberado antes dele (decisão do usuário de 2026-10-27, vale para todas as branches).
5. `ux-designer` revisa a interface implementada.
6. `tech-lead` envia a branch e abre o merge request para a `develop` (squash); mesclado por ele depois de review e QA.
7. **Homologação** (`docs/engineering/fluxo-homologacao.md`): o `tech-lead` promove `develop` → `homolog` por MR (merge commit); o push em `homolog` dispara o pipeline do GitDev (hoje a publicação para homologação; a suíte, a migração a partir da main e o smoke entram quando os testes chegarem ao pipeline). O ambiente local de homologação sobe sob demanda (`pnpm run homolog:subir`).
8. **O usuário valida e faz o merge na `main`** do MR de release `homolog` → `main` (merge commit). Candidato = ponta de `homolog` com a suíte verde; enquanto o pipeline não tiver um job que confira isso, a conferência é do `tech-lead`, registrada no MR, e do usuário ao mesclar. Release sob demanda; validação manual só quando a release muda a interface.

Correções e tarefas técnicas sem impacto de interface pulam o upstream, mas nunca o code review e o QA.

## A main é do usuário

Nenhum agente faz commit, merge ou push na `main`. Toda mudança chega lá por merge request validado e mesclado pelo usuário: o MR de release `homolog` → `main`, e só ele (hotfix sai da `main` com aprovação do usuário e volta a `homolog` e `develop` por MR). O fluxo é `feature/*` → `develop` → `homolog` → `main`; nada pula degrau e ninguém commita direto em `homolog` ou `main`. O `tech-lead` mescla em `develop` e em `homolog`; o usuário, na `main`. O hook `.githooks/pre-push` bloqueia envios para a `main`; a proteção de `develop`, `homolog` e `main` no GitDev (sem push direto nem force push; na `main` só o usuário mescla) é o alvo: hoje só a `main` está protegida, e a de `develop` e `homolog` fica a pedir ao DevOps.

## Quadro de atividades

Todas as atividades do time ficam visíveis no `KANBAN.md` (raiz), atualizado pelo Jarvis a cada mudança de estado. O `agile-coach` cuida das políticas do quadro, das métricas de fluxo e das retrospectivas.
