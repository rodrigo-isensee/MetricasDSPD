Agente destino: forge:tech-lead
Pedido: 102-forge-0460
Tipo: review
Branch: fix/k316-orcamento-apontamento   Base: develop   Base-sha: d71599f918112dacaa60a146b9eec1aff0734492
Etapa: review   Cobre: E1.8
Revisar-sha: db38a48814526eedecf1c88d834ab95428fc47d0

## Objetivo
K-316 (fix/k316-orcamento-apontamento, head db38a488, classe só testes: autor, review e CI): packages/metricas/src/coletor/classificarApontamento.test.ts media 10 000 comentários em até 5 s de tempo de parede e estourava no pronto paralelo (5,4 s contra 1,6 s isolado). Agora roda 10 lotes de 1000 com o mesmo mix e exige que o melhor lote fique abaixo de 500 ms de CPU (process.cpuUsage), o equivalente aos mesmos 5 s por 10 000; nenhum código de produção mudou. Regressão plantada de ordem de grandeza derruba o teste (1270 ms); uma regressão de cerca de 3x passa, como passaria no teste antigo. O autor sugere baixar para 250 ms se o tech-lead quiser mais sensibilidade. Entrega conferida. Trava o pronto do QA da release de 13/11.

## Entregar
- "E1.8 (tech-lead): review do K-316 (db38a488, classe só testes)." (E1.8)
- (E1.8) Na worktree /tmp/claude-1000/wt-k316 (com node_modules; git fora do sandbox): review do diff contra a develop, decida o limite (500 ou 250 ms) com justificativa no parecer; se pedir mudança, é achado para o autor. Rode o teste isolado e uma vez sob carga (o pacote metricas inteiro). Só aprove com o CI do head verde (espera em segundo plano). Parecer em docs/reviews/102-k316-orcamento-apontamento.md por Edit ou Write. Antes de commitar: git fetch origin e git merge --ff-only origin/fix/k316-orcamento-apontamento. Commit e push em chamadas separadas: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k316-orcamento-apontamento, sem force; push com o host github.com.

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

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k316-orcamento-apontamento` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
