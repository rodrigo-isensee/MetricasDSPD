# 118, E2.2: avaliação da simulação de uso e triagem das perguntas

Autor: agile-coach. Entrada: capturas do assistente em `/home/rodrigoisensee/pedidos-assistente/simulacao-118/` (operacional, tatico, sustentacao, apontamento, estrategico-visao-geral) e roteiro em `docs/agile/118-simulacao-roteiro.md`. Só leitura; sem nome de pessoa, sem avaliação individual, sem comparação entre times (as capturas só tinham agregados). Marcas (`R-DECISAO`): o que vem das capturas é `medido` (número do assistente na homolog de 26/11, versão de critério 32); a leitura "faz sentido ou não" é `estimado` (julgamento do agile-coach sobre o público, com base na pergunta central de cada um no roteiro, seção 1); quem usa Apontamento e Sustentação continua `suposição` do roteiro.

Contagem: o brief fala em 14 perguntas (4 + 4 + 6); as capturas trazem 15 (5 na Sustentação, 4 no Apontamento, 6 no Estratégico e Visão geral). Triei as 15; a diferença está na Sustentação (a de S6 e PROC, SU5).

## 1. O que faz sentido e o que não faz, por público

Cada público tem uma pergunta central (roteiro, seção 1). "Faz sentido" = o painel responde a ela com um número que ele entende e que não se contradiz.

### Gerente de projetos (pergunta: as apostas certas estão terminando?)

| Painel | Faz sentido | Não faz sentido |
|---|---|---|
| Visão geral | Datas e fontes claras; os alertas por nível batem com os painéis. | O bloco do Estratégico diz "Sem dado real" (motivo: fonte não definida), mas o E1, o E4, o E5, o E9 e o EI-FL3 têm dado. O gerente não recebe nenhum número de projeto no resumo. "O que pede atenção" diz que nada pede, enquanto a API manda 6 alertas. Nenhuma frase explica o que é Operacional, Tático e Estratégico. |
| Estratégico | E1 responde em dias úteis, só com projetos: mediana 122, P85 240. E2 e E3 dizem com clareza que não têm dado. EI-FL3 bate com o E1 no tempo do solicitante. | 22 dos 52 projetos do E1 fecharam em 2 dias (07/09 e 11/09): parece fechamento em lote, e a mediana mistura isso com entrega real. O E1 diz "1% antes de o trabalho começar" e o EI-FL3, no cartão ao lado, "21% fora da nossa gestão" para os mesmos 52 projetos. "Projetos concluídos" no 2º trimestre: 39 no E1 e 123 no E4. "Quantos projetos abertos?" tem quatro respostas (13, 17, 47, 81) sem explicação. O E5 dá "1 semana" para 11 de 17 projetos, mas 54 frentes a 3 por semana levam cerca de 18: as previsões não podem ser todas verdade. |
| Tático (visão de projeto) | T9 e T7 mostram avanço e frentes por projeto. | "Sem projeto" é 55% das frentes abertas no T7. Não existe filtro de projeto. Com o filtro de equipe, T9, T7 e EI-FL2 ficam vazios (K-671). O T6 prevê por prioridade, não por projeto. |
| Operacional, Sustentação, Apontamento | n/a (o gerente de projetos não é o público do fluxo diário). | Se abrir o Apontamento, a frase "Apontamentos completos 6%" parece nota de qualidade do time, mas mede se o card tem iniciativa. |

### Coordenador de time (pergunta: o projeto avança, no ritmo previsto?)

