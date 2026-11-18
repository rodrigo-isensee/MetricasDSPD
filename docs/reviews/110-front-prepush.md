---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-front-prepush
commit: 92ae74fdbe9a95c952d370074f1d162619a72b37
parecer: aprovado
revisor: tech-lead
data: 2026-11-18
---

# Code review: pre-push do front sem os scripts do back-end (E2.70)

MR !4 do front (`feature/110-front-prepush` → `develop`), intervalo `ca063160..92ae74fd` (2 commits: `d0870ee` fix do hook, `92ae74f` merge da `develop` recriada). Lido só com `git diff`, `git log` e `git show`. Decisão: P-110-26 = A (o hook deixa de chamar os scripts do back-end; nada é copiado).

Ferramentas citadas, sem refazer (medida do assistente, `fila405-ASSISTENTE-front-develop.txt`): `bash -n` OK, 0 chamadas aos scripts do back-end, `pnpm run pronto` rc 0 no head `92ae74fd`.

## O que conferi

- **Faz o que a decisão pede, nem mais.** O diff do intervalo é só `.githooks/pre-push`, 11 linhas removidas: o bloco que chamava `scripts/lint-alterados.sh` e `scripts/typecheck-alterados.sh`. O merge da `develop` não traz outra mudança ao intervalo.
- **O que fica.** O bloqueio de envio à `main` (linhas 3-8) e o bloco do Siegard (linhas 11-18) seguem iguais; o hook termina em `exit 0`.
- **Corrige o defeito apontado na raiz.** `git ls-tree` de `92ae74fd` não tem pasta `scripts/`: com a árvore limpa o bloco antigo saía 1 e barrava todo envio (A4 do review, A1 do QA e A3 da segurança em `110-front-raiz.md`). Não há outra referência aos dois scripts no repositório.
- **Sem buraco de lint e typecheck.** O `pronto` da raiz roda `eslint .` (raiz inteira, `web` e `e2e`), `format:check` e `pnpm -r --if-present run pronto`; o `pronto` da `web` começa por `tsc -b` e o do `e2e` é `tsc --noEmit`. Lint e typecheck ficam cobertos pelo comando de pronto que todo autor roda antes do push (CLAUDE.md do front). O hook antigo só checava os alterados e já cedia com a árvore suja; a retirada não tira garantia que o pronto não dê.
- **CI.** O `.gitlab-ci.yml` só inclui `devops/pipelines` (`/protheus/metricas-dspd-frontend/index.yml`), mantido pelo DevOps e fora deste repositório: não li se ele roda lint e typecheck, nem há CI do head para citar (A2).

## Achados

- A1 (recomendado) .githooks/pre-push:9 · ficaram duas linhas em branco seguidas (9 e 10) onde estava o bloco; apague uma no próximo toque do arquivo.
- A2 (recomendado) .gitlab-ci.yml:3 · a cobertura de lint e typecheck no CI depende do `index.yml` do DevOps, não lido aqui; peça ao `devops-engineer` que confirme que o pipeline do front roda `pnpm run pronto` (ou lint e typecheck) e cite o pipeline verde do MR antes do merge.
