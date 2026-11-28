---
tipo: review
contrato: 1
pedido: 120-zerar-backlog
branch: chore/120-grupo-0160
commit: 0d567241ccff9d44c115be3ad2bb818bde5f9733
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-28
---

# Revalidação do review do grupo 0.16.0 (E1.124)

Objeto: só o commit `0d567241c`, sobre o head reprovado `cbd9450ee` (parecer `docs/reviews/120-grupo-0160.md`, A1). MR 362 para a develop. Delta lido: `packages/metricas/src/businessmap/setor.test.ts` (+7 −6) e `server/tests/fixtures/campos-revisados-openapi.json` (+1).

## Parecer

**Aprovado.** O A1 do review está fechado, e o teste T9 apontado no A1 do QA (`docs/qa/120-grupo-0160.md`) também fica verde. O aceite desse achado continua sendo do QA.

### A1 do review (fechado)

- `adicionadasAposInicio` é contagem de frentes: `z.number().int().min(0).optional()` em `packages/contratos/src/schemas.ts:1052`. Não é dado de pessoa e o nome não casa com a regex da guarda. A revisão do campo está certa.
- O campo entrou na lista da rota `"/api/v1/metricas/VISAO_GERAL"` em `server/tests/fixtures/campos-revisados-openapi.json:3667`, em ordem alfabética, sem tocar outra rota.
- A guarda rodada no head está verde (S1). Rodei a mesma sonda que, no head `cbd9450ee`, mostrava a falha com `naoRevisados` `VISAO_GERAL::adicionadasAposInicio`.

### T9 em setor.test.ts

- O teste passa a afirmar que a resposta com setor é igual à resposta sem filtro, para `plataformas` e para `sistemas-corporativos`. Isso segue a decisão P-K671-1 = 1a e o `t9.ts` do W6-8. Um comentário cita a decisão e diz qual teste foi substituído.
- O teste não é vazio. Os dois setores existem na fixture (`setor.test.ts:133-134`) e recortam O1 e O3 (`setor.test.ts:151-152`). Se o T9 voltasse a filtrar por setor, a igualdade cairia, como na falha de 66 contra menos de 66 do head anterior. O helper `plano` (`setor.test.ts:91`) já existia.

## Sondas

- S1 · `npx vitest run tests/guarda-campo-pessoa.test.ts` em `server/` no head `0d567241c` · espera: verde · obtido: `Test Files 1 passed (1)`, `Tests 31 passed (31)`
- S2 · `npx vitest run src/businessmap/setor.test.ts` em `packages/metricas/` no head `0d567241c` · espera: verde · obtido: `Test Files 1 passed (1)`, `Tests 19 passed (19)`

### CI e suíte

- ci: 0d567241ccff9d44c115be3ad2bb818bde5f9733 verde: o pipeline #194589 do MR 362 está em `success` com esse sha (`glab api projects/:id/pipelines/194589`). O pipeline não roda a suíte (praticas §10).
- suíte: rodei só testes leves (S1 e S2), com carga de 5,62 e 6,4 GB livres, conforme a ordem do dono de 27/11. Para a suíte de packages/metricas, vale a rodada do autor (2808 verdes), que não refiz.
