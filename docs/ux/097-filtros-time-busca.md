# Pedido 097: filtro de time, busca nos filtros e opções reais

Estado: **aguardando o usuário** (protótipo `docs/ux/prototipos/097-filtros.html` ainda não validado). Nada aqui é "aprovado". Hipóteses estão marcadas como tal.

## Objetivo
O dono quer (1) filtrar por time no Resumo, (2) filtrar por time, e não por pessoa, no Apontamento, (3) digitar para achar a opção nos filtros de lista e (4) ver nos filtros só opções que existem no dado (hoje "Workflow 105", "Workflow 126" aparecem na Equipe; o nome definitivo vem do pedido 098). O resultado esperado é achar um time ou sistema em poucos segundos e nunca ver opção inventada.

## Personas / contexto de uso (hipótese, a partir do pedido e do código)
- Gestor/a de time ou coordenação (desktop, uso semanal): abre o Resumo, quer ver o seu time; no Apontamento, quer ver as horas do time.
- Pessoa de liderança de sustentação (desktop, diário): olha a Sustentação do seu time.
- Uso em tela estreita existe (folha de filtros no mobile); ver CA-14.
- Pergunta aberta ao dono: quem mais usa o Resumo e com que frequência? (hipótese, não confirmado).

## Princípios e limites (CLAUDE.md)
- Filtrar por time não é comparar times: o Resumo continua mostrando UM conjunto de números por bloco, nunca times lado a lado nem ranking.
- BusinessMap e Acelerato nunca se misturam: cada bloco tem o seu filtro, com os times da sua fonte.
- Troca de Pessoa por Time no Apontamento reduz a exposição individual; o cartão de capacidade por pessoa não muda (decisão do dono), mas continua sem ranking e sem meta por pessoa.
- Selecionar mais de um time apresenta resultado consolidado; o aviso existente "O sistema não compara times" é mantido.

## Fluxo
1. Resumo: a pessoa abre o Resumo, vê dois blocos, cada um com o seu filtro "Time: Todos". Abre o filtro do bloco, digita parte do nome, marca um ou mais times; os números e a tendência SÓ daquele bloco atualizam; o outro bloco não muda.
2. Apontamento: a pessoa usa "Time" onde antes havia "Pessoa"; a lista de capacidade por pessoa mostra as pessoas dos times escolhidos.
3. Qualquer filtro de lista: abrir, digitar, marcar, fechar (Esc ou Fechar), com o foco devolvido ao botão.
4. Erro e vazio: ver "Estados".

## Telas

### 1. Resumo (E1)
Onde fica: **dentro de cada bloco**, entre o cabeçalho (título e "Fonte: ...") e os números. Não há barra única no topo da página, porque ela sugeriria que um time vale para as duas fontes (os times de uma fonte não existem na outra).

```
+-- Fluxo de projetos ----------------------------------+
| Fonte: BusinessMap · Dados até 10/11/2026 · 12 semanas |
| [Time: Todos v]                  (Limpar filtros)      |
| Resultado consolidado de 2 times. O sistema não compara times. (só com 2 ou mais)
| chips: Time: Mobile (x)  Time: Qualidade (x)           |
| ...cartões, tendência, links (como hoje)...            |
+--------------------------------------------------------+
+-- Sustentação ----------------------------------------+
| Fonte: Acelerato ...  [Time: Todos v]  ...             |
```

- Componentes: `FiltroMulti` (com a busca de E3), `ChipsFiltros`, aviso consolidado já existente em `BarraFiltros`. Hipótese de implementação (a confirmar com o arquiteto): estado na URL com parâmetro por bloco, para link compartilhável.
- Rótulo: "Time" nos dois blocos (hoje há "Equipe" em outros painéis; ver pergunta Q-2).
- Estados: carregando (botão desabilitado "Time: carregando…", altura reservada para não saltar); vazio (botão desabilitado "Time: sem opções" e frase explicando); erro (botão "Time: indisponível" que abre mensagem com "Tentar de novo"; os números do bloco continuam visíveis, sem filtro); sem permissão: não se aplica (painéis sem papel restrito, hipótese).
- Seleção sem dado: se o time selecionado tem menos de 20 itens na janela, o bloco aplica a regra existente (abaixo de 20 itens não publica percentis) e diz isso no lugar do número.
- Interações: marcar/desmarcar aplica na hora (padrão atual); "Limpar" volta a "Todos".

