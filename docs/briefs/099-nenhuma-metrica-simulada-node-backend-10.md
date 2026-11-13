Agente destino: forge:node-backend
Pedido: 099-nenhuma-metrica-simulada
Tipo: volta
Branch: feature/099-c2a-o12-projecao   Base: develop   Base-sha: d9f3201238764c56bac3dd18a23a5ca01f921746
Etapa: codigo   Cobre: E3.25
Volta-de: docs/briefs/099-nenhuma-metrica-simulada-node-backend-9.md sha256 4706600cb68330b114bec2bfa401cd72bfb0ee06217f2a5cc6a5071c9c9646a9

## Objetivo
O prazo nativo do card (deadline) já chega ao staging, mas o projetor não o copia para data_acordada, que a API e o O12 já leem (decisão B da Q-099-10; Q-099-23 = AAA). Desenho: docs/analises/099-o12-deadline.md, leia só o §1, o §2 e a linha C2a do §8 e os riscos C6 e C7 do §9 (o arquivo está na árvore principal, /home/rodrigoisensee/Metricas/MetricasDSPD, sem commit).

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- docs/reviews/099-c2a-o12-projecao.md (novo)
- docs/security/099-c2a-o12-projecao.md (novo)
- docs/qa/099-c2a-o12-projecao.md (novo)

