Agente destino: forge:tech-lead
Pedido: 102-forge-0460
Tipo: review
Branch: fix/k317-k309-prepush   Base: develop   Base-sha: 0c9cf759fb162792e96baca06611cebc90d4f9c3
Etapa: review   Cobre: E1.11
Revisar-sha: 23a8d56e40300954850020c39f69c27b6862623f

## Objetivo
Code review do K-317 (pedido 102): o lint dos arquivos alterados passa a cobrir o server, compara com a árvore de trabalho e corrige o bit de execução, com teste do pre-push. Entregue pelo devops-engineer antes da queda da sessão; falta o review, depois o QA.

## Entregar
- "E1.11 (tech-lead): code review do K-317 na branch fix/k317-k309-prepush (3a98be19; lint-alterados.sh com o server, base contra a árvore de trabalho, bit de execução, scripts/pre-push.test.sh), depois QA na mesma worktree." (E1.11)
- (E1.11) Code review do K-317 (commit 23a8d56e; o 3a98be19 é o parecer de devops) na worktree em disco /home/rodrigoisensee/MetricasDSPD-056, branch fix/k317-k309-prepush. Parecer em docs/reviews/ conforme o forge-check, commit e push na mesma branch. O K-309 (hook de pre-push do usuário) não entra: é ação do dono. Não abra PR: a abertura e o update-branch são pedidos pelo Jarvis ao assistente do app.
- Recursos (dono, 13/11, depois da queda do WSL por saturação): no máximo UM comando pesado por vez nesta worktree (lint, typecheck, cobertura, pronto); prefira bash scripts/lint-alterados.sh e bash scripts/typecheck-alterados.sh ao eslint do repositório; vitest sempre com --maxWorkers=2; nada em /tmp; se um comando passar de 10 minutos, pare (mate o processo) e relate em vez de insistir. Sem --no-verify nem force. Git e pnpm install fora do sandbox; push com o host github.com: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k317-k309-prepush, sem -u nem force, commit e push em chamadas separadas.

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 1265ae65787c1db89fd51280d93c034bba76016d467ff000a6cf83312d96fb7e (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (assistente do app, a pedido do Jarvis): enviar a branc…" · etapa de outra delegação; continua no pedido
- "E1.2 (tech-lead): review." · etapa de outra delegação; continua no pedido
- "E1.3 (qa-engineer): QA (`pnpm run pronto`), depois que o QA …" · etapa de outra delegação; continua no pedido
- "E1.4 (tech-lead): PR para a develop e merge depois de review…" · etapa de outra delegação; continua no pedido
- "E1.5 (agile-coach): retrospectiva curta." · etapa de outra delegação; continua no pedido
- "E1.6 (tech-lead): trazer a develop (com os PRs 370, 371 e 37…" · etapa de outra delegação; continua no pedido
- "E1.7 (node-backend): K-316, teste de orçamento de 5 s de cla…" · etapa de outra delegação; continua no pedido
- "E1.8 (tech-lead): review do K-316." · etapa de outra delegação; continua no pedido
- "E1.9 (tech-lead): delta do review do K-316 na junção com a d…" · etapa de outra delegação; continua no pedido
- "E1.10 (devops-engineer): lote do pre-push K-317 (scripts/lin…" · etapa de outra delegação; continua no pedido

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k317-k309-prepush` igual ao head local
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