### 2. Apontamento (E2)
Ordem atual: período, pessoa, projeto, tipo, subgrupo, subtarefa, qualidade. Nova ordem: período, **time**, projeto, tipo, subgrupo, subtarefa, qualidade. O filtro Pessoa sai. Cartão de capacidade por pessoa, ordem e "Ocultar possíveis erros" ficam iguais.
- A "linha de nomes ocultos" e a "nota de outra área" hoje moram sob o filtro Pessoa. Elas descrevem pessoas, não o time. Proposta: mover para junto do cartão de capacidade (Q-3, decisão do arquiteto e do dono).
- Chip passa a "Time: X". Links antigos com `pessoa=` na URL: tratados como valor não mais suportado, com o aviso existente "Valor inválido ignorado em: pessoa" (sem quebrar a página).
- Dado: como o apontamento sabe o time de uma pessoa/lançamento é questão do arquiteto (E1.2). Pessoa em mais de um time, ou sem time: ver Q-4.
- Estados: iguais aos do Resumo.

### 3. Busca nos filtros de lista (E3)
Vale para todo `FiltroMulti`: Equipe/Time, Tipo, Sistema, Prioridade, Projeto, Subgrupo, Subtarefa, Qualidade; popover e folha mobile. Período não é lista e não muda.

```
[Time: Todos v]
+--------------------------+
| Buscar                   |
| [ digite para buscar   ] |
| 3 opções encontradas de 60.   <- aria-live
| 1 selecionada fora da busca (continua aplicada).
| [ ] Integrações          |
| [x] Mobile               |
| ...(rola dentro da lista)|
| [Limpar seleção]  [Fechar]
+--------------------------+
```

- Campo "Buscar" com rótulo visível, foco inicial ao abrir. A lista continua sendo um grupo de caixas de marcação (padrão atual, que já funciona com leitor de tela); o campo apenas filtra as caixas exibidas. Escolha deliberada: não é combobox ARIA com `aria-activedescendant`, mais frágil e sem ganho para seleção múltipla.
- Comparação sem diferenciar maiúsculas e acentos ("integracoes" acha "Integrações"), em qualquer parte do nome.
- Teclado: Seta para baixo no campo vai à primeira opção; setas movem entre opções; Seta para cima na primeira volta ao campo; Espaço marca; Enter no campo, com exatamente uma opção visível, a marca; Esc com texto no campo limpa o texto; Esc sem texto fecha o popover e devolve o foco ao botão. Tab percorre campo, lista, "Limpar seleção" e "Fechar".
- A busca não altera a seleção. Opções marcadas e fora da busca continuam aplicadas e são contadas na mensagem. "Limpar seleção" limpa a seleção toda e mantém o texto da busca.
- O texto da busca zera ao fechar o popover (e não vai para a URL).
- Sem resultado: "Nenhuma opção com "xyz"." na lista, e anúncio "Nenhuma opção encontrada." para leitor de tela.
- Muitos itens: lista com altura máxima e rolagem própria (como hoje, 256 px); com mais de 12 opções mostra "N opções" sob o campo. Sem paginação.
- Listas curtas (2 a 3 opções): a busca aparece mesmo assim, por consistência (o dono pediu "todos os filtros de lista"). Alternativa a validar: ocultar o campo com 5 opções ou menos (Q-1).
- Nomes longos: no botão, o valor é cortado com reticências (largura máxima 280 px) e o nome completo fica no `title` e no `aria-label`; na lista, o nome quebra em várias linhas (sem cortar); na folha mobile idem.

