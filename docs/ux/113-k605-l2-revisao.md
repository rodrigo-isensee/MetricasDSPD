# Revisão de UX do K-605 L2 (S3 e S5/S6), etapa E18.24

Autor: ux-designer. Base: commit d130334d, branch feature/113-graficos-s3-s5. Referência: achados A3 e A4 de `docs/ux/113-revisao-graficos.md` (worktree k605-graficos) e decisão Q2 do dono.
Método: tudo `lido` (código de `CartaoS3.tsx`, `CartaoMotivos.tsx`, `SeloAmostraPequena.tsx`, `tokens.css`, `notas.ts`, trechos de `Barras.tsx`). Nada foi executado nem renderizado, nem há medição de contraste ou de leitor de tela; o QA mede (`@axe`). Todo valor numérico de contraste abaixo é estimativa a partir dos hexadecimais.

## Veredito

Q2 e A4 (parte absoluta) cumpridos: a barra de S3 passa a valer o total, a frase bate com o gráfico, o selo e o aviso de poucos meses existem. Sem crítico. Há **2 achados altos** (S5/S6 evolução sem explicação quando o mês tem poucos chamados; S3 em Proporção ainda não fecha 100%), alguns médios de texto e de cor, e o que ficou para depois (A3b, A3c) continua pendente como combinado.

## 1. Conferência contra o combinado

| Item                                                                                                            | Resultado                                                                                                                                            | Onde                              |
| --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| A4 / Q2: série "Sem prioridade (P1 a P5)" em cinza no absoluto, calculada como total menos a soma das barras    | Cumprido                                                                                                                                             | `CartaoS3.tsx` 88 e 94 (`cor: 7`) |
| A4: barra vale o total (42)                                                                                     | Cumprido (`somaTotal` ligado fora de Proporção)                                                                                                      | `CartaoS3.tsx` 80                 |
| A4: frase "Em agosto entraram 42 chamados; 12 (28%) foram P1 ou P2. 11 chamados não têm prioridade de P1 a P5." | Cumprido na forma; ver S3-3 e S3-4                                                                                                                   | `CartaoS3.tsx` 30-34              |
| A4: em Proporção as fatias fecham 100%                                                                          | **Não resolvido** (S3-1)                                                                                                                             | `CartaoS3.tsx` 94                 |
| A3 / Q2: Evolução mensal sempre visível, com aviso "Só há N mês(es) com dado"                                   | Cumprido; ver S5-3                                                                                                                                   | `CartaoMotivos.tsx` 118-124       |
| A3 / Q2: selo de amostra pequena                                                                                | Cumprido; duplicado por um parágrafo (S5-2)                                                                                                          | `CartaoMotivos.tsx` 72 e 109      |
| A3(b) 3 maiores motivos + Demais; A3(c) mês em andamento marcado                                                | Adiados pelo dono. A3(c): o código já passa `emAndamento` à barra, então S5/S6 herdam a listra do componente-base (lido); falta só confirmar na tela | `CartaoMotivos.tsx` 130-133       |

## 2. Achados por severidade

### Alto

**S5-1. Evolução mensal sem explicação quando o mês tem poucos chamados (alto, lido; depende do contrato).** `CartaoMotivos` plota `m.pct` por mês. Pelo "Como se calcula" (`notas.ts` S5 e S6), com menos de 20 chamados o percentual não é publicado, então `pct` vem `null` por mês. O selo e o parágrafo de "sem percentual" usam o `total` do período, não o do mês, e só aparecem na Distribuição. Resultado possível: barra vazia ou parcial, sem nenhuma frase dizendo por quê. Em S3 já existe o equivalente (`s3-sem-proporcao`, linhas 107-112); S5/S6 não têm.
Correção: na Evolução, listar os meses sem percentual, no mesmo molde de S3 e sem "20": "Poucos chamados em setembro/2026 (7): ainda não dá para mostrar a proporção dos motivos nesse mês. As contagens estão na tabela." e garantir que a tabela de dados da Evolução traga a contagem por mês (hoje a Evolução não tem `TabelaDados`; ver S5-4). Confirmar com o arquiteto se `pct` é mesmo `null` por mês (hipótese).