| Painel | Faz sentido | Não faz sentido |
|---|---|---|
| Operacional | Bloqueados com idade e motivo, sem pessoa; vazão e entrada contra saída em linguagem simples; EI-FL1 bate com o O9 no tempo do solicitante; filtro de equipe muda os números e avisa. | Três números para "bloqueados" (51, 53 e 87). O3 diz ciclo mediano de 1 dia e o O9 diz 43 para o mesmo tipo e janela. O4 tem semana de 959 itens contra mediana de 137 (parece fechamento em massa e deixa a vazão e a previsão otimistas). O1 não tem limite de WIP em nenhuma equipe, então "começamos mais do que terminamos" fica sem resposta; a Visão geral traduz isso em "0% dentro do limite". O5 diz "100% do tempo trabalhado; o resto é fila". Pelo menos 9 bases diferentes de "concluídos" na mesma janela, sem explicação. Vários cartões em calibração com "Nada pede atenção" apesar de 70% de acordos vencidos. |
| Tático | T10 responde com texto claro; T3 mostra a divisão das entregas; EI-FL2 é uma frase clara. | T4 diz que chegam 69 e saem 63 por semana (a fila cresce) e mostra razão 0,85 e "semanas para zerar" (a fila diminui). T2: Crítica com prazo de 13 dias e Baixa com 2 parece invertido para leigo. T1 diz "1% antes de assumir" e o EI-FL2 diz 20%. T5 e T14 sem dado. T3 deixa Bug interno fora sem aviso. |
| Sustentação (se o coordenador lidera sustentação) | S3 e S5 respondem em palavras simples; S7 mostra o número de ajustes. | S3 diz "113 abertos de 04/09 a 26/11" e são 179 no período; EI-SUST diz "100% fora da nossa gestão" com 0,01 h de tempo do time; S4 só cobre 5 de 19 chamados P1; "Não informado" é o 2º motivo de escalação e fica atrás de "Expandir". |
| Apontamento | Mapa dia a dia e filtros avisam o recorte. | Utilização por equipe usa a capacidade inteira de cada pessoa em cada equipe em que ela apontou (50.720 h contra 34.264 h reais); o consolidado passa de 100% ao lado do texto "cobre só parte da jornada". |

### Diretoria (pergunta: onde gastamos a capacidade e o que isso produziu?; `suposição`)

| Painel | Faz sentido | Não faz sentido |
|---|---|---|
| Visão geral | Dá a data da coleta e um bloco por nível, com os mesmos números dos painéis. | Em 30 segundos, o Estratégico aparece "sem dado real"; "O que pede atenção" fica vazio por causa da calibração, embora a API mostre atenção nos três níveis (O10 com 334 de 1.179 no backlog acima de 180 dias só existe na API). "Últimas 12 semanas" vale só para dois dos quatro níveis (Estratégico é 12 meses, Sustentação 6 meses). |
| Estratégico | E9 (81 projetos aprovados sem início, 65 esperando mais de 90 dias úteis) é a leitura mais útil para decidir; E4 avisa a exclusão dos 92 projetos sem entrega. | E2 (capacidade por objetivo) e E3 (entrega e resultado) estão vazios, e são exatamente a pergunta da diretoria. O E1 só vê quem terminou, então a espera real da carteira está no E9 e não no E1. |
| Sustentação | Atender e restaurar dentro do combinado é a pergunta da tela e a frase do S2 responde. | A aba diz "chamados" e conta só incidentes desde o critério 32. S6 descreve só a parte do PROC (65% dos fechados ficam fora). |
| Operacional, Tático, Apontamento | Só como leitura derivada do resumo. | Os números de lote (O4, O18, E1, E4) tornam qualquer total de entregas suspeito para quem lê só o resumo. |

Leitura transversal (`estimado`): o que mais atrapalha os três públicos não é um painel em particular, é (a) o mesmo conceito com números diferentes na mesma tela (bloqueados, concluídos, projetos abertos, "antes do início"), (b) um provável fechamento em lote que infla vazão e encolhe o ciclo, e (c) "Sem ..." acima de 30% (Sem projeto 55%, sem fase 94%, sem origem maior que o total). Os três já têm cartão (K-679, K-693 a K-696, K-705 a K-717), exceto os itens do Estratégico, tratados abaixo.

## 2. Triagem das 15 perguntas

Teste de bloqueante (o mesmo da triagem 118, `docs/qa/118-exploratorio-triagem.md`): o conserto não pode ser feito sem a regra e uma das respostas muda número ou meta, não só texto; senão é decisão do time. Antes disso, vi se a pergunta repete decisão dos pedidos 113 a 118 ou cartão aberto (K-668 a K-730).

