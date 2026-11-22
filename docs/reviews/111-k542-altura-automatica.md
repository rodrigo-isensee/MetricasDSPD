---
tipo: review
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-k542-altura-automatica
commit: 975164105769bbd079d34a7f1d7af0f32be7eeea
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Code review: remove alturaAutomatica sem uso (K-542, E4.105)

Intervalo `84a4fcc..9751641` do repositório do front (1 commit, classe T). O `Revisar-sha:` do brief (`9084c835`) é a `develop` do repositório do produto e não existe neste repositório; o head revisado aqui é o do front, `97516410`, com merge-base `84a4fcc` em `gitlab-front/develop`. Lido com `git diff gitlab-front/develop...HEAD`: 2 arquivos, 15 linhas removidas e nenhuma adicionada.

Ferramentas citadas, sem refazer: a suíte inteira e o ESLint de `agruparMaiores.test.ts` ficam para o lote e o CI do PR, como o autor declarou (sem PR aberto para a branch; não afirmo CI verde). Rodado por mim, com a carga de 1 minuto em 3,75 e `--maxWorkers=2`: vitest de `src/components/charts/agruparMaiores.test.ts` e `src/components/charts/barras-agrupadas.test.tsx`, 2 arquivos, 22 de 22 verdes. Sem pronto, sem pg, sem e2e e sem typecheck completo (o `grep` abaixo basta para provar que nenhum chamador sobrou).

## O que conferi

- **Sem uso restante.** `grep -rn alturaAutomatica` fora de `node_modules`, `dist` e `.git` acha só pareceres antigos (`docs/reviews/k465-graficos-rolagem.md`, `docs/reviews/111-k524-altura-completa.md`), que são histórico e não mudam. Nada em `web/src`, `e2e` nem `scripts`; o projeto não tem Storybook (nenhum `*.stories.*` nem `.storybook`). O único reexport era o `export * from './agruparMaiores'` de `web/src/components/charts/index.ts:2`, que deixa de levar o nome sem quebrar quem importa outros símbolos.
- **Constantes seguem em uso.** `ALTURA_MAXIMA_AGRUPADO` (agruparMaiores.ts:17) continua lida por `Barras.tsx:215`; `alturaCompleta` segue exportada e testada. Nenhuma constante virou código morto com a remoção.
- **Teste removido não deixa comportamento sem prova.** O bloco `alturaAutomatica (CA-5)` testava só a função removida. O teto de 480 do agrupado é do `Barras` (`Barras.tsx:215`) e segue provado pelos testes de altura do componente (`barras-agrupadas.test.tsx`), como registrado no parecer do K-524. O import removido do teste é o do nome que sumiu.
- **Escopo, tamanho e commit.** Só remoção, um comportamento, dentro do teto (H1). Mensagem `refactor(web): remove alturaAutomatica sem uso (K-542)` em Conventional Commits, coerente com o diff. Sem guarda mudada, sem mutante a declarar.

## Achados

Nenhum.
