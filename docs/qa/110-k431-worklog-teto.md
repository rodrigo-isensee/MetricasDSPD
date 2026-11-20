---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k431-worklog-teto
commit: 0089d679eb39fa88f5676d2cf7dfbf16ac850c2c
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---
# QA: 110-ship-to-production (K-431, páginas do worklog no teto e em ctl_coleta_contagem, E2.456)

Diff testado: HEAD~1..77c60e41 (coleta.ts, lotes.ts, http.ts e quatro arquivos de teste). Referência: D-6 do 063 e ADR 0025 itens 4 e 11. A suíte inteira e o pg ficam para o CI do PR; aqui rodaram, um de cada vez, só os quatro módulos do brief.

## Execução local (server/, vitest)
| Módulo | Resultado |
|---|---|
| tests/apontamento-paginas.test.ts | 29 passaram |
| tests/apontamento-lotes.test.ts | 25 passaram |
| tests/apontamento-coleta.test.ts | 51 passaram |
| tests/http.test.ts | 37 passaram |

## Mutantes (restaurados com `git show HEAD:<arquivo>`; `git status` limpo depois)
| Mutante | Arquivo | Testes que caíram | Veredito |
|---|---|---|---|
| M1: `lerLote` volta a usar `get` sem `contarPagina: true` | server/src/modulos/businessmap/apontamento/lotes.ts | apontamento-paginas: "teto atingido so por paginas do worklog..." e "abaixo do teto: a contagem grava as paginas lidas..." (2 falhas, 27 passam) | morreu |
| M2: deixa de gravar `apontamento_paginas` em `ctl_coleta_contagem` | server/src/modulos/businessmap/apontamento/coleta.ts | apontamento-coleta: "lê from_date = hoje − 12 meses..." (lista de entidades); apontamento-paginas: os mesmos 2 testes (3 falhas, 77 passam) | morreu |

## Critério → teste → resultado
| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| D-6: página do worklog conta no teto da execução; no teto, `limite-paginas` e nada é requisitado | http.test: "K-431: get com contarPagina conta no mesmo teto..." (3 pedidos de 4 tentativas) | máximo (teto exato e logo acima) | passou |
| ADR 0025 item 4: teto esgotado no lote deixa o card incompleto (`lote_no_teto`), sem marca d'água | apontamento-paginas: "teto atingido so por paginas do worklog..." (teto 2, 5000 registros, páginas 1 e 2 apenas) | máximo; falha parcial | passou |
| ADR 0025 item 11: páginas lidas gravadas em `ctl_coleta_contagem` (`lidos`, `falhas`) | apontamento-paginas: os dois testes de K-431; apontamento-coleta: lista de entidades | zero falha abaixo do teto; 1 falha no teto | passou |
| Cliente expõe só `get`, `listarPaginas`, `paginasLidas` | http.test: "o cliente expõe só get, listarPaginas e paginasLidas" | superfície mínima | passou |
| `listarPaginas` mantém o comportamento após extrair `contarPagina` | testes existentes de http.test (limitador e páginas) | teto em lista paginada | passou |

Sem coluna de pessoa nem texto livre na contagem nova (só números), coerente com a regra de allow-list.

## Delta 77c60e41..0089d679 (E2.464)
Diff: http.ts (`/loggedTime` conta no próprio cliente; `verificarTeto` antes do pedido, `contarPagina` só após a página lida) e testes A2 e A3 (apontamento-paginas) e dois de http. Rodados um de cada vez em server/:
| Módulo | Resultado |
|---|---|
| tests/apontamento-paginas.test.ts | 31 passaram |
| tests/apontamento-lotes.test.ts | 25 passaram |
| tests/apontamento-coleta.test.ts | 51 passaram |
| tests/http.test.ts | 39 passaram |

| Mutante | Testes que caíram | Veredito |
|---|---|---|
| M3: tira a condição `caminho === '/loggedTime'` (sem contagem automática) | http: "K-431 (A1 da segurança): get(/loggedTime) sem contarPagina conta no teto no próprio cliente..." (1 falha, 38 passam) | morreu |
| M4: `contarPagina()` volta antes de `requisitar` | http: "K-431 (A3 do review): página que falhou ... não conta em paginasLidas"; apontamento-paginas: "A3: pagina que falhou nao entra em apontamento_paginas.lidas" (2 falhas) | morreu |

Restaurados com `git show HEAD:server/src/plataforma/http.ts`; `git status` limpo depois. Suíte inteira e pg ficam para o CI do PR. Parecer segue aprovado.

## Observação
`paginasLidas` é opcional em `DepsApontamento.cliente` (`?? 0`): cliente sem o método grava `lidos: 0`. Aceitável hoje, pois o cliente real sempre o tem; não vira achado.
