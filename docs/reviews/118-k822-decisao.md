---
tipo: review
contrato: 1
pedido: 118-varredura-de-sentido
branch: chore/118-k822-lint-testes
commit: 1fcce5a8948ba3d45a9e185cceb43ed915aedbec
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-27
---
# Decisão técnica: lint dos testes do back (K-822)

Etapa E6.645. Config de lint, sem parecer de devops (brief). Hoje `server/eslint.config.js` já passa `js.configs.recommended` e `tseslint.configs.recommended` (não tipadas) em `server/tests`; as regras de fronteira (`no-eval`, `no-new-func`, `fronteira/coletor`, `fronteira/import-calculado`, `fronteira/codigo-em-string`) tinham `ignores: ['tests/**']`. Note que o `src/` do server também não usa `strictTypeChecked` (só a raiz, para web e packages).

## Medição (eslint de `server/tests`, 322 arquivos, carga abaixo de 12)
| Opção | Erros | Arquivos com erro | Por regra |
|---|---|---|---|
| A: regras de fronteira em `tests/**` | 7 | 7 | `fronteira/coletor` 6, `fronteira/import-calculado` 1 |
| B: `strictTypeChecked` em `tests/**` (projectService) | 2763 | 254 | `no-non-null-assertion` 1443, `no-unsafe-member-access` 422, `restrict-template-expressions` 222, `no-unnecessary-type-assertion` 153, `no-confusing-void-expression` 134, `no-unsafe-assignment` 132, `require-await` 83, outras 174 |

Os 6 do `fronteira/coletor` são testes da própria biblioteca do coletor (`apontamento-ausencia`, `apontamento-classificador`, `apontamento-dicionario`, `qa-regularidade-b1`, `fronteira-coletor-eslint`) e um texto de código dentro de string no `apontamento-config.test.ts:126` (amostra que o teste passa ao ESLint). O de `import-calculado` era o `import()` por template do `entradas-dia-civil.test.ts:72`.

## Escolha
Opção A, sem a regra do coletor: `no-eval`, `no-new-func`, `fronteira/import-calculado` e `fronteira/codigo-em-string` passam a valer em `tests/**`. Elas guardam o que esconde código do lint (código em string, caminho calculado) e o teste também roda na CI com as credenciais do runner. A regra do coletor fica fora dos testes: ela protege o dado de pessoa em memória no código que vai para produção (ADR 0020, item 3), e o teste da biblioteca precisa importá-la; aplicá-la pediria lista de exceção crescendo a cada teste novo, sem ganho de proteção.

A opção B não cabe nesta rodada (2763 erros, 254 arquivos, bem acima do teto de item H1) e seria mais estrita nos testes que no `src/` do server, que também não é tipado no lint. Vira cartão: "strictTypeChecked no server (src primeiro, depois tests), em lotes por regra".

## Entrega
- `4bc160bb4` test(entradas): mapa de `import()` literais no `entradas-dia-civil.test.ts`, mesmo comportamento (29 testes verdes).
- `85fe78848` chore(lint): `server/eslint.config.js` sem `tests/**` nos dois blocos; teste novo em `tests/fronteira-coletor-eslint.test.ts` fixa as quatro recusas em `tests/zz.test.ts` e o coletor livre em `tests/`.
- `1fcce5a89` merge da `origin/develop`.

## Sondas
- S1 · `eslint tests eslint.config.js` no head · espera: rc 0 · obtido: rc 0
- S2 · config antiga (com `ignores: ['tests/**']`) e o teste novo · espera: as 4 recusas em `tests/` vermelhas · obtido: 4 failed, 135 passed
- S3 · `vitest run` de `fronteira-coletor-eslint` e `entradas-dia-civil` no head · espera: verde · obtido: 168 passed
- S4 · `tsc --noEmit` do server no head · espera: rc 0 · obtido: rc 0

## Parecer
Aprovado como decisão do tech-lead. Prettier não se aplica ao `server/` (o `format:check` da raiz não o inclui).
- ci: pendente; o MR ainda não existe, e quem fecha confere.
- suíte: só os testes afetados (S3); a suíte completa roda no CI.

## Achados
- A1 (recomendado) server/eslint.config.js:1 · `strictTypeChecked` ausente no server inteiro (src e tests); cartão novo, em lotes por regra.
