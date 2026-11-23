---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-o4-o7-tipos
commit: 1747052ca1dec17f234ff93f332be38e73422e93
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-23
---

# Parecer de QA - O4 abre empilhado por tipo e O7 em um gráfico só (K-588, K-589)

Head `442e20c` sobre `3e31eed` (gitlab-front/develop): `CartaoO4.tsx` passa o estado inicial de "Empilhar por tipo" a ligado; `CartaoO7.tsx` troca os pequenos múltiplos por tipo por um gráfico só, com entrada e saída lado a lado por mês, empilhadas por tipo, uma legenda. Não há especificação de UX com `CA-n`; as obrigações vêm do pedido 113 (K-588, K-589). Testes do autor lidos depois do código, sem independência. Sem PR: a suíte inteira fica para o CI do PR.

## Execução (carga de 1 minuto abaixo de 4 em todas as rodadas)

- vitest `ramos.test.tsx` e `semanal.test.tsx` de `web/src/features/operacional`, 2 workers: 2 arquivos, 39 testes, todos passam.
- Playwright direto, `E2E_PORTA=4391 E2E_SEM_ALT=1`, projeto `chromium`, 1 worker, `-g "OP-13|OP-14"` de `b12-fluxo.spec.ts`: 2 passam.
- Conferência a 375 e a 1280 px (Chromium, build mock, `/operacional?cadencia=semanal`, script fora da worktree): nos dois tamanhos o checkbox "Empilhar por tipo" do O4 abre marcado, com a legenda dos 5 tipos mais faixa, mediana e "em andamento"; ao desmarcar, a legenda some e o checkbox fica desmarcado. O O7 mostra 1 legenda (7 itens: 6 tipos e "em andamento"), 0 ocorrências de "escala própria", a tabela "Entrada e saída por mês, empilhadas por tipo" com linhas "mai/2026 entrada" e "mai/2026 saída" (e demais meses) e uma coluna por tipo; sem rolagem horizontal da página.

## Revalidação no head 1d558d1c (delta: só Barras.tsx, mês sem o ano abaixo de 36 px por barra)

Carga de 1 minuto: esperei ficar abaixo de 4 antes de cada rodada; o vitest começou com 4,52 (leitura logo antes), as demais com 3,3 a 3,8.

- Eixo do O7 (Chromium, `vite preview` do `dist` mock já construído com o delta, medição por getBoundingClientRect de cada letra E/S e de cada mês, script fora da worktree):
  - 375 px (SVG de 309 px): 12 letras (E e S em 6 barras), 6 meses uma vez cada ("mai", "jun", "jul", "ago", "set", "out", 15 a 22 px de largura), 0 sobreposição, 0 rótulo fora do SVG, sem rolagem horizontal. Antes: 5 pares sobrepostos e "out/2026" 6 px fora.
  - 1280 px (SVG de 574 px): 12 letras, 6 meses com o ano ("mai/2026" a "out/2026", 50 a 57 px), 0 sobreposição, 0 fora, sem rolagem horizontal.
- vitest, 2 workers: `components/charts` (6 arquivos), `operacional/semanal.test.tsx` e `complementares/ramos.test.tsx`: 9 arquivos, 149 testes, todos passam (os outros gráficos de `Barras` não mudam: sem `eixo`, `estreito` não é usado).
- OP-14, `E2E_PORTA=4396 E2E_SEM_ALT=1`, chromium, 1 worker: 1 passa.
- Mutante e vermelho antes do verde: não rodados (prazo de 15 min; o defeito é de layout, que o jsdom não mede, e a prova é a medição acima, que falhava no head anterior e passa agora).

| Obrigação                                               | Teste                 | Fronteira protegida                            | Resultado            |
| ------------------------------------------------------- | --------------------- | ---------------------------------------------- | -------------------- |
| Mês do eixo do O7 sem sobrepor nem sair do SVG a 375 px | medição 375 px        | 12 barras em 309 px (menos de 36 px por barra) | ok (K-589-2 fechado) |
| Eixo do O7 a 1280 px com o ano                          | medição 1280 px       | 12 barras em 574 px                            | ok                   |
| Outros gráficos com `Barras` inalterados                | vitest dos 9 arquivos | `eixo` ausente                                 | ok                   |

