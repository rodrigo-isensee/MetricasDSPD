# Revisão de UX: K-604, dica com o total nas barras empilhadas (E17.4)

Revisado: `web/src/components/charts/TooltipTema.tsx`, `Barras.tsx` e `barras-total.test.tsx` na worktree `front-113-dica` (head 3a764f7a, só leitura). Contra: a correção do dono (ORDEM DO DONO de 2026-11-23 21:36) e o critério 5 de `113-revisao-graficos.md`. Todos os itens abaixo são `lido` (pelo código); nada foi `medido`: não rodei navegador, leitor de tela nem axe (sem terminal nesta rodada; o QA mede).

## Revalidação (E17.9, head 81f219ed, só leitura, tudo `lido`)

- A1 feito: `somaTotal` virou opt-in (padrão `false`, `Barras.tsx:106,233`); o T1 não o passa (nenhum `somaTotal` em CartaoT1; passam só O1, O4 por tipo, O7, O12, O15, O18, S3, O19 e histogramas empilhados, todos contagem ou duração somável). Resta só a pergunta de regra ao dono: qual número do T1 vale na dica (hoje a dica do T1 fica sem total).
- A2 feito: com total, o cabeçalho sai e o total é a única linha em negrito (`TooltipTema.tsx:45-52`); sem total, o cabeçalho continua.
- M1 feito: amostra de cor `aria-hidden` de 12 px e unidade após o valor por tipo (`TooltipTema.tsx:61-79`, `Barras.tsx:579-585`).
- B4 resolvido em parte: o JSDoc de `TooltipTema` está em ordem e com `nota` documentada.
- Seguem abertos, viram cartão (não bloqueiam): M2, M3, B1 (`Barras.tsx:308` ainda usa a unidade fixa no plural: "1 cards"), B2, B3, B5.
- Nada `medido`: sem terminal nesta rodada; QA mede leitor de tela, Esc, toque a 320 px e `@axe`.

## Veredito (da rodada anterior; A1, A2 e M1 agora resolvidos, ver acima)

Cumpre o essencial da correção do dono: total da coluna antes dos tipos, mês em andamento dito no total, ordem da legenda, rótulo acessível por barra e coluna Total na tabela. Sem crítico. Dois pontos altos (A1, A2) e o resto recomendado.

## O que está bom (lido)

- Total com unidade em palavras e mês em andamento dito: "out/2026 - Entrada: 5 cards (em andamento, ainda pode mudar)" (`Barras.tsx:301-302`). Cumpre "indicar no total que o mês está em andamento".
- Ordem das linhas = ordem de `cfg` = ordem da legenda (`Barras.tsx:287-295`, `607-651`); cores continuam as da série (`corNaPosicao`, sólidas no empilhado).
- Só empilhado de contagem: agrupado, percentual e `unidade="%"` ficam de fora (`Barras.tsx:298`). Série toda nula não ganha total (`semValor`).
- Leitor de tela: cada segmento tem `role="img"` e `aria-label` "total. série: valor unidade"; a tabela equivalente ganha coluna "Total (unidade)" e linha "Total" no agrupado (`Barras.tsx:324-326`, `385-387`).
- Teclado: `Barras` não desliga `accessibilityLayer` (só a `Dispersao` desliga, `Dispersao.tsx:182`); no recharts 3 isso deixa o gráfico focável e setas abrem a dica no mesmo componente. Toque: a dica do recharts abre ao tocar na coluna.
- Sem `role="status"` na dica, de propósito (não falar a cada passagem do ponteiro); a alternativa é a tabela. Texto `text-xs` em `text-texto` sobre `bg-superficie`, tokens do tema (contraste `lido`, sem medição).

## Achados

### A1. Alto: total que soma medianas no T1 (lido)

`CartaoT1.tsx:65-87`: barra empilhada horizontal em dias úteis com a mediana de cada bloco (fila, espera, execução, homologação). Com a mudança, a dica e a coluna Total passam a dizer "Alta (P85 do total: 18): 14 dias úteis", que é a soma das medianas dos blocos. Soma de medianas não é a mediana do lead time, e o rótulo da própria barra cita outro número ("P85 do total"). O leigo lê o "total" como o lead time. Fere a regra de que tempo e percentil vêm só da biblioteca compartilhada (nenhum cálculo próprio) e o critério 5 ("em gráfico sem soma, a primeira linha é o número principal").
Correção: não passar o T1 pelo total (propriedade `semTotal` em `Barras`, ou a soma só quando a série declara `somavel`); no T1 a primeira linha da dica é o número que a frase usa, vindo do back (mediana do total), com a unidade. Pergunta de regra para o dono/arquiteto: qual número do T1 vale como "total" na dica. Não decidir por inferência.

### A2. Alto: a dica repete o rótulo e o total não é a primeira linha (lido)

