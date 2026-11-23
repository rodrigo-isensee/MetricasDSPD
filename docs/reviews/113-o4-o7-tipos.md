---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-o4-o7-tipos
commit: 1747052ca1dec17f234ff93f332be38e73422e93
parecer: aprovado
revisor: tech-lead
data: 2026-11-23
---

# Code review: K-588 e K-589, O4 abre empilhado por tipo e O7 em um gráfico só (E5.2)

Branch `feature/113-o4-o7-tipos` do repositório do front, head `442e20cb`, base `gitlab-front/develop` (`3e31eed3`). O `Revisar-sha` do brief (`ce224f15`) é do repositório do back; o campo `commit` acima traz o head revisado aqui. Diff: `CartaoO4.tsx` (1 linha), `CartaoO7.tsx` (+26 −22), `ramos.test.tsx`, `semanal.test.tsx` e `e2e/tests/b12-fluxo.spec.ts`. Dentro do teto H1 (menos de 30 linhas de código). Sem PR: a suíte inteira, e2e incluso, fica para o CI do PR; este parecer não afirma CI verde.

## O que foi lido

- E5 (O4): `useState(false)` passa a `useState(true)`; a caixa "Empilhar por tipo" segue no cabeçalho e o usuário desmarca. Séries, faixa, mediana, `AmostraInsuficiente` e a frase de leitura não mudam.
- E6 (O7): os pequenos múltiplos por tipo (escala própria) dão lugar a um `Barras` só, `modo="empilhado"`, com duas categorias por mês (`<mês> entrada`, `<mês> saída`) e uma série por tipo com `marcaDoTipo` (mesma cor e padrão do tipo nas duas barras e no O4; uma legenda). Os meses saem da união dos meses dos tipos, ordenados como texto `AAAA-MM`; tipo sem o mês vira `null` (o `Barras` aceita e mostra `—` na tabela). O `planejar` (corte e reordenação) só entra com `agrupar` e barra horizontal, então a ordem dos meses fica preservada.
- Tabela de resumo, `meta` (via `propsCartao`), aviso de 6 meses e frase de leitura intactos.
- Nenhum cálculo mudou: o diff não toca `useMetrica`, DTO, biblioteca de métricas nem a ordem F4 (vem da biblioteca). É só apresentação; regras invioláveis e ADRs respeitados (nada mistura fontes, nada por pessoa).

## Testes (2 workers, carga de 1 minuto abaixo de 4 em toda rodada)

- `ramos.test.tsx` e `semanal.test.tsx` na worktree: 2 arquivos, 39 de 39 verdes.
- E2e `b12-fluxo.spec.ts` (OP-14) não rodado aqui (fica para o CI e o QA).

## Mutantes (cópia por `git archive HEAD` em pasta própria de `mktemp -d`, nunca na worktree)

- M1 `CartaoO4.tsx:21` `useState(true)` → `useState(false)` · espera: falha · obtido: falhou (`toBeChecked`, ramos.test.tsx:203). Morto.
- M2 `CartaoO7.tsx` inteiro de volta à base (pequenos múltiplos) · espera: falha · obtido: falhou (`(escala própria)` encontrado). Morto.
- M3 `CartaoO7.tsx:31` `?.[lado]` → `?.entrada` (a barra de saída desenha a entrada) · espera: falha · obtido: 2 passaram. **Sobreviveu.**
- M4 `CartaoO7.tsx:29` `emAndamento: ordenado.some(...)` → `false` · espera: falha · obtido: 2 passaram no unitário. Sobreviveu no unitário; o OP-14 do e2e afirma `/em andamento/i` no cartão e pode matá-lo, não rodado aqui.

## Achados

- A1 (bloqueante) web/src/features/operacional/semanal.test.tsx:111 · O teste não afirma valor de entrada nem de saída: o M3 (a saída desenha a entrada) passa verde (S1). Afirmar, em Ver como tabela, o número de saída de um tipo num mês em que difere da entrada.
- A2 (recomendado) web/src/features/operacional/semanal.test.tsx:92 · O nome do teste ainda diz "um múltiplo por tipo com escala própria", o contrário do que ele agora afirma. Sugestão: renomear para "um gráfico só, empilhado por tipo".
- A3 (recomendado) web/src/features/operacional/semanal.test.tsx:111 · M4 sobrevive no unitário. Sugestão: afirmar "(em andamento)" no rótulo do mês corrente na tabela do gráfico (entrada e saída), sem depender só do e2e.
- A4 (recomendado) web/src/features/operacional/components/CartaoO7.tsx:81 · Com 6 meses ou mais, o eixo X tem 12+ rótulos longos ("nov/2026 saída (em andamento)") num cartão de meia largura em `xl`; a leitura do eixo é da revisão de UX (E5.4), registrada aqui só para não se perder.

## Sondas

- S1 · `CartaoO7.tsx:31` com `?.entrada` no lugar de `?.[lado]`, `vitest run semanal.test.tsx -t O7` · espera: falha · obtido: 2 passed

## Volta

Corrigir A1 (e, no mesmo commit, A2 e A3 se couber). Na volta, reviso só o delta e rodo de novo o M3 e o M4.

## Revalidação (head 00baf61d)

