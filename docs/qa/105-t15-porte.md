---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feat/105-t15-porte
commit: 58e0b093e360e9148cd324abca3975a5d8c32138
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-18
---

# QA: porte do T15 ao back (110, E2.208)

parecer: aprovado. Os três testes pedidos passam no head 58e0b093 (rc=0 cada, um de cada vez). Os casos do QA do T15 aprovado (af5249a7, `docs/qa/105-t15-tamanho-sprints.md`) seguem cobertos. Os três recomendados do QA incremental E2.205 seguem abertos neste head, todos recomendados (nenhum bloqueia). Limite: pronto completo, pg e e2e vêm do assistente; sem PR e sem CI, não afirmo suíte inteira verde. Sem leitura de `.env`; fixtures.

## Execução (worktree 105-t15-porte, head 58e0b093, árvore limpa)
| Teste | Resultado | rc |
|---|---|---|
| `packages/metricas/src/businessmap/t15.test.ts` | 1 arquivo, 4 testes verdes | 0 |
| `web/src/features/complementares/t15-tamanho-sprints.test.tsx` | 1 arquivo, 3 testes verdes | 0 |
| `web/src/data/mock/nucleoMock.paridade.test.ts` | 1 arquivo, 8 testes verdes | 0 |

## Casos do QA do T15 aprovado, neste head
| Obrigação | Teste | Resultado | Fronteira protegida |
|---|---|---|---|
| 20 sprints publicam P50, P85, média; schema válido | `t15.test.ts` | verde | mínimo exato (20) |
| 19 sprints só contagem, sem `valor` | `t15.test.ts` | verde | logo abaixo do mínimo |
| Sem first_end, sem início e acima do teto; igual ao T8 | `t15.test.ts` | verde | teto 30; datas nulas |
| Sem sprints: zero e insuficiente | `t15.test.ts` | verde | vazio |
| Cartão: P50, P85 e média juntos; abaixo de 20 só contagem | `t15-tamanho-sprints.test.tsx` | verde | menos de 20 |
| Mock espelha o núcleo | `nucleoMock.paridade.test.ts` | verde | paridade |

Dois achados do QA do T15 estão resolvidos neste head: A1 (fixture `foraDaConta` agora com semDatas 1 e acimaDoTeto 2, `t15.test.ts:95`, distingue a troca dos campos) e A2 (nota e Leia dizem que, com mais de um time ou nenhum, as sprints se somam: `notas.ts:144`, `previsao.tsx:277`).

## Recomendados do QA incremental E2.205
- A1 (textos de um time só): aberto. `notas.ts:137` ainda diz "para o time escolhido" e `catalogo-metricas.ts:537` "do time?". É o K-412/K-415.
- A2 (frase da média só com P50 e P85, legenda nova sem asserção): aberto. `t15-tamanho-sprints.test.tsx` não afirma "A média só vale lida com o P50 e o P85" nem a legenda.
- A3 (Leia aparece com menos de 20 sprints, sem média): aberto. `previsao.tsx:277` está fora do ramo de amostra suficiente, então a frase da média aparece também no ramo insuficiente.

## Achados
- A1 (recomendado) web/src/features/complementares/notas.ts:137 · "para o time escolhido" e "do time?" (catalogo-metricas.ts:537) contradizem o filtro com vários times somando sprints; ajustar no K-412/K-415.
- A2 (recomendado) web/src/features/complementares/t15-tamanho-sprints.test.tsx:44 · sem asserção da frase da média só com P50 e P85 e da legenda nova; somar ao K-414.
- A3 (recomendado) web/src/features/complementares/previsao.tsx:277 · o Leia sobre a média aparece com menos de 20 sprints, quando não há média; mover para o ramo suficiente (K-414).
