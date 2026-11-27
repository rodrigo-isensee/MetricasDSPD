# K-627: visão diária por pessoa na aba Apontamento

Pedido 118, etapa E6.501. Autor: ux-designer, 27/11/2026. Só especificação, sem código; em paralelo ao desenho do arquiteto (E6.500). Sem protótipo nesta etapa (o brief pede só a especificação); a validação do dono sobre a tela fica **aguardando o usuário**. Nada aqui está aprovado. Hipóteses marcadas `[hipótese]`. Acessibilidade: tudo `lido` (pelo desenho e pelos documentos), nada `medido`; o QA mede com `@axe`.

## Base lida
- Decisão do dono (pedido 113, 27/11 16:02, pergunta 37): "pode fazer e ignroar a regra eu quero ver as pessoas." Exceção no `CLAUDE.md` da develop, linha 16 (3edf930f6): horas apontadas por dia de cada pessoa, só na aba Apontamento, para a gestão, com as travas: worklog do BusinessMap, sem ranking, sem meta por pessoa, sem comparação entre pessoas, ordem alfabética, sem semáforo, fora da exportação, comentário nunca chega à base, papel de banco dedicado e rota única (ADR 0020). Esta worktree ainda não tem essa linha; li a exceção pelo brief.
- Decisões do dono sobre a aba no pedido 059: quem vê = qualquer usuário do painel (C); cláusulas o1 (ordem neutra, alfabética; ordenar por total é escolha de quem lê), o2 (sem semáforo, faixa de bom ou ruim, nem comparação com a média), o3 (percentual por pessoa só com 20 apontamentos ou mais; abaixo disso, só soma e contagem), o4 (aba fora da exportação); "do time" = quem foi responsável por card do DSPD em 12 meses, as demais pessoas somadas em "Outra área", sem nome; horas só para capacidade, utilização e distribuição do tempo, nunca esforço de entrega, velocidade, custo ou meta.
- Pedido 113: regularidade por pessoa (37c, 38c, 55b, 56a, 59a): tabela única com todas as pessoas, ordem alfabética, sem ranking, sem cor de bom ou ruim, com a frase "os números não servem para comparar pessoas", impressão bloqueada; 53b: marca `genérico` só para hora de ausência com comentário curto; K-600 (26/11): modos Por projeto e Por setor e equipe, nota fixa do mapa no modo projeto.
- Pedido 118: nenhuma decisão do dono sobre o K-627 além das acima (a linha 1715 do histórico registra só a espera pela exceção).
- Tela que existe hoje (`docs/ux/097-k303-vazio-e-mapa.md`, `097-revisao-k286.md`, `113-k600-modos.md`): a seção "Dia a dia" já traz o cartão `AP-DIARIO`, mapa de calor pessoa x dia com tabela alternativa, janela própria (`diarioDe`/`diarioAte`), recorte só por Equipe, rótulo "Pessoa n" (nomes desligados), "Outra área" fora do mapa. **O K-627 é a evolução desse cartão, não uma tela nova.**

## Objetivo
A gestão que abre a aba Apontamento precisa ver, para cada pessoa do time, quantas horas ela apontou em cada dia da janela, com o nome, para perceber dias sem apontamento e conferir a capacidade do time. A leitura é de registro de horas, nunca de desempenho: sem ordem por quantidade, sem cor de bom ou ruim, sem comparação.

## Personas / contexto de uso
Gestão e liderança do DSPD, computador na maior parte do tempo e celular para consulta; uso semanal (mesma persona do K-600). Qualquer usuário do painel alcança a aba (decisão C do dono em 059); por isso a tela tem de ser segura de ler por quem não é gestão. `[hipótese]` quem lê não é avaliado pelo que vê; a frase de aviso abaixo existe por isso.

## Alternativas comparadas
- **A. Evoluir o cartão "Dia a dia" existente, trocando "Pessoa n" pelo nome (escolhida).** Prós: zero tela nova, um só lugar para as horas por dia, herda janela, nota do modo, tabela alternativa, vazio e teclado já aprovados; a grade já é "capacidade, sem semáforo" (059). Contras: o cartão ganha peso por trazer dado pessoal; exige o aviso e a trava de ambiente.
- **B. Seção nova "Horas por pessoa" abaixo do mapa, com tabela dia a dia.** Prós: separa o dado pessoal do mapa agregado. Contras: duas grades com o mesmo dado lado a lado; o mapa existente já é por pessoa, então a separação é artificial.
- **C. Uma pessoa por vez (lista de nomes, abrir a pessoa).** Prós: expõe menos de uma vez. Contras: o dono já rejeitou esse formato para a regularidade (55b, "todas as pessoas abertas numa tabela só"), e esconde o padrão do time, que é o uso da capacidade.

