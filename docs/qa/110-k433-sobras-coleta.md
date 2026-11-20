---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k433-sobras-coleta
commit: cb6d0a370
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---
# QA: 110-ship-to-production (K-433, sobras do K-431 na coleta, E2.480)

Diff testado: merge-base com develop..cb6d0a370 (coleta.ts, d1-comentario.ts, lotes.ts, http.ts e testes). Referência: A1 a A4 do review (`docs/reviews/110-k433-sobras-coleta.md`), ADR 0025 itens 4 e 11. Suíte inteira e pg ficam para o CI do PR.

## Execução local (server/, vitest, um módulo por vez)
| Módulo | Resultado |
|---|---|
| tests/http.test.ts | 40 passaram |
| tests/apontamento-paginas.test.ts | 31 passaram |
| tests/apontamento-lotes.test.ts | 26 passaram |
| tests/apontamento-coleta.test.ts | 51 passaram |

## Critério -> teste -> resultado
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Página do get só conta depois de validada (A4) | http.test: "K-433 (A4 do review): corpo fora do esquema..." | corpo fora do esquema = 0 páginas | passa; cai no mutante M2 |
| Envelope inválido do /loggedTime não gasta página (A1/A2) | lotes.test: "corpo fora do envelope ... paginasLidas segue 0; corpo válido conta 1" | envelope inválido (0) e válido (1) | passa; cai nos mutantes M1 e M2 |
| /loggedTime conta no próprio cliente | http.test: "A1 da segurança" | caminho sem a opção | passa |
| Página que falhou (5xx, rede) não conta | http.test "A3 do review"; paginas.test "A3" | falha de leitura | passa |
| Teto esgotado: card/lote incompleto e coleta para | paginas.test "teto atingido..." e "A2 ... 3 cards" | teto exato, lote de 3 cards | passa |

## Mutantes (restaurados com `git show HEAD:<arq> > <arq>`; `git status --short` vazio ao fim)
- M1: tirar `esquema: esquemaEnvelopeWorklog` do `get('/loggedTime')` em `lotes.ts:90`. Resultado: `apontamento-lotes` cai (1 falhou, 25 passaram): `AssertionError: expected 1 to be +0` no teste do envelope inválido. Morto. (`apontamento-paginas` não pega: 31 passaram; quem prova é o de lotes.)
- M2: voltar `if (conta) contarPagina();` para antes do `safeParse` em `http.ts`. Resultado: `http.test` cai ("K-433 (A4 do review)...", 39 passaram, 1 falhou) e `apontamento-lotes` cai no mesmo teste do envelope. Morto.

## Achados
- A1 (recomendado) server/src/modulos/businessmap/apontamento/d1-comentario.ts:44 · O esquema do envelope foi acrescentado aqui, mas nenhum dos quatro módulos do brief o exercita; mutante (tirar o esquema) não foi rodado fora do escopo. Conferir em tests/d1-comentario.test.ts no CI.