Delta lido por `forge-check parecer delta`: intervalo `442e20cb..00baf61d`, 3 arquivos no domínio (`Barras.tsx` +47 −3, `CartaoO7.tsx` +5, `semanal.test.tsx` +17). Nada fora dele. O item segue dentro do teto H1 (cerca de 80 linhas de código no total).

- A1 resolvido: `semanal.test.tsx:120-122` lê as células da tabela do gráfico (ago entrada `3,3`, ago saída `2,2`, out saída `0,0`). M3 (`?.[lado]` → `?.entrada`) rodado de novo numa cópia `git archive 00baf61d` em pasta de `mktemp -d`: falhou em `semanal.test.tsx:121` (`expected ['3','3'] to deeply equal ['2','2']`). Morto.
- `Barras.tsx`: o campo `eixo?` em `CategoriaBarra` é opcional; sem categoria com `eixo`, o `XAxis` recebe as mesmas props de antes (`EIXO.tick`, `preserveStartEnd`, `minTickGap` 8), então os outros gráficos não mudam. A chave do mapa (`rotulo` mais ` (em andamento)`) segue a mesma regra do `__rotulo` (`Barras.tsx:259`). O `<title>` no tick guarda o rótulo completo; a tabela equivalente segue com o rótulo completo.
- `CartaoO7.tsx`: E e S em cada barra, mês só sob a barra de entrada, frase fixa acima do gráfico (afirmada no teste). Responde ao A4; a leitura visual do eixo segue com a revisão de UX.
- Nenhum cálculo tocado; regras invioláveis e ADRs respeitados.
- Testes na worktree (2 workers, carga de 1 minuto abaixo de 4): `semanal.test.tsx` e `ramos.test.tsx`, 39 de 39 verdes. Suíte inteira e e2e ficam para o CI do PR; este parecer não afirma CI verde.
- M4 (`emAndamento` → `false`) rodado de novo: 2 passaram, ainda sobrevive no unitário (A3, recomendado, não tratado nesta volta).

### Achados da revalidação

- A5 (recomendado) web/src/components/charts/Barras.tsx:190 · `RotuloCurto` não tem teste: se a chave do mapa `eixoCurto` deixar de coincidir com o `__rotulo`, o eixo volta em silêncio ao rótulo longo. Sugestão: teste do `Barras` com `eixo` que confira o `<title>` e o texto curto do tick, ou afirmação no e2e do O7.
- A2 e A3 seguem recomendados e viram cartão depois do merge.

## Revalidação (head 1747052c)

Delta lido por `forge-check parecer delta`: `revalida: sim`, porque `web/src/components/charts/Barras.tsx` mudou depois do parecer (head `00baf61d`). O intervalo `00baf61d..1747052c` tem um único commit de produção, `1d558d1c` (`Barras.tsx` +25 −3, o conserto do bug K-589-2 do QA). Os outros são de teste (`app.test.tsx`, `barras-eixo-curto.test.tsx` novo e `ramos.test.tsx` +23) ou de docs. De `5119bb15` a `1747052c` só mudam esses dois arquivos de teste. No diff não há `as any`, `@ts-`, nem comentário `istanbul`, `c8` ou `v8 ignore`. O item segue dentro do teto H1 (cerca de 105 linhas de código no total).

- `Barras.tsx` (1d558d1c): `estreito` é opcional e só existe no `RotuloCurto`, que só entra quando há categoria com `eixo`. Os outros gráficos não mudam. A regra é: com menos de 36 px por barra, o mês perde o ano (`split('/')[0]`). O ano continua no `<title>`, no tooltip e na tabela. Antes de medir (`larguraGrafico` indefinida), o mês fica com o ano.
- `barras-eixo-curto.test.tsx` cobre os três ramos (com espaço, estreito, antes de medir) e a categoria sem `eixo`, o que resolve o A5. Está tipado com `CategoriaBarra` e sem escape de tipo.
- `ramos.test.tsx` (O7, tipo sem o mês) cobre o caso em que um tipo não tem o mês: ele entra vazio na tabela e não quebra os outros tipos.
- `app.test.tsx`: as afirmações acompanham o O4, que agora abre empilhado (coluna por tipo, sem "Itens concluídos").
- Testes na worktree, 2 workers, carga de 1 minuto de 0,15 antes da rodada: `barras-eixo-curto.test.tsx` e `ramos.test.tsx`, 2 arquivos, 21 de 21 verdes. A suíte inteira e o e2e ficam para o CI do PR. Este parecer não afirma CI verde.

### Mutantes (cópia por `git archive 1747052c` em pasta própria de `mktemp -d`, apagada depois)

- M5 `Barras.tsx:215` `estreito ? eixo.mes.split('/')[0] : eixo.mes` → `eixo.mes` · espera: falha · obtido: falhou ("com barras estreitas", `expected [...] to include 'jan'`). Morto.
- M6 `Barras.tsx:506` `larguraGrafico !== undefined &&` → `true &&` · espera: falha · obtido: 4 passaram. É equivalente: com `larguraGrafico` indefinida, `undefined / n` dá `NaN`, e `NaN < 36` já é falso. A guarda existe só para ficar clara e não muda o comportamento.

### Achados da revalidação

- Nenhum bloqueante. A5 resolvido. A2 e A3 seguem recomendados e viram cartão depois do merge.