Escolhida: A. Esforço baixo no front (rótulo, cabeçalho, aviso); o peso está na rota e no GRANT (arquiteto e segurança).

## Fluxo
1. A pessoa abre a aba Apontamento. A seção "Dia a dia" aparece como hoje, agora com o título "Horas por dia, por pessoa".
2. Vê uma linha por pessoa em ordem alfabética (sem opção de ordenar por total) e uma coluna por dia da janela; cada célula mostra as horas do dia.
3. Escolhe a janela nas datas do próprio cartão (como hoje). O filtro Equipe da barra recorta as linhas; os demais filtros não afetam o cartão (regra atual).
4. Alternativos: sem apontamento na janela, janela longa demais, pessoa com poucos apontamentos, erro de carga, modo Por projeto (nota fixa do K-600 continua), celular (tabela por pessoa, ver Telas).

## Telas
### Cartão "Horas por dia, por pessoa" (seção "Dia a dia" da aba Apontamento)
Wireframe, 1280 px (valores fictícios):
```
## Dia a dia
+- Horas por dia, por pessoa -------------------------------------------+
| Aviso fixo: Estas horas são o registro do que foi apontado, para ver  |
| a capacidade do time. Os números não servem para comparar pessoas.    |
| Janela: De [10/11/2026] Até [23/11/2026]      Equipe: Mobile (barra)  |
| O mapa mostra todas as horas das pessoas, em qualquer projeto: ele... |  <- nota do modo (K-600)
|                 seg  ter  qua  qui  sex  sáb  dom  seg ...   Soma     |
| Ana Souza       8,5  8,5  7,0   -   8,5   .    .   8,0       40,5 h   |
| Bruno Lima      6,0  8,5  8,5  8,5  4,0   .    .    -        35,5 h   |
| Carla Dias *    2,0   -    -   1,0   -    .    .    -         3,0 h   |
| * Poucos apontamentos (8): só soma e contagem, sem dias completos.    |
| Outra área: somada, sem nome (fora desta grade)                       |
| Legenda: quanto mais escuro, mais horas apontadas. Não indica bom     |
| ou ruim. "-" = sem apontamento neste dia. "." = fim de semana.        |
| [Ver como tabela]                                                      |
+-----------------------------------------------------------------------+
Filtros aplicados: Equipe Mobile · Não afetado por: período, tipo, projeto
```
- Componentes existentes: `CartaoDiario`, `Secao`, `AvisoCriterio`, `EstadoVazio`, `useRotulos` (passa a devolver o nome quando o ambiente permite), tabela alternativa existente. Novos: nenhum.
- **Ordem das linhas:** alfabética pelo nome (ordem de localidade pt-BR, sem distinguir maiúscula nem acento). Sem botão, cabeçalho clicável ou atalho que reordene por soma ou por qualquer valor (mais estrita que a o1, por decisão do brief: "lista em ordem alfabética"). A coluna "Soma" é informação, não chave de ordem.
- **Escala de cor:** um só matiz neutro (ex. azul acinzentado) em até cinco degraus por horas absolutas (0, até 2, até 4, até 6, mais de 6 h); **o número da hora está escrito em toda célula** (cor nunca é o único sinal). Nenhuma célula é vermelha, amarela ou verde; nenhum limite de "dia completo" ou "faltou" é pintado. O dia atípico existente continua com ícone e texto `sr-only`, sem juízo.
- **Dia sem apontamento:** célula com "-" e texto `sr-only` "sem apontamento", em cinza neutro, sem destaque. Fim de semana e feriado: "." com `sr-only` "sem expediente" `[hipótese]` o calendário de dias úteis vem da biblioteca (horas em dias úteis, regra do projeto).
- **Ausência (férias, afastamento, licença):** `[hipótese]` dependente da 49a/54a e do B1 da regularidade: se o dado de ausência chegar na rota, a célula diz "Ausência" em cinza neutro; se não, a célula é "-" como qualquer outro dia sem apontamento. Pergunta P-2 ao arquiteto.
- **Amostra pequena (cláusula o3):** a pessoa com menos de 20 apontamentos na janela mostra só horas por dia, soma e a contagem de apontamentos; nenhuma porcentagem, razão com a capacidade, nem contagem de "dias completos". O marcador `*` ao lado do nome e a nota de rodapé dizem isso. Pessoa com 20 apontamentos ou mais pode ter a coluna "Dias com apontamento" (contagem, não percentual) além da soma; percentual por pessoa não existe nesta visão `[hipótese]` (a regularidade tem a sua tela).
- **Comentário:** o cartão nunca mostra comentário nem sugere ler um; nenhum campo de texto livre existe na rota (trava da exceção).
- **Exportação e impressão (o4, 56a):** o cartão não tem botão de exportar nem de copiar tabela; a folha de impressão oculta o cartão e, no lugar, imprime "Este cartão não é impresso. Os números não servem para comparar pessoas."
- **Mobile (< 768 px):** a grade vira tabela por pessoa em ordem alfabética, cada pessoa um bloco recolhível fechado com o nome e a soma; aberto, mostra a lista "dia: horas" apenas dos dias da janela (só os dias com apontamento mais um resumo "N dias sem apontamento"). Sem rolagem horizontal obrigatória. Alvo do botão do bloco ≥ 44 px.
- **Janela:** o seletor de datas existente; `[hipótese]` máximo de 31 dias corridos; acima disso a tela mostra "A janela passa de 31 dias. Escolha datas mais próximas para ver dia a dia." e não consulta. O valor máximo é do arquiteto (peso de consulta).