| # | Pergunta (resumo) | Classe | Onde se resolve |
|---|---|---|---|
| SU1 | S3 conta o mês inicial parcial ou muda a data do texto? | decisão do time | cartão novo |
| SU2 | S4 vale só para chamados com etapa de nível, com linha própria para os sem nível? | duplicada de decisão | P-S3-1 = 1a, K-706 |
| SU3 | EI-SUST: etapa final é espera do cliente? qual etapa é trabalho do time? | duplicada de cartão | K-705 (P-705-1 a P-705-4), K-717 |
| SU4 | A aba diz "incidentes" ou as requisições voltam? | duplicada de decisão | decisão 7a de 23/11, K-716 |
| SU5 | S6 diz na frase principal que descreve só a parte do PROC? | decisão do time | cartão novo (ou ampliar K-660) |
| AP1 | "Card sem iniciativa" conta contra o "completo" ou sai dele? | pergunta ao dono | P-118-A (abaixo) |
| AP2 | Capacidade de quem aponta em várias equipes: ratear ou tirar utilização por equipe? | pergunta ao dono | P-118-B |
| AP3 | Capacidade de 8 h por dia útil é a régua certa, com utilização acima de 100%? | duplicada de decisão | decisão 46c de 25/11 (8 h 48 min), E18.163 |
| AP4 | "Sem vínculo claro" quer dizer o quê? Muda o nome? | decisão do time | K-660 (jargão) ou cartão novo |
| ES1 | Bloco do Estratégico na Visão geral mostra E1 e E9 em vez de "Sem dado real"? | decisão do time | cartão novo |
| ES2 | O que é "projeto concluído": data do E1 ou do E4? Lote entra? | pergunta ao dono | P-118-C |
| ES3 | E1 mostra a parte entre o fim da execução e a conclusão (os 21% do EI-FL3)? | decisão do time | cartão novo, junto do K-619 |
| ES4 | A previsão do E5 divide a vazão entre projetos ou só do portfólio? | pergunta ao dono | P-118-D |
| ES5 | "Projetos abertos" no FL3: 17, 47 ou 81? | decisão do time | cartão novo |
| ES6 | O filtro de setor some do Estratégico ou avisa em cada cartão? | decisão do time | ampliar K-681 |

Conferência de contagem: pergunta ao dono 4 (AP1, AP2, ES2, ES4); decisão do time 7 (SU1, SU5, AP4, ES1, ES3, ES5, ES6); duplicada de decisão 3 (SU2, SU4, AP3); duplicada de cartão 1 (SU3). Soma 15.

### 2.1 Decisões do time (texto, reversível, sem mudar regra)

