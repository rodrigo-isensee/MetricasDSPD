---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k517-hashes-fixados
commit: 13c0686c11ee470ffa75a86586f18c83d9e24893
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: hashesFixados pega fixação em duas linhas e por constante (K-517; E1.251)

- Branch `fix/112-k517-hashes-fixados`, base `develop` em `f22732fa`, head `13c0686c`. Diff: 1 arquivo, `packages/mock/src/hashesFixados.test.ts` (+112 −11), um commit. Classe T, só testes.
- Sem `pronto` e sem pg (brief). A suíte inteira fica para o CI do PR. `forge-check docs` nesta worktree: rc=0.
- Teste do item no head: `vitest run src/hashesFixados.test.ts` 10/10.

## Leitura

- `linhasLogicas` (`:84-102`): linha sem hash terminada em `(` leva a seguinte; linha ainda sem hash troca o nome de constante de hash do mesmo arquivo pelo literal, com fronteira `(?<![\w$.])nome(?![\w$])`. Número de linha preservado (acusa a linha do `toBe(` ou do uso). `hashDaAncora` e `fixacoesExistentes` passam a ler as linhas lógicas; o resto do portão não muda.
- Faz o que o K-517 pede (A1 do review do K-498), nem mais. Constante importada de outro arquivo fica fora, como o cartão define ("no mesmo arquivo").

## Falso positivo e fixações antigas (árvore real)

Cópia por `git archive 13c0686c`; sonda que grava `fixacoesExistentes(RAIZ)` e `hashDaAncora` de todas as âncoras da `TABELA`, rodada com o arquivo do head e com o da base `f22732fa`: saídas idênticas (`cmp` igual). 5 fixações em web/e2e (`tatico-011-lote2.spec.ts:11`, `nucleoMock.paridade.test.ts:186,187,188,194`) e as 13 âncoras com o mesmo hash e a mesma linha. Nenhuma fixação nova e nenhuma perdida.

## Mutantes (cópia por git archive, canário verde antes e depois)

| Mutante                                                           | Resultado                             |
| ----------------------------------------------------------------- | ------------------------------------- |
| D1 paridade:186 com hash velho, uma linha (forma antiga)          | vermelho (divergências)               |
| D2 paridade:186 com hash velho, `toBe(` e hash na linha seguinte  | vermelho (divergências)               |
| D3 paridade:186 com hash velho por `const HASH_X`                 | vermelho (divergências)               |
| D4 fixação nova fora da tabela, duas linhas                       | vermelho (fora da tabela)             |
| D5 fixação nova fora da tabela, por constante                     | vermelho (fora da tabela)             |
| M1 sem juntar a linha seguinte (`:89`)                            | vermelho (2 testes K-517)             |
| M2 sem resolver constante (`:92`)                                 | vermelho (2 testes K-517)             |
| M3 sem fronteira de palavra (`:95`)                               | vermelho (teste "sem falso positivo") |
| M4 junta mesmo com hash na linha (`:89`, guarda de hash → `true`) | verde                                 |
| M5 resolve constante mesmo com hash na linha (`:92` → `true`)     | verde                                 |

M4 e M5 sobrevivem: a guarda "linha que já traz hash fica como está" não tem teste do ramo. Não muda o resultado nas fixações de hoje (sonda acima); vira recomendado.

## Achados

- A1 (recomendado) packages/mock/src/hashesFixados.test.ts:89 · as guardas de hash na linha (:89 e :92) sobrevivem a mutante para `true`; falta caso com hash literal e `toBe(` no fim ou com nome de constante na mesma linha (ex. `toBe('aaaaaaaa') // H`), que hoje daria 2 hashes.