### Estados
- **Carregando:** altura do cartão reservada, texto `status` "Carregando as horas por dia." (sem esqueleto de pessoas, para não sugerir quem há).
- **Vazio:** ver Microcopy (`diario-sem-pessoas` com o texto novo). O vazio do período da aba (K-303) continua independente.
- **Erro:** "Não foi possível carregar as horas por dia. Tente de novo." + botão "Tentar de novo"; os demais cartões da aba permanecem.
- **Sucesso:** grade ou lista como acima.
- **Sem permissão:** a rota é do papel dedicado e não depende de login (decisão C); se a rota recusar (ambiente sem a permissão de nome), o cartão cai para o rótulo "Pessoa n" como hoje, com a frase "Neste ambiente os nomes não são exibidos." Não é erro: é o estado atual do cartão.
- **Ambiente sem nomes `[hipótese]`:** vale a decisão de 059 (P-1: nome real só onde o dono controla; depois, login pelo AD). A decisão do dono desta vez ("eu quero ver as pessoas") não diz em que ambiente; ver Perguntas.

### Interações
- Tab chega às células por setas (padrão do mapa atual: grade com foco e setas); Enter/Espaço não faz nada além de ler a célula.
- "Ver como tabela" alterna a grade para a tabela alternativa; "Ver como mapa" volta. O foco permanece no botão.
- Mudar a Equipe na barra atualiza as linhas e anuncia "Horas por dia atualizadas: N pessoas."
- Nenhum clique no nome abre outra visão (sem perfil, sem histórico por pessoa).

## Necessidades de dados (para o back-end)
- Por pessoa do time e por dia da janela: horas apontadas (segundos), contagem de apontamentos da janela por pessoa (para o o3), marca de dia atípico (já existe) e, se existir, marca de ausência. Nome de exibição só no ambiente que permite nomes.
- "Outra área": uma linha somada, sem nome, fora da grade.
- Fonte única: worklog do BusinessMap; nunca Acelerato. Tempo em horas, dias úteis pela biblioteca (T2.5). Nenhum campo de comentário ou texto livre. Nenhuma coluna de ranking, média do time, meta ou percentil por pessoa.
- Sem estatística (percentil) publicada; a regra dos 20 aqui é a o3 (apontamentos por pessoa), não os 20 itens de percentil.