## Revalidação anterior, head 00baf61d (reprovada pelo A1) (delta de Barras.tsx, CartaoO7.tsx, semanal.test.tsx)

Carga de 1 minuto: esperei ficar abaixo de 4 antes do vitest; Playwright e conferência visual rodaram com ela entre 3,3 e 4.

- vitest, 2 workers: `operacional/semanal.test.tsx`, `complementares/ramos.test.tsx` e os 6 testes de `components/charts` (agrupadas, ajustes, cobertura, composição, fila, gráficos; todos exercem `Barras`): 9 arquivos, 149 testes, todos passam. O campo `eixo` é opcional; sem ele o eixo mantém `tick: EIXO.tick`, `interval: 'preserveStartEnd'` e `minTickGap: 8` (diff lido), então os outros gráficos que usam `Barras` não mudam.
- OP-14, `E2E_PORTA=4392 E2E_SEM_ALT=1`, chromium, 1 worker: 1 passa.
- Eixo do O7 (Chromium, `vite preview` do build mock, medição por getBoundingClientRect):
  - 1280 px: E e S nas 12 barras, 6 meses uma vez cada (mai a out/2026), 0 sobreposição, tudo dentro do SVG, sem rolagem horizontal. Ok.
  - 375 px: E e S nas 12 barras, 6 meses uma vez cada, mas 5 pares de meses se sobrepõem e "out/2026" sai 6 px do SVG (cortado). Falha: bug K-589-2 (média).
- Mutante do delta e vermelho antes do verde: não rodados nesta revalidação (prazo de 15 min e carga da máquina). O teste novo de `semanal.test.tsx` confere os valores do eixo; o defeito acima é de layout, que o jsdom não mede.

| Obrigação                                | Teste                                                     | Fronteira protegida                  | Resultado       |
| ---------------------------------------- | --------------------------------------------------------- | ------------------------------------ | --------------- |
| Eixo do O7 mostra E e S e o mês uma vez  | `semanal.test.tsx` (valores do eixo); conferência 1280 px | 12 barras, 6 meses                   | ok a 1280 px    |
| Mês sem sobrepor a 375 px                | conferência 375 px                                        | largura mínima (12 barras em 309 px) | falha (K-589-2) |
| Outros gráficos com `Barras` inalterados | vitest dos 6 arquivos de charts e `ramos.test.tsx`        | `eixo` ausente                       | ok              |

## Revalidação no head 1747052c (delta desde 5119bb15: só dois arquivos de teste)

`git diff --stat 5119bb15 HEAD`: `web/src/components/charts/barras-eixo-curto.test.tsx` (novo, 100 linhas) e `web/src/features/operacional/ramos.test.tsx` (+23); nenhum arquivo de produção mudou. Carga de 1 minuto: 3,38 na rodada do vitest e 4,05 na do mutante (leitura logo antes).

- vitest, 2 workers, só esses dois arquivos: 2 arquivos, 21 testes, todos passam (16 s).
- `barras-eixo-curto.test.tsx` (4 testes): o contêiner simulado informa a largura por `onResize`, então os testes provam o comportamento do eixo: com espaço o mês leva o ano; com 20 barras em 640 px (menos de 36 px por barra) o mês perde o ano; antes da medição mantém o ano; categoria sem `eixo.curto` mostra o próprio rótulo. Sem `skip`.
- `ramos.test.tsx` (1 teste do O7): o primeiro tipo perde o primeiro mês; na tabela do gráfico o mês entra com célula vazia e os outros tipos têm valor, sem quebrar. Asserções reais (primeira coluna não numérica, alguma célula numérica).
- Mutante (cópia por `git archive` em `mktemp -d`, apagada): em `Barras.tsx`, `estreito ? eixo.mes.split('/')[0] : eixo.mes` vira `eixo.mes`. Resultado: 1 falha de 4 ("com barras estreitas, o mês perde o ano para caber"). Morto. Os outros dois testes de largura cobrem o outro lado do limite de 36 px e a largura ainda não medida.
- Vermelho antes do verde: os testes novos guardam código que já existia no head 5119bb15; o mutante acima faz o papel do vermelho.

