---
tipo: review
contrato: 1
pedido: 120-zerar-backlog
branch: fix/120-e5-previsao
commit: 61ac812ef2f77cc078ee17e8aa7b8549b7c333d6
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-27
---
# Revalidação do review: 120-zerar-backlog, E1.43 (E5 back, previsão do portfólio na Visão geral)

Objeto: `fix/120-e5-previsao` no `origin`. Conferi o head `61ac812ef` com `git ls-remote origin` e ele é igual ao local. A volta é um commit (`fix(metricas): E5 back regenera openapi e docs de contrato, testa fronteiras 19 e 20 (E1.35)`) sobre o head reprovado `a872022c1`. Os dois commits entre eles são só pareceres. Li só o delta `a872022c1..61ac812ef`: 5 arquivos, 33 linhas a mais e 3 a menos. Nenhuma linha de código de produção mudou, só artefatos gerados, documentação e teste. Os pareceres anteriores são `docs/reviews/120-e5-back.md` e `docs/qa/120-e5-back.md`.

## Parecer
**Aprovado.** Os bloqueantes A1, A2 e A3 da rodada anterior estão fechados, e o recomendado A4 também. Os dois recomendados do QA foram atendidos. O A5 (grupo 0.16.0) continua com o tech-lead do grupo, como diz o brief, e não é desta branch.

## Achados anteriores
- **A1 (openapi.json desatualizado):** fechado. `docs/api/openapi.json` ganhou `adicionadasAposInicio` (inteiro, mínimo 0) na linha do E5. Em `server/`, `npx tsx src/entradas/openapi.ts --verificar` imprime `openapi.json em dia`.
- **A2 (VISAO_GERAL.md desatualizada):** fechado. `docs/contratos/metricas/VISAO_GERAL.md` foi regenerada: o campo novo aparece no schema e a data de revisão mudou. `pnpm run docs:check` dá `ok`.
- **A3 (fotografia sem o campo):** fechado. `docs/contratos/snapshots/resultados/VISAO_GERAL.json` tem o campo, com o mesmo tipo do OpenAPI. Também passa no `docs:check`.
- **A4 (três linhas em branco em `docs/api/metricas.md`):** fechado. Agora há uma linha em branco só entre o título da seção E1.12 e o item.
- **QA A1 (fronteiras 19 e 20):** atendido em `visaoGeral.k734.test.ts:172-191`. Com 19 concluídas e uma frente restante, o teste exige `valor` nulo e `amostra` `{ n: 19, minimo: 20 }`. Com 20, exige `status` `ok`, `valor` igual ao P85 da previsão e `amostra` nula. Com 0 restantes e 19 concluídas, exige `valor` 0 e `amostra` nula. Se o mínimo andar para 19, o caso de 19 reprova; se andar para 21, o caso de 20 reprova.
- **QA A2:** é o mesmo ponto do A4, e está fechado.

## Comandos
Rodados na worktree `e5back` com a carga entre 6,7 e 8,2 e mais de 7 GB livres. Só teste leve.
- `pnpm run docs:check`: `docs:check: ok (2441 páginas Markdown, 71 métricas, 2 eventos).`
- `npx tsx src/entradas/openapi.ts --verificar` (em `server/`): `openapi.json em dia`, rc 0.
- `npx vitest run src/visaoGeral.k734.test.ts` (em `packages/metricas`): `Test Files 1 passed (1)`, `Tests 9 passed (9)`.
- `npx eslint packages/metricas/src/visaoGeral.k734.test.ts`: rc 0, sem saída.
- `npx tsc --noEmit -p .` (em `packages/metricas`): rc 0, sem saída.
- Não rodei mutante, porque o delta não tem guarda nem código de produção. O mínimo de 20 vem da biblioteca compartilhada, e o teste novo cobre os dois lados da fronteira.
- **CI:** não há pipeline nem MR para a branch no GitLab. O `glab ci get -b fix/120-e5-previsao` respondeu "no pipeline found ... no merge request". Valem os comandos locais acima. O CI do MR é conferido no merge, como nos pareceres anteriores.
