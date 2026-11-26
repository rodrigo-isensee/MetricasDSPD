---
pedido: 113-como-ler-para-leigos
---

# Revisão de UX: cartão sozinho ocupa a linha (E18.266)

Revisor: ux-designer. Head revisado: fe064595 (branch `fix/113-grade-sem-vazios`, worktree `front-113-grade`). Tudo `lido` (código: `useGradeSemVazios.ts`, `tokens.css:244-249`, `CartaoMetrica.tsx:162-170,245-249`, `CartaoO4.tsx`, gráficos em `components/charts`); nada renderizado, medido nem executado (sem shell). Larguras em pixels são estimativas.

## Veredito

A regra está certa para o pedido do dono (sem espaço em branco) e a leitura dos painéis continua boa. Dois cuidados, ambos recomendados, nenhum bloqueante.

## O que está bom

- Cartão de meia coluna sozinho passa a `1 / -1` só a partir de 1024 px (`tokens.css:245`); no celular nada muda. Ordem de leitura e de Tab preservada (sem reordenar, sem masonry).
- No modo gráfico o cartão não alarga por conta própria (a largura vem só de tabela longa, `CartaoMetrica.tsx:170`); só alarga quando fica sozinho na linha. Alternar gráfico/tabela atualiza o par via `data-largo` observado, sem piscar (`useLayoutEffect` e `MutationObserver`).
- Ao redimensionar, o atributo é removido antes de ler o estilo calculado (`useGradeSemVazios.ts:25`), então o cartão promovido não é lido como largo por engano.
- Sem animação nova (2.3.3), sem mudança de foco, nome ou alvo (2.4.7, 4.1.2, 2.5.8).

## Gráfico esticado demais?

- Os gráficos usam `ResponsiveContainer` com altura fixa e largura de 100% (`Barras.tsx:559`, `SerieLinhas.tsx:167`, `GraficoMensal.tsx:103`). Em O4 (barras por semana, janela de 12 semanas) a linha toda a 1280 px dá cerca de 1.100 px de largura por 12 grupos: barras largas e baixas. Ainda legível, mas a razão largura/altura passa de 5:1 e a comparação de alturas entre semanas perde nitidez. Fica pior com "Empilhar por tipo" desligado (uma só barra por semana).
- T5 e E4 não foram lidos a fundo; o risco é o mesmo se forem gráficos de poucos pontos.

## Tabela curta muito larga?

- Tabela de poucas colunas e poucas linhas numa linha inteira deixa cerca de 60% da largura vazia dentro do cartão: o "buraco" muda de lugar (da grade para dentro do cartão), mas some o corte seco entre cartões, que era o que o dono quis resolver. Aceitável; para o leigo é melhor que a meia linha em branco.
- Colunas muito afastadas dificultam seguir a linha com o olho (rótulo à esquerda, número a 900 px de distância). Uma largura máxima de leitura e as linhas zebradas ou realce ao passar o mouse resolvem sem mexer na grade.

## Achados

- A1 (recomendado) web/src/components/ui/useGradeSemVazios.ts:28 · o cartão promovido herda altura fixa e largura 100%: gráfico de barras vira faixa larga e baixa (O4, T5, E4). Aumente a altura do corpo do gráfico quando `data-par-largo` (ex.: 1,25x) ou limite a largura útil do gráfico; confirme no olho os três.
- A2 (recomendado) web/src/styles/tokens.css:246 · tabela curta em linha inteira separa rótulo e valor por centenas de pixels. Limite a largura da própria tabela (max-w em torno de 48rem, alinhada à esquerda) dentro do cartão promovido, ou realce a linha sob o cursor e o foco.

## Acessibilidade (WCAG 2.2 AA, todos `lido`)

- 1.4.10 Reflow e 1.4.4: sem rolagem nova em duas dimensões; a promoção é só a partir de 1024 px. Atende.
- 1.3.2 Sequência com significado: ordem do DOM preservada. Atende.
- Contraste e leitor de tela seguem `lido`; o QA mede com `@axe`.

## Heurísticas

Design minimalista (sem faixa vazia: certo), consistência (A1, A2: proporções entre painéis), visibilidade do status (inalterada).

## Prova

PQ-1: a worktree e `useGradeSemVazios.ts` existem (arquivo lido). PQ-2 (`forge-check docs`): quem roda é o Jarvis. Sem PR: a suíte inteira fica com o CI; este parecer não afirma CI verde.
