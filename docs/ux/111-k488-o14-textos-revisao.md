# Revisão de UX · K-488, textos do O14 no web do back (E4.52)

Escopo: branch `fix/111-k488-o14-textos`, head `f5de3a16`. Arquivos: `web/src/features/complementares/notas.ts` (O14), `web/src/content/catalogo-metricas.ts` (O14), `web/src/features/complementares/fluxo.tsx` (CartaoO14), `ramos.test.tsx`. Referência: A9 a A11 do parecer E4.47 (`docs/ux/111-front-0-5-0-k469-revisao.md`). Leitura de código e testes (`lido`); nada medido, nenhum comando rodado. Não afirmo CI verde: a suíte inteira fica para o CI do PR.

Veredito: aprovado com 3 recomendados. Nenhum bloqueante.

## O que está bom

- A10 atendido: a nota não cita mais top 10, "Sem área", área solicitante nem sistema; diz "Origem da demanda, o campo do card" e que sem origem fica fora do gráfico, contada ao lado. `lido`.
- A11 atendido: `larguraRotulos` 140 para 220 cabe "3. Falta de treinamento do usuário" (35 caracteres) sem truncar; só 6 barras, sem custo de espaço. `lido`.
- A9 em parte: o aviso nomeia a causa ("sem origem informada") e diz "fora do gráfico". Limite do contrato respeitado: `semCampo` não traz o total, então não se inventa o "N de M". `lido`.
- Catálogo: título "Origem da demanda" e a regra "nunca por pessoa" mantidos; coerente com a nota e com o T12, que remete ao O14. `lido`.
- Aviso é texto, não depende de cor. `lido`.

## Achados

- A1 (recomendado) web/src/features/complementares/fluxo.tsx:411 · Com 1 item o aviso lê "1 demandas do período sem origem informada" (plural fixo). Usar singular/plural: "1 demanda do período sem origem informada" e "N demandas ...". Acrescentar no ramos.test.tsx um caso com semCampo = 1.
- A2 (recomendado) web/src/features/complementares/notas.ts:94 · comoSeCalcula diz "entregues e criados na janela", mas o gráfico e a frase de leitura mostram só entregues (fluxo.tsx:397 e 390). Dizer o que a pessoa vê: "Itens entregues no período, por Origem da demanda (6 categorias), abertos por tipo." Se os criados aparecerem em outro lugar, dizer onde.
- A3 (recomendado) web/src/features/complementares/fluxo.tsx:411 · O aviso não diz que o número é de itens entregues nem que não há total para comparar (limite do contrato). Para a pessoa não ler como "metade das demandas sem origem", fechar a frase com a unidade: ver redação final abaixo. A9 completo (N de M) fica para quando o contrato der o total; registrar como cartão de recomendado.

## Redação final (o front deve usar igual)

- Nota, oQueE: "De onde vem a demanda: volume por Origem da demanda, o campo do card com 6 categorias." (como está)
- Nota, comoSeCalcula: "Itens entregues no período, por Origem da demanda (6 categorias), abertos por tipo."
- Nota, comoLer: "Serve para conversar sobre priorização com as áreas, não para cobrar quem pede." (como está)
- Nota, cuidados: "Nunca por pessoa. Entrega sem origem informada fica fora do gráfico e é contada ao lado." (como está, trocando "Demanda" por "Entrega")
- Catálogo, pergunta: "De onde vem a demanda: de que origens?" (como está; opção melhor, se o front quiser: "De onde vêm as entregas: qual a origem de cada uma?", só se mudar nos dois webs)
- Aviso no cartão: "Por origem da demanda, nunca por pessoa. {N} {entrega|entregas} do período sem origem informada, fora do gráfico." Singular com N = 1. Usar "entrega(s)" e não "demanda(s)", para casar com a frase de leitura ("origem com mais entregas") e com o título do gráfico ("Itens entregues").
- `larguraRotulos`: 220. Os dois webs devem ficar idênticos nos quatro textos e na largura.

## Acessibilidade e regras (todos `lido`)

- Sem texto novo que dependa só de cor; sem interação nova, então teclado e foco não mudam. Nenhum texto sugere avaliação individual ou comparação entre times.
- Pendência de decisão do dono: nenhuma. Mudança de texto, não de produto.

## Revalidação do delta (E4.56), head `c8acc8dc`

Escopo: delta de `f5de3a16` (aprovado por este papel) até `c8acc8dc`, a volta E4.53. Li o estado atual dos arquivos no worktree (`notas.ts`, `fluxo.tsx`, `ramos.test.tsx`, `o14.ts`, catálogo); não consegui rodar `git diff` (sem comandos), então o delta é conferido pelo código final, não pelo diff linha a linha. Tudo `lido`. Não afirmo CI verde: a suíte inteira fica para o CI do PR.

Veredito: A1 e A2 confirmados; A3 aceito como "demandas". Aprovado, sem bloqueante, com 1 recomendado.

- A1 confirmado: `fluxo.tsx:411` usa `semOrigem === 1 ? 'demanda' : 'demandas'`. O teste novo (`ramos.test.tsx:99-109`) usa `semCampo = 1` e busca ` 1 demanda do período sem origem informada`; "1 demandas do período" não casa, então o teste distingue o singular do plural. O caso com N = 3 segue cobrindo o plural. `lido`.
- A2 confirmado: `notas.ts:96` agora diz "Itens entregues no período, por Origem da demanda (6 categorias), abertos por tipo.", igual à minha redação final, e casa com o que o gráfico e a frase de leitura mostram. O "6" vem de `ORIGENS_DEMANDA_CAMPO49.length` (`notas.ts:1-4`, exportado em `contratos/src/comum.ts:155`), sem número fixo no texto. `lido`.
- A3 aceito como "demandas". A razão procede: em `o14.ts:59-66` a base são demandas entregues OU criadas no período, e `semCampo` (`o14.ts:22`) é `todos.length - itens.length` sobre essa base inteira. Então o número conta demandas entregues ou criadas sem origem, e "entregas" subcontaria. Retiro a minha redação "entrega(s)" do aviso e da nota de cuidados; vale "demanda(s)", como está no head. A frase de leitura segue com "entregas" porque fala do gráfico, que só mostra entregues. `lido`.
- Priorização com as áreas fora da nota: `notas.ts:97` ficou "Serve para conversar com quem origina a demanda, não para cobrar quem pede." Sem "áreas" e sem "priorização"; mantém a regra de não avaliar. Bom. `lido`.
- Regras: nenhum texto sugere avaliação individual ou comparação entre times; o aviso é texto, não depende de cor; sem interação nova, teclado e foco não mudam. `lido`.

## Achados

- A4 (recomendado) web/src/features/complementares/notas.ts:96 · Efeito colateral do A3: o comoSeCalcula fala só de itens entregues, mas o aviso ao lado do gráfico conta demandas entregues ou criadas no período. Acrescentar ao cuidado, na linha 100: "Demanda entregue ou criada no período sem origem informada fica fora do gráfico e é contada ao lado." Não bloqueia.
