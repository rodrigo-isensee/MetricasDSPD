# Revisão de UX · front no contrato 0.5.0 com o K-469 (E4.47)

Escopo: branch `fix/111-k469-e4-decimais` (worktree front-k469), head `a00979a4`. Cartões E4, E9, EI_FL3, O14 e, por vizinhança do L3, E1. Referência: web do back em `k468-o14-recom` e `docs/ux/111-te-l3-textos.md` (textos do L3, E1.7). Leitura de código e testes (`lido`); nada medido, nenhum comando rodado. Não afirmo CI verde: a suíte inteira fica para o CI do PR.

## O que está bom

- E4: `fmtUmaCasa` (`lib/formatar.ts:9`) dá sempre uma casa (2,0; 2,5) com vírgula pt-BR; a soma é feita antes de arredondar (`previsao.tsx:419`), então o total não acumula erro de arredondamento. `lido`.
- E4: a frase da proporção diz a regra ("cada projeto conta nas duas naturezas, na proporção das entregas concluídas") e a contagem sem entrega concluída está em linha própria, visível sem clique, como a Q-13b pede (texto, não só cor). `lido`.
- E9: sem seletor de tipo; a referência P85 é única, nomeia a origem ("P85 do tempo antes do início dos projetos concluídos (E1)") e, sem 20 concluídos, o cartão mostra o retrato com aviso com ícone e texto (`estrategicas.tsx:83-92`). `lido`.
- EI_FL3: sem aba "Tipo" (`segmentado` falso com `segmentoPor === 'todos'`, `CartaoEI.tsx:161`), título sem sufixo, frase de leitura sem prefixo "Todos os projetos:" e com "Todos os tipos de projeto estão juntos." no estado ok; no insuficiente, "n de 20 projetos mínimos", igual ao texto da E1.7. `lido`.
- O14: fonte `porOrigem`, seletor área/sistema removido, frase de leitura nomeia a origem líder, texto abaixo do gráfico diz "Por origem da demanda, nunca por pessoa" e o aviso de sem origem. Idêntico ao web do back. `lido`.

## Achados

