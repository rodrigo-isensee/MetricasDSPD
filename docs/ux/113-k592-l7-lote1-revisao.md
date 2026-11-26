# Revisão de UX: K-592 L7 lote 1 (textos de amostra pequena)

Pedido 113, etapa E10.29. Commit revisado: edfc0995, branch `feature/113-k592-l7-amostra`. Revisão por leitura do código (todos os itens abaixo são `lido`; nada foi `medido`). Referência de linguagem: `SeloAmostraPequena` do L0 ("Amostra pequena: N itens. Use com cuidado.", sem "mínimo de 20"). O arquivo `docs/ux/113-revisao-graficos.md` (critério 10) não existe nesta worktree; usei o selo do L0 e a decisão 11a, citada no próprio selo, como referência.

## Veredito

Aprovado com ajustes. A linguagem central ficou coerente e sem "mínimo de 20" nos componentes comuns do lote. Restam um achado alto (jargão "servidor" na tela) e um médio (visão geral ainda cita 20 itens), mais três baixos.

## O que está bom

- `AmostraInsuficiente` (padrão): "Amostra pequena: N itens" + "mudaria muito de uma semana para outra. Use com cuidado." Explica o porquê em linguagem de leigo e tem singular/plural. Visual não depende só de cor: ícone + texto.
- Variante `lenta`: neutra (ícone "i"), diz que é esperado e não manda mexer em filtro. Boa.
- `BadgeBase`, `TextoInsuficiente`, `ListaInsuficientes` e `CelulaInsuficiente` repetem a mesma expressão "Amostra pequena: N itens" / "amostra pequena (N itens)". Consistente e sempre com o número de itens.
- `NotaMetodologica` ("Nesta tela") e a Ajuda (parágrafos de "Como lemos os números" e do Resumo) falam em "aviso de amostra pequena", sem 20.
- Termo `minimo-20` em `termos.ts`: título "Amostra pequena" e texto sem o número. O id interno só aparece como âncora; ver B3.

## Achados

### Alto

**A1. Jargão "servidor" no texto da nota da tabela** (`web/src/components/ui/NotaAmostraTabela.tsx:5`, `TEXTO_NOTA_INSUFICIENTE`). "o servidor ainda não calculou esta estatística" é linguagem de arquitetura e quebra o critério "sem jargão". Aparece sob toda tabela com célula insuficiente.
Correção: "Amostra pequena: com tão poucos itens, esta estatística ainda não foi calculada. Use com cuidado." (mesma frase de `AmostraInsuficiente`, "ainda não foi calculada").
Em ajuste afim, o comentário de `comuns.tsx:5` ("pelo servidor") é de código, não da tela; sem ação.

### Médio

**M1. A visão geral ainda cita o mínimo de 20** (`web/src/features/visao-geral/VisaoGeralPage.tsx:409-410`): "o de maior índice entre os com 20 itens ou mais". O brief inclui os textos da visão geral no lote e pede "sem mínimo de 20".
Correção: "Sempre as duas visões, de um segmento nomeado por nível: o de maior índice entre os que têm amostra suficiente." Se o termo "suficiente" confundir, usar "entre os que não têm amostra pequena".

**M2. Texto de reserva sem número e com outra palavra** (`web/src/features/visao-geral/textos.ts:78`): quando o indicador é insuficiente e não traz `amostra`, o texto é "Amostra insuficiente". Os outros componentes dizem "amostra pequena" e sempre com N; aqui é um segundo termo para a mesma coisa.
Correção: "Amostra pequena" (sem N, que não existe neste caso) seguido de "Use com cuidado."; alinhar o termo em toda a tela. Pergunta ao dono se o caso sem `n` pode existir de fato; se não, o ramo é código morto.

### Baixo

**B1. Barras: avisa "sem valor calculado", sem dizer o motivo** (`web/src/components/charts/Barras.tsx:501` e `:512`). "N <substantivo> sem valor calculado" é claro, mas não liga ao aviso de amostra pequena que a pessoa vê nas outras telas.
Correção: "N <substantivo> com amostra pequena, sem valor calculado: ficam fora do gráfico e de Outros, só em Ver como tabela." Idem na frase de `:501`: "Fora do gráfico por amostra pequena (sem valor calculado): ...".

**B2. Selo × BadgeBase: "Use com cuidado" não é uniforme.** O selo do L0 termina com "Use com cuidado."; `BadgeBase` (insuficiente), `TextoInsuficiente`, `ListaInsuficientes` e `CelulaInsuficiente` não. Em linha curta (célula, lista) é aceitável, desde que a nota da tabela (A1) e o aviso da `AmostraInsuficiente` tragam a recomendação. No `BadgeBase` o selo fica sozinho no cabeçalho do cartão, então a recomendação não aparece.
Correção: manter a regra "linha curta sem a recomendação, mas sempre com a nota/aviso do cartão"; ou acrescentar "Use com cuidado." ao `BadgeBase` insuficiente. Decisão do dono se quiser uniformizar (recomendo acrescentar no `BadgeBase`).

**B3. Âncora `#minimo-20`** (`AjudaPage.tsx:86`, `termos.ts:141`). O id interno aparece na URL ao seguir o link e ainda diz "mínimo-20", embora a tela não diga mais isso. Não afeta a leitura do texto; renomear para `amostra-pequena` exige mudar o id em todos os pontos de uso e nos testes. Recomendo renomear no lote que mexer nos testes.

## Fora do lote 1, para os próximos lotes

Ainda dizem "de 20 itens mínimos", "menos de 20 itens", "Amostra insuficiente" ou "20 itens ou mais", em contradição com o critério 10: `CartaoE2`, `CartaoO3`, `CartaoO4`, `CartaoO9`, `CartaoS6`, `CartaoMotivos`, `CartaoT1` a `CartaoT5`, `fluxo.tsx` (55, 113, 114, 210), `operacionais.tsx:399`, `taticas.tsx:455`, `SerieMensal.tsx:63-64`, `notas.ts` de vários painéis, `exportar/modelo.ts:244` e `:474`. Sugestão: tratar cada um como o L7 dos lotes seguintes, com a mesma frase ("Amostra pequena: N itens. Use com cuidado.").

## Acessibilidade (lido, não medido)

- Informação não depende só de cor: ícone de alerta/info e texto "Amostra pequena" em todos os componentes lidos. OK.
- A cor âmbar (`text-atencao` sobre `bg-atencao-fundo`) em texto `text-xs` (selo, `CelulaInsuficiente`) precisa de contraste 4.5:1; sem medição, fica para o QA medir (`@axe`).
- A nota da tabela fica em texto visível, não em `title`. OK para toque e teclado.
- Anúncio por leitor de tela dos avisos: não verifiquei; QA.

## Heurísticas

Correspondência com o mundo real (A1, M1, M2 ferem), consistência (B2, M2), ajuda a recuperar de erros: o aviso padrão oferece "Remover filtro" e explica o motivo (bom).
