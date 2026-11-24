---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-o3-faixas
commit: 56bf1cbba35d601a112ccbc0a976cd7316a44cd6
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-23
---

# QA: 113-como-ler-para-leigos, K-594 (faixas de dias úteis do O3, back)

Escopo: só a parte do back da decisão 6a, pelos critérios CA-1, CA-4, CA-5, CA-8 e CA-11 de `docs/ux/113-o3-grafico.md`. O gráfico e a tabela (CA-2, CA-3, CA-6, CA-7, CA-9, CA-10) são do front e ficam fora. Head testado: 56bf1cbb (diff contra develop ce224f15: `histograma.ts`, `o3.ts`, `schemas.ts`, contrato O3, testes novos).

## Achados

- A1 (recomendado) packages/metricas/src/core/histograma.faixasDias.test.ts:1 · falta teste direto de "um tipo por lista" (duas classes com contagens diferentes) e de 20 itens exatos em faixasDiasCiclo; hoje a cobertura é indireta.

## Critério → teste → resultado

| Critério                                | Teste                                                                                                                                                                            | Fronteira protegida                              | Resultado |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | --------- |
| CA-1 (faixas com 20 ou mais, somando n) | `histograma.faixasDias.test.ts` "largura 3, 8 faixas fechadas…"; `businessmap.test.ts` "regra de 20 itens" (faixas somam o n da classe com 20)                                   | 20 itens (mínimo), soma = n                      | passou    |
| CA-1 (cauda longa, última faixa aberta) | `histograma.faixasDias.test.ts` "valor acima de 24 cai na faixa aberta…"                                                                                                         | máximo de 10 barras, faixa aberta com `ate` nulo | passou    |
| CA-4 (um tipo por lista)                | `o3.ca8.test.ts` e `businessmap.test.ts` (faixas calculadas de `naJanela` de cada tipo); mutante M3                                                                              | tipos nunca misturados                           | passou    |
| CA-5 (abaixo de 20, sem faixas)         | `histograma.faixasDias.test.ts` "abaixo de 20 itens não publica faixas" (19 itens); `businessmap.test.ts` (campo ausente com 19)                                                 | 19 itens                                         | passou    |
| CA-8 (P50, P85, P95, n, série iguais)   | `o3.ca8.test.ts`: mesmo cálculo com a função das faixas desligada; `estatistica`, `n`, `serieP85` iguais e o JSON restante igual byte a byte                                     | igualdade com o "antes"                          | passou    |
| CA-11 (faixas da biblioteca T2.5)       | `faixasDiasCiclo` em `core/histograma.ts` usa `contarFaixas` e `percentil` da biblioteca; contrato (schema Zod, OpenAPI, snapshot O3) coberto pela suíte de `packages/contratos` | sem cálculo de tempo no front                    | passou    |

## Cenários e resultado real

- `packages/metricas`, `vitest run src/core/histograma src/businessmap --maxWorkers=2`: 35 arquivos, 514 testes passaram.
- `packages/contratos`, `vitest run --maxWorkers=2`: 13 arquivos, 244 testes passaram (snapshot, OpenAPI e schema do O3 em dia).
- Carga de 1 minuto: 3,99 ao rodar metricas e 3,79 ao rodar contratos. Os mutantes começaram com 4,30, 4,02 e 4,74 (leve excesso; só 2 workers, sem efeito no resultado).
- Não rodei `pronto`, e2e nem a suíte inteira (fica para o CI do PR).

## Mutação (cópia por git archive em pasta de mktemp, nunca na worktree)

| Mutante | Mudança                                                                          | Resultado                                                                                           |
| ------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| M1      | faixa aberta começa em `8*largura + 1` (item na borda some, soma diferente de n) | morreu: "largura 3, 8 faixas fechadas…" caiu (1 falha, 513 passaram)                                |
| M2      | `faixasDiasCiclo` publica com 19 itens (`length < 19`)                           | morreu: "abaixo de 20 itens não publica faixas" e "O3 com 19 itens esconde percentis…" (2 falhas)   |
| M3      | faixas de um tipo calculadas sobre todos os tipos juntos                         | morreu (várias falhas na suíte do businessmap; o mutante também altera o ambiente de outros testes) |

Vermelho antes do verde: não rodei `forge-testes --vermelho` (o projeto não é o Forge); a prova de que os testes novos pegam falha está nos mutantes M1 e M2.