- A1 (bloqueante) web/src/features/estrategico/components/CartaoE1.tsx:47 · O E1 não acompanhou o L3 (a E1.7 manda): segue o seletor "Tipo de projeto (um por vez)" com um só item, a frase "projetos de {rótulo}" (sairia "projetos de Todos os projetos") e o teste ainda injeta o contrato antigo (estrategico.test.tsx:47). O web do back já tem o E1 sem seletor (`segmentos[0]`). Alinhar.
- A2 (bloqueante) web/src/features/estrategico/notas.ts:9 · A nota do E1 diz "Projetos de tipos diferentes nunca entram no mesmo cálculo: um tipo por vez", o oposto do Q-5 (todos juntos). Trocar pelos textos da E1.7 (comoSeCalcula, comoLer, cuidados), com a regra dos 20 e o retorno da separação.
- A3 (bloqueante) web/src/features/complementares/notas.ts:375 · A nota do E9 ainda diz "Um tipo de projeto por vez" (:375) e "Iniciativa e Melhoria nunca entram no mesmo P85" (:378), falso com a referência única; a ajuda contradiz o gráfico. Usar os textos da E1.7 seção 3 (o do back, :378, já traz a frase do retorno).
- A4 (recomendado) web/src/features/espera-invisivel/notas.ts:6 · A nota do FL3 usa BASE: "em uma classe por vez (aba)" e "Nunca compare tipos entre si", mas o FL3 não tem aba. Criar `FL3: { ...BASE, ... }` com os textos da E1.7 seção 4 (FL1, FL2 e SUST ficam). Atualizar o comentário de CartaoEI.tsx:151.
- A5 (recomendado) web/src/features/complementares/previsao.tsx:341 · Concordância: com 1 projeto sai "1 projeto iniciado sem nenhuma entrega concluída: ficam fora da conta" (verbo no plural). Usar "fica fora" no singular e "ficam fora" no plural; o teste do singular cobre só o começo da frase (ramos.test.tsx:190).
- A6 (recomendado) web/src/features/complementares/previsao.tsx:334 · Com zero projetos a linha lê "0 projetos iniciados sem nenhuma entrega concluída: ficam fora da conta..." (ruído, e o verbo não faz sentido). Com zero, dizer "Nenhum projeto iniciado está sem entrega concluída." ou não mostrar a linha; o ramos.test.tsx:153 passa a afirmar o novo texto.
- A7 (recomendado) web/src/features/complementares/previsao.tsx:330 · "2,5 para manter e 2,8 para evoluir" sem unidade: dizer "2,5 projetos para manter e 2,8 para evoluir" e que o decimal vem da divisão entre as duas naturezas (já na frase seguinte; juntar para uma leitura só). A frase do cartão fala do último trimestre e esta, do período todo ("Iniciados no período"): manter o rótulo "no período" e a soma das trimestres, e dizer quantos meses/trimestres a soma cobre.
- A8 (recomendado) web/src/features/complementares/notas.ts:150 · A nota do E4 não diz que o n é fracionário, que o projeto aparece nas duas naturezas nem que há a contagem sem entrega concluída (Q-13, Q-13b). Acrescentar em comoSeCalcula e cuidados; hoje só a frase do cartão explica.
- A9 (recomendado) web/src/features/complementares/fluxo.tsx:411 · O aviso "N sem origem informada, fora do gráfico" não diz de quantos: no exemplo do contrato são 594 sem campo contra 565 entregues, e a pessoa não sabe a cobertura. Escrever "N de M itens sem origem informada" (padrão do S8, "30 de 50") e dizer se contam entregues ou criados; confirmar com o back-end o que `semCampo` conta.
- A10 (recomendado) web/src/features/complementares/notas.ts:92 · A nota do O14 segue o contrato velho ("por área solicitante ou por sistema", "dez maiores origens... agrupadas", "Sem área"). Trocar por "De onde vem a demanda: a origem da demanda (campo do card)", sem o top 10, e "Sem origem informada fica fora do gráfico, contada ao lado". Mesmo defeito no web do back; corrigir nos dois ou registrar.
- A11 (recomendado) web/src/features/complementares/fluxo.tsx:401 · Os nomes das 6 origens são longos ("3. Falta de treinamento do usuário", 35 caracteres) e `larguraRotulos={140}` trunca em ~21 ("3. Falta de trein…"); com só 6 barras sobra espaço. Subir para ~220 px (rótulo completo no tooltip e na tabela já existe). Igual no web do back.

## Acessibilidade e regras (todos `lido`)

- Nenhum texto novo depende só de cor; os avisos têm ícone e texto. Sem nova interação, então teclado e foco não mudam.
- Nenhum ranking de pessoa ou time: o O14 e o E4 falam de origem e de natureza do projeto. O EI_FL3 não separa nem compara tipos.
- Contraste e leitor de tela não medidos: o QA mede (`@axe`).

## Provas

- PQ-1: o arquivo `web/src/features/complementares/fluxo.tsx` existe (lido por Read no review; não rodei `test -e`).
- `forge-check docs`: não cumprido, o ux-designer não roda comandos; fica para o assistente.

---

## Revalidação (E4.59): volta E4.48, head `1c862a85`

Escopo: delta entre `a00979a4` e `1c862a85`, lido nos arquivos da worktree (`lido`; sem `git diff` rodado, sem comando, nada medido). Não afirmo CI verde: a suíte inteira fica para o CI do PR.

### Bloqueantes

