---
tipo: qa
contrato: 1
pedido: 120-zerar-backlog
branch: chore/120-grupo-0160
commit: 0d567241ccff9d44c115be3ad2bb818bde5f9733
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-28
---

# Parecer QA - revalidação do grupo 0.16.0

Etapa E1.125. Delta sobre o parecer E1.102 (`docs/qa/120-grupo-0160.md`, reprovado no head `cbd9450ee`): só o commit `0d567241c` (2 arquivos de teste). Os commits seguintes na branch (`eee6537b6`, `ce9eba838`) só tocam docs. Leitura sem escrita na branch além deste parecer (Z10).

## Parecer

**Aprovado.** O A1 do QA está fechado: `setor.test.ts` agora afirma o contrato da decisão P-K671-1 (T9 ignora o setor) e a suíte de `packages/metricas` volta a verde.

## Critério -> teste -> resultado
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| A1 (QA): T9 com setor devolve a resposta de sem filtro (P-K671-1 = 1a) | `packages/metricas/src/businessmap/setor.test.ts` > T9: o setor não atua | setor aceito e ignorado; dois setores distintos iguais ao sem filtro; `projetos.length > 0` evita comparação vazia | verde (19 de 19, arquivo isolado) |
| Suíte do pacote metricas | `npx vitest run` em `packages/metricas` | tudo | `Test Files 114 passed (114)`, `Tests 2808 passed (2808)` |
| `adicionadasAposInicio` na lista revisada da VISAO_GERAL | `server/tests/fixtures/campos-revisados-openapi.json:3667` | campo é contagem inteira >= 0 (`schemas.ts:1052`), não pessoa; entrada só na rota VISAO_GERAL | JSON válido, 1 linha adicionada; guarda do server (31 verdes) rodada pelo autor, não repetida por mim (carga) |

O teste novo não é vácuo: antes da mudança, o mesmo cenário falhava com `expected 66 to be less than 66` no código atual (E1.102), então a assertiva antiga era incompatível com `t9.ts:40`; a nova é a igualdade `plano(t9(setor)) === plano(todos)`, que cai se alguém religar o setor no T9. Vermelho/mutação do grupo não repetidos: cópia de árvore vetada pela ordem de recursos; o commit é só ajuste de teste e de fixture, sem código de produção.

CI: não consultei check-run; `ci:` não gravado. A bateria completa do server/web fica para o CI do PR.

Recursos: a suíte de metricas rodou com carga 10,6 e MemAvailable acima de 4 GB, depois de esperar a carga cair (pico de 120 por processos alheios, nenhum tocado).
