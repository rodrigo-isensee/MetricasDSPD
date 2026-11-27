# Tendência da Sustentação pela decisão 11a (E6.522, parte 2; resto do K-639)

## Objetivo
A série "prioridades abaixo de 90% no prazo" (S2 por mês, `serieSla` em `web/src/features/operacional/resumo/modelo.ts:444-464`) ainda aplica a regra antiga: só conta prioridade com 20 chamados ou mais. Pela decisão 11a do dono (pedido 113, 23/11 16:53: "a estatística aparece a partir de 1 item, sempre com o aviso amostra pequena e quantos itens entraram, em todas as métricas do sistema"), o mês passa a mostrar também as prioridades de 1 a 19 chamados, com o selo.

## O que o contrato 0.10.0 já traz (lido em packages/contratos/src/schemas.ts:763-770 e comum.ts:401-495)
Por prioridade e por célula (`primeiroAtendimento`, `restauracao`):
- `taxa`: `ok` (k, n, pct) com n >= 20; `insuficiente` (k, n, minimo) com n de 1 a 19, com `pct` opcional (presente = amostra pequena, mostrar com aviso e n).
- `statusMeta`: `dentro` | `fora` | `sem-referencia`; com n de 1 a 19 fica `sem-referencia` e o veredito vem em `statusMetaAmostraPequena` = `{ n, valor: 'dentro' | 'fora' }` (ausente com n >= 20 ou n = 0).
O front não calcula pct nem veredito: lê o que o servidor mandou.

## Regra de contagem do "k de m prioridades"
Por célula, o veredito é `statusMeta` se for `dentro`/`fora`; senão `statusMetaAmostraPequena?.valor`; senão não há veredito.
1. m (avaliadas): prioridades com veredito em pelo menos uma célula (grande ou pequena). É a mesma regra do "ou" que existe hoje, só que passando a aceitar o veredito de amostra pequena.
2. k (fora): prioridades com veredito `fora` em pelo menos uma célula, grande ou pequena.
3. p (de amostra pequena): prioridades avaliadas em que algum veredito usado veio de `statusMetaAmostraPequena`. Basta uma célula pequena para a prioridade contar em p (leitura conservadora: o selo avisa mais, não menos).
4. n de chamados de cada prioridade em p: o `n` do `statusMetaAmostraPequena` (ou da `taxa.n`), para a frase dizer quantos entraram, como a 11a exige.
5. m = 0 só quando nenhuma prioridade tem veredito (mês sem chamado resolvido em nenhuma prioridade). Chamado sem prioridade ou de outra escala não entra, como hoje.
6. Prioridade nunca se soma a outra para fingir amostra maior: cada uma vale um, com o seu selo.

## Rótulos (texto exato)
Ponto do gráfico (`texto`), mês com p = 0: "2 de 5 prioridades" (igual a hoje).
Ponto com p > 0: "2 de 5 prioridades (amostra pequena em 3)". Com p = 1: "2 de 5 prioridades (amostra pequena em 1)".
Ponto com m = 1: "1 de 1 prioridade" / "0 de 1 prioridade", com o mesmo complemento se p = 1.
Frase de leitura abaixo do gráfico (`fraseDaSerieSla`): mantém "Em setembro: 2 de 5 prioridades ficaram com menos de 90% dos chamados no prazo." e acrescenta, se p > 0, uma segunda frase: "Amostra pequena em 3 delas: P3 com 4 chamados, P4 com 12, P5 com 1. O número é calculado, mas com poucos chamados pode mudar muito de um mês para o outro."
Lista de prioridades em ordem P1 a P5, "chamado/chamados" pelo plural já existente; mais de 3 prioridades pequenas: a lista continua inteira (máximo de 5 por contrato).
Selo visual: o mesmo selo "amostra pequena" já usado nos outros painéis (nunca só cor; texto presente no ponto e na frase). O ponto do gráfico com p > 0 ganha marcador vazado (círculo sem preenchimento) igual ao de `serieP85` com amostra pequena, se esse padrão existir; senão só o texto.

Texto que substitui "Nenhuma prioridade com 20 chamados ou mais neste mês. Por isso não mostramos este número." (m = 0):
"Nenhuma prioridade teve chamado resolvido neste mês, então não há número para mostrar."
O motivo interno do ponto (`motivo: 'sem prioridade avaliada'`) fica; o 20 sai do texto porque agora não é mais o limite.

Subtítulo do gráfico (`TendenciaSustentacao.tsx:53`), hoje "...conta só as prioridades com valor calculado, sem as de amostra pequena. Quanto menor, melhor.":
"Cada ponto usa as 12 semanas até o fim do mês e conta as prioridades que tiveram chamados resolvidos; as de poucos chamados (menos de 20) entram com o aviso de amostra pequena. Quanto menor, melhor."

## Critérios de aceite (EARS)
- CA-1 QUANDO um mês tem prioridade com veredito só em `statusMetaAmostraPequena` O SISTEMA DEVE contá-la em m, e em k se o veredito for `fora`, e mostrar "k de m prioridades (amostra pequena em p)".
- CA-2 QUANDO o mês tem p = 0 O SISTEMA DEVE mostrar "k de m prioridades" sem complemento.
- CA-3 QUANDO p > 0 O SISTEMA DEVE listar na frase abaixo do gráfico cada prioridade de amostra pequena com o seu número de chamados, em ordem P1 a P5.
- CA-4 QUANDO nenhuma prioridade do mês tem veredito O SISTEMA DEVE mostrar "Nenhuma prioridade teve chamado resolvido neste mês, então não há número para mostrar." e o ponto sem valor.
- CA-5 O SISTEMA NÃO DEVE calcular percentual nem veredito no front: só lê `taxa`, `statusMeta` e `statusMetaAmostraPequena`.
- CA-6 O SISTEMA DEVE manter a janela incompleta (`janelaIncompleta`) como está, antes de qualquer contagem.
- CA-7 O SISTEMA NÃO DEVE conter, no texto da série, a expressão "20 chamados ou mais".
- CA-8 QUANDO o mesmo mês aparece no cartão S2 do Resumo (`numeroS2`) O SISTEMA DEVE mostrar o mesmo k e m da série (mesma função de contagem).

## Pontos para o time (não são decisões de regra de negócio, a 11a já cobre)
- `contarAvaliadasS2` e `contarForaS2` (`web/src/features/operacional/atencao.ts:96-105`) são compartilhados com `numeroS2`, "Pede atenção" e a série. Alterar a função compartilhada (e não uma cópia só na série) evita o cartão dizer "1 de 2" e o gráfico "2 de 5" para o mesmo mês. O mesmo vale para S1 (`contarAvaliadasS1`, `atencao.ts:112`) e para `NENHUMA` e `baseChamados` (`modelo.ts:260-263`, "Só entram prioridades com 20 chamados ou mais"), que repetem a regra antiga; estão fora desta etapa e viram cartão se o tech-lead não os incluir no mesmo lote.
- "Pede atenção" (`atencao.ts:123`) com prioridade de amostra pequena "fora": a 11a vale para todas as métricas, então entra, com o selo no item; confirmar no K-771/L8 antes de mudar.
- Hipótese a registrar na validação do dono, não bloqueante: a leitura conservadora do item 3 (basta uma célula pequena para marcar a prioridade).

## Necessidades de dados
Nenhuma nova. O `TENDENCIA_SUST.meses[].prioridades` do contrato 0.10.0 já traz `taxa` e `statusMetaAmostraPequena` por célula (o tipo é o mesmo de `prioridadesS2`).
