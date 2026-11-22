# Revisão de UX do K-465 (E4.98): rolagem interna do CA-9

Escopo: `GraficoBase.tsx`, `Barras.tsx`, `agruparMaiores.ts` e `barras-agrupadas.test.tsx` contra `docs/ux/111-graficos-muitas-categorias.md` (CA-6, CA-9, CA-17). Revisão por leitura do código e dos testes, sem rodar a aplicação. Todos os itens abaixo são `lido`; nada foi `medido`. Foco visível e leitor de tela ficam para o QA medir com axe.

Parecer: aprovado com recomendações. Sem achado bloqueante.

## O que confere com a especificação

- Gatilho do CA-9: `rolar` só vale sem `altura` informada, em barra horizontal, com altura calculada acima de 720 px (`Barras.tsx:218`), ou seja, 21 linhas ou mais. O agrupado é limitado a 480 px e nunca rola. Testes nos limites de 20 e 21 linhas.
- Rótulo da região: `role="region"` com `aria-label` "{descricao}: N categorias, role para ver todas" (`GraficoBase.tsx:43-44`, `Barras.tsx:383`). Diz o que é e quantas categorias tem. Teste por papel e nome.
- Foco por teclado: `tabIndex={0}` e `overflowY: auto` na região (`GraficoBase.tsx:45,47`). Setas, PageUp e PageDown rolam. O foco visível vem do `:focus-visible` global (`tokens.css:131`). O alvo é a própria região, então não há ordem de foco extra.
- Nenhum rótulo pulado: o desenho mantém a altura inteira (`alturaCompleta`), dá no mínimo 32 px por linha, acima dos 24 px do CA-6, e `saltoRotulo` fica 0. Teste com 30 categorias confere as 30 na ordem recebida.
- Ordem original e sem Outros no domínio fechado, como o CA-9 pede.
- Decisão do autor de que altura explícita nunca rola: coerente com o CA-17 ("fora da lista de afetados, idênticos"). Tem teste (altura 900 com 30 linhas não gera região). Os chamadores com `altura` explícita (O1 140, O9, S1, S4, S7) têm de 2 a poucas linhas, então não há regressão hoje.

## Achados

- A1 (recomendado) web/src/components/charts/GraficoBase.tsx:47 · O aviso "role para ver todas" existe só no `aria-label`, para leitor de tela. Quem enxerga não tem dica visual, e em barra de rolagem sobreposta (macOS, toque) a região parece cortada. Sugestão: legenda visível curta acima da área, como "30 categorias; role para ver todas".
- A2 (recomendado) web/src/components/charts/Barras.tsx:219 · Altura explícita nunca rola, mas continua pulando rótulo quando `(altura-56)/linhas < 24` (`saltoRotulo`), o que contraria o CA-6 sem aviso. Sugestão: comentário no `altura` da `BarrasProps` ou teste dizendo que, com altura explícita, o chamador responde por não pular rótulo.
- A3 (recomendado) web/src/components/charts/Barras.tsx:423 · O eixo de valores e o texto da unidade ficam no fim do desenho de 1.016 px e só aparecem no fim da rolagem. Com 21 ou mais linhas, quem lê o topo fica sem a escala. Sugestão: manter o eixo X fixo fora da rolagem, ou repetir a unidade na legenda da região. O texto da unidade só sai do `unidade` do eixo.
