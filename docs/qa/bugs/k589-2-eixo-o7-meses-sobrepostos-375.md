# K-589-2 - Eixo do O7: meses sobrepostos e o último cortado a 375 px

- Status: fechado no head 1d558d1c (medição a 375 e 1280 px: 0 sobreposição, 0 fora do SVG)
- Severidade: média
- Responsável sugerido: react-frontend
- Ambiente: feature/113-o4-o7-tipos, 00baf61d, Chromium 375x900, build mock

## Passos para reproduzir

1. Abrir `/operacional?cadencia=semanal` a 375 px de largura.
2. Rolar até o O7, gráfico "Entrada e saída por mês, empilhadas por tipo" (6 meses, 12 barras).

## Resultado esperado

Eixo com E e S em cada barra e o mês uma vez, sem sobreposição (brief E5.7).

## Resultado obtido

E e S aparecem nas 12 barras, mas os 6 rótulos de mês (cerca de 40 px de largura, `start` em x-4) se sobrepõem aos vizinhos (5 pares: mai~jun, jun~jul, jul~ago, ago~set, set~out) e "out/2026" passa 6 px da borda direita do SVG e 11 px do rodapé (cortado). O gráfico tem 309 px de largura para 12 barras. A 1280 px: 0 sobreposição, tudo dentro.

## Evidência

Medição por getBoundingClientRect dos nós de texto da letra e dos tspans de mês; captura do SVG a 375 px com os rótulos encavalados ("mai/2026jun/2026..."). A informação segue na tabela equivalente; o defeito é de leitura do eixo.