## Microcopy
- Título da seção/cartão: `Horas por dia, por pessoa`
- Aviso fixo (sempre visível, não recolhível): `Estas horas são o registro do que foi apontado, para ver a capacidade do time. Os números não servem para comparar pessoas.`
- Legenda: `Quanto mais escuro, mais horas apontadas. A cor não indica bom nem ruim. "-" é dia sem apontamento e "." é dia sem expediente.`
- Nota de amostra pequena (rodapé, uma vez): `* Poucos apontamentos na janela (menos de 20): mostramos só as horas por dia, a soma e a quantidade de apontamentos.`
- Tooltip/rótulo `sr-only` da célula: `Ana Souza, segunda-feira 10 de novembro: 8,5 horas apontadas.` / `... sem apontamento.` / `... sem expediente.`
- Nota do modo (já aprovada no K-600): modo projeto `O mapa mostra todas as horas das pessoas, em qualquer projeto: ele serve para ver dias sem apontamento, não o total do projeto.`; modo setor e equipe `O mapa segue o setor e a equipe escolhidos.`
- Outra área: `As pessoas de outras áreas aparecem somadas, sem nome.`
- Vazio: título `Nenhum apontamento nesta janela`; corpo `Ninguém do time apontou horas entre 10/11/2026 e 23/11/2026. Troque as datas do cartão ou remova o filtro Equipe.`; botões `Remover filtro Equipe` (se houver) e `Trocar as datas`.
- Erro: `Não foi possível carregar as horas por dia. Tente de novo.` botão `Tentar de novo`.
- Janela longa: `A janela passa de 31 dias. Escolha datas mais próximas para ver dia a dia.`
- Impressão: `Este cartão não é impresso. Os números não servem para comparar pessoas.`
- Sem nomes no ambiente: `Neste ambiente os nomes não são exibidos.`
- Botões: `Ver como tabela` / `Ver como mapa`.
- Comparação proibida: nenhum texto do cartão usa "melhor", "pior", "abaixo", "acima da média", "meta", "produtividade", "desempenho", "ranking".

## Acessibilidade (lido)
- Grade com `role="grid"`, cabeçalhos de linha (nome) e coluna (dia com data completa em `aria-label`), setas navegam, foco visível ≥ 3:1; tabela alternativa e botão para alternar já existem.
- Cor não é o único sinal: número em toda célula; "-" e "." têm texto `sr-only`; o matiz neutro mantém contraste do número ≥ 4.5:1 sobre todos os cinco degraus (conferir os degraus no QA).
- Anúncio por `role="status"` existente (uma região só, como no K-303).
- Alvos ≥ 24 px (desktop) e ≥ 44 px (celular); `prefers-reduced-motion` sem animação no cartão; reflow a 320 px por blocos recolhíveis.
- Ordem de foco: aviso fixo, janela, botão de visão, grade.

## Perguntas abertas (R-DECISAO, uma por vez, com recomendação)
1. **Em que ambientes o nome real aparece?** A decisão de 059 (nome só na máquina do dono ou rede local sob controle, depois login pelo AD) pode conflitar com "qualquer pessoa que acesse o painel" (38c, regularidade). Recomendação: valer a mesma regra da regularidade já decidida (38c), e o cartão cair para "Pessoa n" onde o nome estiver desligado. Reversível.
2. **O dado de ausência (férias, afastamento) aparece na célula como "Ausência"?** Recomendação: sim, se o B1 da regularidade já o entrega na rota, em cinza neutro; senão "-". Ao arquiteto.
3. **Janela máxima de 31 dias?** Recomendação: 31 dias corridos; valor final do arquiteto pelo custo da consulta.
4. **A coluna "Dias com apontamento" (contagem) entra para quem tem 20 apontamentos ou mais?** Recomendação: sim, só contagem, nunca percentual.

