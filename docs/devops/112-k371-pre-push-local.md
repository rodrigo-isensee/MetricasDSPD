---
tipo: revisao-devops
contrato: 1
pedido: 112-prontos-e-recomendados
branch: chore/k309-pre-push
commit: 96496ac17
parecer: aprovado
revisor: devops-engineer
data: 2026-11-26
---

# Parecer de devops: K-371, apagar `.githooks/pre-push.local`

Decisão do dono de 26/11 09:55 (bloco Decisões do pedido 112). O assistente apaga o arquivo nesta branch; este parecer cobre a mudança. Base de comparação: `docs/devops/105-forge-0471.md` (o arquivo entrou na 0.47.1 e já saiu daquele parecer como inerte).

## Achados

Nenhum bloqueante.

## Conferência

- Ninguém chama o arquivo. `grep -n "pre-push.local" .githooks/pre-push` não acha nada, e o pre-push da branch não tem `exec`, `source` nem `bash` sobre outro hook (só chama `scripts/lint-alterados.sh` e `scripts/typecheck-alterados.sh`, linha 93). `grep -rln "pre-push.local" .githooks package.json scripts .github tests` devolve só o próprio arquivo. O git só executa o hook com o nome exato (`pre-push`); `pre-push.local` não é nome de hook do git.
- Nenhuma proteção sai. O bloqueio de `refs/heads/main` e o lint/typecheck dos alterados continuam no `.githooks/pre-push`, que não é tocado. O `pre-push.local` (eslint, prettier e tsc na raiz) nunca rodou no envio, então apagar não muda o que é verificado hoje. O parecer 105 já registrou que não seria equivalente ao `lint-alterados.sh`.
- Resíduos de texto, não de execução: `docs/devops/110-gitdev-normalizar.md:43` o lista como "manter" (inventário de migração; ajustar quando o plano de GitDev for relido) e `docs/reviews/112-k520-k521.md:36` cita `pre-push.local:7` como origem da exigência do Prettier (citação histórica; a regra vem do `pronto` e da CI, não do hook). Os demais (`docs/qa/105`, `reviews/105`, `security/105`) são pareceres datados e não se editam.

## Como testar

1. Antes de apagar: `grep -rn "pre-push.local" .githooks package.json scripts .github tests` deve listar só o arquivo.
2. Depois de apagar: o mesmo comando sem saída; `bash -n .githooks/pre-push` e `shellcheck .githooks/pre-push` sem erro.
3. Envio de prova: `git push --dry-run origin chore/k309-pre-push` roda o pre-push igual a antes; o bloqueio da `main` segue.

## Como desfazer

`git revert <sha do commit que apagou>` restaura o arquivo (modo 755) sem perda; ele continuaria inerte. Reativá-lo de verdade pede cartão e parecer próprio (decisão do 105).

## Limite

Revisão estática por leitura; não rodei o `git push --dry-run` (a árvore da branch ainda tem o arquivo). `actionlint` irrelevante: nenhum workflow muda.
