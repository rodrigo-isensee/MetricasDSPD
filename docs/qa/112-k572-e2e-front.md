---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k572-e2e-front
commit: 2bb6813
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# QA do K-572 no front: 9 testes e2e desatualizados e o segmento único da Visão geral (E1.498)

## Escopo

Commit 2bb6813 do front (o `Revisar-sha` do brief, fec623b, é do repositório do back e não existe aqui; revisei o head real da branch). Diff: 5 specs e2e (`b12-fluxo`, `espera-invisivel-nos-paineis`, `integracao-real`, `intensivo-sistemico`, `operacional-lote3`), `web/src/features/visao-geral/textos.ts` (`resumirEspera` só cita o segmento quando há mais de um) e um teste novo em `visao-geral.test.tsx`. Sem PR, sem pronto, sem pg: não afirmo CI verde; a suíte inteira fica para o CI do PR. Tudo rodou com `--project=chromium`, 1 worker (e2e) e 2 workers (vitest), filtrando por título com `-g`. Mutantes só em cópia por `git archive` (apagada no fim).

## Execução

- Vitest `web/src/features/visao-geral` (`--maxWorkers=2`): 2 arquivos, 34 de 34 passaram.
- Playwright, 12 casos em 1 worker, 1,2 min: EST-02 (b12-fluxo), CT-31 (integracao-real), L3-01b e L3-07 (operacional-lote3) e os 8 casos "seção com título-pergunta" a 1280 e 375 px (espera-invisivel): 12 de 12 passaram. SIS-ROB-03 (intensivo-sistemico), rodado à parte: 1 de 1.
- Carga (limite do brief: 1 min abaixo de 4): esperei até cair a 3,48 antes de começar. O vitest saiu com 4,16 e a sonda do mutante M3 com 5,17 (a carga oscila por outros portões); os resultados não dependem de tempo, mas registro o desvio.

## Critério -> teste -> resultado

| Obrigação                                                                               | Teste                                                          | Fronteira protegida                         | Resultado |
| --------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------- | --------- |
| Segmento único ("Todos os projetos", FL3) não é citado; com vários, o rótulo continua   | `visao-geral.test` (caso novo) + os casos existentes de rótulo | `segmentos.length` 1 versus mais de 1       | aprovado  |
| MOB-CA-1 e 2: 44 px com ponteiro de toque, 24 px sem toque                              | e2e espera-invisivel 375 px (`hasTouch`) e 1280 px             | 375 px (toque) e 1280 px (sem toque)        | aprovado  |
| MOB-CA-9: nome acessível do selo continua "Dados fictícios"                             | e2e CT-31 (`getByRole('button', { name })`)                    | texto visível "Fictícios" abaixo de 1536 px | aprovado  |
| Menu-alvo de 5 destinos                                                                 | e2e SIS-ROB-03                                                 | mínimo de destinos                          | aprovado  |
| P-110-41: O2 abre recolhido; O23 e estado de erro só no corpo expandido                 | e2e L3-01b e L3-07 (`expandir()` antes)                        | cartão recolhido versus expandido           | aprovado  |
| E1 com menos de 20 projetos: amostra insuficiente e contagem "n de 20 projetos mínimos" | e2e EST-02                                                     | abaixo do mínimo de 20                      | aprovado  |

## Mutação (cópia por `git archive` em pasta `qa-k572-*` de `MetricasDSPD-wt`; apagada)

| Mutante                                                                              | Teste que deve cair                           | Resultado                                                                                                       |
| ------------------------------------------------------------------------------------ | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| M1 `resumirEspera`: `const nomear = segmentos.length > 1` vira `true`                | vitest do segmento único                      | morto: `expected { rotulo: 'Todos os projetos', n: 3 } to deeply equal { rotulo: null, n: 3 }` (1 falha, 33 ok) |
| M2 `tokens.css`: 44 px (`min-height: 2.75rem` no `any-pointer: coarse`) vira 1,5 rem | e2e 375 px (Operacional, Tático, Sustentação) | morto: `Expected: >= 43, Received: 24`, 3 falhas (Estratégico não tem botão e passa)                            |
| M3 spec: `hasTouch` removido (o 44 do 375 deixa de ter ponteiro de toque)            | e2e 375 px Operacional                        | morto: `Expected: >= 43, Received: 24`                                                                          |

3 de 3 mortos: as asserções novas ainda pegam o defeito. O 44 do próprio spec (`tela.width < 768 ? 44 : 24`) não leva mutante à parte: baixá-lo para 24 só afrouxa a asserção, e o par M2 e M3 já prova que ela mede o valor de produção.

## Resultado

Aprovado no domínio do QA no head 2bb6813: cinco specs e o vitest verdes, mutantes mortos, sem bug aberto. Duas asserções ficaram mais frouxas ao atualizar (ver achados); são recomendações, não defeito provado.

## Achados

- A1 (recomendado) e2e/tests/intensivo-sistemico.spec.ts:662 · `toBeGreaterThanOrEqual(5)` aceita 6 ou mais destinos; o menu-alvo é de 5. Uma regressão que devolva um destino ao menu passa. Trocar por igualdade ao conjunto de 5 hrefs.
- A2 (recomendado) e2e/tests/b12-fluxo.spec.ts:451 · `\d+ de 20 projetos mínimos` aceita qualquer contagem, inclusive 20 ou mais (que não seria "insuficiente"). A linha seguinte do teste cobre a insuficiência; vale fixar o n do mock.
