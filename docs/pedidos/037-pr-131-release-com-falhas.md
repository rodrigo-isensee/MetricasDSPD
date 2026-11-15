# Pedido 037: PR #131 (release homolog → main) com checks vermelhos

- **Data:** 2026-10-20
- **Origem:** usuário: "o pr 131 esta com problema, me ajude a resolver".
- **Modo:** implementar
- **Objetivo:** deixar o PR de release #131 com o portão verde para o dono mesclar na main.
- **Clareza:** recibo enviado, aguardando; 1 pergunta (rodar de novo os jobs que falharam).

## Diagnóstico (2026-10-20)
- O #131 (aberto pelo dono, homolog → main, a92807b) leva só #124, #126, #127, #130 e o merge do #128.
- `qualidade`: 1 de 1078 testes do web falhou na CI: `leiajunto.test.tsx` "T5 leva ao O14 no painel Operacional" (7,8 s). Localmente, na develop 12018de (mesmas dependências), os 1078 passaram (forge:react-frontend, pedido 036): indica instabilidade, não regressão.
- `perf-homolog`: C6 em /operacional 227 ms e 200 ms no retry, limite 200 ms (ADR 0003); já conhecido (K-113, 188 a 215 ms).
- `homolog-aprovada`: consequência das duas acima.

## Escopo
- E2. Tirar o C6 do limite com o Web Worker da ADR 0021, sem afrouxar o orçamento (proposta 037, alternativa A). · `confirmado` (decisão do dono, 2026-10-20)
- E1. Separar instabilidade de regressão no T5 (leiajunto) e no C6 (/operacional) e, se for regressão, corrigir pelo fluxo feature → develop → homolog. · `suposição` (recibo pendente)

