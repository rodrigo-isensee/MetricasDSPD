---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-bl3-mock-semente
commit: 029e780fe3f2fa78f54b99a259ed223840a4fa94
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-19
---
# QA: 110-ship-to-production (E2.366, lote 3: semente do mock e registroProblema fora)

Obrigações do brief (K-298): a equipe Marketing e Vendas fica com menos de 20 itens por tipo na semente; só ela é reduzida; subtarefa e bug filho saem em cascata; hashes da base regravados; CA-6 do e2e resumo-equipe deixa de ser pulado.

## Critério → teste → resultado
| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Equipe pequena fica com menos de 20 itens por tipo (12 semanas) | equipePequena.test.ts (caso "na semente") + caso "1ª de cada 3" | limite 20 e razão 1 de 3 | passou; mutante (a) derruba 4 dos 5 casos |
| Só a equipe pequena é reduzida | equipePequena.test.ts ("outras equipes, frente e projeto ficam") e "sem entrada da equipe pequena" | outra equipe, frente e projeto | passou; mutante (b) derruba 2 casos |
| Cascata por card_pai e origem_bug, com transições e bloqueios | equipePequena.test.ts (caso da cascata) | 2 níveis de card_pai, bug do bug, filho de story mantida | passou; mutante (c) derruba 1 caso |
| Extensão do Acelerato sem registroProblema; hashes novos | extensaoTambemFase2.test.ts (28) e nucleoMock.paridade.test.ts (8) | hash da base f7a52f35, extensão fac7c94b | passaram |
| Base mock igual à linha de base regravada | e2e/scripts/hash-base-mock.mjs --comparar | hashBase f7a52f35, 5029 cards, 6062 chamados | OK: base mock idêntica |
| CA-6 (equipe com poucos itens mostra "Estatística não publicada") no e2e resumo-equipe | resumo-equipe.spec.ts (skip virou expect) | achouPoucos obrigatório | NÃO executado aqui: precisa de navegador e stack (API + web); fica para o CI do PR |

## Execução (um teste por vez, no head 029e780f)
- `packages/mock`: `npx vitest run src/businessmap/equipePequena.test.ts` → 5 passed.
- `packages/mock`: `npx vitest run src/extensaoTambemFase2.test.ts` → 28 passed.
- `web`: `npx vitest run src/data/mock/nucleoMock.paridade.test.ts` → 8 passed.
- `e2e`: `node scripts/hash-base-mock.mjs --comparar ../docs/qa/evidencias/hash-base-fase-a.json` → "OK: base mock idêntica à linha de base."

## Mutantes (temporários, em packages/mock/src/businessmap/equipePequena.ts; arquivo restaurado por cópia, sha256 conferido e `git status` só com o parecer de review)
| Mutante | Troca | Resultado |
|---|---|---|
| (a) equipe volta a 20 ou mais | `i++ % 3 !== 0` → `i++ % 1 !== 0` (nada removido) | morto: 4 testes caem (1ª de cada 3, cascata, outras equipes, semente) |
| (b) redução mexe em outra equipe | `c.equipe === EQUIPE_PEQUENA` → `c.equipe !== ''` | morto: 2 testes caem (outras equipes; sem entrada da equipe pequena); o teste da semente não cai (ver A1) |
| (c) cascata por card_pai ignorada | `(c.card_pai !== null && fora.has(c.card_pai)) \|\|` → `false \|\|` | morto: 1 teste cai (cascata) |

## Achados
- A1 (recomendado) packages/mock/src/businessmap/equipePequena.test.ts:83 · o caso da semente exige só que ALGUMA equipe fora a pequena tenha 20 ou mais por tipo; reduzir outra equipe na semente só é pego pelo teste unitário (mutante b) e pelo hash regravado.
