---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-k600-modo-back
commit: 044c87175da812107090a941421ef0f2e2231553
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-27
---

# QA: K-600 modos (back), revalidação da volta E6.403 (E6.408)

Escopo: `forge-check parecer delta` de 8228ecf7e..044c87175, sem o que veio da develop: só `server/tests/apontamento-modo-equipe.test.ts` (código de produção intacto). Lote leve por ordem do dono de 27/11: vitest de 3 arquivos, `tsc` do `server`, eslint do arquivo do diff; sem pronto, sem suíte pg.

## O que a volta corrigiu
- A1 do parecer anterior resolvido: os 3 pontos leem o filtro de pessoa em `valores[10]` (linhas 168, 175, 188) e a expectativa de 164 é `[null, false, [], false, ['1']]`.
- A2 resolvido: teste novo `repositório direto: sem-projeto ($10) e pessoas ($11) juntos…` chama `lerCardsIncompletos` com `[ID_SEM_PROJETO, '900']` e pessoas `['1','2']`; afirma `v[9] === true`, `v[10]` igual a `['1','2']`, os dois trechos de SQL (`$10::boolean AND … IS NULL`, `$11::bigint[] … ANY($11::bigint[])`) e o caso `[]` (`slice(9)` igual a `[false, []]`). Trocar 10 e 11 derruba `v[9]` e `v[10]`.
- Merge da develop atual no histórico (1b54735d3).

## Provas
- `server`, `vitest run --project unit --maxWorkers=1 tests/apontamento-modo-equipe.test.ts tests/apontamento-rota.test.ts tests/criterios-apontamento.test.ts` no head 044c87175: `Test Files 3 passed (3)`, `Tests 149 passed (149)`.
- `tsc --noEmit -p .` do `server`: rc 0. eslint em `tests/apontamento-modo-equipe.test.ts`: rc 0.
- Mutante M4 (do parecer anterior: `pessoas === undefined || pessoas.length === 0 ? null : [...pessoas]`, `[]` virando sem filtro), aplicado só no tempo da rodada em `repositorio.ts` e restaurado do HEAD (árvore limpa): **morreu**, 3 falhas em `apontamento-modo-equipe.test.ts` (o caso de recorte por pessoa, o de incompletos com equipe e o de repositório direto); `apontamento-rota.test.ts` segue verde, como antes (a rota não chega ao `[]`). Antes: sobrevivia.
- Vermelho antes do verde do teste novo: o mutante M4 é a regressão que ele prova; na base 8228ecf7e os 3 testes de índice caíam (parecer anterior).

## Fronteira protegida
| Critério | Teste | Resultado | Fronteira |
|---|---|---|---|
| Recorte por pessoa nos incompletos (CA do modo equipe) | `apontamento-modo-equipe.test.ts:164` e `:177` | passa | lista vazia = nada; refs sem prefixo |
| Sem modo ou modo projeto: nada muda | `:188` | passa | `$11` null |
| Sem-projeto e pessoas juntos | teste de repositório direto | passa | posição `$10`/`$11`, vazio |

Bug `docs/qa/bugs/113-k600-modo-equipe-indice-pessoas.md` fechado.