## Entregar (volta 1)
- Escopo da entrega original, já conferido e inalterado; esta volta só corrige os achados abaixo (E1, E2, E3.25, E4).
- (review d20c27e A1) diz que `data_acordada` fica nula no dado real até a WS1; o lote passa a preenchê-la pelo `deadline`, e a linha C2a do §8 põe o data-model neste lote. Detalhe em "Notas dos achados". [docs/architecture/data-model.md:116]
- (revisao-seguranca d20c27e A1) dataAcordada aceita '0000-01-01' (o Date do JS valida) e o PostgreSQL recusa o ano 0 em date: um card com esse prazo derruba a projeção inteira do BusinessMap (transação única). Recusar o ano 0000 com a nota e testar. [server/src/modulos/businessmap/normalizador.ts:147]
- (sonda revisao-seguranca d20c27e S1) grave no corpus da branch: `docker exec metricasdspd-postgres-1 psql -U postgres -d postgres -Atc "select '0000-01-01'::date"` · espera: data aceita, se a guarda bastasse
- (sonda revisao-seguranca d20c27e S2) grave no corpus da branch: `node -e "const v='0000-01-01';const d=new Date(v+'T00:00:00Z');console.log(!Number.isNaN(d.getTime()), d.toISOString().slice(0,10)===v)"` (Node 24, as duas condições de `normalizador.ts:147-149`) · espera: `false` em alguma, para a guarda recusar
Recomendados (cada um entra no Entregar acima ou vira corte com a marca "Retira do escopo original" em Fora do escopo):
- (review d20c27e A2) `0000-01-01` passa no regex e no `Date` do JS, mas o PostgreSQL não tem ano zero: abortaria o INSERT do lote. Recusar ano 0000 e pôr o caso em `ruins`. [server/src/modulos/businessmap/normalizador.ts:147] · entra: é o mesmo ponto do bloqueante de segurança; uma correção só
- (qa d20c27e A1) `dataAcordada('0000-01-01')` passa (JS aceita o ano 0), mas o `date` do PostgreSQL não tem ano 0000 e derrubaria o INSERT do lote. Exigir ano >= 1 e testar. Bug 099-C2A-001 (médio, vira cartão). [server/src/modulos/businessmap/normalizador.ts:145] · entra: é o mesmo ponto do bloqueante de segurança; uma correção só
- (E3.25) arquivos: server/src/modulos/businessmap/normalizador.ts, server/tests/, docs/architecture/data-model.md (só a origem de data_acordada). Worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041; push simples, sem checkout -b, push -u nem git config (deixam a trava do config do git presa). pnpm do pre-push: PATH literal /home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin na frente. Uma suíte por vez.

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (software-architect): varredura E1 e proposta por item (E2) e d (resumo)." · outra delegação
- "E2.1 (react-frontend): L1, App.tsx sem o FonteComSimulado e testes d (resumo)." · outra delegação
- "E2.2 (software-architect): L0, ADR 0030 que revoga a 0028, e o plano (resumo)." · outra delegação
- "E2.3 (tech-lead): review do L1." · outra delegação
- "E2.4 (qa-engineer): QA do L1." · outra delegação
- "E2.5 (tech-lead): PR do L1 para a develop; o merge é do dono. - Cada portão (QA, segurança, review) commita e envia o próprio parecer na branch, como nos pedidos 092 a 097; o PR continua do tech-lead." · outra delegação
- "E2.6 (react-frontend): L2a, tirar a opção simulado de useMetrica e d (resumo)." · outra delegação
- "E2.7 (tech-lead): review do L2a." · outra delegação
- "E2.8 (qa-engineer): QA do L2a." · outra delegação
- "E2.9 (tech-lead): PR do L2a; o merge é do dono." · outra delegação
- "E2.10 (react-frontend): L2b, apagar a fonte simulada (absorvido pelo (resumo)." · outra delegação
- "E2.11 (node-backend): L3, tirar do contrato simulavel, podeSimular e (resumo)." · outra delegação
- "E2.12 (tech-lead): review por lote do 099 (L2b em diante)." · outra delegação
- "E2.13 (qa-engineer): QA por lote do 099 (L2b em diante)." · outra delegação
- "E2.14 (tech-lead): PR e merge por lote do 099 na develop, pela autor (resumo)." · outra delegação
- "E2.15 (react-frontend): L2b e L2c juntos, a web sem fonte simulada n (resumo)." · outra delegação
- "E2.16 (ux-designer): L4, texto do catálogo (WB-1) e das 8 notas (OP- (resumo)." · outra delegação
- "E2.17 (ux-designer): revisão da interface implementada no L2b e L2c (resumo)." · outra delegação
- "E2.18 (react-frontend): L4, aplicar na web os textos de docs/ux/099- (resumo)." · outra delegação
- "E2.19 (ux-designer): revisão da interface implementada no L4 (catálo (resumo)." · outra delegação
- "E2.20 (react-frontend): L2d, o mock fora do build api (App.tsx com i (resumo)." · outra delegação
- "E2.21 (security-engineer): parecer de segurança do L2d (gatilho: web (resumo)." · outra delegação
- "E2.22 (ux-designer): K-297, parte de UX: o texto do parágrafo do cat (resumo)." · outra delegação
- "E2.23 (ux-designer): revisão da interface do K-297 (parágrafo do cat (resumo)." · outra delegação
- "E2.24 (ux-designer): revisão da interface do K-285 (estado sem dado (resumo)." · outra delegação
- "E3.1 (devops-engineer): comando único de consultas só de leitura dos (resumo)." · outra delegação
- "E3.2 (security-engineer): parecer de segurança do comando (lê o .env (resumo)." · outra delegação
- "E3.3 (tech-lead): review e PR do comando; o merge é do dono." · outra delegação
- "E3.4 (qa-engineer): QA do comando (classe N pelo gatilho do package.json)." · outra delegação
- "E3.5 (devops-engineer): K-277, o comando de consultas recusa U&, UES (resumo)." · outra delegação
- "E3.6 (security-engineer): revalidação de segurança do K-277." · outra delegação
- "E3.7 (qa-engineer): QA do K-277." · outra delegação
- "E3.8 (tech-lead): review, PR e merge do K-277 na develop, pela autor (resumo)." · outra delegação
- "E3.9 (devops-engineer): K-281, o comando de consultas recusa 5 funçõ (resumo)." · outra delegação
- "E3.10 (qa-engineer): L5, as guardas G3 (e2e chromium-api) e G4 (Vite (resumo)." · outra delegação
- "E3.11 (qa-engineer): diagnóstico do e2e L3-08 do PR 347 (feito: inst (resumo)." · outra delegação
- "E3.12 (react-frontend): K-292, espaçamento vertical entre os links d (resumo)." · outra delegação
- "E3.13 (react-frontend): K-290, ajustes depois do L4 (contagem do par (resumo)." · outra delegação
- "E3.14 (react-frontend): K-285, estado sem dado real (motivo a 14 px (resumo)." · outra delegação
- "E3.15 (node-backend): lote D3 do plano de dado real, o carregador ve (resumo)." · outra delegação
- "E3.16 (software-architect): desenho de onde guardar a unidade (corri (resumo)." · outra delegação
- "E3.17 (software-architect): desenho da leitura da classe de serviço (resumo)." · outra delegação
- "E3.18 (react-frontend): K-297, parte do código: o parágrafo do catál (resumo)." · outra delegação
- "E3.19 (node-backend): K-296, o estado mock de origemDaMetrica vira s (resumo)." · outra delegação
- "E3.20 (node-backend): O17 por sistema com dado real (decisão B' da Q (resumo)." · outra delegação
- "E3.21 (software-architect): desenho do lote C2 do O12 pela decisão B (resumo)." · outra delegação
- "E3.22 (qa-engineer): correção da develop vermelha pelo D3 na branch (resumo)." · outra delegação
- "E3.23 (software-architect): leitura das saídas das consultas rodadas (resumo)." · outra delegação
- "E3.24 (devops-engineer): causa e correção da falha da Q-RO-1 (código 3)." · outra delegação
- "E3.26 (ux-designer): lote C2c do O12, textos do cartão pela Q-099-23 (resumo)." · outra delegação
- "E3.27 (tech-lead): PR para a develop da fix/099-d3-ci-vermelho (deve (resumo)." · outra delegação
- "E3.28 (tech-lead): PR para a develop da fix/099-q-ro-1 (Q-RO-1 pelas tabelas)." · outra delegação
- "E3.29 (tech-lead): review do C2a (feature/099-c2a-o12-projecao)." · outra delegação
- "E3.30 (qa-engineer): QA do C2a." · outra delegação
- "E3.31 (security-engineer): confirmação do §5 do desenho do O12 no C2 (resumo)." · outra delegação

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até 50ecb6dcb871020ff53235f883358eb6e3a93096f6eef19a949c4938a3d21fcd (30 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0026, ADR 0028, ADR 0023, ADR 0027, ADR 0020

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/feature/099-c2a-o12-projecao` igual ao head local
- PQ-2 (cmd): `bash scripts/lint-alterados.sh` · espera: rc=0
- PQ-3 (cmd): `bash scripts/typecheck-alterados.sh` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
