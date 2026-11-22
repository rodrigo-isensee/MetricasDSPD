---
revalidacao: 2f4b52d69c1c1cc6c1473e13703041620b0d2320
resultado: aprovado (A2, A3 e A4 resolvidos; A1 e A5 seguem no K-510; Mostrar métricas da seção sem classes de ponteiro grosseiro entra no K-510)
---

# Revisão de UX: K-446 e K-504 no web do back (E1.104)

Head revisado: 853002648a0706920ba3cc85914cc2b4583b99b1. Contra `docs/ux/110-k446-desfazer-e-mostrar.md` e o front em `/home/rodrigoisensee/MetricasDSPD-wt/front-k465` (só leitura). Tudo é `lido` (código e testes); nada foi medido nem rodado no navegador. Contraste e leitor de tela ficam para o QA (`@axe`).

## Conforme

- CA-1, CA-5: `ProvedorPainelPreferencias.tsx` não tem mais aviso, timer nem `desfazer`; o teste `preferencias.test.tsx:299` usa relógio falso, 60 s (lido).
- CA-2: foco ao Mostrar do marcador (`:117`, `:16`), com teste em `preferencias.test.tsx:271` e `:330` (lido).
- CA-3: anúncio com o texto exato (`:128`), igual ao front; região `role="status"` permanente (`:180`) (lido).
- CA-4: `mostrarNoLugar` leva o foco ao título (`[data-cartao-titulo]`); teste em `:293` (lido).
- CA-6, CA-8: rótulos "Mostrar {codigo} nesta visita" em `AvisosCriterioOcultas.tsx:31` e `NumeroChave.tsx:55`; também em `FaixaAtencao.tsx:182` (lido).
- CA-7: teste de recarga em `preferencias.test.tsx:311` (lido).
- Marcador igual ao do front (`MarcadorOculto.tsx`): texto do escopo, `aria-label` "Mostrar {codigo}: {titulo}", `min-h-10` e `min-h-11` no toque. O marcador-título é `h3`, sem prazo (lido).

## Achados

- A1 (recomendado) `ProvedorPainelPreferencias.tsx:128`: quando ocultar o último cartão da seção, a seção vira "Mostrar métricas da seção" e não há marcador. O anúncio ainda manda "Use Mostrar no lugar do cartão para voltar", o que não existe na tela. O teste `percepcao.test.tsx:549` fixa esse texto. Heurística: correspondência com o mundo real. Correção: variante do anúncio para seção sem marcador ("... Use Mostrar métricas da seção para voltar."). Hoje o front tem uma variante só para outro modo (`esconder`), então a decisão do texto é do dono (R-DECISAO).
- A2 (recomendado) `preferencias.test.tsx:325`: o caminho em que a seção inteira some (foco em `[data-secao-cartoes]`, `ProvedorPainelPreferencias.tsx:22`) não tem teste de foco. O teste de `:421` parte do estado salvo e o de `percepcao.test.tsx:537` não afirma o foco. Correção: afirmar `toHaveFocus` no botão "Mostrar métricas da seção" depois de ocultar o último cartão da seção.
- A3 (recomendado) `MarcadorOculto.tsx:43`: o botão Mostrar do marcador só tem `alvo` (24 px; 44 px abaixo de 768 px). O CA-9 pede 44x44 com ponteiro grosseiro em qualquer largura, e o marcador cita `any-pointer:coarse` só no contêiner (`:30`). Num tablet de 768 px ou mais, o botão fica com 24 px de altura. O front tem a mesma falha (`front-k465 MarcadorOculto.tsx:43`). Correção: `[@media(any-pointer:coarse)]:min-h-11 [@media(any-pointer:coarse)]:min-w-11` no botão, nos dois repositórios.
- A4 (recomendado) `FaixaAtencao.tsx:180`: o botão "Mostrar {cod} nesta visita" do alerta é um terceiro Mostrar de visita, com o mesmo rótulo, e só tem `alvo` (sem a classe de ponteiro grosseiro). Mesma regra do CA-9. Correção: acrescentar as classes de toque grosseiro.
- A5 (recomendado) `NumeroChave.tsx:53`: depois de "Mostrar ... nesta visita" (e também `AvisosCriterioOcultas.tsx:29` e `SecaoPainel.tsx:30`), o botão sai do DOM e nenhum foco é definido: o foco se perde (WCAG 2.4.3). A especificação só cobre o foco do marcador, então é lacuna da especificação, não regressão do código. Correção sugerida: levar o foco ao título do cartão mostrado (`foco.current = {tipo:'id'}`), igual ao CA-4.

Nenhum achado bloqueante. K-504 (portar o marcador e tirar o Desfazer) reproduz o front sem desvio de texto, de foco ou de estrutura.

## Revalidação (E1.118): delta 853002648a07..2f4b52d69c1c

Tudo `lido` (código e testes); os mutantes não foram executados, só raciocinados.

- A2 resolvido: `preferencias.test.tsx:444-452` oculta o último cartão da seção (O7, com O10 já oculto) e afirma `toHaveFocus` no botão "Mostrar métricas da seção" dentro da região. Falha se o foco em `[data-secao-cartoes]` (`ProvedorPainelPreferencias.tsx:18`) for removido (lido).
- A3 resolvido: `MarcadorOculto.tsx:43` com `[@media(any-pointer:coarse)]:min-h-11` e `min-w-11`; teste em `MarcadorOculto.test.tsx:51-57` (CA-9) (lido).
- A4 resolvido: `FaixaAtencao.tsx:180` com as mesmas classes; teste em `preferencias.test.tsx:375-380` (lido). O Mostrar de `AvisosCriterioOcultas.tsx:28` (`:410-413`) e o de `NumeroChave.tsx:52` também as têm.
- Limite dos testes: `toHaveClass` prova a classe, não a medida; o tamanho real fica para o QA no navegador.
- Mostrar métricas da seção (`SecaoPainel.tsx:30`): usa `Botao`, que só traz `alvo` (`Botao.tsx:29`), sem as classes de ponteiro grosseiro. Entra no K-510: em tablet de 768 px ou mais com ponteiro grosseiro, fica com 24 px de altura. Vale também para o front.
- A1 e A5 seguem no K-510.

Resultado: aprovado, sem achado novo bloqueante.
