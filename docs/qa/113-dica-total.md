---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-dica-total
commit: 81f219ed0f6e1a0ba30d8776c27b140d37f9460a
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-23
---

# Parecer de QA - dica com o total nas barras empilhadas (K-604, E17.5)

Head real `3a764f7` (1 commit sobre `a46d847`). Agora com execução. Sem defeito provado no diff. Três testes novos de QA ficaram sem commit na worktree (`barras-total.test.tsx`: A1 e A2; `sustentacao.test.tsx`: S3 com valor), para o assistente commitar.

## Revalidação (K-604, volta) no head `81f219e`

Mudança: `somaTotal` opcional (padrão `false`), ligado só nos gráficos de contagem (O1, O4 por tipo, O7, O12, O15, O18, S3 Absoluto, Histograma empilhado, complementares); T1 sem total; dica com amostra de cor e unidade por tipo. Nota: o `Revisar-sha` do brief (`b2cbb86`) não existe na worktree; revalidado o head real `81f219e`.

- Vitest `--maxWorkers=2` em `components/charts`, `operacional`, `sustentacao`, `tatico`: 33 arquivos, 446 testes, todos verdes.
- E2E 1 worker `a11y.spec.ts` + `operacional-lote3.spec.ts`: 34 de 36; a11y sem violação; L3-01b e L3-07 seguem falhando (pré-existentes na base `a46d847`, A4).
- Mutantes (cópia `git archive` em `mktemp -d`, 4 arquivos de teste, controle 68 verdes):
  - M1 (total com uma série a menos): morto, 6 falhas (`barras-total`, `semanal`, `total-dica` O4 e O7, `sustentacao` S3).
  - M2 (chave do mapa de totais errada nos dois ramos): morto pelo teste da dica real (A2). Só no ramo "sem em andamento" SOBREVIVE (68 verdes): a dica real do A2 só exercita a coluna em andamento (A5).
  - M3 (sem o traço da coluna vazia): morto, 2 falhas.
  - M4 novo (`somaTotal = true` por padrão): morto, 2 falhas ("T1 na tabela: sem coluna Total" e "no gráfico: sem rótulo acessível com total").

## Achados desta rodada

- A5 (recomendado) web/src/components/charts/barras-total.test.tsx:222 · A2 não prova a chave da dica da coluna fora de andamento; mutante só no ramo `c.rotulo` (Barras.tsx:315) sobrevive. Afirmar o texto do total da coluna normal.

## Execução

- Vitest `--maxWorkers=2 --coverage` em `web/src/components/charts`, `operacional`, `sustentacao`: 31 arquivos, 397 testes, todos verdes (antes dos testes novos). Cobertura do conjunto 99,11% de linhas; `Barras.tsx` 99,03%, só a linha 386 descoberta. Depois dos novos: `barras-total` 10/10 e `sustentacao.test` 27/27.
- E2E (1 worker) `a11y.spec.ts` + `operacional-lote3.spec.ts`: 34 de 36 passam, a11y sem violação. Falham L3-01b e L3-07 (bloco O23 dentro do O2); os mesmos dois falham na base `a46d847` (cópia `git archive`), logo pré-existentes e fora do diff.
- Controle sem mutação (cópia `git archive` em `mktemp -d`, com `tsconfig.base.json`): 4 arquivos, 62 testes verdes.
- Mutantes na cópia:
  - M1 total com uma série a menos (`Barras.tsx:299`, `cfg.slice(0, -1).reduce`): morto por `barras-total` (rótulo e tabela), `total-dica` (O7 e O4) e `semanal`. O teste S3 antigo SOBREVIVIA (só conferia o formato): reforcei, e o novo "o total do mês em Absoluto é a soma das prioridades" mata M1.
  - M2 chave do mapa de totais errada (`rotulo + "x"`): morto pelo teste novo da dica real (A2).
  - M3 sem o traço da coluna vazia (`semValor ? '—'`): morto pelo teste novo A1.
- Vermelho antes do verde: os três testes novos falham sob mutante e passam sem ele.

## Critério -> teste -> resultado

| Obrigação                                        | Teste                                            | Fronteira protegida | Resultado       |
| ------------------------------------------------ | ------------------------------------------------ | ------------------- | --------------- |
| Total primeiro e tipos abaixo, ordem da legenda  | `barras-total.test.tsx` (TooltipTema)            | ordem               | passou          |
| Total certo O7 Entrada e Saída                   | `total-dica.test.tsx` O7                         | soma                | passou, mata M1 |
| Total certo O4 por tipo; sem empilhar, sem total | `total-dica.test.tsx` O4                         | empilhar desligado  | passou, mata M1 |
| Total certo S3 Absoluto; Proporção sem total     | `sustentacao.test.tsx` S3 (2 testes)             | percentual          | passou, mata M1 |
| Mês em andamento indicado                        | `barras-total.test.tsx`, O7                      | em andamento        | passou          |
| Agrupado, percentual e % sem total               | `barras-total.test.tsx`                          | modo, unidade       | passou          |
| aria-label e coluna Total da tabela              | `barras-total.test.tsx`                          | acessível           | passou          |
| Coluna vazia com traço                           | `barras-total.test.tsx` (A1, 2 testes)           | vazio               | passou, mata M3 |
| Dica real mostra o total                         | `barras-total.test.tsx` (A2, evento no recharts) | integração          | passou, mata M2 |

## Rodada anterior

Fechados: A1 (coluna vazia) e A2 (ligação Barras -> TooltipTema, em jsdom; só exercita a primeira coluna, a chave "(em andamento)" da dica segue guardada só pelo aria-label) viraram teste; A3 (execução) feita.

## Achados

- A4 (recomendado) e2e/tests/operacional-lote3.spec.ts:69 · L3-01b e L3-07 (O23 no O2) falham também na base a46d847; abrir cartão, fora deste pedido.

## Specs de e2e

Para o lote: `a11y.spec.ts` e `operacional-lote3.spec.ts` rodados (34/36, 2 pré-existentes). Sugeridos ao lote, não rodados: `b3-sust-ei-vg.spec.ts`, `b12-fluxo.spec.ts`, `t14*` e `sustentacao-no-operacional*` (S3, T1 e O7 mexem na dica).