## Etapas
- E1.1 (dono): autorizar ou não rodar de novo os jobs que falharam (custo de minutos do Actions). Feito: opção A.
- E1.4 (forge:devops-engineer): rodar de novo os jobs que falharam do portão de homologação do #131 e, depois, o `homolog-aprovada`, e relatar o resultado.
- E1.2 (forge:qa-engineer): medir localmente o C6 de /operacional no código da main (9180c7e) e no da develop/homolog (12018de, mesmo conteúdo da homolog), registrando as versões do Playwright e do Chromium; o T5 não precisa (passou na nova rodada).
- E1.3 (forge:dono): mesclar o #131 na main quando o portão ficar verde.
- E2.1 (forge:qa-engineer): sonda S0 da proposta 037 (C6 do perf-api em /operacional, /operacional?cadencia=diaria e /, e dois perfis do Chromium com pilha), registrada no arquivo do bug C6.
- E2.2 (forge:react-frontend): implementar a ADR 0021 (núcleo puro e Worker), depois do veredito da S0.
- E2.3 (forge:qa-engineer): paridade E2E, C5 com o heap do Worker e medição do pronto (mediana < 150 ms nas 7 rotas).
- E2.4 (forge:tech-lead): review, PR para a develop e promoção para a homolog (com os pareceres de review e QA da promoção), deixando o portão verde no PR de release #136. Dividida em:
- E2.3b (forge:qa-engineer): atualizar o frontmatter do parecer de QA para o head testado (9ee640f), com D1 e D2 como pendências pela decisão do dono de 2026-10-21.
- E2.2b (forge:react-frontend): corrigir o W037-001 (101 E2E vermelhos com o Worker) sem afrouxar teste nem limite.
- E2.3c (forge:qa-engineer): verificar se os 101 E2E vermelhos do PR #137 também falham na develop (794b982), com porta própria (`E2E_PORTA`) e sem preview de outra worktree; registrar no parecer de QA se são regressão do Worker ou defeito antigo.
- E2.4a (forge:tech-lead): code review da branch (inclusive o que o QA acrescentar), parecer em docs com o commit do head.
- E2.4b (forge:tech-lead): PR para a develop (squash), com D1 e D2 listados como pendências, e merge com os checks verdes; limpeza da branch e da worktree -037 depois do merge.
- E2.5b (forge:tech-lead): no PR de documentação do Jarvis (branch `docs/jarvis-2026-10-20-noite`) para a develop, corrigir a linha 57 do parecer `docs/reviews/037-c6-operacional.md` (achado da conferência de 2026-10-22 15:02), revisar o diff só de documentação, abrir o PR e mesclar.
- E2.5c (forge:qa-engineer): parecer de QA só de documentação (`docs:check`) da branch do Jarvis, antes do merge do E2.5b.
- E2.6 (forge:qa-engineer): parecer de QA da promoção develop → homolog.
- E2.6b (forge:tech-lead): PR dos pareceres da promoção (QA e review, branch `docs/promocao-2026-10-23`) para a develop, por squash, antes do PR develop → homolog, como no pedido 023 (#115). Decisão técnica do Jarvis de 2026-10-23: o fluxo de homologação (§4, item 4) pede o parecer do QA da candidata em `docs/qa/`.
- E2.7 (forge:tech-lead): parecer de review da promoção, PR develop → homolog (merge commit) e merge com o portão disparado.
- E2.5 (dono): mesclar o #136 (homolog → main) com o homolog-aprovada verde. Feito pelo dono em 2026-10-21 13:10 (merge 17fee18), antes do 037 entrar: a correção do C6 vai na próxima release (E2.8).
- E2.9 (forge:devops-engineer): rodar de novo o check `homolog-aprovada` do PR #144, que falhou por corrida com o portão (K-108), e relatar o resultado.
- R.1 (forge:agile-coach): retrospectiva do pedido 037.
- E2.8 (forge:tech-lead): abrir o PR de release homolog → main com o Worker do 037, depois do E2.7, para o dono validar e mesclar.
- E2.10 (react-frontend): K-126, Worker do mock: pedido pendente para sempre se o postMessage lançar, e guarda para pedido antes do iniciar (A1 e A2 do review do 037); na fix/k126-worker-mock.
- E2.11 (tech-lead): review do K-126 (fix/k126-worker-mock, 221782fe).
- E2.12 (qa-engineer): QA do K-126, no mesmo head do review.
- E2.13 (react-frontend): volta do K-126 pelo review E2.11: try/catch no invólucro do Worker (nucleoMock.worker.ts:11) respondendo erro ao cliente, com teste; A2 do review e A1 do QA (pendentes.delete).
- E2.14 (tech-lead): delta do review do K-126 depois da volta (27a23165).
- E2.15 (qa-engineer): delta do QA do K-126 depois da volta (27a23165).
- E2.16 (react-frontend): volta 2 do K-126: cobrir os ramos do catch para valor que não é Error em nucleoMock.worker.ts (A3 do review e A2 do QA, cobertura de branches do web abaixo de 100%).
- E2.17 (tech-lead): delta do review do K-126 depois da volta 2 (d689264f, CI verde).
- E2.18 (qa-engineer): delta do QA do K-126 depois da volta 2 (d689264f, CI verde).
- E2.19 (tech-lead): corpo e comando do PR do K-126 (fix/k126-worker-mock, review e QA aprovados no código da volta 2) e dos PRs do K-344 (fix/k344-recolhido-foco, portões completos) e do K-347 (fix/k347-log-5xx-sem-erro-cru, ainda sem portões: só o corpo marcado) para o assistente do app.
- E2.20 (react-frontend): PR 432 (K-126) DIRTY: trazer a develop e resolver o CHANGELOG mantendo as entradas.
- E2.21 (tech-lead): K-126, regravar o parecer de review com a ferramenta Write para registrar a autoria, e delta da junção com a develop.
- E2.22 (react-frontend): K-126 (PR 432) traz a develop depois do merge do 430; o PR ficou DIRTY.
- E2.23 (react-frontend): K-126 (PR 432) traz a develop de novo depois do merge do 433 (K-347); PR DIRTY.
- E2.24 (react-frontend): K-126 (PR 432), CI vermelho em web/src/features/apontamento/vazio-e-mapa.test.tsx:217 (CA-11 do K-303): o mapa diário não renderizou nenhuma linha (sem rowheader) depois do merge da develop.
- E2.25 (react-frontend): K-355, corrida nos testes da aba Apontamento (ler o mapa diário logo depois do estado vazio); corrigir os casos achados.
- E2.26 (tech-lead): review do K-355 (classe T, 28cdeb60).
- E2.27 (qa-engineer): QA do K-355 no mesmo head (CLAUDE.md: todo desenvolvimento passa pelo QA).
- E1.5 (forge:software-architect): proposta de tratamento do C6 de /operacional sem afrouxar o limite (K-113), a partir da medição 1f715e8, gravada na worktree -037 (sem commit: o arquiteto não tem Bash; o commit vai com a implementação).

## Decisões do usuário (registro literal)
DECISÃO DO DONO (2026-10-21): D1, opção A ("A se d1 foi feito e vai subir certo"): o D1 deixa de ser pendência; no 037 aparece como W037-001, encontrado e corrigido na entrega, e no 025 como não se aplica; condição: a correção sobe certa (check `e2e` do PR do 037 verde); o K-131 fecha depois do merge. D2 continua pendência (K-132).
DECISÃO DO DONO (2026-10-21): defeitos D1 (média: 100 E2E defasados na develop, K-131) e D2 (baixa: 9 E2E instáveis com 8 workers, K-132), já existentes na develop, opção A ("A"): acompanham as entregas do 037 e do 025 como pendências listadas no PR e são corrigidos depois nos cartões K-131 e K-132 (R-QA).
DECISÃO DO DONO (2026-10-21): comando de pronto, opção A ("A"): durante o desenvolvimento só os testes e o typecheck do pacote alterado; `pnpm run pronto` completo uma vez, antes do commit final. Vale para as próximas delegações deste projeto; a regra geral vai ao Forge (F3 do prompt de melhorias).
DECISÃO DO DONO (2026-10-20): rodar de novo os jobs que falharam no #131, opção A ("A"), com o custo de minutos do Actions.
DECISÃO DO DONO (2026-10-20): C6 do #131, opção A ("A"): medir antes (C6 de /operacional local no código da main × no da homolog, para confirmar se a causa é o @playwright/test 1.64.1 do #130); depois o software-architect decide o tratamento sem afrouxar o limite (K-113).
DECISÃO DO DONO (2026-10-20): C6, opção A ("A"): seguir com o Web Worker da ADR 0021 (proposta docs/architecture/propostas/037-c6-operacional.md, alternativa A), precedido pela sonda S0; o #131 espera de 2 a 3 dias com o portão vermelho.
DECISÃO DO DONO (2026-10-21): PR #136 (release homolog → main, homolog-aprovada vermelho: portão não disparou em d722901 e o C6 ainda não corrigido), opção A ("A"): esperar o 037; o #136 fica aberto e, com o Worker na develop (review e QA), o tech-lead promove para a homolog com os pareceres da promoção, o portão roda e o dono mescla o #136.
DECISÃO DO DONO (2026-10-22): "Vou dormir toque tudo que puder" (ordem ampla: só o que já está confirmado ou delegado segue, R-DECISAO "Complemento"; aqui, E2.6 a E2.8, a promoção com o 025 e o PR de release para o dono validar).
DECISÃO DO DONO (2026-10-23): homolog-aprovada do #144, opção A ("A"): o devops-engineer roda de novo o check, com o custo de ~7 s de Actions; o merge do #144 na main continua do dono.

## Fora do escopo
- Mudar o limite de 200 ms da ADR 0003, desligar check, mexer no #131 ou na main.

## Andamento
- 2026-10-20 — Recibo e pergunta enviados ao usuário (rodar de novo os jobs: A agora; B esperar o diagnóstico local). Recomendação: A.
- PERGUNTA: 2026-10-20 · rodar de novo os jobs que falharam no #131
- 2026-10-20 — Usuário: "A". Rodar de novo os jobs que falharam (decisão gravada).
- 2026-10-20 — E1.4 (devops): rodada única. `qualidade` passou (T5 = instabilidade). `perf-homolog` falhou de novo: C6 em /operacional 225 ms e 208 ms no retry (limite 200 ms, ADR 0003); `homolog-aprovada` falhou por consequência. O #131 segue bloqueado só pelo C6. Hipótese a medir: o #130 subiu o @playwright/test para 1.64.1 (navegador novo), o que pode ter mudado a medição. Recibo do E1.2 em diante ainda não confirmado pelo dono.
- 2026-10-20 — Conferência da entrega do E1.4: "não cumpriu" por falhas do brief do Jarvis (PQ-3 com campo inexistente no gh; Base-sha da main não é ancestral da homolog). O trabalho foi feito e confirmado pelo gh: não é retrabalho do autor.
- 2026-10-20 — Usuário: "A" (medir antes). Recibo do E1.2 confirmado por essa resposta.
- 2026-10-20 — E1.2 (QA): o @playwright/test 1.64.1 NÃO explica o C6 (Chromium e playwright-core iguais nos dois lados). Local: main mediana 194 ms (uma de 211), develop 180 ms; a CI, mais lenta, passa de 200. O C6 de /operacional vive no limite (K-113). Registro em 1f715e8 (feature/037-c6-operacional), conferido.
- ESCOPO+: 2026-10-20 · E2 (Web Worker da ADR 0021) entra por decisão do dono ("A"), depois da proposta do software-architect (E1.5: causa = geração da base de exemplo na thread principal, 198 a 240 ms na CI em todas as rotas; recomendação A).
- 2026-10-20 22:50 — E2.1 (QA, sonda S0, eeb59fa): pior caso do C6 em /operacional de 113 ms (< 120), com p85 de 135 e máximo de 182, sob load de 2,15 a 4,96. A maior tarefa é a geração do mock na thread principal (gerarMock), e o render do React é a segunda (71 a 113 ms). Veredito pela condição de parada: Worker sem o render fatiado. Achado extra: /tatico com CLS 0,103 numa execução (F2 < 0,1), que vai para a medição do E2.3. Conferida (eeb59fa, rodada 2; a rodada 1 falhou por erro do Jarvis na etapa).

- 2026-10-21 — Conferência da entrega 0bde5eb: não cumpriu só por escopo (`docs/tecnica/arquitetura-front.md`, `eslint.config.js`, `web/vite.config.ts` fora do Entregar). Decisão técnica do Jarvis (`técnico`, base: ADR 0021 exige o Worker em módulo ES, que pede `worker: { format: 'es' }` no Vite e as globais do Worker no ESLint; o diagrama de sequência é documentação afetada, exigida pelo checklist do code review): os três arquivos fazem parte do E2. Brief 2 só formaliza, sem mudança de código.

- 2026-10-21 — Decisão técnica do Jarvis (`técnico`, base: R-VERIFY proíbe reescrever história com `--force`, e o PR para a develop é por squash, que junta os dois): o parecer de review do 037 em dois commits (51ba511 e d549417, o segundo só encurta achados para o `forge-check docs`) é aceito no lugar de "um commit só do parecer"; o conteúdo do parecer não muda. Vale só para esses dois commits: atualizações seguintes do parecer seguem "um commit só".

- 2026-10-21 18:45 — PR #137 aberto; o check `e2e` da CI falhou com 101 testes (97 em `intensivo-filtros.spec.ts`, 2 em `b12-fluxo`, 1 em `intensivo-filtros-bordas`, 1 em `filtros`). Achado do QA do 025: com porta própria, esses testes passam numa branch sem o Worker; a medição "falha igual na develop" do QA do 037 pode ter usado o preview da worktree -037 (porta 4173, `reuseExistingServer`). Então o D1 pode ser regressão do Worker, e não defeito antigo: a premissa da decisão do dono sobre D1 ("já existentes na develop") está em verificação. Sem merge com check vermelho. E2.3c aberta.

- 2026-10-21 19:30 — E2.3c (2688e85): regressão do Worker confirmada. Com porta própria, develop 794b982: 213/216 (3 instáveis, D2); head 85d1896: 115/216 (101 falham). O "D1" era artefato do `reuseExistingServer` na 4173 servindo o build do Worker. Bug W037-001 (alto, bloqueante), responsável react-frontend. A premissa da decisão do dono sobre D1 ("já existentes na develop") era falsa: o D1 sai das pendências e vira defeito desta entrega (W037-001); D2 continua pendência. Parecer de QA reprovado. E2.2b aberta.

- 2026-10-21 — Decisão técnica do Jarvis (`técnico`, base: o passo Mermaid do job `e2e` da CI falhava com os `;` do diagrama): a correção de sintaxe do diagrama em `docs/tecnica/arquitetura-front.md` feita pelo tech-lead no PR #137 (3ffed20, 3230067, 85d1896) faz parte do E2 (documentação afetada pela entrega, já coberta pela decisão técnica de 0bde5eb). E a mudança de `ROTAS_APLIC` em `e2e/tests/intensivo-filtros.spec.ts` não é desta entrega: veio da develop (568ea48, PR #133, pedido 036) pelo merge 04e529f.

- 2026-10-22 — O dono mesclou o #136 (homolog → main) em 2026-10-21 13:10 (merge 17fee18), antes do 037. A decisão "esperar o 037" ficou superada pelo ato do dono. A `main` está sem o Worker. O escopo do 037 não muda: a correção do C6 sobe numa próxima release (E2.8). Isso é registro, não pergunta: o ato foi do dono e não altera o que o time entrega.
- 2026-10-22 — Decisão técnica do Jarvis (`técnico`, base: tabela de etapas do conferente, linha "Qualquer etapa": o PR #137 foi criado em 2026-10-21 20:45Z, antes dos pareceres de review 7700366 e de QA 47c3e66). O #137 é fechado sem merge, e um PR novo da mesma branch é aberto depois do commit da correção do parecer de review. A CI desse commit roda de qualquer jeito, então o custo extra é próximo de zero e nenhum controle é afrouxado. Brief tech-lead-7.
- 2026-10-22 15:02 — Conferência da entrega do tech-lead-7: não cumpriu, mérito parcial. Os PQ-1 a 5 e 7 a 9 cumpriram: #139 mesclado (squash 2bb9f68), `e2e` verde, #137 fechado e branch e worktree apagadas. O K-131 fecha porque a condição do D1 foi cumprida. Decisões técnicas do Jarvis (`técnico`): (1) o PQ-6 é falso positivo, porque a develop andou com o #138 (306cf6e, pai 2bb9f68); (2) o escopo "fora" também é falso positivo, porque o squash leva a branch inteira, com as etapas E2.2, E2.2b e E2.3 já conferidas. (3) Procedente: o primeiro período da linha 57 do parecer de review ("Já existem na develop; não são regressão deste diff") contradiz o E2.3c, que identificou o D1 como regressão do Worker. A correção entra no parecer de review da promoção (E2.7), que o tech-lead grava de qualquer jeito. Um PR só de documentação custaria uma rodada inteira de CI. (Revisto em 2026-10-23: a correção vai no PR de documentação do Jarvis, etapa E2.5b, porque esse PR já precisa ser feito antes da promoção; ver Etapas.)
- 2026-10-23 11:33 — QA da promoção aprovado (f50c99c). A conferência apontou que o #138 está sem parecer de QA. Decisão técnica do Jarvis (`técnico`; base: o #138 muda só uma linha de `.forge/versao`, que só o dono altera (R-CONFORMIDADE), sem código nem teste a rodar): o #138 fica isento de parecer de QA. Não afrouxa controle, porque a CI da develop e o portão da homolog cobrem a candidata inteira.

## Histórico
- 2026-10-20 22:31: entrega conferida 1f715e8d888f67befb2a6b45f0585422332de26f
- 2026-10-20 22:54: entrega conferida eeb59fa202c2b1583c1dedd18c14a8b6676616f3
- 2026-10-21 13:42: entrega conferida 0bde5eb4200993311881d1d6207d2ea6f80fb70e
- 2026-10-21 14:10: entrega conferida d54941763ff6dcb3a87f5bff96fda7d6f45795e3
- 2026-10-21 17:10: entrega conferida fd3f8519cf7594091204ce5ac8ad4f41b6273c39
- 2026-10-21 19:50: entrega conferida 35bfd72ab8d4a66fd4237000e6e83c3619a17bf4
- 2026-10-23 15:00: E2.9 cumprida (devops-2): o `homolog-aprovada` do #144 passou ao rodar de novo (a corrida do K-108 confirmada). O dono mesclou o #144 na main em 2026-10-23 17:28Z. A release leva o 037 (Worker, C6), o 025 (táticas T10 a T14), o Forge 0.28.0 e a documentação. Falta só a retrospectiva.
- 2026-10-23 20:42: R.1 (retrospectiva) em `docs/retrospectivas/2026-10-23-037-c6-worker-release.md` (0c4766a, 3a1b7cf, 1d0b8ed). Decisão técnica do Jarvis (`técnico`): a terceira conferência de entrega (20:41) cumpriu PQ-1 a PQ-4 e não deixou pendente; o "não cumpriu" vem só da faixa da branch compartilhada do Jarvis e do Desde 35bfd72 ausente no clone (squash), sem mérito (F17/F19). A retrospectiva fica aceita e segue no PR de documentação do Jarvis, com o QA de docs. O pedido 037 fecha com ela.
- 2026-11-14 16:27: brief selado docs/briefs/037-pr-131-release-com-falhas-react-frontend-6.md 2d5196c4c632f4eb44fdbbbba286c39d7b3c388310f95da0afa101335214dad5
- 2026-11-14 16:52: entrega conferida 221782feaeb416f2eca3f3259204547a42494cf1
- 2026-11-14 16:53: brief selado docs/briefs/037-pr-131-release-com-falhas-tech-lead-11.md dc7952c8d454d166a85cbe85a6361c63c71531bcc2b30713f6b72168bc01ab79
- 2026-11-14 16:53: brief selado docs/briefs/037-pr-131-release-com-falhas-qa-engineer-11.md 876bfcd6ae064327b1cfc9ec9b98a1f6cfa79b117d85a7c47720e8111a900bb1
- 2026-11-14 17:01: E2.12 QA do K-126 aprovado (qa-engineer-11, 9c13051f): vermelho antes do verde (3 falham na base), M2 a M5 mortos, A1 recomendado (M1, pendentes.delete no catch sem teste). Falta o review E2.11.
- 2026-11-14 17:03: E2.11 review do K-126 reprovado (tech-lead-11, 6ec7ae16, ponta f6b84735): A1 bloqueante, o self.postMessage do invólucro do Worker (web/src/data/mock/nucleoMock.worker.ts:11) segue sem catch e o pedido pode ficar pendente para sempre; a entrega corrigiu o postMessage do cliente, válido mas outro ponto. ERRO-JARVIS: o brief E2.10 reescreveu o A1 do review do 037 com o arquivo errado em vez de copiar a linha literal com arquivo:linha. A2 recomendado (pendentes.delete sem teste). Volta ao react-frontend com o parecer.
- 2026-11-14 17:04: brief selado docs/briefs/037-pr-131-release-com-falhas-react-frontend-7.md 27298552936b2629ba02a19f784f67981eb68af72bb74b80ec54d16729a3b59d
- 2026-11-14 17:18: entrega conferida 27a231653d02eecc401682455209ad8212532514
- 2026-11-14 17:18: brief selado docs/briefs/037-pr-131-release-com-falhas-tech-lead-12.md f68952e1920f81b83884994912e706e8b90ff3d40bce7b5a12cf9aa39f2fa800
- 2026-11-14 17:18: brief selado docs/briefs/037-pr-131-release-com-falhas-qa-engineer-12.md 417feede38156b4c850b268d3480562222ebe4b5b378fa26d31da2d1856bd9cc
- 2026-11-14 17:19: E2.10 volta do K-126 entregue (react-frontend-7, 27a23165): try/catch no postMessage do invólucro do Worker respondendo erro com o id; teste afirma pendentes vazio; mutantes mortos; entrega conferida. Deltas E2.14 (review, 056d) e E2.15 (QA, 041) delegados.
- 2026-11-14 17:35: E2.15 delta do QA do K-126 reprovado (qa-engineer-12, 17df4af7): a volta funciona e M6 a M10 morrem, mas o CI do head 27a23165 caiu na cobertura do web (branches 99,96%): A2 bloqueante, os ramos do catch para valor que não é Error em nucleoMock.worker.ts:20 sem teste. Volta 2 ao react-frontend depois do delta do review E2.14.
- 2026-11-14 17:39: brief selado docs/briefs/037-pr-131-release-com-falhas-react-frontend-8.md f8fb910399ebe1c4b1588f55c80da870e4f17c5975fadea912cda3dfa714394a
- 2026-11-14 17:44: E2.16 volta 2 do K-126 entregue (react-frontend-8, d689264f): teste do valor não-Error no invólucro, nucleoMock.worker.ts com 100% de branches; CI na fila (run 43639000021), o Jarvis acompanha. Deltas de review e QA depois do CI verde.
- 2026-11-14 21:28: brief selado docs/briefs/037-pr-131-release-com-falhas-tech-lead-13.md 3eef7433b8eef18832a106d4fd0b0073ec36be1e21733a70e2b9e1bb89c05364
- 2026-11-14 21:28: brief selado docs/briefs/037-pr-131-release-com-falhas-qa-engineer-13.md 20481b9dfd129fb11252a368186c846cb28b142728bb693a37d9cb5f302d1804
- 2026-11-14 21:30: E2.18 delta do QA do K-126 aprovado (qa-engineer-13, 6ba02aa1, revisado d689264f): A2 resolvido, M11 morto, CI verde. Falta o delta do review E2.17.
- 2026-11-14 21:33: brief selado docs/briefs/037-pr-131-release-com-falhas-tech-lead-14.md 245afe81af89b484249b673859b49b97c94c5ac4d4ff377689a629879306ec9a
- 2026-11-14 21:33: E2.17 delta do review do K-126 aprovado (tech-lead-13, 988afa9c, ponta e3048a5b, revisado d689264f): só o teste novo, branches 100%, W5 e W6 mortos, CI verde. K-126 com review e QA aprovados. E2.19 ao tech-lead: corpos e comandos dos PRs do K-126, K-344 e K-347.
- 2026-11-14 21:38: E2.19 PRs preparados (tech-lead-14): K-344 pronto (só a conferência; UX precisa de commit antes do PR, pelo ux-designer na fix/k344-recolhido-foco); K-126 bloqueado pela autoria do parecer de review (regravar com Write) e conflito de CHANGELOG com a develop; K-347 como rascunho sem portões. Arquivos em /home/rodrigoisensee/pedidos-assistente/k126-k344-k347-abrir-pr.txt.
- 2026-11-14 21:54: brief selado docs/briefs/037-pr-131-release-com-falhas-react-frontend-9.md 7efdd0cad96e81943c5a128b13badad4b89b8a5738a69bc185f4cd7b23e3d687
- 2026-11-14 21:56: brief selado docs/briefs/037-pr-131-release-com-falhas-tech-lead-15.md 43a467653e33b3634f2ffa10f278737be390d25dc85c25e2412d1cda5bb1b004
- 2026-11-14 21:56: E2.20 PR 432 K-126 com a develop (react-frontend-9, 767bf62e): só CHANGELOG; 19 testes; tsc limpo. E2.21 ao tech-lead-15: regravar o parecer de review com Write para a autoria.
- 2026-11-14 21:58: E2.21 autoria do parecer de review do K-126 registrada (tech-lead-15, b7f4bcb4): só CHANGELOG na junção. Regra 27a do dono com a extensão 2a aplicada ao PR 432 (fix/k126-worker-mock, head b7f4bcb4): forge-check pr só acusa a conferência; review e QA aprovados no código d689264f, depois só a develop e pareceres. Liberado ao assistente com o CI verde.
- 2026-11-14 22:54: brief selado docs/briefs/037-pr-131-release-com-falhas-react-frontend-10.md e7b3f2294a8431066b9b274b7229866ff776f5d22442bc17d4298057d6bb1d01
- 2026-11-14 22:58: E2.22 K-126 trouxe a develop (e2ff7cfb): conflito só no CHANGELOG, as duas linhas mantidas; 46 testes do mock. PR 432 saiu de DIRTY; mesclar com o CI do head verde (os portões não mudam: só o CHANGELOG mudou).
- 2026-11-15 00:14: brief selado docs/briefs/037-pr-131-release-com-falhas-react-frontend-11.md 3cb256fe61b9ebb4e18fa24315db8ddd3e9f0587127369e1444a717823ea3fe5
- 2026-11-15 00:16: E2.23 K-126 trouxe a develop de novo (3b8add93): conflito só no CHANGELOG, as duas linhas mantidas. PR 432 liberado ao assistente com o CI desse head verde.
- 2026-11-15 00:37: PR 432 (K-126) tirado da fila pelo assistente: o job testes falhou em vazio-e-mapa.test.tsx:217 (CA-11 do K-303), o mapa diário sem nenhuma linha; 1703 de 1704 passaram. E2.24 ao react-frontend para achar a causa (efeito do K-126, regressão ou interação com a develop).
- 2026-11-15 00:37: brief selado docs/briefs/037-pr-131-release-com-falhas-react-frontend-12.md 07e08dc587d6475bb3a9bfd4617a131f0b70e0ee52a5466976eebeb9d70180b3
- 2026-11-15 00:40: E2.24 K-126 (fea7c95b): a falha era teste instável, não regressão: o CA-11 de vazio-e-mapa.test.tsx lia as linhas antes de o cartão do mapa sair do carregando, sob a carga da cobertura (o mesmo head passou no push e falhou no pull_request). O teste ganhou a espera pelo mapa, sem tirar asserção. PR 432 liberado de novo. Candidata a cartão: outros testes da aba Apontamento podem ter a mesma corrida.
- 2026-11-15 08:06: brief selado docs/briefs/037-pr-131-release-com-falhas-react-frontend-13.md d5328864bc888c4e7da37fb5ebab8fadf9e1d45171889bc9c28e09c3de22c790
- 2026-11-15 08:06: E2.25 K-355 delegado ao react-frontend na worktree 056, branch fix/037-k355-corrida-testes, enquanto o O16 espera o CI.
- 2026-11-15 08:12: entrega conferida 28cdeb60ba75108ef5fe42d343b083dc203b5831
- 2026-11-15 08:12: brief selado docs/briefs/037-pr-131-release-com-falhas-tech-lead-16.md 3fcb90976c67d283564d3e84712831c4bba827bbee097db0bf4dbf528235d9e3
- 2026-11-15 08:12: brief selado docs/briefs/037-pr-131-release-com-falhas-qa-engineer-14.md a9e09dbef495b20203fabb0299c281d8684edbbe5025ee424f4dfe4e36117d93
- 2026-11-15 08:30: K-355: review (86cd8cef) e QA (66073d4d) aprovados sobre 28cdeb60, sem achado; mutante M2 de recolher sobrevive (limite da prova, não bloqueia). PR entra na fila serializada depois do O12.
