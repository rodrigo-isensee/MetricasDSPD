---
tipo: qa
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-graficos-muitas-categorias
commit: 7d881b4fe44e759d2bd3ac9e318c534f4331c4e7
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# Parecer de QA - gráficos de barras com muitas categorias (E4.10)

Escopo: head 982c15e (`Barras.tsx`, `agruparMaiores.ts`, telas migradas), contra `docs/ux/111-graficos-muitas-categorias.md` (CA-1 a CA-19). Sem PR e sem check-run `bateria`: a suíte inteira fica para o CI do PR; aqui rodaram só os comandos do brief.

## Execução

- vitest (2 workers) de `src/components/charts` e das features complementares, apontamento, tatico, sustentacao e estrategico: 49 arquivos, 854 testes, todos verdes.
- E2E chromium, 1 worker, `complementares`, `sustentacao-no-operacional`, `sustentacao-no-operacional-qa` e os 3 specs do apontamento: 177 testes, 173 verdes, 4 falhas, todas de alvo de toque a 375 px (24, 34, 30 e 32 px contra 44 px), já existentes na develop e com correção à parte: `apontamento-incompleto-063.spec.ts:60`, `apontamento-qa.spec.ts:643`, `sustentacao-no-operacional-qa.spec.ts:571`, `sustentacao-no-operacional.spec.ts:451`. Registradas, não bloqueiam este parecer.
- Conferência à mão do S12 com 40 sistemas (n de 100 a 61, total 3.220), em teste temporário de componente (jsdom), apagado no fim: 11 rótulos no gráfico, o último "Outros (30 sistemas)"; frase "Os 10 maiores somam 955 de 3.220 chamados (30%). Outros: 30 sistemas, 2.265 chamados." (955 + 2.265 = 3.220); "Ver como tabela" com 40 categorias mais a linha "Total" 3.220 (41 linhas), com "Barra própria" nas 10 primeiras e "Dentro de Outros" nas demais. Limite: o mock do E2E não permite injetar 40 sistemas (Worker, sem `page.route`), então o layout real (24 px por linha, sobreposição de rótulo, contraste 3:1, axe) não foi medido em navegador.
- Mutante (um): em `Barras.tsx` a lista do gráfico passou de `[...plano.visiveis, ...(plano.outros ? [plano.outros] : [])]` para `[...plano.visiveis]` (some a barra Outros). Resultado: 7 testes caíram (barras-agrupadas: CA-2/CA-10, CA-3, CA-5; agrupamento-barras: S12, O19, T7, T5). Mutante morto; arquivo restaurado, árvore sem diferença.

## Critério -> teste -> resultado

| Critério                                                                  | Teste                                                               | Fronteira protegida             | Resultado                    |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------- | ---------------------------- |
| CA-1 até 12 categorias, sem Outros                                        | barras-agrupadas "12 categorias"; S12 com 12                        | 12 (máximo sem corte)           | ok                           |
| CA-2 13+ mostra 10 e Outros                                               | barras-agrupadas CA-2/CA-10; S12 14 e 40                            | 13 (mínimo com corte)           | ok                           |
| CA-3 Outros por último                                                    | barras-agrupadas CA-3                                               | Outros maior que qualquer barra | ok                           |
| CA-4 ordem e desempate pt-BR                                              | agruparMaiores.test                                                 | empate                          | ok                           |
| CA-5 altura 32 x n + 56, 200 a 480                                        | barras-agrupadas CA-5                                               | mínimo e teto                   | ok                           |
| CA-6 24 px por linha, sem sobreposição                                    | só lógica (`saltoRotulo`) em teste de unidade                       | 24, 40, 60 sistemas             | NÃO MEDIDO em navegador (A4) |
| CA-7 truncar e `title`                                                    | barras-agrupadas (`title` no rótulo)                                | nome longo                      | ok                           |
| CA-8 tabela completa, "No gráfico", Total                                 | conferência à mão com 40 + testes                                   | soma = total                    | ok                           |
| CA-9 domínio fechado: ordem original, teto 720 e rolagem interna rotulada | barras-agrupadas CA-9 (ordem)                                       | acima de 720 px                 | parcial: sem rolagem (A2)    |
| CA-10 frase da conta                                                      | S12 14 e 40                                                         | a + b = T                       | ok                           |
| CA-11 não somável: 10 primeiras e aviso                                   | barras-agrupadas                                                    | `somavel: false`                | ok                           |
| CA-12 empilhado e 100%: soma de contagens                                 | T5 e E7 100%                                                        | percentual sobre a soma         | ok (O14 fora, A3)            |
| CA-13 menos de 20 itens fica fora de Outros                               | barras-agrupadas                                                    | categoria sem estatística       | ok                           |
| CA-14 fonte única                                                         | cada cartão agrupa a sua lista (O17 sistema e causa separados)      | BM x Acelerato                  | ok                           |
| CA-15 sem eixo de pessoa                                                  | varreduras de pessoa do E2E (verdes)                                | pessoa                          | ok                           |
| CA-16 Outros por texto e valor, contraste 3:1                             | texto "Outros (N ...)" testado                                      | contraste                       | contraste NÃO MEDIDO (A4)    |
| CA-17 `altura` explícita manda                                            | barras-agrupadas                                                    | `altura` informada              | ok                           |
| CA-18 valor no fim da barra                                               | LabelList só em série única com `agrupar`                           | série única                     | ok                           |
| CA-19 abaixo de 640 px, rótulo até 40% e barra com 120 px                 | barras-ajustes "largura do rótulo" (639 a 320 px; desenho a 360 px) | 360 e 320 px                    | ok (A1 resolvido no 3490a36) |