### 4. Opções do dado real (E4)
- Todas as opções vêm da base: Tipo do Operacional deixa a lista fixa; times da Sustentação deixam a lista fixa de 3 SSSC; os times passam a refletir o pedido 098.
- Só aparece opção que existe no recorte: opção sem nenhum item no período/janela não é listada (hipótese a confirmar com o arquiteto; alternativa: listar com "(0)"; recomendação: não listar).
- Ordem alfabética fixa, para a posição não variar entre visitas.
- Nomes provisórios ("Workflow 105"): o filtro mostra o nome que o dado trouxer; a troca por nomes legíveis é do pedido 098, não deste.
- Estados: ver Telas 1 e 3 (carregando, vazio, erro).
- Filtro vazio: botão desabilitado com `aria-disabled`/`disabled` e frase "Ainda não há <itens> na base para este período. O filtro aparece quando houver dados." Não esconder o filtro, para a barra não mudar de forma de um painel a outro.
- Link com valor que deixou de existir: aviso existente de valor inválido (sem erro de página).

## Necessidades de dados
- Resumo/fluxo: lista de times do BusinessMap (id, nome), e os números do bloco aceitando filtro por time.
- Resumo/sustentação: lista de times do Acelerato (id, nome), e números do bloco aceitando o filtro. Depende do pedido 098.
- Apontamento: lista de times e como relacionar lançamento/pessoa ao time (arquiteto, E1.2); o filtro Pessoa e sua lista deixam de ser lidos pela tela de filtros, mas a capacidade por pessoa continua.
- Opções de Tipo, Sistema, Prioridade e demais filtros lidas da base no recorte do período; id estável + nome. Sem colunas de pessoa na API do projeto (GRANT por coluna).
- A busca é local (no navegador) sobre a lista já carregada; não precisa de endpoint.
- Limite a confirmar: até quantas opções por lista (hipótese: até algumas centenas; acima disso, busca no servidor).

## Microcopy
- Botão: "Time: Todos" / "Time: Mobile" / "Time: 3 selecionados" / "Time: carregando…" / "Time: sem opções" / "Time: indisponível".
- Campo: rótulo "Buscar", texto de ajuda "Digite para buscar".
- Contagem: "3 opções encontradas de 60." / "1 opção encontrada de 60." / "Nenhuma opção encontrada."
- Fora da busca: "1 selecionada fora da busca (continua aplicada)." / "2 selecionadas fora da busca (continuam aplicadas)."
- Sem resultado na lista: "Nenhuma opção com "texto"."
- Rodapé: "Limpar seleção", "Fechar".
- Vazio: "Ainda não há times na base para este período. O filtro aparece quando houver dados."
- Erro: "Não foi possível carregar as opções de Time." + botão "Tentar de novo".
- Aviso consolidado (existente): "Resultado consolidado de N times. O sistema não compara times."
- Link antigo: "Valor inválido ignorado em: pessoa."

