Agente destino: forge:qa-engineer
Pedido: 099-nenhuma-metrica-simulada
Tipo: qa
Branch: fix/099-d3-ci-vermelho   Base: develop   Base-sha: d9f3201238764c56bac3dd18a23a5ca01f921746
Etapa: qa   Cobre: E3.48
Revisar-sha: b4c40051ad21f0b62fd2e38ce1f4def9c8fc6432

## Objetivo
PR 364 (fix/099-d3-ci-vermelho): o check testes ainda falhava no web porque web/src/data/mock/nucleoMock.paridade.test.ts esperava os hashes antigos da base do mock (base e Acelerato), pela mesma mudança do D3. O react-frontend regravou os dois valores com comentário do motivo em 931444b4 e provou que, com a develop de antes do PR 363, o teste passa com os hashes antigos. Worktree /tmp/claude-1000/wt-d3cov (HEAD solto; atualize para origin/fix/099-d3-ci-vermelho).

## Entregar
- "E3.48 (qa-engineer): revalidação por delta do QA da fix/099-d3-ci-vermelho (hash do web)." (E3.48)
- (E3.48) Leia só forge-check parecer delta docs/qa/099-d3-ci-vermelho.md; confirme que o hash do web e o de docs/qa/evidencias/hash-base-fase-a.json descrevem a mesma base; atualize o parecer para o head novo; commit e push. Push: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/099-d3-ci-vermelho (linha inteira assim, sem variável); sem push -u nem git config. Só esse arquivo de teste.
- (E1) (E2) (E4) Nada aqui.

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até 50ecb6dcb871020ff53235f883358eb6e3a93096f6eef19a949c4938a3d21fcd (30 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0026, ADR 0028, ADR 0023, ADR 0027, ADR 0020
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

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
- "E3.25 (node-backend): lote C2a do O12, projeção do deadline nativo em data_acordada (099-o12-deadline.md §2 e §8)." · outra delegação
- "E3.26 (ux-designer): lote C2c do O12, textos do cartão pela Q-099-23 (resumo)." · outra delegação
- "E3.27 (tech-lead): PR para a develop da fix/099-d3-ci-vermelho (deve (resumo)." · outra delegação
- "E3.28 (tech-lead): PR para a develop da fix/099-q-ro-1 (Q-RO-1 pelas tabelas)." · outra delegação
- "E3.29 (tech-lead): review do C2a (feature/099-c2a-o12-projecao)." · outra delegação
- "E3.30 (qa-engineer): QA do C2a." · outra delegação
- "E3.31 (security-engineer): confirmação do §5 do desenho do O12 no C2 (resumo)." · outra delegação
- "E3.32 (node-backend): cobertura do server de volta a 100% na fix/099-d3-ci-vermelho (check testes do PR 364 e da develop)." · outra delegação
- "E3.33 (node-backend): C2a, escopo da volta 1 declarado e lint e typecheck com o rc do script." · outra delegação
- "E3.34 (qa-engineer): revalidação por delta do QA da fix/099-q-ro-1 (linha 180)." · outra delegação
- "E3.35 (tech-lead): revalidação por delta do review da fix/099-q-ro-1." · outra delegação
- "E3.36 (security-engineer): revalidação por delta da segurança da fix/099-q-ro-1." · outra delegação
- "E3.37 (tech-lead): revalidação por delta do review da fix/099-d3-ci-vermelho (testes de cobertura)." · outra delegação
- "E3.38 (qa-engineer): revalidação por delta do QA da fix/099-d3-ci-vermelho (testes de cobertura)." · outra delegação
- "E3.39 (security-engineer): revalidação por delta da segurança do C2a (volta 1)." · outra delegação
- "E3.40 (tech-lead): revalidação por delta do review do C2a (volta 1)." · outra delegação
- "E3.41 (qa-engineer): revalidação por delta do QA do C2a (volta 1)." · outra delegação
- "E3.42 (tech-lead): PR para a develop do C2a (feature/099-c2a-o12-projecao)." · outra delegação
- "E3.43 (node-backend): lote A3, portão do O25 Descarte com dado real (099-dado-real-operacional.md §3, molde e linha A3; Q-RO-2)." · outra delegação
- "E3.44 (tech-lead): review do A3 (feature/099-a3-o25-descarte)." · outra delegação
- "E3.45 (qa-engineer): QA do A3." · outra delegação
- "E3.46 (react-frontend): hash da base do mock em web/src/data/mock/nucleoMock.paridade.test.ts na fix/099-d3-ci-vermelho (check testes do PR 364)." · outra delegação
- "E3.47 (tech-lead): revalidação por delta do review da fix/099-d3-ci-vermelho (hash do web)." · outra delegação

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/fix/099-d3-ci-vermelho` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