**S3-1. Em Proporção as fatias P1 a P5 continuam sem fechar 100% (alto, lido).** A4 tinha duas metades; só a do absoluto foi feita (`prop ? [] : [Sem prioridade]`). Se `pct` de cada prioridade tem o total como base (o P1+P2 tem: 28% sobre 42), a pilha fica abaixo de 100% e o leigo vê "faltando" uma fatia sem nome. Se a base for só P1 a P5, então a frase (28% sobre 42) e as fatias usam bases diferentes, o problema original de A4. Não sei qual das duas é verdade (depende do dado).
Correção, para o dono decidir (uma por vez): (a) recomendada: mostrar "Sem prioridade (P1 a P5)" também em Proporção, mesmo cinza, e a pilha fecha 100% sobre o total; (b) manter fora e acrescentar sob o gráfico "As fatias somam X% porque N chamados não têm prioridade de P1 a P5". Q2 falou do absoluto; esta pergunta fica em aberto.

### Médio

**S3-2. O cinza serve a dois significados e colide com a legenda de "Em andamento" (médio, lido).** `--serie-7` (#5b6477 claro, #9aa3b5 escuro) é a cor de "Sem prioridade" no absoluto, mas também da linha "P1 + P2" em Proporção (`CartaoS3.tsx` 96-105 e `Barras.tsx` 467) e do item de legenda "Em andamento (fora das estatísticas)" (listras, `Barras.tsx` 468-469). Critério 4 da revisão: a mesma coisa tem a mesma cor; e textura é reservada a "em andamento". Duas consequências: (i) na barra do mês em andamento o segmento cinza listrado fica parecido com o item da legenda "Em andamento", e o leigo pode ler "esta parte é o que está em andamento"; (ii) ao alternar Absoluto/Proporção, o cinza passa de "sem prioridade" para "P1 + P2", o indicador principal, em cor apagada.
Correção: manter cinza só para "sem prioridade/sem dado" (é o sentido neutro correto), e dar à linha "P1 + P2" a cor de alerta reservada (critério 4) ou `--atencao`, com rótulo na linha. Conferir na tela como sai o segmento cinza no mês em andamento (hipótese).

**S3-3. Frase de mês com poucos chamados é metodologia, não resposta (médio, lido).** Quando `p1p2Pct` é `null`: "Em agosto entraram 8 chamados; a proporção de P1 e P2 não é publicada com menos de 20 chamados no mês." O mesmo vale para `s3-sem-proporcao` ("menos de 20 chamados no mês; o absoluto permanece"). Critério 10 pede explicar sem mostrar o limite e usar o selo. Sugestão: "Em agosto entraram 8 chamados. São poucos para dizer quantos por cento foram P1 ou P2; veja a contagem na tabela." e usar o `SeloAmostraPequena` junto ao título em vez do texto. Regra de publicação não muda.

**S5-2. Aviso duplicado e com jargão em S5/S6 (médio, lido).** Com `total < 20` aparecem o selo ("Amostra pequena: 7 itens. Use com cuidado.") e, na Distribuição, o parágrafo "Amostra insuficiente (7 de 20 itens mínimos): percentuais não publicados; as contagens permanecem." Dois avisos para o mesmo fato, o segundo com "itens mínimos" (critério 10 diz nenhum "mínimo de 20 itens") e "itens" onde o leigo pensa "chamados". Correção: manter o selo e trocar o parágrafo por "Os percentuais ficam ocultos enquanto há poucos chamados; as contagens aparecem no gráfico e na tabela." (cor `text-atencao` ok).

**S3-4. Plural e singular na frase (médio, lido).** `${fmtInteiro(total)} chamados` e `${fmtInteiro(foraDaEscala)} chamados não têm` com valor 1 saem "1 chamados" e "1 chamados não têm". Correção: "1 chamado" / "1 chamado não tem prioridade de P1 a P5". (`foram P1 ou P2` com 1 vira "1 (X%) foi", tratar também.)

**S3-5. Número da frase e percentual vêm de fontes diferentes (médio, lido; risco, não defeito provado).** O "12" é recalculado no front (soma de P1 e P2 das barras) e o "28%" vem de `p1p2Pct` do back. Se o back arredonda de outro jeito ou usa outra base, a frase diz "12 (29%)" ou "12 (28%)" com 42 que não conferem. Correção: um teste com o exemplo do dono (42, 12, 28%) e com um caso de arredondamento (por exemplo 12 de 43 = 27,9%). A conta não mudou; é só garantir que a frase bate com o gráfico (critério 2).

**S5-3. "Só há 0 meses com dado ()" (médio, lido).** Com `evolucao.length === 0` o aviso sai com parênteses vazios e o gráfico vazio. Correção: caso à parte: "Ainda não há nenhum mês com dado nesta visão." O texto atual para 1 e 2 meses está claro e cordial; manter ("Com poucos meses a evolução ainda não mostra tendência").

**S5-4. Evolução sem tabela equivalente e sem total por mês (médio, lido).** A Distribuição tem `TabelaDados`; a Evolução só o gráfico (`CartaoMotivos.tsx` 125-136). Para leitor de tela e para conferir contagem (principalmente quando o percentual some, S5-1), falta a tabela mês × motivo com contagens. WCAG 1.1.1/1.3.1 (alternativa em texto de gráfico), `lido`. Correção: tabela com Mês, Chamados e uma coluna por motivo (ou "motivo: n").

### Baixo

**S5-5. Evolução perde o "Foco da meta" (baixo, lido).** Na Distribuição o motivo-foco é marcado; na Evolução não. Mais a legenda com todos os motivos (critério 3, séries acima de 6) fica para A3(b). Registro apenas.

**S5-6. Selo longe do título (baixo, lido).** Critério 10 pede o selo "junto ao título"; está dentro do corpo do cartão, abaixo de `extra`. Aceitável nesta etapa; reavaliar com o K-592.

**S5-7. Descrições técnicas (baixo, lido).** "Evolução mensal dos motivos (S5), 100% empilhado" e "(S5)" nos nomes dos gráficos: se forem lidos por leitor de tela ou exibidos como legenda, "100% empilhado" e o código S5 não ajudam o leigo. Sugestão: "Evolução mensal dos motivos de escalação, em porcentagem do mês".

## 3. Textos para leigos (resumo)

- Bons, manter: frase de S3 no molde do dono (resposta primeiro); "Sem prioridade (P1 a P5)" é claro; "P1 a P5 não são percentis" já está no Como ler (S3), então a sigla está explicada; aviso de poucos meses.
- Ajustar: S3-3, S3-4, S5-2, S5-3.
- Não verificado: tom da legenda do selo no tema escuro; o texto "Use com cuidado" é cordial.

## 4. Cores e acessibilidade (todos `lido`, sem medição)

- Cinza `--serie-7` #5b6477 sobre branco: contraste estimado acima de 5:1; #9aa3b5 sobre fundo escuro #161c2a: acima de 6:1. Atende 3:1 de elementos gráficos (WCAG 1.4.11) pela estimativa. Contraste entre a faixa cinza e a vizinha (P5 `--serie-5` #b87a00) não estimado; o QA mede.
- Cinza e laranja-escuro de P5 são distinguíveis também sem cor porque a legenda e a tabela trazem o nome; a informação não depende só da cor (1.4.1) nas duas visões, exceto a Evolução de S5/S6, onde só há legenda (S5-4).
- Selo: texto `--atencao` #8a5a00 sobre `--atencao-fundo` #fff4dc, contraste estimado perto de 5:1; ícone junto, sem depender de cor.
- Botões "Absoluto/Proporção" e "Distribuição/Evolução mensal": `aria-pressed`, grupo rotulado, classe `alvo` (tamanho mínimo não verificado aqui).
- Aviso "Só há N meses" e parágrafo de sem-proporção são `<p>` estáticos, sem `role=status`; ao alternar a visão o aviso nasce com o conteúdo, sem necessidade de anúncio. OK.

## 5. Pergunta ao dono (R-DECISAO)

Em Proporção, S3 deve mostrar também "Sem prioridade (P1 a P5)" em cinza para a pilha fechar 100%? Recomendação: sim (opção a de S3-1). Opção b: manter fora e explicar em frase. Q2 só tratou o absoluto.

## 6. O que não pude fazer

Neste ambiente de delegação não havia ferramenta de shell: não rodei `forge-check`, nem testes, nem vi a tela. A revisão é toda por leitura de código; os achados dependentes de dado (S5-1, S3-1, S3-5) estão marcados como hipótese.
