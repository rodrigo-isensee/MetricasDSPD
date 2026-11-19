---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/k416-alvo-toque
commit: e1e31d0ab1680318da25ae8d5c63fabb8d4eced7
parecer: aprovado
revisor: tech-lead
data: 2026-11-18
---

# Code review: porte do K-416 ao front (E2.197)

Intervalo lido: `cd27660d..e1e31d0a` do repositório do front, worktree `/home/rodrigoisensee/MetricasDSPD-wt/front-k416`, branch `fix/k416-alvo-toque`. É 1 commit (`e1e31d0` `fix(a11y): alvo de toque dos links de seção no tema escuro (K-416)`) com 5 arquivos, +74 −5. A leitura foi feita só com `git diff` e `git show`.

O código aprovado é o do back-end: o head `910cbab7` da `fix/109-k416-alvo-toque` sobre a base `790a136a`. O parecer `docs/reviews/109-k416-alvo-toque-r4.md` foi aprovado no `2c769d90`, com o CI do run 44299896673 todo verde, e2e incluso. O commit `2c769d90` só acrescenta o parecer, sem delta de código.

## Mesmo código do aprovado
- **Patch.** `git diff 790a136a 910cbab7` (back-end), restrito aos 5 arquivos, comparado com `git diff cd27660d e1e31d0a` (front), sem as linhas `index`: `diff` vazio, rc 0 (S1). Os hunks e os números de linha são os mesmos.
- **Pré-imagem.** Os 5 blobs em `cd27660d` (front) são iguais aos de `790a136a` (back-end) (S2). Portanto nada do front mudou nesses arquivos desde a base do aprovado. O último commit do front que tocou os arquivos é `21782df` (#437), anterior às duas bases.
- **Pós-imagem.** Os 5 blobs em `e1e31d0a` são iguais aos de `910cbab7` (S3).

## Encaixe no front atual
- **Chamadores.** O `ApontamentoPage.tsx:150` passa `fixo`. `OperacionalPage.tsx:80` e `VisaoSustentacao.tsx:70` chamam sem a prop. Os dois arquivos têm, em `e1e31d0a`, o mesmo blob do `910cbab7`. O comportamento aprovado na r4 vale igual: só o Apontamento fica sticky, e os outros painéis seguem o fluxo da página.
- **Dependência.** O `IndiceDeSecoes.tsx` importa `useAlturaCss` de `web/src/lib/useAlturaCss.ts`. O blob `4c8ff0c4` é igual nos dois repositórios. `usePreferenciasPainel` vem de `@/components/ui`, que já é usado pelo próprio arquivo na base.
- **`--h-indice`.** Ele é declarado em `tokens.css:43` e somado no `scroll-padding-top` (`tokens.css:117`). Ninguém mais o lê no `web/src`.
- **Higiene.** `git diff --check cd27660d e1e31d0a` rc 0. A mensagem do commit segue Conventional Commits e cita a origem.

## O que não refiz
A leitura do conteúdo, a medida (vitest, tsc e e2e) e o CI são os da r4 do back-end, e os blobs são idênticos. Não há delta de código a reler. O front não tem CI com jobs, então não há CI de head para citar (mesma pendência do `110-front-raiz.md`). A suíte do front neste head fica com o QA (E2.198) e com o pronto do Jarvis.

## Achados
- A1 (recomendado) e2e/tests/apontamento-qa.spec.ts:823 · herdado da r4 do back-end (A4), porque o porte é idêntico: o seletor `[data-testid="barra-filtros"]` não existe no Apontamento do front, onde o id é `barra-filtros-apontamento` (`BarraFiltrosApontamento.tsx:66`). O termo é morto. Troque-o pelo id real ou tire-o do `Math.max`.

## Sondas
- S1 · diff do patch do back-end (790a136a..910cbab7, 5 arquivos) contra o do front (cd27660d..e1e31d0a), sem as linhas index · espera: vazio · obtido: vazio, rc 0.
- S2 · `git rev-parse` dos 5 arquivos em 790a136a (back-end) e em cd27660d (front) · espera: iguais · obtido: 5 iguais.
- S3 · `git rev-parse` dos 5 arquivos em 910cbab7 (back-end) e em e1e31d0a (front) · espera: iguais · obtido: 5 iguais.
