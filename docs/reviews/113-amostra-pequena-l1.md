---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-amostra-pequena-l1
commit: b6a0eeb2aae3153969b2b6c3f2d3f243f55cdd19
parecer: aprovado
revisor: tech-lead
data: 2026-11-23
---

# Code review: K-592 L1, contrato da amostra pequena (E10.4)

- Base `ce224f15` (origin/develop), head `b6a0eeb2`. Commits: `0f07534c` (código), `9fe4a40d` (gerados, 113 arquivos), `b6a0eeb2` (typecheck).
- Referências: ADR 0039 §2, §3 e §6 (L1); decisões 4a e 11a do dono (pedido 113); ADR 0023.
- Classe (`forge-check classe --base ce224f15 --head b6a0eeb2`): **N**; pareceres: review e qa. O aviso de teto da ferramenta (116 arquivos) conta os gerados; o código à mão são 45 linhas em 3 arquivos (`comum.ts`, `tambem.ts`, `o8.ts`), dentro do H1. A ADR 0039 §6 conta fotografias e `openapi.json` à parte; o PR deve citar isso.

## O que foi conferido

| Item                                                | Situação                                                                                                                                                                                                                                                                                                                                                      |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PISO_AMOSTRA = 1` ao lado de `MINIMO_AMOSTRA = 20` | `packages/contratos/src/comum.ts:7-13`. Valor da decisão 11a (P-K592-1 = a). Docstrings dizem o papel novo do 20 (limite do aviso) e por que 0 fica sem estatística.                                                                                                                                                                                          |
| `valor` e `pct` só opcionais                        | `estatisticaSchema`/`insuficiente` com `z.exactOptional(valor)` (mesmo `T` do `ok`), `taxaSchema` e `pctDiasUteisSchema` com `pct` opcional. `n <= 19` e `minimo: 20` intactos; nenhum campo existente muda de significado (ADR 0039 §2).                                                                                                                     |
| `amostraPequenaSchema`                              | `{ n: PISO_AMOSTRA..19, valor }`, exportada de `comum.ts` para o L3/L4; sem uso neste lote, como a §6 prevê.                                                                                                                                                                                                                                                  |
| Nenhum cálculo muda                                 | `core/estatistica.ts` intocado. O O8 (`packages/metricas/src/businessmap/o8.ts:69-71`) só reconstrói o `insuficiente` com os mesmos quatro campos que `estatistica()` já devolvia; resultado igual. O comentário explica por que (o `valor` do O8 tem outra forma). `vitest o8`: 9 passaram.                                                                  |
| Web sem mudança                                     | `git diff --stat ce224f15..b6a0eeb2 -- web server e2e`: vazio.                                                                                                                                                                                                                                                                                                |
| Consumidores                                        | `pnpm -r run typecheck`: rc=0 (contratos, metricas, mock, web, server, homolog, docs-contratos).                                                                                                                                                                                                                                                              |
| Gerados só ganham opcionais                         | Fotografias: nenhuma linha removida. Páginas e `openapi.json`: só `pct`/`valor` em `properties`; os `required` do `insuficiente` não mudam (amostra O15 e S11 lida; a remoção de 55 linhas no openapi é reordenação do gerador). `pnpm run docs:check`: rc=0, "2120 páginas Markdown, 71 métricas, 2 eventos", sem mudança em `aceitas.json` (oráculo do L1). |
| Testes do contrato                                  | `contratos.test.ts`: 23 passaram. Mutantes numa cópia por `git archive` (fora da worktree): retirar `.min(PISO_AMOSTRA)` morre; trocar o tipo de `valor` por `unknown` morre; trocar o tipo de `pct` da `taxaSchema` por `unknown` **sobrevive** (A2).                                                                                                        |
| Regras invioláveis                                  | Nada individual, BM × AC separados, T2.5 intacta. A marca T2.6 é o L5 e o texto da regra é o L8 (fora deste lote).                                                                                                                                                                                                                                            |

## Achados

- A1 (recomendado) packages/contratos/src/comum.ts:420 · o `insuficiente` aceita `valor` com `n: 0` (S1), contra o docstring e a ADR 0039 §3; só o `amostraPequenaSchema` impõe o piso. Sem gatilho até o L2; no L2, recusar `valor`/`pct` com `n < PISO_AMOSTRA` no schema.
- A2 (recomendado) packages/contratos/src/contratos.test.ts:106 · nenhum teste recusa `pct` não numérico na `taxaSchema`/`pctDiasUteisSchema`; o mutante `pct: z.exactOptional(z.unknown())` sobrevive. Sugestão: um `safeParse` com `pct: 'x'` falso em cada.

## Sondas

- S1 · `estatisticaSchema(percentisSchema).safeParse({ status: 'insuficiente', n: 0, minimo: 20, valor: {p50:1,p85:2,p95:3}, janela })` · espera: false (ADR 0039 §3) · obtido: true
- S2 · `taxaSchema.safeParse({ status: 'insuficiente', k: 0, n: 0, minimo: 20, pct: 0 })` · espera: false (taxa com n = 0) · obtido: true

## Parecer

**Aprovado.** O L1 faz o que a §6 pede: contrato aditivo, sem cálculo novo e sem quebrar consumidores. A1 e A2 viram cartão depois do merge (cabem no L2).
