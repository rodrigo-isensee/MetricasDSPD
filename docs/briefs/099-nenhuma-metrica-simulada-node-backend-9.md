Agente destino: forge:node-backend
Pedido: 099-nenhuma-metrica-simulada
Tipo: codigo
Branch: feature/099-c2a-o12-projecao   Base: develop   Base-sha: d9f3201238764c56bac3dd18a23a5ca01f921746
Etapa: codigo   Cobre: E3.25

## Objetivo
O prazo nativo do card (deadline) já chega ao staging, mas o projetor não o copia para data_acordada, que a API e o O12 já leem (decisão B da Q-099-10; Q-099-23 = AAA). Desenho: docs/analises/099-o12-deadline.md, leia só o §1, o §2 e a linha C2a do §8 e os riscos C6 e C7 do §9 (o arquivo está na árvore principal, /home/rodrigoisensee/Metricas/MetricasDSPD, sem commit).

## Entregar
- "E3.25 (node-backend): lote C2a do O12, projeção do deadline nativo em data_acordada (099-o12-deadline.md §2 e §8)." (E3.25)
- (E3.25) Na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041 (hoje sem branch), crie a branch feature/099-c2a-o12-projecao a partir de origin/develop. normalizador.ts lê e.card.deadline e devolve data_acordada 'AAAA-MM-DD' ou null, parse estrito do §2 (só AAAA-MM-DD válido; outra forma vira null com a nota deadline_fora_da_forma contada como as outras notas; o valor nunca vai a log nem a tabela; data e hora não se converte). projetor.ts: data_acordada em COLUNAS_DIM. Testes do normalizador (forma válida, data e hora, texto, ausente) e .pg da projeção (preenche dim_card e dim_card_versao; segunda projeção sem mudança não cria versão). Nada no cálculo, no contrato nem na web (C2b e C3 são outros lotes). Recursos: um lint ou uma suíte por vez, só scripts/lint-alterados.sh e scripts/typecheck-alterados.sh, nunca o pronto inteiro em paralelo a vitest ou eslint; o .pg roda no CI se não houver banco de teste local. Commit e push simples; PR é do tech-lead.
- (E1) (E2) (E4) Nada aqui.
- arquivos: server/src/modulos/businessmap/normalizador.ts, server/src/modulos/businessmap/projetor.ts, server/tests/

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até 50ecb6dcb871020ff53235f883358eb6e3a93096f6eef19a949c4938a3d21fcd (30 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0026, ADR 0028, ADR 0023, ADR 0027, ADR 0020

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
- "E3.26 (ux-designer): lote C2c do O12, textos do cartão pela Q-099-23 (099-o12-deadline.md §4)." · outra delegação

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/feature/099-c2a-o12-projecao` igual ao head local
- PQ-2 (cmd): `bash scripts/lint-alterados.sh` · espera: rc=0
- PQ-3 (cmd): `bash scripts/typecheck-alterados.sh` · espera: rc=0

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (só <<'EOF' exato):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