- SU1 (S3, mês parcial). Decisão: o S3 conta o mês inicial e o marca como parcial, e o texto passa a dizer o recorte que realmente conta ("113" e "179" não podem aparecer para a mesma data). Mesmo padrão já decidido para o mês em andamento do Apontamento (K-666) e para a evolução mensal com 1 ou 2 meses (decisão do dono de 24/11, Q2). Não muda regra de cálculo: faz o número bater com o recorte que o texto já declara. Cartão novo `[back + front] S3`, junto do K-656 (outubro 64 contra 65).
- SU5 (S6, PROC). Decisão: a frase principal diz que o S6 descreve só os chamados que passaram pelos fluxos do PROC e quantos ficaram fora (65%). É a régua SUS-12 (faixa "sem" ou "fora" acima de cerca de 30% precisa aparecer). Cartão novo `[front, texto]`; se o item DEF-5 do K-660 (frase de "fora do cálculo") já cobre, só ampliar.
- AP4 ("Sem vínculo claro"). Decisão: renomear para o que a contagem realmente é (comentário não classificado pelo dicionário; o número é o mesmo do subgrupo "Sem comentário", 5.844) e o AP-ACHADOS explica a diferença para o outro "sem comentário" (6.258). Só texto. Ampliar K-660 (jargão das flags do Apontamento, A3 a A8).
- ES1 (bloco do Estratégico na Visão geral). Decisão: o motivo hoje é falso para E1, E4, E5, E9 e EI-FL3; o bloco passa a dizer que só E2, E3, E6, E7 e E8 estão sem fonte e a levar ao painel. Quais indicadores sobem ao resumo fica para depois da resposta ES2 (o E1 tem o problema de lote). Cartão novo `[back + front]`; relacionado ao K-463 e ao K-466, que tratam do inverso (Estratégico sumindo sem aviso).
- ES3 (E1 e o tempo depois da execução). Decisão: o E1 mostra a parte entre o fim da execução e a conclusão (cerca de 26 dias úteis na mediana), ou, no mínimo e já, a frase "1%" passa a dizer que é só a espera antes do início. O E1 está no impacto do K-619 (redefinição dos três relógios), então entra nele; a frase pode sair antes. Não muda número publicado, acrescenta um bloco.
- ES5 ("projetos abertos"). Decisão: cada cartão nomeia o que conta, sem a palavra solta "abertos": "com frentes em andamento" (T7, 12 depois do K-695), "com frentes no escopo" (T9 e E5, 17), "iniciados e não concluídos" (E4, 47) e "aprovados sem início" (E9, 81). O Como ler junto (K-586) mostra a relação. Nenhuma contagem vira "a" contagem do resumo antes da ES2, porque o 47 depende de "concluído".
- ES6 (setor no Estratégico). Decisão: avisar em cada cartão que o setor não se aplica a projetos (o quadro de projetos está fora do dicionário de setores, SUS-10). É o mesmo conserto mínimo e seguro do K-681 (filtro de Tipo ignorado sem aviso). Ampliar o K-681; tirar o filtro da tela fica reversível depois.

### 2.2 Duplicadas

- SU2 = decisão do dono P-S3-1 = 1a (26/11 16:25; K-706): o S4 mantém a regra de etapa para nível, mostra a linha Sem nível com o número e explica no Como ler.
- SU3 = K-705 (diagnóstico `docs/tecnica/118-k705-diagnostico.md`): as perguntas P-705-1 a P-705-4 já estão lá; enquanto elas não saem, o K-717 tira a frase "100% fora da nossa gestão". Não é pergunta nova desta simulação. A P-705-1 (a fila inicial é tempo do time ou espera?) muda número e passa no teste quando o diagnóstico fechar; a P-705-2 e a P-705-3 são de quem configura o workflow e do time do Acelerato, não do dono.
- SU4 = decisão do dono 7a de 23/11 15:02 (todo cálculo do Acelerato conta só Incidente; Requisição e Problema saem) e K-716 (texto "chamados contra incidentes"). Requisição não volta; o texto passa a dizer incidente.
- AP3 = decisão 46c de 25/11 12:40 (8 h 48 min também na capacidade da aba Apontamento, muda números publicados), E18.163. A captura mostrou `horasPorDiaSegundos` = 8 h: ou a homolog ainda não tem a E18.163, ou o código não a aplicou. Não é pergunta; é conferência (ver Ações). A frase "o apontamento cobre só parte da jornada" com utilização acima de 100% é texto: passa a aparecer só quando a utilização está abaixo de 100%. Sem mostrar quantas pessoas passam da capacidade.

### 2.3 Perguntas ao dono, por peso (as que passam no teste)

Peso = quantos números publicados mudam e quanto risco de decisão errada para o leitor.

**P-118-C · (ES2) O que é um "projeto concluído" e como tratar o lote?** [peso 1: muda E1, E4, EI-FL3, E5 e o resumo]
- Contexto: no mesmo painel, "concluídos no 2º trimestre" é 39 no E1 e 123 no E4 (diferença de até 84 por trimestre). 42% dos 52 projetos do E1 fecharam em 2 dias; em 12 meses há 5 dias com 10 a 12 conclusões cada. Pode ser fechamento em lote no quadro de projetos (o diagnóstico do K-679 trata disso para os cards).
- 1a) [recomendada] Um só "concluído" em todo o Estratégico, o do E1 (a data em que o projeto passou a entregue), com o E4 passando a usá-lo; o lote só se exclui ou se separa depois do diagnóstico. Muda os números do E4 e do EI-FL3 (versão de critério datada, T2.6).
- 1b) Manter dois "concluídos" com nomes diferentes (por exemplo "entregue" e "encerrado"). Só texto, nenhum número muda, mas o gerente continua com dois totais.
- Muda: 1a muda o E4 e o que depende dele (47 em aberto); 1b não muda nada.
- Ressalva: o pedaço do lote não está maduro (depende do diagnóstico estendido do K-679 a projetos); só a definição pode ser respondida agora.