- A1 (E1 no L3): fechado. `CartaoE1.tsx:16` lê `segmentos[0]`, sem seletor; a leitura diz "Todos os tipos de projeto estão juntos" (ok) e "até haver 20 concluídos de cada tipo" (insuficiente); o gráfico e o rótulo da barra dizem "todos os projetos". `lido`.
- A2 (nota do E1): fechado. `estrategico/notas.ts:9-13` traz a regra dos 20 em 12 semanas, o retorno da separação por tipo e o aviso de que o número não fala de Iniciativa nem de Melhoria em separado. `lido`.
- A3 (nota do E9): fechado. `complementares/notas.ts:375-380` descreve a referência P85 única, todos os tipos juntos, e a volta da separação. `lido`.

### Recomendados

- A4 (nota do FL3): fechado. `espera-invisivel/notas.ts:18-24` define `FL3` próprio, sem "aba" nem "comparar tipos como ranking"; o comentário de `CartaoEI.tsx:151` diz que o FL3 não tem aba. `lido`.
- A5 (singular do aviso do E4): fechado. `previsao.tsx:340-344` usa "fica" e "ficam"; testes em `ramos.test.tsx:207` e no e2e COMP-E4-N cobrem o singular inteiro. `lido`.
- A6 (zero): fechado. Com zero, "Nenhum projeto iniciado está sem entrega concluída." (`previsao.tsx:338-339`, `ramos.test.tsx:168`). `lido`.
- A7 (unidade e soma): fechado. "2,5 projetos para manter e 2,8 para evoluir", com "soma dos trimestres do gráfico, N" e a frase do decimal na mesma linha (`previsao.tsx:330-335`); o rótulo "no período" fica e o N diz quantos trimestres a soma cobre. `lido`.
- A8 (nota do E4): fechado. `notas.ts:151` e `:155` explicam o n fracionário, as duas naturezas e a contagem à parte. `lido`.
- A9 (aviso de sem origem sem "N de M"): aceito como está. O contrato não traz o total, então o "N de M" não pode ser escrito sem inventar o M (regra de não inferir). O aviso segue claro (`fluxo.tsx:418-420`, singular e plural certos). Fica a pergunta ao back-end, já no K-490: o que `semCampo` conta (entregues ou criados)? Quando a resposta vier, o aviso passa a dizer qual. Largura e texto final igual ao do web do back, como o brief pede.
- A10 (nota do O14): fechado. `notas.ts:92-98` fala de origem da demanda, sem top 10 e com "sem origem informada fica fora do gráfico e é contada ao lado". `lido`.
- A11 (larguraRotulos 220): aceito, não vira cartão. Com 220 px o corte é `floor(220/6,5) = 33` caracteres (`Barras.tsx:224`), então "3. Falta de treinamento do usuário" (34) perde só o último caractere, não a ideia; o nome inteiro está na dica e na tabela ("Ver como tabela"). O ganho sobre 140 px é grande e o custo é pequeno. Condição: manter a mesma largura no web do back (K-490), para os dois ficarem iguais.

### Achados novos

- A12 (recomendado) web/src/features/complementares/fluxo.tsx:409 · Com `larguraRotulos={220}` fixo, em 375 px de tela os rótulos tomam mais da metade da largura e sobra pouco para as barras empilhadas. Conferir no QA em 375 px (a faixa de menos de 640 px); se apertar, usar largura menor só abaixo de 640 px (ou o rótulo abreviado nessa faixa). Não bloqueia: os valores seguem na tabela. `lido` (não medi a renderização).

### Veredito

Os bloqueantes A1 a A3 estão fechados; A4 a A8 e A10 fechados; A9 e A11 aceitos pelas razões acima; A12 novo, recomendado. Sem bloqueante em aberto no head `1c862a85`. A suíte e a medição de contraste, foco e leitor de tela ficam com o QA (`@axe`); nada disso foi medido aqui.

### Provas da revalidação

- PQ-1: o arquivo `web/src/features/estrategico/notas.ts` existe (lido por Read neste turno; não rodei `test -e`).
- `forge-check docs`: não cumprido, o ux-designer não roda comandos; fica para o assistente.
