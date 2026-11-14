Agente destino: forge:qa-engineer
Pedido: 102-forge-0460
Tipo: qa
Branch: fix/k319-lint-nao-ascii   Base: develop   Base-sha: acf421e86314cce922a26cc89717d41559909311
Etapa: qa   Cobre: E1.17
Revisar-sha: c316e6900edbf93765f49c4b594493613813d2d9

## Objetivo
QA do K-319 (scripts do pre-push com nome não ASCII e teste do ramo sem merge-base), com review e segurança aprovados.

## Entregar
- "E1.17 (qa-en…" (E1.17)
- (E1.17) QA na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041 (branch fix/k319-lint-nao-ascii, head 32e40a7a; código em c316e690): rode scripts/lint-alterados.test.sh, scripts/typecheck-alterados.test.sh e scripts/pre-push.test.sh com o PATH do nvm; prove o vermelho antes do verde com os scripts da base acf421e8; mutação à mão nas listagens (restaure pelo conteúdo do HEAD via git show); um caso manual com arquivo .ts acentuado em server/ num repositório descartável sob node_modules/.cache. Parecer na pasta de QA conforme o forge-check. Commit também do parecer de segurança que está sem commit na worktree (docs/security/102-k319-lint-nao-ascii.md, commit separado). Push sem -u nem force, git fora do sandbox, PATH do nvm literal no comando (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k319-lint-nao-ascii). Não abra PR. Um pesado por vez na máquina (pgrep -a node), nada em /tmp.

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 1265ae65787c1db89fd51280d93c034bba76016d467ff000a6cf83312d96fb7e (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): etapa em 7 entregas · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente deste destino (forge-check, 30 dias): base em 7 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 7 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 …" · outra
- "E1.2 …" · outra
- "E1.3 …" · outra
- "E1.4 …" · outra
- "E1.5 …" · outra
- "E1.6 …" · outra
- "E1.7 …" · outra
- "E1.8 …" · outra
- "E1.9 …" · outra
- "E1.10 …" · outra
- "E1.11 …" · outra
- "E1.12 …" · outra
- "E1.13 …" · outra
- "E1.14 …" · outra
- "E1.15 …" · outra
- "E1.16 …" · outra
- "E1.18 …" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k319-lint-nao-ascii` igual ao head local
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
