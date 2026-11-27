# 118-PN6-K762 - merge do PN-6 deixa teste vermelho e desfaz o número de ordem que a develop já publica

- Severidade: alta
- Responsável sugerido: node-backend (autor do PN-6); a escolha de publicar nome puro ou com ordem é do dono (R-DECISAO), não do código
- Ambiente: fix/118-noite-pn6-server, head 6c79879bf (merge da develop a97fb45d7), vitest local

- Status: FECHADO em E6.423 (head 4c0ee403f): o K-762 saiu do PN-6 (mapa.ts, servico.ts e testes iguais à develop); `metricas.mapa.test.ts` passa 18/18 contra o número de ordem da develop.

## Passos para reproduzir
1. Na worktree do PN-6 (head 6c79879bf): `cd server && npx vitest run tests/metricas.mapa.test.ts tests/metricas.nome-coluna-sem-id.test.ts --maxWorkers=1`.
2. O caso "K-762: só o rótulo gerado pelo id repetido volta ao nome; parênteses de nome real ficam" cai.

## Resultado esperado
Suíte verde depois do merge, e o K-762 resolvido uma só vez.

## Resultado obtido
`AssertionError: expected 'Em andamento (1)' to be 'Em andamento (1623)'` em `tests/metricas.mapa.test.ts:551`. A develop (commit 17f1ea7fd, K-758/K-762, decisão do dono de 27/11) trocou `nomesDeColuna` para o número de ordem `(1)`, `(2)`; o PN-6 foi escrito contra o rótulo com id. Efeito além do teste: `rotulosSemId`/`semIdNosRotulos` (mapa.ts:55, servico.ts:195 e 447) devolvem o nome puro em O1, O19 e BLOQUEADOS, então duas colunas "Fazendo" voltam a sair iguais na publicação, desfazendo o número de ordem que a develop escolheu. `metricas.nome-coluna-sem-id.test.ts` (3 casos) passa só porque afirma esse comportamento antigo ("escolha do dono pendente").

## Evidência
Vitest acima (22 passam, 1 falha). `git diff 996230fb5 a97fb45d7 -- server/src/modulos/metricas/mapa.ts` mostra a reescrita de `nomesDeColuna` na develop.
