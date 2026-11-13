Agente destino: forge:tech-lead
Pedido: 102-forge-0460
Tipo: review
Branch: fix/k316-orcamento-apontamento   Base: develop   Base-sha: d71599f918112dacaa60a146b9eec1aff0734492
Etapa: review   Cobre: E1.9
Revisar-sha: db38a48814526eedecf1c88d834ab95428fc47d0

## Objetivo
PR 379 (K-316, só teste; head 583fe644): o assistente do app rodou gh pr update-branch e trouxe a develop (PRs 375 K-305 e 376 K-311, server e docs), sem conflito. forge-check pr acusa o parecer de review desatualizado porque docs/architecture/fontes/acelerato-listas.md (do K-305) é do domínio dele. O teste do K-316 não mudou (db38a488).

## Entregar
- "E1.9 (tech-lead): delta do review do K-316 na junção com a…" (E1.9)
- (E1.9) Na worktree /tmp/claude-1000/wt-k316b (destacada em 583fe644, sem node_modules: pnpm install --offline --frozen-lockfile --store-dir /home/rodrigoisensee/.local/share/pnpm/store, fora do sandbox; git fora do sandbox): leia forge-check parecer delta docs/reviews/102-k316-orcamento-apontamento.md e revalide a junção; atualize o commit do parecer. Só aprove com o CI do PR 379 todo verde no head (espera em segundo plano) e só faça o push depois que ele fechar. Antes de commitar: git fetch origin e git merge --ff-only origin/fix/k316-orcamento-apontamento. Parecer por Edit ou Write; commit e push em chamadas separadas: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k316-orcamento-apontamento, sem force; push com o host github.com.

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 1265ae65787c1db89fd51280d93c034bba76016d467ff000a6cf83312d96fb7e (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (assistente do app, a pedido do Jarvis): enviar a bra…" · outra delegação
- "E1.2 (tech-lead): review." · outra delegação
- "E1.3 (qa-engineer): QA (`pnpm run pronto`), depois que o Q…" · outra delegação
- "E1.4 (tech-lead): PR para a develop e merge depois de revi…" · outra delegação
- "E1.5 (agile-coach): retrospectiva curta." · outra delegação
- "E1.6 (tech-lead): trazer a develop (com os PRs 370, 371 e…" · outra delegação
- "E1.7 (node-backend): K-316, teste de orçamento de 5 s de c…" · outra delegação
- "E1.8 (tech-lead): review do K-316 (db38a488, classe só testes)." · outra delegação

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k316-orcamento-apontamento` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
