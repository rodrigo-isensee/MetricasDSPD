---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-aviso-fora-recorte
commit: 4f91e41a02055ec0e360678096500ffea135ac39
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-23
---

# QA: K-598 L1, aviso dos chamados de incidente fora do recorte (E15.15)

Desenho: `docs/architecture/113-aviso-e-sem-tipo.md` (T-F1 a T-F4) e decisão 25b (só categorias de incidente). Código sem defeito de produto achado. Revalidação no head 4f91e41a: A1 e A2 fechados com teste novo no coletor (mutantes 3 e 4 agora morrem), A3 corrigido; aprovado.

## Achados anteriores (todos resolvidos em 4f91e41a)

Sem achado aberto. Na 1ª rodada: A1 (bloqueante, coletor.ts:105, sem teste do throw listas-vazias), A2 (recomendado, coletor.ts:148, sem teste do escape dos curingas na fiação) e A3 (recomendado, comentário sem espaço); os três fechados no head 4f91e41a.

## Critério → teste → resultado

| Critério                                                                                  | Teste                                                                                                                | Fronteira protegida                                    | Resultado                                                           |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------- |
| T-F1 última medição com sucesso, incremental sem medição não apaga, falha não conta       | coletas.test.ts (T-F1, 2 casos) e coletas.pg.test.ts K-598 (rodado pelo assistente, 2 verdes; não rerrodado por mim) | 0 chamados vale 0 e não null; entidade antiga ignorada | passou                                                              |
| T-F2 BusinessMap null, Acelerato sem medição null                                         | coletas.test.ts T-F2                                                                                                 | BM nem consulta                                        | passou; mutante 2 morreu                                            |
| T-F3 contrato strict, obrigatório, anulável, inteiro >= 0                                 | contratos.test.ts T-F3                                                                                               | -1, 1.5, chave extra, campo faltando                   | passou (245)                                                        |
| T-F4 só chaves chamados e medidoEm                                                        | coletas.test.ts T-F4                                                                                                 | pela lista de chaves                                   | passou                                                              |
| 25b só incidente conta; requisição, categoria sem prefixo e caixa diferente ficam de fora | acelerato-coletor.test.ts K-598                                                                                      | BINARY (caixa), entidade nova, antiga ausente          | passou; mutante 1 morreu                                            |
| prefixos vazios falham com listas-vazias                                                  | só dominio-acelerato-real.test.ts:293 (carregarNaturezaPorPrefixo vazio)                                             | lista vazia                                            | passou (acelerato-coletor.test.ts; mutante 4 morreu)                |
| curinga escapado                                                                          | acelerato-estatico.test.ts:78-79 (função)                                                                            | `%`, `_`, `\`                                          | passou (acelerato-coletor.test.ts, valores da Q4; mutante 3 morreu) |
| T-F5 e T-F6 (web, e2e)                                                                    | fora deste pedido (L2)                                                                                               | n/a                                                    | n/a                                                                 |

## Cenários e resultado real

Carga da máquina: 1 min entre 3,9 e 7 durante a espera (mais de 10 min); rodei com 2 workers assim mesmo após a carga ceder a 3,90 na checagem, mas ela voltou a 5,8 ao iniciar. Registro o desvio.

- server (coletas, acelerato-coletor, acelerato-estatico): 3 arquivos, 66 testes verdes.
- packages/contratos: 13 arquivos, 245 verdes. packages/mock: 16 arquivos, 282 verdes.

Mutantes (cópia por git archive em pasta mktemp, com tsconfig.base.json, .env.example, pnpm-lock e docs/architecture/fontes; controle sem mutação verde, 66 testes):

1. Tira `AND (<prefixos>)` da Q4: morreu (3 testes caíram, incluindo o do coletor).
2. BusinessMap lendo a contagem (remove `dominio !== 'acelerato'`): morreu (T-F2).
3. Tira `.map(prefixoParaLike)` do coletor (extra): sobreviveu na 1ª rodada (A2); na revalidação MORREU (abaixo).
4. Apaga o throw de prefixos vazios (extra): sobreviveu na 1ª rodada (A1); na revalidação MORREU (abaixo).

Não rodei coletas.pg nem e2e (fora do pedido; vitest com 2 workers, e2e não aplicável).

## Revalidação (head 4f91e41a; delta de 2b002d36)

Delta (`forge-check parecer delta`): só `server/tests/acelerato-coletor.test.ts` (2 testes K-598 novos e o import de LISTAS_BANCO) e o comentário de `coletor.ts:109` (espaço após a vírgula). Nenhuma mudança de lógica de produção.

Cópia por git archive em `mktemp -d` (node_modules ligados da worktree), vitest com 2 workers: controle verde, 3 arquivos (acelerato-coletor, acelerato-estatico, coletas), 68 testes.

- Mutante 4 (troca o throw de `coletor.ts:105` por no-op): MORREU; cai "K-598: ref_dominio só com prefixos de requisição... listas-vazias" (1 falha, 37 verdes no arquivo).
- Mutante 3 (tira `.map(prefixoParaLike)`): MORREU; cai "K-598: o coletor escapa os curingas do prefixo (SSSC_%)" (1 falha, 37 verdes no arquivo).

Parecer: aprovado. Sem bugs abertos.
