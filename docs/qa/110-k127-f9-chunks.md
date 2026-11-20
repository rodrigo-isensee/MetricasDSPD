---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k127-f9-chunks
commit: 983ecac3eca084d16fc022b1a2124e89742557b4
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# Parecer de QA - K-127 do front (F9 sem somar Worker e fallback) (E2.452)

Escopo: 3 arquivos em `web/scripts` (`size-f9.mjs`, `size.mjs`, `size.test.mjs`). Sem PR nem check-run `bateria`: a suíte fica para o CI do PR; aqui só os três comandos do brief e os mutantes.

## Critério -> teste -> resultado
| Obrigação | Evidência | Fronteira protegida | Resultado |
|---|---|---|---|
| F9 = maior caminho (Worker ou fallback), não a soma | `size.test.mjs` caso 1: worker 70, fallback 85, pior 85 | soma dos dois caminhos | ok |
| Sem chunk de mock, F9 = 0 | `size.test.mjs` caso 2 | vazio | ok |
| `size.mjs` usa `medirF9` no relatório F9 | `pnpm run size` imprime Worker, fallback e pior | ligação script -> função | ok por execução; sem teste (A1) |
| Dist real: F9 nova x soma antiga | ver abaixo | n/a | iguais (0,00), sem poder de comparação (A2) |

## Execução (saídas com rc)
- `node --test web/scripts/size.test.mjs` -> rc=0: `tests 2, pass 2, fail 0`.
- `cd web && pnpm run build` -> rc=0: `built in 859ms` (tsc -b + vite build).
- `cd web && pnpm run size` -> rc=0: `F6 inicial 191.90 KB (< 200) ok`; `F8 gráficos: 134.14 KB (< 135) ok`; `F9 mock + biblioteca, pior caminho (Worker 0.00 KB ou fallback 0.00 KB, nunca os dois): 0.00 KB (< 120) ok`.
- Dist real x soma antiga: o build de produção não emite chunk `mock`/`nucleoMock` (ADR 0030, fonte constante 'api'; `ls dist/assets | grep -iE "mock|worker"` vazio). Soma antiga = 0,00 KB; F9 nova = 0,00 KB. A mudança não altera o resultado do dist real; a diferença só aparece com chunks de mock, coberta pelo teste de unidade (soma 155 contra pior 85).

## Mutantes (restaurados com `git show HEAD:<arquivo> > <arquivo>`; `git status --short` vazio após cada um)
- M1 `size-f9.mjs`: `pior: Math.max(worker, fallback)` -> `pior: worker + fallback`: teste 1 cai (`actual: 155, expected: 85`), pass 1 / fail 1. Morto.
- M2 `size-f9.mjs`: `fallback = soma(mock.filter(!ehChunkDoWorker))` -> `soma(mock)` (fallback volta a incluir o Worker): teste 1 cai (`actual: 155, expected: 85`). Morto.
- M3 `size.mjs`: `const m = f9.pior` -> `const m = soma('mock')` (volta à soma antiga na ligação): `pass 2, fail 0`. **Sobrevive.**

## Achados
- A1 (recomendado) web/scripts/size.mjs:60 · mutante M3 sobrevive: o teste cobre só `medirF9`, não a ligação em `size.mjs`; voltar a `soma('mock')` passa. Cobrir com teste que rode `size.mjs` sobre um dist de fixture com chunk Worker e fallback.
- A2 (recomendado) web/package.json:20 · `size.test.mjs` não roda em `pronto` nem em `npm test` (vitest inclui só `src/**/*.test.{ts,tsx}`; `pronto` não chama `node --test`). Sem isso a guarda da K-127 é inerte no CI; incluir `node --test scripts/size.test.mjs` no `pronto`.

## Veredito
Aprovado: a função nova mede o pior caminho e os mutantes de soma caem; o dist real não tem chunk de mock (F9 0,00 KB antes e depois). A1 e A2 viram cartão depois do merge.