## Critérios de aceite
- CA-1 QUANDO a pessoa abre o Resumo O SISTEMA DEVE exibir um filtro "Time" dentro do bloco Fluxo e outro dentro do bloco Sustentação, ambos com valor inicial "Todos".
- CA-2 O SISTEMA DEVE listar no filtro do bloco Fluxo apenas times do BusinessMap e, no do bloco Sustentação, apenas times do Acelerato.
- CA-3 QUANDO a pessoa marca um time no bloco Fluxo O SISTEMA DEVE atualizar os números e a tendência do bloco Fluxo e não alterar o bloco Sustentação (e vice-versa).
- CA-4 ENQUANTO dois ou mais times estão marcados em um bloco O SISTEMA DEVE exibir "Resultado consolidado de N times. O sistema não compara times." e um único conjunto de números, sem números por time.
- CA-5 O SISTEMA NÃO DEVE exibir, em nenhum bloco, números de times lado a lado, ordenação de times nem soma de BusinessMap com Acelerato.
- CA-6 SE o time marcado tem menos de 20 itens na janela ENTÃO O SISTEMA DEVE manter a regra de não publicar percentis e informar o motivo no lugar do número.
- CA-7 QUANDO a pessoa abre o Apontamento O SISTEMA DEVE exibir o filtro "Time" no lugar de "Pessoa", e NÃO DEVE exibir o filtro "Pessoa".
- CA-8 QUANDO a pessoa marca um time no Apontamento O SISTEMA DEVE restringir os dados do período, e a lista de capacidade por pessoa, às pessoas daquele time, sem alterar o formato do cartão de capacidade.
- CA-9 SE o link traz o parâmetro `pessoa` ENTÃO O SISTEMA DEVE ignorá-lo, exibir "Valor inválido ignorado em: pessoa." e manter a página funcional.
- CA-10 QUANDO a pessoa abre qualquer filtro de lista O SISTEMA DEVE exibir o campo "Buscar" com rótulo visível e dar foco a ele.
- CA-11 QUANDO a pessoa digita no campo O SISTEMA DEVE exibir só as opções cujo nome contém o texto, sem diferenciar maiúsculas nem acentos, e anunciar a contagem a leitores de tela (região `aria-live="polite"`).
- CA-12 SE nenhuma opção corresponde ao texto ENTÃO O SISTEMA DEVE exibir "Nenhuma opção com "texto"." e anunciar "Nenhuma opção encontrada.".
- CA-13 QUANDO a busca oculta opções já marcadas O SISTEMA DEVE manter a seleção aplicada e informar quantas estão fora da busca.
- CA-14 QUANDO a pessoa usa o teclado O SISTEMA DEVE permitir: Seta para baixo do campo à lista, setas entre opções, Espaço para marcar, Enter com uma única opção visível para marcá-la, Esc com texto para limpar o texto e Esc sem texto para fechar e devolver o foco ao botão do filtro.
- CA-15 QUANDO a pessoa fecha o popover O SISTEMA DEVE zerar o texto da busca e NÃO DEVE gravá-lo na URL.
- CA-16 ONDE o filtro aparece na folha mobile O SISTEMA DEVE oferecer o mesmo campo de busca e as mesmas regras de CA-10 a CA-15 dentro da folha.
- CA-17 O SISTEMA DEVE preencher cada filtro de lista (Time, Tipo, Sistema, Prioridade, Projeto, Subgrupo, Subtarefa) só com opções lidas do dado real, sem lista fixa no código.
- CA-18 O SISTEMA DEVE exibir as opções em ordem alfabética estável.
- CA-19 ENQUANTO as opções carregam O SISTEMA DEVE mostrar o botão desabilitado com "carregando…", reservar a altura da barra e NÃO DEVE provocar salto de layout.
- CA-20 SE a lista chega vazia ENTÃO O SISTEMA DEVE manter o filtro visível e desabilitado com "sem opções" e exibir a frase de vazio.
- CA-21 SE o carregamento das opções falha ENTÃO O SISTEMA DEVE exibir "Time: indisponível" (ou o rótulo do filtro), mensagem com `role="alert"` ao abrir e o botão "Tentar de novo", sem esconder os números do painel.
- CA-22 SE o nome de uma opção é longo ENTÃO O SISTEMA DEVE cortar com reticências no botão (nome completo em `title` e `aria-label`) e quebrar em linhas na lista, sem rolagem horizontal.
- CA-23 O SISTEMA DEVE manter alvo de toque mínimo de 24×24 px, foco visível e contraste 4,5:1 em todos os controles novos.

## Perguntas abertas (uma por vez, para o dono; `R-DECISAO`)
- Q-1 Campo de busca em toda lista, mesmo com 2 a 5 opções? Recomendação: sim, em todas (consistência, e foi o pedido).
- Q-2 Rótulo "Time" ou "Equipe"? Os painéis hoje dizem "Equipe". Recomendação: "Time" em todo o produto (a palavra do dono); troca única, junto com este pedido.
- Q-3 Mover a linha de nomes ocultos e a nota de outra área para junto do cartão de capacidade? Recomendação: sim.
- Q-4 No Apontamento, pessoa que atua em mais de um time ou sem time: aparece em cada time / em "Sem time"? Depende do dado (arquiteto).
- Q-5 Opção sem itens no período entra na lista? Recomendação: não.

## Validação
Roteiro para o dono abrir `docs/ux/prototipos/097-filtros.html` no navegador:
1. Aba Resumo: marque um time no bloco Fluxo e veja que o bloco Sustentação não muda; marque dois e leia o aviso.
2. Aba Apontamento: confira que "Time" substituiu "Pessoa" e que a capacidade por pessoa segue como antes.
3. Aba "Busca e estados": digite "integ", "xyz", "financeiro"; use setas, Enter e Esc; experimente muitos itens, nomes longos, vazio, carregando e erro.
Retorno do dono: **aguardando o usuário** (sem frase literal registrada).
