# Revisão de UX · K-463 · Visão geral com partes sem dado real (E2.20)

Escopo: `web/src/features/visao-geral/VisaoGeralPage.tsx` e `components/ui/EstadoSemDadoReal.tsx` (worktree front-k463). Leitura de código (`lido`); nada medido.

## O que está bom
- O cartão do nível e a linha da espera invisível usam o mesmo `EstadoSemDadoReal` do `CartaoMetrica`: ícone + "Sem dado real" + "Motivo: ...", sem número, tracejado (não depende só de cor), `role="status"`, sem "Tentar de novo" (não é erro). Consistente (Nielsen: consistência) e claro. `lido`.
- A parte não some: o cartão mantém título, o aviso e o link "Abrir <nível>"; a pessoa sabe que existe e para onde ir. `lido`.
- Os níveis sem aviso seguem normais; o teste cobre os dois ramos. `lido`.
- Na espera invisível o rótulo do nível permanece e o motivo substitui "Amostra insuficiente", que seria enganoso (falta de fonte não é falta de amostra). `lido`.

## Sustentação S1: precisa de lugar próprio?
Não. S1 já é indicador do cartão do nível Sustentação (`textos.ts`, caso 'S1'); quando o nível está sem dado, o aviso cobre S1 junto, e a espera invisível da Sustentação tem linha própria. Um lugar separado duplicaria o cartão e arriscaria misturar fontes. Fica fora, dentro do cartão do nível.

## Achados
- A1 (bloqueante) VisaoGeralPage.tsx:350 · A `FaixaAtencao` não recebe `estado`; com partes sem dado real e sem alertas, mostra "Nada pede atenção agora", contradizendo os cartões logo abaixo. Passar `estado="parcial"` (ou `sem-dado-real` se todos os níveis) quando `semDado` tem níveis; o componente já trata.
- A2 (recomendado) VisaoGeralPage.tsx:97 · Motivo vem do back-end em texto livre; no cartão, sem dica do que fazer. Considerar uma linha fixa de contexto "Os demais níveis seguem válidos" só se o texto do motivo não a trouxer; confirmar a redação com o dono.
- A3 (recomendado) VisaoGeralPage.tsx:354 · Se todos os quatro níveis estiverem sem dado, a seção "Por nível" vira quatro avisos iguais; avaliar um aviso único no topo com os motivos agrupados. Baixa probabilidade hoje.
- A4 (recomendado) ramos.test.tsx:146 · Falta teste do caso "só espera sem dado" e do caso "faixa de atenção parcial" (A1); cobrir ao corrigir A1.

## Delta E2.24 (releitura do A1 e do S1 · `lido`, nada medido)

### A1 resolvido
`VisaoGeralPage.tsx:276-280` calcula `estadoDaFaixa` (`ok` sem parte sem dado; `sem-dado-real` se os quatro níveis têm motivo; senão `parcial`) e `:368` o passa à `FaixaAtencao`. A faixa trata `parcial` (`FaixaAtencao.tsx:153`): sem alertas mostra "Parte das métricas está sem dado real; não dá para afirmar que nada pede atenção", com ícone e texto (não depende de cor); com alertas, lista-os sem a frase "Nada pede atenção". Contradição com os cartões eliminada. Caso em que só o S1 falta: `semDado` não vazio e nem todos os níveis, logo `parcial`, correto.

### S1 sem escala_p: fica claro?
Em grande parte sim. O cartão Sustentação mantém os indicadores válidos, e abaixo aparece o bloco S1 com `EstadoSemDadoReal` (ícone, "Sem dado real", "Motivo: ..."), sem número e sem "Tentar de novo". O S1 não some em silêncio e o motivo vem do back-end. Duas lacunas de clareza, ambas de redação:
- o rótulo é só "S1" (`:151`), enquanto os demais indicadores mostram texto descritivo via `textoIndicador`; quem não decorou o código não sabe o que falta.
- o bloco vem depois da lista, fora dela, e a pessoa não vê que S1 é indicador do cartão nem que os outros valem.

## Achados do delta
- A5 (recomendado) VisaoGeralPage.tsx:151 · Rótulo "S1" nu: usar o nome do indicador (o mesmo de `textos.ts`, com `TermoDica`) no lugar do código, para quem lê saber que métrica está sem dado.
- A6 (recomendado) VisaoGeralPage.tsx:149 · Bloco S1 fora da `<ul>`: renderizá-lo como `<li>` da lista, para ler como indicador do cartão (e leitor de tela anunciar na lista); confirmar o motivo exibido se o texto vier técnico ("escala_p"), pedindo ao back-end texto em linguagem do usuário.
