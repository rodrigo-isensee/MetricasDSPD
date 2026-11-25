---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-o1-limite-sem-filtro
commit: 819949af7fccbc7f3fcc00df511ceb1e2f9918a3
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Review: limite do O1 sem filtro (E3.20; review E3.21; revalidação E3.25)

## Revalidação (2.ª rodada, E3.25)

- Head revisado `819949af` (volta E3.23 `dde838bc` e lint E3.24 `819949af`), contra o parecer reprovado em `fc835b17`.
- Delta lido (`forge-check parecer delta`, intervalo `fc835b17..819949af`): `changelog.d/fix-113-o1-limite-sem-filtro.md`, `docs/tecnica/biblioteca-de-calculo.md`, `packages/metricas/src/businessmap/o1.h12.test.ts`, `packages/metricas/src/businessmap/o1.limite-qa.test.ts` (do QA), `packages/metricas/src/core/criterios.te-lotes.test.ts`, `packages/metricas/src/core/criterios.ts`. O `o1.ts` não mudou.
- Suíte: só no CI do PR (sem PR ainda); não rerrodada nem afirmada verde. Rodados aqui (vitest, 1 worker): `o1.h12.test.ts`, `o1.limite-qa.test.ts` e `criterios.te-lotes.test.ts`, 28 de 28.
- Lint e formato: regra de ferramenta; o commit `819949af` (E3.24) é a correção do lint do teste do QA. Não refeito.

### Achados da 1.ª rodada

- A1 (era bloqueante): **resolvido.** `VERSAO_CRITERIO_O1_LIMITE_DE_TODOS_OS_TIMES` (`criterios.ts:536`), id `criterio-2026-11-24-o1-limite-de-todos-os-times`, data 2026-11-24, `afeta: ['O1']`, registrada em `VERSOES_DA_BIBLIOTECA` (`criterios.ts:585`), com teste (`criterios.te-lotes.test.ts:82`). A descrição confere com as decisões 12a (2026-11-23 16:57) e 20a (2026-11-23 21:14).
- A2 (era bloqueante): **resolvido.** `biblioteca-de-calculo.md:244`: limite de cada equipe (BusinessMap; sem ele, 2 por pessoa que lançou horas nas últimas 4 semanas), somado só quando todas as equipes do recorte têm limite, senão sem limite e sem aderência, com a data do critério.
- A3 (era recomendado): **resolvido.** Caso novo em `o1.h12.test.ts:143` (time com 0 pessoas) e o do QA em `o1.limite-qa.test.ts`; o mutante M2 agora morre.
- A4 (recomendado): segue aberto (`o1.ts:45` fora do delta); vira cartão depois do merge.

### Mutantes (2.ª rodada)

Numa cópia por `git archive` de `819949af` (`mktemp -d`), 1 worker:

- M2 `pessoas !== undefined && pessoas > 0` → `pessoas !== undefined` (`o1.ts:39`): **morto** (2 falhas: `o1.h12.test.ts` e `o1.limite-qa.test.ts`).
- M7 sem `VERSAO_CRITERIO_O1_LIMITE_DE_TODOS_OS_TIMES` em `VERSOES_DA_BIBLIOTECA` (`criterios.ts:585`): morto (1 falha em `criterios.te-lotes.test.ts`).

## Achados

- A4 (recomendado) packages/metricas/src/businessmap/o1.ts:45 · `limites.length > 0 &&` é redundante (mutante M3 equivalente, 1.ª rodada); tirar a guarda ou dizer no comentário que só documenta a intenção.
- A5 (recomendado) docs/api/metricas.md:428 · A seção do O1 (H-12) ainda diz "suposição do time, a confirmar com o dono" e não traz a regra de vários times (12a, 20a) nem a versão `criterio-2026-11-24-o1-limite-de-todos-os-times`, como as outras métricas fazem nesse arquivo.

## 1.ª rodada (resumo, `fc835b17`, reprovado em 2026-11-24)

- Regra 12a e 20a conferida em `o1.ts:35-53`; sem dado de pessoa (só contagem por equipe); sem comparação entre times; cálculo na biblioteca. Mutantes M1, M4, M5 e M6 mortos; M2 vivo (A3); M3 equivalente (A4).

## Pendências fora deste diff

- K-621: contagem de pessoas por time legível pelo `dspd_api`. Até lá, o 2 por pessoa não age na base real.
- K-622: o cartão do O1 com limite 0 ou `sem-referencia`.
