# Pedido 113, E13.4: revisão de UX das cores sólidas (K-595)

Escopo: barras empilhadas por categoria só com cor sólida (E13.1). Arquivos lidos: `web/src/styles/tokens.css`, `web/src/components/charts/tema.ts`, `Barras.tsx`, `Legenda.tsx`. Todos os itens de acessibilidade abaixo são `lido` (pelo código); não houve medição com ferramenta (simulador de daltonismo, axe). A simulação de daltonismo é estimativa por matiz e luminância, não medida; o QA mede.

## Veredito

Aprovado com ressalvas. A decisão de tirar a textura está bem aplicada (`Barras.tsx` força `liso` quando `empilha`; legenda e tabela acompanham). Há 1 achado alto e 3 médios.

## Achados

### A1 (alto, lido) Segmentos vizinhos sem separador: a cor é o único limite

`Barras.tsx` (Bar e Cell): `stroke={corSerie(cor)}`, a mesma cor do preenchimento. Sem textura e sem borda contrastante, dois segmentos encostados só se distinguem pela cor, o que falha para quem tem daltonismo (WCAG 1.4.1 e 1.4.11).
Correção: no modo empilhado, borda de 1 a 2 px na cor da superfície (`var(--superficie)`) em cada segmento, para abrir uma linha entre vizinhos. Em barra não empilhada, manter como está.

### A2 (médio, lido) Pares de cores que se aproximam para daltonismo comum (deuteranopia e protanopia)

Tema claro, estimativa por matiz e luminância:

- Distintas entre si (paleta Okabe-Ito): 1 azul, 2 vermelhão, 3 verde-azulado, 6 rosa. Pares 1-2, 2-3, 3-6 são seguros.
- Risco: 5 âmbar `#b87a00`, 8 marrom `#8c564b` e 10 oliva `#5f7f1f` tendem a virar tons de amarelo-marrom, e 2 vermelhão também entra nesse grupo. Também 1 azul `#0072b2` e 9 turquesa `#00829a` (azuis próximos) e 4 roxo `#7b3fa0` com 1 azul (roxo vira azul).
- Tema escuro: 2 `#ff9a5c`, 5 `#e0b040` e 8 `#c98b5a` formam o mesmo agrupamento quente; 3 `#3ccb9b` e 10 `#a3d65c` ficam próximas.
  Na ordem de `marcaDoTipo` (1,2,3,4,5,6,8,9,10) os vizinhos diretos são razoáveis (o par 9-10, turquesa e oliva, depende de luminância e fica para a medição). Os pares frágeis são os não vizinhos (5/8/10, 1/9), que só se resolvem pela legenda. Com A1 resolvido, o risco cai para médio.
  Correção sugerida: o QA medir os 10 pares com simulador (deuteranopia, protanopia, tritanopia); para ordens de empilhamento com mais de 6 categorias, não colocar 5, 8 e 10 lado a lado; se algum par medir diferença insuficiente, trocar a 8 por um tom de luminância bem diferente (mais claro ou mais escuro).

### A3 (médio, lido) A ordem das cores não segue a ordem das categorias

A paleta é categórica (matizes diferentes), não ordenada. Para prioridade, `corNaPosicao` entrega P1 azul, P2 laranja, P3 verde, P4 roxo, P5 âmbar: nada indica "P1 mais forte que P5". A ordem fica só na posição do segmento e na legenda. Para categorias nominais (tipo de demanda, sistema) isso é o certo; para categorias ordinais (prioridade) induz a ler azul como "menos grave".
Correção: decisão do dono (R-DECISAO). Recomendação: manter a paleta categórica (o pedido quer cores distintas e comparar P1 com P2 por matiz é mais legível que por tom), garantir que a legenda e a tabela sigam a ordem P1 a P5 e que o empilhamento comece pela P1. Alternativa: rampa de um matiz, do mais escuro (P1) ao mais claro (P5); mais fiel à ordem, mas 5 degraus de um matiz se confundem e voltariam a exigir textura.