| Obrigação                                       | Teste                                         | Fronteira protegida                       | Resultado          |
| ----------------------------------------------- | --------------------------------------------- | ----------------------------------------- | ------------------ |
| Mês sem ano com menos de 36 px por barra (O7-1) | `barras-eixo-curto.test.tsx` (4 testes)       | 36 px por barra; largura ainda não medida | ok (mutante morto) |
| Tipo sem movimento em um mês não quebra o O7    | `ramos.test.tsx` "O7: tipo sem movimento ..." | célula vazia, mês presente nos demais     | ok                 |

## Obrigação -> teste -> resultado (rodada anterior, head 442e20c)

| Obrigação                                              | Teste                                                                                                  | Fronteira protegida                                    | Resultado               |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ | ----------------------- |
| K-588: O4 abre empilhado por tipo e o usuário desmarca | `ramos.test.tsx` "abre empilhado por tipo ... desmarca e marca de novo"; conferência 375/1280          | estado inicial ligado; desmarcado sem legenda; religar | ok (mutante M1 derruba) |
| K-589: O7 em um gráfico só, uma legenda                | `semanal.test.tsx` O7 (1 legenda, sem "escala própria"); OP-14                                         | 1 legenda exata; 0 "escala própria"                    | ok (mutante M2 derruba) |
| K-589: tabela com entrada e saída por mês              | `semanal.test.tsx` (tabela "Entrada e saída por mês..." com "ago/2026 entrada" e "saída"); conferência | par entrada/saída por mês                              | ok                      |
| Aviso de 6 meses com período de 4 semanas mantido      | OP-14, `semanal.test.tsx`                                                                              | período 4s                                             | ok                      |

## Mutantes (cópia por `git archive 442e20c` em `mktemp -d`, fora da worktree; apagada ao fim)

- M1: `useState(true)` volta a `useState(false)` no `CartaoO4.tsx`. `ramos.test.tsx`: 1 falha de 16 ("abre empilhado por tipo..."). Morto.
- M2: `CartaoO7.tsx` volta à versão de `3e31eed` (por tipo, escala própria). `semanal.test.tsx`: 1 falha de 23 (O7 "um múltiplo por tipo..." contra as novas expectativas). Morto. O e2e OP-14 sob M2 não rodou na cópia (o sandbox bloqueou o `npx` por rede); a morte vale pelo vitest.

Vermelho antes do verde: os dois mutantes são a própria base dos testes alterados, e eles falham sobre ela; não usei `forge-testes` (repositório de front, sem esse binário no fluxo).

## Observações

- A coluna "Saldo do período" e a tabela-resumo por tipo seguem no O7 (inalteradas, cobertas por testes existentes).
- Há arquivos não rastreados na worktree que não são deste parecer: `docs/reviews/113-o4-o7-tipos.md` e `docs/ux/113-o4-o7-revisao.md`.

## Revalidação no head ccfcd436 (delta: só web/src/app/app.test.tsx, O4 empilhado)

Carga de 1 minuto: esperei ficar abaixo de 4 (a máquina ficou em 5 a 7 por cerca de 5 minutos); a rodada começou com 3,55.

- vitest `web/src/app/app.test.tsx`, 2 workers: 1 arquivo, 23 testes, todos passam (23,2 s).
- O teste não afrouxou: no cartão O4 continuam a base (`Base: N itens concluídos`), a leitura com faixa e mediana, o botão "Ver como tabela", 12 ou mais `rowheader` e "em andamento". A única asserção trocada era a de uma coluna única "Itens concluídos"; passou a exigir o cabeçalho "Categoria", ao menos uma coluna "<Tipo> (itens)" e a ausência de "Itens concluídos" (reprova a volta ao modo não empilhado). Sem skip.
- Sem mutante novo: o delta é só teste, e a ausência da coluna única é a própria asserção que falharia se o O4 abrisse sem empilhar.

## Achados

- Nenhum aberto. O A1 (K-589-2, meses do eixo do O7 a 375 px) foi corrigido no head 1d558d1c e fechado pela medição acima.
