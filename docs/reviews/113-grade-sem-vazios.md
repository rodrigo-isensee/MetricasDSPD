---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-grade-sem-vazios
commit: fe0645958e182a2d59acda10dab0eaac2af9b06f
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Code review: grade sem espaços em branco (K-625, E18.103; revalidações E18.127 e E18.264)

Head revisado: `fe06459` do repositório do front (`fix(web): cartao sozinho na linha ocupa a linha toda; meia coluna pela largura real (113, grade, volta 2)`), sobre `4fb4a89` (volta 1), `3a08894` (1.ª rodada) e `9680140` (develop do front). O `Revisar-sha` do brief (`90ae659`) é do repositório principal e não existe aqui; o `commit` acima é o head revisado na branch do front.

Tamanho do item (fora testes e documentação): cerca de 132 linhas líquidas até `4fb4a89` mais 14 nesta volta (`useGradeSemVazios.ts` +28 −20, `SecaoPainel.tsx` +10 −2, `GraficoBase.tsx` +1 −3), cerca de 146, abaixo do teto H1 de 150; um comportamento só.

## Revalidação (volta 2, fe06459)

Delta lido: `forge-check parecer delta docs/reviews/113-grade-sem-vazios.md`, intervalo `4fb4a89..fe06459`. O merge `661d3d3` traz a `develop` do front (`7fe0047`, que está em `gitlab-front/develop`): K-605 L4 e K-643, com pareceres próprios (`docs/reviews/113-k605-l4.md`, `docs/reviews/k643-comp01-estrategico.md`), fora deste item. O delta do item é o commit `fe06459`: `useGradeSemVazios.ts`, `SecaoPainel.tsx`, `GraficoBase.tsx`, o e2e do K-625 e dois testes.

Conferido contra a decisão do time sobre a ordem do dono: a meia coluna que fica sozinha na linha (O4, T5, E4, corrida ímpar) ocupa a linha toda, e o modo gráfico não alarga o cartão.

- **A7 (grade solta do `SecaoPainel`): resolvido.** A grade sem título usa o mesmo gancho e a mesma classe `grade-sem-vazios` da `Secao` (`SecaoPainel.tsx:24-25`, `:47`). O gatilho da S3 (O1 largo no modo gráfico) saiu junto com a marcação do `GraficoBase`; o que resta é BLOQUEADOS com mais de 10 itens ou O1 em "Ver como tabela", que o gancho agora cobre.
- **A8 (meia coluna responsiva): resolvido.** `ehMeiaColuna` (`useGradeSemVazios.ts:4-8`) lê a largura real (`gridColumnEnd === 'span 6'`) e, sem layout, cai nas classes `lg:` e `xl:col-span-6`; o `resize` refaz os pares quando a janela cruza um ponto de quebra. O e2e novo mede o Backlog (O10, O7) a 1280 px: verde.
- **A9 (pares por índice fixo): resolvido.** O laço simula a linha: duas meias colunas fecham um par, e um largo ou um `col-span-12` corta a linha e promove a meia coluna pendente (`:31-39`). Os testes cobrem [largo, B, C], [A, largo, C], [largo, B, 12], [largo, B, C, D], a corrida ímpar, a par e a meia coluna única (`grade-par-largo.test.tsx:136-237`).
- **A10 (testes): resolvido.** O mutante do `else fecha()` da volta passada (hoje, o `sozinho()` dentro do laço) morre (M3), e o cartão no modo gráfico tem teste próprio (`grafico-cartao-meia-coluna.test.tsx`: meia coluna no gráfico, largura toda só com a tabela longa visível).
- **A11 (número ímpar): resolvido no código** pela decisão do time: a última meia coluna de uma corrida ímpar e a meia coluna única sobem à linha toda (`grade-par-largo.test.tsx:210`, `:216`). O e2e cobre só o Operacional; Tático e Estratégico ficam com o teste de unidade.
- **`GraficoBase`:** sai `useMarcarCartaoLargo` no modo gráfico, como a decisão manda; o efeito colateral do A6 (gráficos largos no modo gráfico) some.
- **Novo no delta, `tudoOculto`:** o gancho roda em `useLayoutEffect` com dependência só no `ref`, e o `SecaoPainel` devolve `null` quando todos os cartões do painel estão ocultos, sem desmontar. Ao mostrar de novo, a `div` nasce nova e o gancho não a observa (sonda S7). Gatilho raro (ocultar o painel inteiro e voltar) e some ao recarregar: recomendado (A12).
- Classe sem recorrência registrada neste pedido; nenhuma linha `AR-` nova.

