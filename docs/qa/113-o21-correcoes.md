---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-o21-correcoes
commit: 7bf79bd30a0572942ae2fca2b80f9de38b085394
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# Parecer de QA: O21, papel pelo quadro da volta, sem-papel no fim, decisão 34a (E18.53)

Head 94205ef1, base 2d6a0625 (develop). Sem especificação de UX nova (correção de cálculo); as obrigações vêm da decisão 34a do pedido e do pedido E18.44: volta entre quadros usa o papel do quadro da volta; sem-papel vai ao fim; coluna final para coluna final não conta como volta nem como reabertura (T2.6, marca de critério de 24/11/2026); reabertura real (sair de "Entregue" para etapa anterior) continua contando.

## Ambiente e limite desta rodada

- Sem PR para a branch: a suíte inteira fica para o CI do PR; não afirmo CI verde nem uso `.verde` local. Rodei só os meus cenários (vitest, 1 a 2 workers), numa worktree sem commit e numa cópia por `git archive` em `mktemp -d` para vermelho e mutantes.
- Carga da máquina entre 6 e 10 durante a rodada (lotes de outros); dono liberou rodar já.
- Verde local dos arquivos do diff: `o21.test.ts` e `src/core/criterios*` (5 arquivos, 40 testes) passam; `tsc --noEmit` do pacote `metricas` rc=0. Dos 40, 4 são novos do autor (bloco "34a e quadro da volta").

## Critério, teste, resultado

| Critério | Teste | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| Volta em quadro diferente usa o papel da coluna no quadro da volta | `o21.test.ts` "a volta em outro quadro usa o papel da coluna nesse quadro..." | quadro da transição vs. quadro atual do card | verde; vermelho na base; mutantes M1, M2, M6 mortos |
| Coluna sem papel vai ao fim | `o21.test.ts` "sem-papel fica no fim da ordem por papel" | coluna ausente do quadro (papel indefinido) | verde; vermelho na base; M5 morto |
| Coluna final para coluna final não conta (volta nem reabertura) | `o21.test.ts` "entrega para entrega não conta..." | par entrega→entrega no mesmo quadro (matriz vazia, `reaberturas`=0, k=0) | verde; vermelho na base; M3, M4 mortos |
| Reabertura real e trabalho→trabalho continuam contando | `o21.test.ts` "trabalho para trabalho conta e sair de entregue... reabre" e os 3 testes de reabertura anteriores | origem entrega → destino não entrega | verde; M7 morto |
| Retorno sem coluna de origem não conta | teste anterior do arquivo | `coluna_origem` nula | verde; M10 morto |
| Marca de mudança de critério T2.6 (24/11/2026) no O21 | nenhum teste do autor; sonda minha (fora do repositório) | período cobre 24/11 mostra a marca; período anterior não | sonda verde (marca em `criterios.serie` com hoje 30/11, ausente com hoje 09/10); **sem guarda no repositório: M9 sobreviveu (A1)** |
| `quadro_id` da transição chega da base real à biblioteca (`mapa.ts`) | nenhum teste afirma o campo | elo servidor → biblioteca | **M11 sobreviveu (A2)** |
| Quadros da volta definem o eixo (coluna só com um quadro) | nenhum | equipe única com volta em outro quadro | **M8 sobreviveu (A3)** |

## Vermelho antes do verde

Cópia em `mktemp -d`, `o21.ts` revertido para a base 2d6a0625, `o21.test.ts` do head:

```
× a volta em outro quadro usa o papel da coluna nesse quadro, não o do quadro atual do card
× entrega para entrega não conta como volta nem como reabertura
× trabalho para trabalho conta e sair de entregue para etapa anterior reabre
× sem-papel fica no fim da ordem por papel
Tests  4 failed | 14 passed (18)
```

Os 4 testes novos caem na base e passam no head. (O `forge-testes --vermelho` do Forge não foi usado: o projeto é do MetricasDSPD, a forma é a cópia por `git archive`, `R-QA`.)

## Mutação no diff

Onze mutantes numa cópia por `git archive` (`o21.ts`, `criterios.ts`, `mapa.ts`), rodando `o21.test.ts` e `src/core/criterios*` (M11: `server/tests/metricas.mapa.test.ts`):

| Mutante | Resultado |
| --- | --- |
| M1 quadro do card no lugar do quadro da volta (origem do filtro 34a) | morto |
| M2 idem, no destino do filtro 34a | morto |
| M3 `&&` para `||` no filtro 34a | morto |
| M4 destino sempre "entrega" | morto |
| M5 sem-papel com ordem 0 | morto |
| M6 par da matriz pelo quadro do card | morto |
| M7 reabertura = origem "trabalho" | morto |
| M8 conjunto de quadros sem o quadro da volta (eixo) | **sobreviveu** |
| M9 versão de critério com `afeta: []` | **sobreviveu** |
| M10 retorno sem origem passa a contar | morto |
| M11 `mapa.ts` sem o `quadro_id` na transição | **sobreviveu** (15 de 15 verdes) |

## Revalidação (E18.76, delta 94205ef1 a 7bf79bd3)

Os achados A1 a A3 da rodada anterior (head 94205ef1) foram resolvidos pelos testes do commit 7bf79bd3; as sobrevivências M8, M9 e M11 da tabela acima valem para o head antigo.

Delta: só testes (o21.test.ts, criterios.te-lotes.test.ts, metricas.mapa.test.ts); código de produção não mudou. Rodada numa cópia por git archive do head em mktemp -d (node_modules do workspace copiados), vitest com 2 workers, sem o pronto nem a suíte inteira (fica para o CI do PR; não afirmo CI verde).

| Achado | Teste novo | Mutante | Resultado |
| --- | --- | --- | --- |
| A1 marca T2.6 do O21 | criterios.te-lotes.test.ts "O21 (34a): registra a mudança de critério de 2026-11-24, afetando só o O21" | M9 afeta vazio (criterios.ts:541) | morto (1 falha em 42) |
| A2 quadro_id da transição | metricas.mapa.test.ts "transição: o quadro_id que segue para a biblioteca..." | M11 sem o quadro_id (mapa.ts:71) | morto (1 falha em 16) |
| A3 eixo por papel com volta em outro quadro | o21.test.ts "equipe única com card em um quadro e volta registrada em outro..." | M8 quadros da volta fora do conjunto (o21.ts:78) | morto (1 falha em 42) |

Controle sem mutante na mesma cópia: o21.test.ts + criterios* 42 de 42 verdes; metricas.mapa.test.ts 16 de 16 verdes (arquivo restaurado após cada mutante, controle refeito verde). M1 a M7 e M10 seguem mortos (testes do 94205ef1 não mudaram). Sem achado aberto.

## Observações

- O autor registrou falhas de marco zero em testes de critério que não tocou; nos arquivos de critério que rodei (`src/core/criterios*`) não vi falha neste head.
- Incidente de rodada: o `mut.py` do scratchpad compartilhado foi trocado por outro agente entre a escrita e a execução e rodei o script dele (7 mutantes em `web/` da cópia dele, em `/tmp/claude-1000/tmp.uDT9UjC3RQ`) até interromper; conferi `CartaoO3.tsx` e `HistogramaO3.tsx` e estão sem resíduo de mutante. Meus mutantes rodaram depois, em arquivo próprio, na cópia `mktemp`.