`TooltipTema.tsx:28-35`: primeiro vem o cabeçalho em negrito ("set/2026 - Entrada") e depois o total em negrito ("set/2026 - Entrada: 132 cards"). O dono pediu o total primeiro; hoje são duas linhas em negrito quase iguais, e no mês em andamento o cabeçalho diz "(em andamento)" e o total repete "(em andamento, ainda pode mudar)".
Correção: com total, a primeira e única linha em negrito é o total; o cabeçalho sai (o rótulo já está dentro do texto do total). Sem total, o cabeçalho continua. Assim o leigo lê uma frase só e o leitor de tela, quando a dica for lida, não ouve o rótulo duas vezes.

### M1. Médio: linhas por tipo sem unidade e sem amostra de cor (lido)

`TooltipTema.tsx:44-52`: "Melhoria: 100". O critério 5 pede amostra de cor, nome e valor com unidade. O dono disse "como já é hoje" para os tipos, então não bloqueia; mas "Melhoria: 100" sem unidade é o achado B1 do relatório de gráficos (leigo não sabe se é item, dia ou chamado) e, sem a cor, a ligação com a legenda depende só do nome (a cor nunca deveria ser o único canal, mas a amostra ajuda quem lê rápido). Recomendado: quadrado de 12 px com a cor da série (`p.color`, já chega no payload) antes do nome, e a unidade em palavras após o valor. Decorativo: `aria-hidden`.

### M2. Médio: segmentos com `role="img"` repetem o total, sem foco por segmento (lido)

`Barras.tsx:633-638`. Em 12 meses com 5 tipos, o leitor de tela encontra 60 imagens, cada uma repetindo o total. Também não são focáveis: quem usa teclado depende da camada de acessibilidade do recharts (setas entre colunas), e a leitura do segmento só existe para varredura do leitor de tela. Recomendado: confirmar com leitor de tela real (NVDA ou VoiceOver) que a dica ou a camada anuncia o total ao navegar com setas, e manter a tabela equivalente como caminho principal (já existe). Se o ruído incomodar, o rótulo da primeira série leva o total e as demais só "série: valor unidade".

### M3. Médio: dica no toque sem forma de dispensar (lido)

A dica aparece ao tocar na coluna e some ao tocar fora; não há botão de fechar nem Esc documentado (WCAG 1.4.13: dispensável, passável, persistente). O recharts fecha a dica com Esc quando a camada de acessibilidade está ativa, mas nada no código garante isso. Recomendado: teste manual de Esc e de toque fora, e alvo de toque das colunas estreitas (12 meses em 320 px dão cerca de 20 px por coluna, abaixo de 24 px da WCAG 2.2 SC 2.5.8) com a tabela como alternativa.

### B1. Baixo: plural de "1 cards" (lido)

`Barras.tsx:302`: unidade fixa no plural. "1 cards", "1 itens", "1 dias úteis". Recomendado: usar o `plural` já existente quando o total for 1 (ou "cards: 1").

### B2. Baixo: unidade genérica "itens" em S3 e O12 (lido)

`CartaoS3.tsx:69` usa "chamados" (bom); onde o cartão não passa `unidade`, o padrão `itens` aparece no total e pode destoar da frase (ex.: chamados). Conferir os cartões sem `unidade` explícita (O15 usa "bugs", O12 "acordos": bons). Recomendado: lista de conferência no QA.

### B3. Baixo: O19, série única com null (lido)

`operacionais.tsx:162-191`: com "Não classificado" em série separada e `null` na outra, o total repete o valor da única linha ("Motivo · 3 bloqueios: 12 dias úteis" e "Dias úteis bloqueados: 12"). Correto, só redundante. Pode ficar.

### B4. Baixo: comentário do componente (lido)

`TooltipTema.tsx:14-16`: dois blocos JSDoc seguidos; o "Frase extra sob os valores" ficou solto e `nota` ficou sem doc. Arrumar a ordem.

### B5. Baixo: `aria-label` diz 0 para valor nulo (lido)

`Barras.tsx:636`: `?? 0` em segmento sem valor ("Incidente: 0 cards" onde não há dado). O segmento nulo provavelmente não desenha, mas se desenhar o rótulo afirma zero. Preferir "sem dado".

## Recomendado (lista curta, em ordem)

1. A1 (decisão de regra com o dono/arquiteto antes de mexer) e A2.
2. M1 (cor e unidade nas linhas), M3 (Esc e toque).
3. M2 (conferir com leitor de tela), B1 a B5.

## Para o QA medir

- Leitor de tela e teclado em um empilhado de 12 meses com mês em andamento (O7, O1): total anunciado ao navegar por setas, Esc fecha a dica.
- Toque a 320 px: tocar numa coluna do O7 abre a dica, tocar fora fecha.
- `@axe` na página do O7 e do T1; contraste da dica em tema claro e escuro.