**P-118-D · (ES4) A previsão do E5 dá data por projeto?** [peso 2: o gerente pode prometer prazo ao cliente com o P85]
- Contexto: cada projeto recebe sozinho a vazão do portfólio inteiro (3 frentes por semana); por isso 11 de 17 projetos saem com "1 semana" e a maior previsão é de 5, mas 54 frentes a 3 por semana são cerca de 18 semanas.
- 4a) [recomendada] O E5 mostra a previsão do portfólio (54 frentes restantes, quando terminam) e não publica data por projeto enquanto não houver como dividir a vazão. Muda o número que o gerente vê e remove "1 semana".
- 4b) O E5 divide a vazão entre os projetos abertos (por exemplo em partes iguais). Muda os números e vira regra de cálculo nova na biblioteca (T2.5), com versão de critério.
- Muda: 4a tira a data por projeto; 4b a recalcula.

**P-118-A · (AP1) "Card sem iniciativa" conta contra o "completo" do Apontamento?** [peso 3: a nota 6% passa para 46%]
- Contexto: com o filtro "sem iniciativa" o completo é 0 de 13.776; sem ele, 921 de 2.009 (46%). Hoje "6% completos" mede também se o card tem iniciativa, e 12 de 20 equipes ficam com 0%, por estrutura do quadro e não pelo texto. O "Como ler" diz que a qualidade avalia só o texto.
- 1a) [recomendada] O "completo" mede só o texto: card sem iniciativa sai do denominador e vira uma linha própria ("sem iniciativa", 86%). O Como ler continua como está.
- 1b) Mantém como está e o texto diz que "completo" inclui ter iniciativa.
- Muda: 1a troca o 6% por cerca de 46% e cria uma linha; 1b muda só o texto.
- Relação: K-668 (AP-PROJETO conta como projeto cards que não são projeto) mexe no mesmo conceito de iniciativa; responder antes de a correção do K-668 sair evita refazer.

**P-118-B · (AP2) Utilização por equipe no Apontamento: ratear a capacidade ou tirar da tela?** [peso 4]
- Contexto: cada pessoa entra com a capacidade inteira em cada equipe em que apontou (50.720 h somadas contra 34.264 h reais; 186 linhas de pessoa contra 99), então a utilização por equipe sai subestimada. Ratear pelas horas apontadas faria quase todas as equipes de quem divide o tempo ficar em 100%, o que não diz nada; e a utilização por equipe lado a lado convida a comparar times, o que a regra inviolável proíbe.
- 2a) [recomendada] A tela mostra horas apontadas por equipe e a capacidade só no consolidado e no recorte por setor (onde a pessoa conta uma vez). Remove um número publicado.
- 2b) Ratear a capacidade da pessoa entre as equipes pelas horas apontadas. Muda o número e mantém a utilização por equipe.
- Muda: 2a retira "utilização por equipe"; 2b a recalcula.

## 3. Ações e cartões propostos (quem cria é o Jarvis)

Cartões novos: S3 mês parcial (SU1), S6 PROC (SU5), Visão geral Estratégico (ES1), E1 depois da execução (ES3, ligado ao K-619), rótulos de "projetos abertos" (ES5). Ampliações: K-660 (AP4, talvez SU5), K-681 (ES6). Conferência, sem cartão: AP3 (a capacidade de 8 h 48 min está na homolog? a captura mostra 8 h).

Não derivam desta simulação, mas aparecem nela e já estão no quadro: K-679 (lote), K-693, K-695, K-696, K-705, K-706, K-712, K-727 a K-730.

Dado ausente nunca virou zero neste documento: onde a captura não trouxe o número (por exemplo, a data do lote de cada tipo), a linha diz "depende do diagnóstico".