## Verificadores rodados

- vitest, 1 worker, numa cópia por `git archive fe06459` em pasta própria (`mktemp -d`): base de mutantes `components/ui`, `components/charts`, `features/apontamento/grade-sem-vazios.test.tsx` e `features/preferencias`: 32 arquivos, 471 testes verdes.
- Mutantes na mesma cópia, um por linha de guarda mudada:
  - M1 `useGradeSemVazios.ts:6` `if (fim && fim !== 'auto')` trocado por `if (false)`: **sobrevive** (471 de 471). O jsdom não aplica as classes do Tailwind, e o e2e só roda a 1280 px, onde as classes dizem o mesmo que a largura real; a diferença está entre 1024 e 1279 px (A13).
  - M2 `:7` sem `|| xl:col-span-6`: morto (1 falha).
  - M3 `:28` `if (pendente)` trocado por `if (false)`: morto (8 falhas).
  - M4 `:32` sem `!f.hasAttribute('data-largo') &&`: sobrevive, equivalente: o cartão largo tem `gridColumn: 1 / -1` em linha, e `ehMeiaColuna` já o recusa pela largura real.
  - M5 `:33` `if (pendente) pendente = null` trocado por `if (false)`: morto (3 falhas).
  - M6 `:39` sem o `sozinho()` final: morto (5 falhas).
  - M7 `SecaoPainel.tsx:25` sem `useGradeSemVazios(grade)`: **sobrevive** ao vitest e ao e2e do K-625 (8 de 8 verdes no build do mutante), porque no mock o topo do Operacional (O2, BLOQUEADOS, O1) não tem cartão largo no modo gráfico (A13).
  - M8 `useGradeSemVazios.ts:46` sem o `resize`: **sobrevive** (471 de 471) (A13).
- e2e, 1 worker, chromium, build mock da cópia: `grade-sem-vazios-k625.spec.ts`, 8 de 8 verdes no head (Apontamento a 375 e 1280 px; Operacional diário e semanal a 1280 px).
- CI: o remoto da branch é GitLab (`gitlab-front`), sem pipeline; este parecer não afirma CI verde e a suíte inteira fica para o pipeline do merge request, quando houver.

## Achados

- A12 (recomendado) web/src/features/preferencias/SecaoPainel.tsx:25 · Com o painel inteiro oculto o SecaoPainel devolve null sem desmontar; ao mostrar de novo, a div nova fica sem o gancho (deps só [grade]) e o vizinho do largo volta a ficar só até recarregar (S7). Use ref de callback ou o tudoOculto nas dependências.
- A13 (recomendado) e2e/tests/grade-sem-vazios-k625.spec.ts:123 · Sobrevivem M1 (largura real, useGradeSemVazios.ts:6), M7 (gancho no SecaoPainel) e M8 (resize): falta e2e com O1 em "Ver como tabela" no topo do Operacional diário e com a janela entre 1024 e 1279 px.
- A14 (recomendado) web/src/components/ui/MarcadorOculto.tsx:29 · O marcador de cartão oculto herda lg:col-span-6 e conta como meia coluna: ao lado de um cartão alto, a vaga abaixo do marcador de 40 px fica em branco. Pré-existente; o UX decide se o marcador sobe à linha toda.

## Sondas

- S7 · vitest em cópia de fe06459: `SecaoPainel` sem título com [A meia coluna, B `data-largo`], `tudoOculto` vai a true e volta a false · espera: A com `data-par-largo` antes e depois · obtido: antes true, depois false

## Parecer

**Aprovado.** A volta 2 resolve os dois bloqueantes (A7 e A8) e os recomendados que cabiam no mesmo gancho (A9, A10, e A11 pela decisão do time); os testes de unidade cobrem o fluxo da linha, e os mutantes das guardas novas morrem, salvo os da largura real, do `resize` e do gancho no `SecaoPainel` (A13). A12, A13 e A14 viram cartões depois do merge. Sem pipeline, a aprovação não afirma CI verde.
