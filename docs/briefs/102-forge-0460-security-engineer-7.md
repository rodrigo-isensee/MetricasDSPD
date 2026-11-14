<!-- forge-check brief gerar: blocos fixos de 102-forge-0460.md; complete e apague toda linha com PREENCHER -->
Agente destino: forge:security-engineer
Pedido: 102-forge-0460
Tipo: review
Branch: docs/k309-pre-push-proposto   Base: develop   Base-sha: 64826e906e23ae10cd034f9b83ce1d5e877aaba9
Etapa: seguranca   Cobre: E1.43
Revisar-sha: 64826e906e23ae10cd034f9b83ce1d5e877aaba9

## Entregar
- "E1.43 (security-engineer): parecer de segurança da proposta do K-309 (controle do Forge no repositório)." (E1.43)
- PREENCHER: o que esta etapa entrega, cada item citando o ID do pedido

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (docs/economia-de-tokens.md, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até ba8d976777e69130f05ee0db33acc6aaff747be13a7411000314855036cd06e0 (5 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 6 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente deste destino (forge-check, 30 dias): base em 4 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 2 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (assistente do app, a pedido do Jarvis): enviar a branch `forge/upgrade-0.46.0` (worktree /home/rodrigoisensee/MetricasDSPD-forge046, head f4f9c72f)." · etapa de outra delegação; continua no pedido
- "E1.2 (tech-lead): review." · etapa de outra delegação; continua no pedido
- "E1.3 (qa-engineer): QA (`pnpm run pronto`), depois que o QA do D3b terminar (memória da estação)." · etapa de outra delegação; continua no pedido
- "E1.4 (tech-lead): PR para a develop e merge depois de review, QA e CI verdes." · etapa de outra delegação; continua no pedido
- "E1.5 (agile-coach): retrospectiva curta." · etapa de outra delegação; continua no pedido
- "E1.6 (tech-lead): trazer a develop (com os PRs 370, 371 e 373) para a branch forge/upgrade-0.46.0 por merge, antes do QA, para o pronto rodar uma vez só no head final." · etapa de outra delegação; continua no pedido
- "E1.7 (node-backend): K-316, teste de orçamento de 5 s de classificarApontamento instável sob carga (A2 do QA do 102, A1 do QA do K-315)." · etapa de outra delegação; continua no pedido
- "E1.8 (tech-lead): review do K-316." · etapa de outra delegação; continua no pedido
- "E1.9 (tech-lead): delta do review do K-316 na junção com a develop (PR 379, 583fe644)." · etapa de outra delegação; continua no pedido
- "E1.10 (devops-engineer): lote do pre-push K-317 (scripts/lint-alterados.sh ignora server/** em silêncio) e K-309 (pre-push alinhado ao modelo do Forge 0.46.0: política de refs e recusa de envio não fast-forward)." · etapa de outra delegação; continua no pedido
- "E1.11 (tech-lead): code review do K-317 na branch fix/k317-k309-prepush (3a98be19; lint-alterados.sh com o server, base contra a árvore de trabalho, bit de execução, scripts/pre-push.test.sh), depois QA na mesma worktree." · etapa de outra delegação; continua no pedido
- "E1.12 (qa-engineer): QA do K-317 na branch fix/k317-k309-prepush (review aprovado em 7ff8ac8f), na mesma worktree." · etapa de outra delegação; continua no pedido
- "E1.13 (tech-lead): forge-check docs volta a rc=0 na develop: corrigir a forma (sem mudar veredito nem conteúdo) de docs/reviews/042-protecao-develop-r1.md, docs/reviews/077-l4a-tela-janela-fluxo.md e docs/architecture/features/059-dicionario-apontamento.md, na branch fix/docs-check-antigos." · etapa de outra delegação; continua no pedido
- "E1.14 (tech-lead): review do conserto dos documentos antigos (fix/docs-check-antigos, d294c5fd), por outra instância." · etapa de outra delegação; continua no pedido
- "E1.15 (devops-engineer): K-319, lint-alterados e typecheck-alterados com nome de arquivo não ASCII (K317-001 do QA) e teste do ramo sem merge-base com branch órfã (A1 do review do K-317), branch fix/k319-lint-nao-ascii." · etapa de outra delegação; continua no pedido
- "E1.16 (tech-lead): review do K-319 (fix/k319-lint-nao-ascii, 4c1c0b06)." · etapa de outra delegação; continua no pedido
- "E1.17 (qa-engineer): QA do K-319, depois do review, na mesma worktree." · etapa de outra delegação; continua no pedido
- "E1.18 (security-engineer): segurança do K-319 (classe C, scripts do pre-push), parecer sem commit (o QA commita)." · etapa de outra delegação; continua no pedido
- "E1.19 (tech-lead): triagem só de leitura das branches recentes sem PR com trabalho fora da develop (feature/099-o17-sistema, docs/retros-2026-11-12, feature/097-l8b-recolher-paineis, docs/097-ux-recolher-setor, fix/k174-docs-contratos-carga, feature/087-k215-recorte-sust, feature/077-l7-sust-real, fix/forge0442-001, fix/k297-catalogo-sem-numero): para cada uma, se o conteúdo já está na develop por outro caminho, portões, distância e próximo passo." · etapa de outra delegação; continua no pedido
- "E1.20 (devops-engineer): retomada do fix/forge0442-001 (heap de 4 GB no eslint da raiz, teste 4 da suite-unica com trava própria, K-256; review, QA e segurança aprovados em 11/11): trazer a develop (conflito em package.json e suite-unica.test.sh), reavaliar se o heap ainda é preciso com o lint atual (que inclui o server) e manter o que for preciso." · etapa de outra delegação; continua no pedido
- "E1.21 (tech-lead): review do fix/forge0442-001 depois da retomada (3506ffdb), com a medição do heap." · etapa de outra delegação; continua no pedido
- "E1.22 (security-engineer): segurança do fix/forge0442-001 (scripts e package.json), sem commit." · etapa de outra delegação; continua no pedido
- "E1.23 (qa-engineer): QA do fix/forge0442-001 depois do review, commitando a segurança." · etapa de outra delegação; continua no pedido
- "E1.24 (devops-engineer): K-322, scripts do pre-push depois do K-319: -- antes da lista no eslint, listagem com -z e read -d, unset GIT_DIR GIT_INDEX_FILE GIT_WORK_TREE nos testes, caso de .ts acentuado não rastreado no typecheck, DENTRO_DE_SUITE sem uso em suite-unica.test.sh se o forge0442 já estiver na develop; branch fix/k322-pre-push-nomes." · etapa de outra delegação; continua no pedido
- "E1.25 (tech-lead): review do K-322 (59265fb7)." · etapa de outra delegação; continua no pedido
- "E1.26 (security-engineer): segurança do K-322, sem commit." · etapa de outra delegação; continua no pedido
- "E1.27 (qa-engineer): QA do K-322 depois do review, commitando a segurança." · etapa de outra delegação; continua no pedido
- "E1.28 (node-backend): lote técnico K-236 (teste geral de colunas fechadas para toda tabela de projeção com GRANT ao dspd_api) e K-243 (constante etapa_fluxo repetida em controle.ts e duplo do teste sem os campos do grupo, mutante M10), branch fix/k236-k243-testes-tecnicos; pedidos de origem 075 e 073 já fechados." · etapa de outra delegação; continua no pedido
- "E1.29 (tech-lead): review do lote K-236 e K-243 (d4feb449)." · etapa de outra delegação; continua no pedido
- "E1.30 (qa-engineer): QA do lote K-236 e K-243 depois do review." · etapa de outra delegação; continua no pedido
- "E1.31 (node-backend): volta do lote K-236 e K-243 com o A1 do review (dspd_core na varredura de grants-api-colunas.pg.test.ts) e o A2 (aspas nos nomes do SELECT do 42501)." · etapa de outra delegação; continua no pedido
- "E1.32 (tech-lead): delta do review do lote depois da volta (7e6f0b56), esperando o job banco do CI." · etapa de outra delegação; continua no pedido
- "E1.33 (agile-coach): conciliar o KANBAN.md com o GitHub e os pedidos 097, 099 e 102 (PRs 383 a 409 da noite de 13 para 14/11): mover para Pronto o que entrou na develop, para Aguardando o que está na fila de merge, e atualizar Em andamento; só o KANBAN.md, commit local na branch docs/jarvis-2026-10-23." · etapa de outra delegação; continua no pedido
- "E1.34 (devops-engineer): triagem só de leitura do PR 410 do Dependabot (8 dependências de desenvolvimento; e2e-parte 1/2 vermelho no run 43563889507): qual dependência quebra, causa e recomendação (corrigir, fixar a versão, ou fechar e ignorar), sem mesclar, fechar nem alterar o PR." · etapa de outra delegação; continua no pedido
- "E1.35 (devops-engineer): K-328, decisão 2a do dono: as 7 atualizações de desenvolvimento do PR 410 sem o @playwright/test e os alertas minimatch e glob, na branch fix/k328-deps-dev da develop." · etapa de outra delegação; continua no pedido
- "E1.36 (node-backend): K-328 continuação do E1.35: pnpm install e lockfile das 7 atualizações de desenvolvimento, override do vite (tentar 8.3.8 e provar no job banco do CI; se falhar, voltar a 8.3.4 e registrar) e alertas minimatch e glob, na branch fix/k328-deps-dev." · etapa de outra delegação; continua no pedido
- "E1.37 (devops-engineer): K-309, proposta do .githooks/pre-push com política de refs e recusa de não fast-forward, arquivo proposto e roteiro de teste em docs/devops, na branch docs/k309-pre-push-proposto." · etapa de outra delegação; continua no pedido
- "E1.38 (devops-engineer): K-327, primeira parte: imagem mcr.microsoft.com/playwright da versão nova com digest no ci.yml e no homolog.yml e parecer de devops, na branch fix/k327-playwright; diz a versão exata ao node-backend." · etapa de outra delegação; continua no pedido
- "E1.39 (node-backend): K-327, segunda parte: @playwright/test e o override de playwright-core na mesma versão da imagem, com o lockfile pelo pnpm, na branch fix/k327-playwright." · etapa de outra delegação; continua no pedido
- "E1.40 (tech-lead): review do K-327 (fix/k327-playwright)." · etapa de outra delegação; continua no pedido
- "E1.41 (security-engineer): parecer de segurança do K-327 (lockfile e workflows do CI)." · etapa de outra delegação; continua no pedido
- "E1.42 (tech-lead): review da proposta do K-309 (docs/k309-pre-push-proposto)." · etapa de outra delegação; continua no pedido

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)
- Retira do escopo original: "PREENCHER: trecho literal do pedido" · justificativa: PREENCHER · consequência: PREENCHER · decisão: PREENCHER

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-N (cmd): `<comando>` · espera: rc=0 | contém '<t>' | igual '<t>' | linhas=N | linhas>=N · PREENCHER
- PQ-N (arquivo): `test -e <caminho>` · PREENCHER
- PQ-N (push): `git ls-remote origin refs/heads/docs/k309-pre-push-proposto` igual ao head local · PREENCHER
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