### A4 (médio, lido) `corNaPosicao` cicla de 1 a 6

`tema.ts`: com 7 ou mais séries sem cor informada, a 7ª repete a 1ª. Antes a textura (`PADROES`) desfazia a repetição; agora, sólida e empilhada, duas categorias ficam idênticas. Hoje o risco é do `Histograma` empilhado com mais de 6 classes e de qualquer série nova sem `cor`.
Correção: no modo empilhado com mais de 6 séries, usar as cores 1 a 6 e 8 a 10 (como `marcaDoTipo`), ou exigir `cor` explícita; passar o limite a um teste.

### A5 (baixo, lido) Resquício de textura no "em andamento"

`Barras.tsx`: `Cell` usa `preenchimento('listras', ...)` para o período em andamento, inclusive em barras empilhadas, e a legenda tem a amostra listrada. Isso é uma exceção deliberada (D9) e não é categoria, mas contraria "sem textura". Confirmar com o dono; se quiser sólido, trocar por a cor da série com 40% de opacidade e rótulo "(em andamento)", que já existe no eixo e na tabela.

## O que está bom

- Legenda (`Legenda.tsx`): amostra sólida com o nome ao lado; basta sem textura. Mesma ordem das séries no gráfico (lido).
- Tabela equivalente: traz categoria, série e valor com unidade; é o canal alternativo completo (lido).
- Contraste dos segmentos contra o fundo claro: `#cc79a7` ~3,1:1 e `#b87a00` ~3,6:1 (cálculo manual pela fórmula WCAG, lido); passam 3:1 de elemento gráfico, a 6 com folga mínima. O tema escuro não foi calculado.
- Nenhum texto depende só da cor: valores e nomes ficam no tooltip, na legenda e na tabela.

## Revalidação (E13.8, 2026-11-23, head 0068d2bd segundo o brief; só leitura, tudo `lido`)

- A1 FEITO. `Barras.tsx` linhas 588-589 (Bar) e 604-605 (Cell): quando `empilha`, `stroke='var(--superficie)'` e `strokeWidth=2`; fora do empilhado mantém a cor da série. Cobre WCAG 1.4.1 e 1.4.11 como o parecer pedia. Fechado.
- A4 FEITO. `tema.ts` linhas 9-13: `CORES_POR_POSICAO = [1,2,3,4,5,6,8,9,10]`; `corNaPosicao(n)` usa `n % 9`, então a primeira repetição é a 10ª série (a 7 fica reservada ao "Outros"). Histograma, SerieLinhas, AreaEmpilhada e Barras usam a mesma função. As 10 variáveis `--serie-1..10` existem nos temas claro e escuro (`tokens.css`). Fechado. Observação: o teste do limite pedido no A4 não foi conferido aqui (fora do escopo de leitura); o QA confirma.
- P1 a P5 seguem distintas na ordem: posições 0 a 4 dão as cores 1 azul, 2 vermelhão, 3 verde-azulado, 4 roxo, 5 âmbar (claro: `#0072b2`, `#d55e00`, `#009e73`, `#7b3fa0`, `#b87a00`), sem repetição. Vizinhos diretos 1-2, 2-3 e 3-4 estão no grupo seguro; 4-5 é roxo e âmbar, luminâncias diferentes. Não alterado.
- Pendentes, sem mudança: A3 (cor categórica para prioridade ordinal) segue como decisão do dono, pergunta 9; recomendação mantida: paleta categórica com legenda e tabela em P1 a P5. A2 segue para a medição do QA (simulador). A5 (listras no "em andamento") segue para o dono.
- Limite desta revalidação: sem Bash, não confirmei o head da worktree; li os arquivos como estavam em disco.

## Resumo para o dono

Pode seguir com a cor sólida. A1 e A4 estão feitos (revalidados em E13.8). Antes de mesclar: a medição do QA (A2). A3 e A5 pedem uma decisão sua (pergunta 9 para a A3).
