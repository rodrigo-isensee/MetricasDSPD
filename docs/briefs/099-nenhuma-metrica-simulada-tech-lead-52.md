Agente destino: forge:tech-lead
Pedido: 099-nenhuma-metrica-simulada
Tipo: review
Branch: feature/099-c2a-o12-projecao   Base: develop   Base-sha: d9f3201238764c56bac3dd18a23a5ca01f921746
Etapa: review   Cobre: E3.29
Revisar-sha: 34ba37fc11f26e3d04fab964faf7c089b6f3abb8

## Objetivo
Lote C2a do O12: o projetor passa a copiar o deadline nativo do card para data_acordada, com parse estrito (só AAAA-MM-DD válido; outra forma vira null com a nota deadline_fora_da_forma). Branch feature/099-c2a-o12-projecao, head 34ba37fc, worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041, entrega conferida (pedido 099, 18:48). Desenho: docs/analises/099-o12-deadline.md na árvore principal, sem commit (§1, §2, §5, linha C2a do §8 e riscos C6 e C7 do §9). Classe N.

## Entregar
- "E3.29 (tech-lead): review do C2a (feature/099-c2a-o12-projecao)." (E3.29)
- (E3.29) Review do C2a contra origin/develop: parse estrito sem conversão de fuso, valor fora da forma nunca em log nem tabela, data no formato do pool (sem versão nova a cada projeção, C7), teste .pg cobrindo o §8. Diga se data-model.md e o runbook da coleta precisam mudar neste lote ou no C3. Regra de recursos: um lint ou uma suíte por vez; só scripts/lint-alterados.sh e scripts/typecheck-alterados.sh; o teste .pg roda só no CI (sem banco de teste local). Parecer em docs/reviews/, commit e push simples na branch.
- (E1) (E2) (E4) Nada aqui.

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até 50ecb6dcb871020ff53235f883358eb6e3a93096f6eef19a949c4938a3d21fcd (30 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0026, ADR 0028, ADR 0023, ADR 0027, ADR 0020
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (software-architect): varredura E1 e proposta por item (E2) e da guarda (E3), sem ler a base real." · outra delegação
- "E2.1 (react-frontend): L1, App.tsx sem o FonteComSimulado e testes de composição ajustados, n (resumo)." · outra delegação
- "E2.2 (software-architect): L0, ADR 0030 que revoga a 0028, e o plano de dado real de cada cartão (resumo)." · outra delegação
- "E2.3 (tech-lead): review do L1." · outra delegação
- "E2.4 (qa-engineer): QA do L1." · outra delegação
- "E2.5 (tech-lead): PR do L1 para a develop; o merge é do dono. - Cada portão (QA, segurança, review) commita e envia o próprio parecer na branch, como nos pedidos 092 a 097; o PR continua do tech-lead." · outra delegação
- "E2.6 (react-frontend): L2a, tirar a opção simulado de useMetrica e dos cartões, na branch (resumo)." · outra delegação
- "E2.7 (tech-lead): review do L2a." · outra delegação
- "E2.8 (qa-engineer): QA do L2a." · outra delegação
- "E2.9 (tech-lead): PR do L2a; o merge é do dono." · outra delegação
- "E2.10 (react-frontend): L2b, apagar a fonte simulada (absorvido pelo E2.15, PR 342)." · outra delegação
- "E2.11 (node-backend): L3, tirar do contrato simulavel, podeSimular e METRICAS_SEM_SIMULACAO (resumo)." · outra delegação
- "E2.12 (tech-lead): review por lote do 099 (L2b em diante)." · outra delegação
- "E2.13 (qa-engineer): QA por lote do 099 (L2b em diante)." · outra delegação
- "E2.14 (tech-lead): PR e merge por lote do 099 na develop, pela autorização do dono de 17:51." · outra delegação
- "E2.15 (react-frontend): L2b e L2c juntos, a web sem fonte simulada nem selo Simulado (feito, PR 342)." · outra delegação
- "E2.16 (ux-designer): L4, texto do catálogo (WB-1) e das 8 notas (OP-21, TA-16 a TA-18, ES-11 (resumo)." · outra delegação
- "E2.17 (ux-designer): revisão da interface implementada no L2b e L2c (selo Simulado removido (resumo)." · outra delegação
- "E2.18 (react-frontend): L4, aplicar na web os textos de docs/ux/099-textos-sem-simulado.md (c (resumo)." · outra delegação
- "E2.19 (ux-designer): revisão da interface implementada no L4 (catálogo e notas sem simulado), em (resumo)." · outra delegação
- "E2.20 (react-frontend): L2d, o mock fora do build api (App.tsx com import() só no ramo VITE_F (resumo)." · outra delegação
- "E2.21 (security-engineer): parecer de segurança do L2d (gatilho: web/package.json; o pronto d (resumo)." · outra delegação
- "E2.22 (ux-designer): K-297, parte de UX: o texto do parágrafo do catálogo com a contagem que (resumo)." · outra delegação
- "E2.23 (ux-designer): revisão da interface do K-297 (parágrafo do catálogo sem número), em doc (resumo)." · outra delegação
- "E2.24 (ux-designer): revisão da interface do K-285 (estado sem dado real: motivo a 14 px, fai (resumo)." · outra delegação
- "E3.1 (devops-engineer): comando único de consultas só de leitura dos pedidos 098 e 099 (feito, PR 329)." · outra delegação
- "E3.2 (security-engineer): parecer de segurança do comando (lê o .env e os bancos reais, só leitura)." · outra delegação
- "E3.3 (tech-lead): review e PR do comando; o merge é do dono." · outra delegação
- "E3.4 (qa-engineer): QA do comando (classe N pelo gatilho do package.json)." · outra delegação
- "E3.5 (devops-engineer): K-277, o comando de consultas recusa U&, UESCAPE, pg_ e lo_ (feito, PR 338)." · outra delegação
- "E3.6 (security-engineer): revalidação de segurança do K-277." · outra delegação
- "E3.7 (qa-engineer): QA do K-277." · outra delegação
- "E3.8 (tech-lead): review, PR e merge do K-277 na develop, pela autorização do dono de 17:51." · outra delegação
- "E3.9 (devops-engineer): K-281, o comando de consultas recusa 5 funções que executam texto com (resumo)." · outra delegação
- "E3.10 (qa-engineer): L5, as guardas G3 (e2e chromium-api) e G4 (Vitest do painel sem dado rea (resumo)." · outra delegação
- "E3.11 (qa-engineer): diagnóstico do e2e L3-08 do PR 347 (feito: instabilidade, K-292)." · outra delegação
- "E3.12 (react-frontend): K-292, espaçamento vertical entre os links do leia-junto do Operacion (resumo)." · outra delegação
- "E3.13 (react-frontend): K-290, ajustes depois do L4 (contagem do parágrafo do catálogo, orige (resumo)." · outra delegação
- "E3.14 (react-frontend): K-285, estado sem dado real (motivo a 14 px no NumeroChave, faixa de (resumo)." · outra delegação
- "E3.15 (node-backend): lote D3 do plano de dado real, o carregador versionado de ref_alvo_prio (resumo)." · outra delegação
- "E3.16 (software-architect): desenho de onde guardar a unidade (corrido ou útil) de cada prazo de (resumo)." · outra delegação
- "E3.17 (software-architect): desenho da leitura da classe de serviço pelas tags do card do Bus (resumo)." · outra delegação
- "E3.18 (react-frontend): K-297, parte do código: o parágrafo do catálogo e os comentários de (resumo)." · outra delegação
- "E3.19 (node-backend): K-296, o estado mock de origemDaMetrica vira sem-dado (e motivoDaOrigem (resumo)." · outra delegação
- "E3.20 (node-backend): O17 por sistema com dado real (decisão B' da Q-099-7); causa raiz sem d (resumo)." · outra delegação
- "E3.21 (software-architect): desenho do lote C2 do O12 pela decisão B do dono para a Q-099-10 (resumo)." · outra delegação
- "E3.22 (qa-engineer): correção da develop vermelha pelo D3 na branch fix/099-d3-ci-vermelho, com o QA." · outra delegação
- "E3.23 (software-architect): leitura das saídas das consultas rodadas pelo dono em 2026-11-12, por métrica." · outra delegação
- "E3.24 (devops-engineer): causa e correção da falha da Q-RO-1 (código 3)." · outra delegação
- "E3.25 (node-backend): lote C2a do O12, projeção do deadline nativo em data_acordada (099-o12-deadline.md §2 e §8)." · outra delegação
- "E3.26 (ux-designer): lote C2c do O12, textos do cartão pela Q-099-23 (099-o12-deadline.md §4)." · outra delegação
- "E3.27 (tech-lead): PR para a develop da fix/099-d3-ci-vermelho (develop vermelha pelo D3)." · outra delegação
- "E3.28 (tech-lead): PR para a develop da fix/099-q-ro-1 (Q-RO-1 pelas tabelas)." · outra delegação
- "E3.30 (qa-engineer): QA do C2a." · outra delegação
- "E3.31 (security-engineer): confirmação do §5 do desenho do O12 no C2a (sem gatilho)." · outra delegação

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/feature/099-c2a-o12-projecao` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