## Bugs

Bugs registrados em `docs/qa/bugs/`: nenhum (os achados bloqueantes são requisito do UX não entregue; as falhas de alvo de toque a 375 px são da develop, com correção à parte).

## Delta E4.16 (head 3490a36)

- A1 resolvido: `larguraRotulosEfetiva` (rótulo até 40% e barra de 120 px abaixo de 640 px); testes de barras-ajustes: 639, 480, 375, 360 e 320 px, e desenho a 360 px com truncamento em até 22 caracteres. Frase do E7 e do S12 fechando com o total (955 + 267 + 10 = 1.232, com "Fora do gráfico por ter menos de 20 itens"), Total da tabela só quando soma (sem Total em medida não somável e no E7; com Total no T5) e O19 com "Não classificado" depois de Outros: verdes.
- vitest de `src/components/charts` e `src/features`, 2 workers: 107 arquivos, 1.673 testes, verdes.
- E2E chromium, 1 worker, 375 px de complementares, sustentacao-no-operacional e sustentacao-no-operacional-qa: 18 verdes, 2 falhas de alvo de toque já conhecidas da develop (sustentacao-no-operacional-qa.spec.ts:571 e sustentacao-no-operacional.spec.ts:451, 32 px contra 44 px), sem relação com este diff.
- Mutante: em `Barras.tsx`, tirar `Math.floor(largura * 0.4)` de `larguraRotulosEfetiva` derrubou 2 testes (CA-19, largura do rótulo e desenho a 360 px). Morto; arquivo restaurado, árvore limpa.
- O14 (A3) segue aberto, em etapa própria; é o único bloqueante que resta.

## Delta E4.26 (head 7d881b4)

- Diff: `volumeFixas` em `planejarBarras.ts`, somado em `totalFrase` de `Barras.tsx`; o teste do O19 afirma "Os 10 maiores somam 955 de 1.722 chamados (55%)" (955 + 267 + 500), igual à linha Total da tabela.
- vitest `src/components/charts`, 2 workers: 72 testes verdes. vitest `src/features`, 2 workers: 101 arquivos, 1.601 testes verdes.
- Mutante: tirar `+ plano.volumeFixas` de `totalFrase` em `Barras.tsx` derrubou 1 teste (barras-ajustes, "fica depois de Outros no gráfico, fora de Outros, mesmo sendo a maior"). Morto; arquivo restaurado, árvore limpa.
- A3 (O14) sai desta branch: o O14 passa a ser por Origem da demanda, 6 categorias, na etapa E4.22, por decisão do dono de 19/11 20:45; não conta como bloqueante aqui.

## Revalidação (head c5f5e3c, delta desde 9b16779)

- Diff 9b16779..c5f5e3c: `git diff --stat -- web/src/components/charts` vazio; o código dos gráficos não mudou depois da aprovação. Mudou o que veio da develop no merge, a medição de tamanho (`web/scripts/size.mjs`, `size.test.mjs`, `e2e/scripts/tamanho-bundle.mjs`), a emenda `docs/adr/0003-emenda-111-f8-graficos.md` e documentos.
- vitest `src/components/charts` e `src/features`, 2 workers: 111 arquivos, 1.754 testes, verdes.
- `node --test scripts/size.test.mjs`: 8 testes verdes (F8a e F8b falham cada um sozinho acima do teto; parte sem chunk falha). Build com `size.mjs`: F6 192,94 KB (< 200), F8a 127,33 KB (< 130), F8b 8,44 KB (< 10), F11 132,77 KB (< 150); gate `node e2e/scripts/tamanho-bundle.mjs`: rc 0, mesmos F8a e F8b.
- E2E chromium, 1 worker, `E2E_PORTA=4397 E2E_SEM_ALT=1`, `complementares`, `sustentacao-no-operacional`, `sustentacao-no-operacional-qa` e os 3 specs do apontamento: 181 de 181 verdes (as 4 falhas de alvo de toque a 375 px do parecer anterior passaram, vindo da develop).
- Achados: A2 e A4 seguem abertos como recomendado (código e teste de componente não mudaram); A3 segue fora desta branch (E4.22). Nenhum bloqueante novo. Sem mutante novo: o código dos gráficos é o mesmo, e os mutantes dos deltas E4.16 e E4.26 continuam valendo. Sem PR ainda; o `bateria` do CI do PR cobre a suíte inteira.
- Resultado: aprovado, sem bug novo. O `commit:` do frontmatter segue 7d881b4 (parecer não commitado nesta rodada, por ordem do brief).

## Achados

- A2 (recomendado) web/src/components/charts/Barras.tsx:259 · CA-9 pede, acima de 720 px, rolagem vertical interna rotulada; o código só limita a altura a 720 e pula rótulos. Hoje nenhum domínio fechado passa de 12 linhas, então não há tela afetada; fica como cartão.
- A3 (recomendado) web/src/features/complementares/fluxo.tsx:410 · [sai desta branch: O14 passa a ser por Origem da demanda, 6 categorias, na E4.22, decisão do dono de 19/11 20:45] O14 está na lista de afetados e no CA-12, mas não passa `agrupar`; o texto da linha 421 diz "dez maiores, o resto em Demais" sem o componente agrupar. Migrar ou o UX tira O14.
- A4 (recomendado) web/src/components/charts/barras-agrupadas.test.tsx:1 · CA-6 (24 px por linha com 24, 40 e 60 sistemas) e CA-16 (contraste 3:1 da barra Outros, axe) não têm prova em navegador; a conferência foi em jsdom. Cabe um E2E do S12 com a resposta ajustada (hoje o mock embutido não deixa).
