# K537-1 - a vaga de 6,25 rem abre uma linha extra de botões no cabeçalho, também a 1280 px

- Severidade: baixa
- Status: resolvido no head 7d8de36 (selo sobreposto à borda, sem vaga; 12 casos e2e "sem vaga" e sonda de recarga passam)
- Responsável sugerido: react-frontend (com decisão do ux-designer)
- Ambiente: branch fix/112-k537-k539-selo-preferencias, head 3ac327a, chromium, build `VITE_FONTE=mock`

## Passos para reproduzir

1. Abrir `/operacional?cadencia=semanal` a 1280 px (ou `/estrategico` a 375 px), sem filtro nem atualização.
2. Medir a altura de `header` de cada `metrica-*` com a vaga (último `span aria-hidden` do grupo de botões) e com ela em `display: none`.

## Resultado esperado

A vaga não aumenta o cabeçalho com o cartão em repouso (a revisão de UX E1.228 supôs "espaço de sobra" em 768 px e desktop).

## Resultado obtido

Cada cartão afetado ganha 32 px permanentes (uma linha de botões a mais, 4 linhas de posição contra 2):

- 320 px: 1 cartão (BLOQUEADOS, 186 -> 218 px).
- 375 px: 1 cartão por painel (EI-FL1 236 -> 268, EI-FL2 164 -> 196, EI-FL3 284 -> 316, EI-SUST 260 -> 292).
- 1280 px: 4 cartões em `/operacional` semanal (O10, O7, O15, O18), 1 em `/operacional` diária (O1), 4 em `/tatico` (T1, T2, T4, T5), porque a grade deixa o cartão estreito.
  Igual nos dois temas. Sem recarga, sem atualização: custo estável, sem salto.

## Evidência

Sonda temporária em cópia (`git archive` do head), `page.setViewportSize`, vaga com `display: none` e comparação de `getBoundingClientRect().height` do `header`. Saída no parecer `docs/qa/112-k537-selo-atualizando.md`.