## Critérios de aceite
- CA-1 QUANDO a pessoa abre a aba Apontamento com a janela do cartão preenchida O SISTEMA DEVE exibir, na seção "Dia a dia", o cartão "Horas por dia, por pessoa" com uma linha por pessoa do time e uma coluna por dia da janela, cada célula com as horas apontadas escritas em número.
- CA-2 O SISTEMA DEVE listar as pessoas em ordem alfabética do nome, ordem de localidade pt-BR sem distinguir maiúscula nem acento, e NÃO DEVE oferecer cabeçalho clicável, botão ou atalho que reordene por soma ou por qualquer valor.
- CA-3 O SISTEMA NÃO DEVE usar cor vermelha, amarela ou verde, ícone de alerta ou texto de julgamento nas células, nas somas ou nas legendas; a escala é de um só matiz neutro em cinco degraus por horas absolutas.
- CA-4 O SISTEMA DEVE manter visível, sem poder recolher, o aviso "Estas horas são o registro do que foi apontado, para ver a capacidade do time. Os números não servem para comparar pessoas." acima da grade.
- CA-5 O SISTEMA NÃO DEVE exibir média do time, meta, percentual, posição, percentil nem comparação entre pessoas ou entre equipes em nenhuma parte do cartão.
- CA-6 SE a pessoa tem menos de 20 apontamentos na janela ENTÃO O SISTEMA DEVE mostrar dela só as horas por dia, a soma e a quantidade de apontamentos, com o marcador `*` e a nota "* Poucos apontamentos na janela (menos de 20): mostramos só as horas por dia, a soma e a quantidade de apontamentos.", sem percentual nem contagem de dias completos.
- CA-7 O SISTEMA DEVE somar as pessoas de fora do time em uma linha "Outra área", sem nome, fora da grade, e exibir a frase "As pessoas de outras áreas aparecem somadas, sem nome."
- CA-8 QUANDO a pessoa escolhe a Equipe na barra O SISTEMA DEVE recortar as linhas pela equipe e manter os demais filtros da barra sem efeito sobre o cartão, com o rodapé "Filtros aplicados: Equipe X · Não afetado por: ...".
- CA-9 QUANDO a janela não tem apontamento de ninguém do time O SISTEMA DEVE exibir "Nenhum apontamento nesta janela" com o texto do vazio e os botões "Remover filtro Equipe" (se houver filtro) e "Trocar as datas", sem grade vazia.
- CA-10 SE a janela escolhida passa de 31 dias ENTÃO O SISTEMA DEVE exibir "A janela passa de 31 dias. Escolha datas mais próximas para ver dia a dia." e NÃO DEVE consultar a rota.
- CA-11 O SISTEMA NÃO DEVE oferecer botão de exportar, copiar ou baixar o cartão e DEVE substituir o cartão, na impressão, por "Este cartão não é impresso. Os números não servem para comparar pessoas."
- CA-12 O SISTEMA NÃO DEVE exibir comentário, descrição, título de card nem outro texto livre do apontamento em nenhum estado do cartão.
- CA-13 ONDE o ambiente não permite nomes O SISTEMA DEVE rotular as pessoas "Pessoa 1", "Pessoa 2"... na ordem numérica dos rótulos (a rota não entrega o nome, então não há ordem alfabética a revelar), sem expor o nome, e exibir "Neste ambiente os nomes não são exibidos."
- CA-14 QUANDO a pessoa foca uma célula por teclado O SISTEMA DEVE anunciar "<nome>, <dia da semana> <dia> de <mês>: <horas> horas apontadas." (ou "sem apontamento", "sem expediente") e permitir navegar pelas setas, com foco visível.
- CA-15 QUANDO a largura é menor que 768 px O SISTEMA DEVE mostrar um bloco recolhível por pessoa, em ordem alfabética, fechado, com nome e soma, e alvo de toque de pelo menos 44 px, sem rolagem horizontal obrigatória a 320 px.
- CA-16 QUANDO a pessoa aciona "Ver como tabela" O SISTEMA DEVE mostrar a tabela alternativa com os mesmos valores e ordem, e manter o foco no botão, que passa a dizer "Ver como mapa".
- CA-17 SE a carga do cartão falha ENTÃO O SISTEMA DEVE exibir "Não foi possível carregar as horas por dia. Tente de novo." com "Tentar de novo", mantendo os demais cartões da aba.
- CA-18 O SISTEMA DEVE usar só o worklog do BusinessMap, e NÃO DEVE misturar Acelerato, Story, frente ou projeto no cartão.
- CA-19 QUANDO o modo é Por projeto O SISTEMA DEVE exibir a nota "O mapa mostra todas as horas das pessoas, em qualquer projeto: ele serve para ver dias sem apontamento, não o total do projeto."; no modo Por setor e equipe, "O mapa segue o setor e a equipe escolhidos."
- CA-20 O SISTEMA NÃO DEVE usar nos textos do cartão as palavras "melhor", "pior", "meta", "produtividade", "desempenho", "ranking" nem "acima da média".

## Rastreabilidade com as travas da exceção
| Trava | Onde fica garantida |
|---|---|
| Só a aba Apontamento, para a gestão | Cartão dentro da seção "Dia a dia"; nenhuma outra tela; CA-1, CA-18 |
| Worklog do BusinessMap | CA-18; necessidades de dados |
| Sem ranking, sem comparação, sem meta | CA-2, CA-5, CA-20 |
| Ordem alfabética | CA-2 |
| Sem semáforo | CA-3 |
| Fora da exportação | CA-11 |
| Comentário nunca chega | CA-12; necessidades de dados |
| o3 (amostra pequena) | CA-6 |
| Papel dedicado e rota única (ADR 0020) | Responsabilidade do arquiteto e da segurança (E6.500); aqui só as necessidades de dados |

Melhoria de fábrica vista: nenhuma.
