# 118, E2.1: simulação de uso dos painéis pelos públicos reais (passo 1, roteiro)

Autor: agile-coach. Origem: ordem do dono de 2026-11-26 13:46 ("tentar simular o uso e ver o que faz sentido ou não"). Só leitura; nenhum nome de pessoa entra em captura, relatório ou nota. Os agentes não alcançam a homolog: o assistente executa o roteiro, grava as respostas na tabela de captura (seção 3) e devolve. O passo 2 (avaliação cartão a cartão e perguntas ao dono, com recomendação) só começa com a captura gravada.

Marcas (`R-DECISAO`): quem usa FL1, FL2 e FL3 é `confirmado` (`docs/proposta-metricas-ageis.md`, tabela "Nível · Quadro · Card"). Quem usa Apontamento e Métricas complementares é `suposição` do agile-coach (a proposta e o briefing não os descrevem); vai ao dono no passo 2.

## 1. Públicos e a pergunta central de cada um

| Público | Nível | Card que ele conhece | Pergunta central (proposta) |
|---|---|---|---|
| Gerente de projetos | FL3 Estratégico | Projeto | Estamos fazendo as apostas certas, e elas estão terminando? |
| Coordenador de time | FL2 Tático | Feature ou pacote | O projeto está avançando de verdade, e no ritmo previsto? |
| Diretoria | (lê FL3 e o resumo; sem nível próprio na proposta) | Carteira, resultado | Onde gastamos a capacidade e o que isso produziu? (derivada do FL3 e da Visão geral; `suposição`) |
| Time (usuário de FL1, citado para contraste) | FL1 Operacional | Story, tarefa, demanda | O trabalho está fluindo? |

Observação de simulação: a ordem do dono pede gerente, coordenador e diretoria. O FL1 é do time, não de um dos três; por isso as perguntas do coordenador também cobrem o Operacional (ele olha o fluxo dos times que coordena). Ao simular, "coordenador de time" lê o Operacional filtrado pelo seu time e o Tático.

## 2. Perguntas por painel e o cartão que deveria responder

Convenção: G = gerente de projetos, C = coordenador de time, D = diretoria. Cartão = código do catálogo (`web/src/content/catalogo-metricas.ts`) ou do Apontamento (`AP-...`). Esperado = o que a pergunta precisa receber para fazer sentido. "n/a" = o público não usa o painel (marcar mesmo assim como achado se ele o abrir).

### 2.1 Visão geral (`/`)

Cartões: o resumo por nível (um bloco por painel; o assistente lê quais números aparecem e se cada um leva ao painel certo).

| # | Público | Pergunta típica | Cartão esperado | Esperado |
|---|---|---|---|---|
| V1 | D | Em 30 segundos, como está o DSPD? | bloco-resumo de cada nível | um número e um texto por nível, sem abrir painel |
| V2 | D | Há algo vermelho que exija minha decisão? | sinais de atenção do resumo | lista curta, com para onde ir |
| V3 | G | Meus projetos estão terminando? | bloco do Estratégico | número e link para E1 |
| V4 | C | O que está travado no meu time? | bloco do Operacional | bloqueados e envelhecidos, link para O2 / Bloqueados |
| V5 | D | Os dados são confiáveis e de quando são? | aviso de dados / data da última coleta | data, fonte, aviso de dado fictício ou incompleto |
| V6 | G | Qual a diferença entre Operacional, Tático e Estratégico? | texto "como ler" | uma frase por nível, em linguagem de negócio |

### 2.2 Operacional (`/operacional`, FL1; BusinessMap)

Cartões: O1 WIP e limite; O2 idade do WIP; BLOQUEADOS; O3 tempo de ciclo; O4 vazão semanal; O7 entrada × saída por tipo; O9 três relógios do pedido; O10 envelhecimento do backlog; O12 acordos e vencidos; O15 onde bugs são encontrados; O18 entregas com e sem bug; EI espera invisível FL1.

| # | Público | Pergunta típica | Cartão esperado | Esperado |
|---|---|---|---|---|
| O-a | C | O que está travado agora e há quanto tempo? | BLOQUEADOS | lista de itens (id e título), dias parado, motivo |
| O-b | C | Estamos começando mais do que terminamos? | O1 | WIP atual contra o limite, por time |
| O-c | C | Qual item em andamento está velho demais? | O2 | itens acima do P85, com idade em dias úteis |
| O-d | C | Em quantos dias entregamos, com que confiança? | O3 | P50, P85, P95 em dias úteis, nunca média; "amostra insuficiente" abaixo de 20 |
| O-e | C | Quantas demandas saem por semana, e varia muito? | O4 | vazão por semana, janela de 12 semanas |
| O-f | C | Onde o backlog acumula, por tipo? | O7 | entradas e saídas por tipo, mês a mês |
| O-g | G | O prazo que combinamos, vencemos? | O12 | vencidos e no prazo, motivo, sem nome de pessoa |
| O-h | G | Quanto do tempo do pedido é espera? | EI FL1 e O9 | percentual de espera invisível, mediana cliente × time |
| O-i | G | Nossa entrega sai limpa? | O18 e O15 | % sem bug no mês; fase onde o bug é achado |
| O-j | D | O que dizer à área que pede: quanto tempo leva? | O3 + EI FL1 | prazo em P85 com a ressalva da espera |

### 2.3 Tático (`/tatico`, FL2; BusinessMap)

Cartões: T1 lead time ponta a ponta; T2 aderência ao SLE; T3 alocação da capacidade; T4 demanda × capacidade; T5 demanda de falha; T7 fluxo de frentes; T9 avanço real e escopo; EI espera invisível FL2.

| # | Público | Pergunta típica | Cartão esperado | Esperado |
|---|---|---|---|---|
| T-a | C | Quanto o solicitante espera de verdade? | T1 | lead time cliente × time, P50 e P85 |
| T-b | C | Estamos cumprindo o que prometemos? | T2 | % dentro do SLE, onde falha |
| T-c | C | Onde a capacidade do meu time está sendo gasta? | T3 | divisão por tipo (projeto, sustentação, não planejado), sem pessoa |
| T-d | C | A fila cresce ou diminui? | T4 | entrada × capacidade, tendência |
| T-e | C | Quanto do trabalho é retrabalho de falha? | T5 | % de demanda de falha |
| T-f | G | O projeto está onde dizemos que está? | T9 | avanço real × reportado, mudança de escopo |
| T-g | G | As frentes estão fluindo ou paradas? | T7 | frentes por situação, tempo em cada |
| T-h | G | Quanto da espera do projeto é fila nossa? | EI FL2 | percentual e leitura "acima de 50%" |

### 2.4 Estratégico (`/estrategico`, FL3; BusinessMap)

Cartões: E1 lead time de projetos; E2 capacidade por objetivo estratégico; E3 entrega × resultado; EI espera invisível FL3.

| # | Público | Pergunta típica | Cartão esperado | Esperado |
|---|---|---|---|---|
| E-a | G | Quanto leva um projeto, da aprovação à entrega? | E1 | lead time de projeto em dias úteis, só projetos (não story nem frente) |
| E-b | G | Quantos projetos estão abertos de uma vez? | E1 e WIP de projetos | contagem coerente com o quadro do gerente |
| E-c | D | A carteira reflete as prioridades da empresa? | E2 | divisão por objetivo estratégico, com "sem objetivo" separado |
| E-d | D | O que entregamos produziu resultado? | E3 | resultado declarado × entregue; esperado vazio se não há dado |
| E-e | D | Quanto tempo o negócio espera depois de aprovar? | EI FL3 | percentual de espera, tempo de portfólio |
| E-f | G | Que projetos estão atrasados? | E1 / E5 (complementar) | lista de projetos, sem pessoa |

### 2.5 Sustentação (`/sustentacao`; Acelerato, nunca misturado com BusinessMap)

Cartões: S1 primeiro atendimento e restauração; S2 aderência ao SLA; S3 volume mensal por prioridade; S4 onde o chamado foi resolvido; S5 motivos da escalação; S6 motivos de encerramento; S7 reclassificação; EI sustentação; PV1 percepção de valor (pesquisa trimestral).

| # | Público | Pergunta típica | Cartão esperado | Esperado |
|---|---|---|---|---|
| S-a | C | Respondemos e restauramos dentro do prazo? | S1 e S2 | tempos P50/P85 e % dentro do SLA, por prioridade |
| S-b | C | Quantos chamados entram por mês e de que prioridade? | S3 | volume mensal por prioridade |
| S-c | C | O primeiro nível resolve sozinho? | S4 | % resolvido no nível 1 × especialista |
| S-d | C | Por que escalamos? | S5 | motivos em ordem de frequência |
| S-e | G | Por que chamados são reclassificados? | S7 | contagem e motivo |
| S-f | G | Por que encerramos como encerramos? | S6 | motivos de encerramento |
| S-g | D | O serviço entrega valor para as áreas? | PV1 | resposta agregada; vazio explícito se a pesquisa não rodou |
| S-h | D | Quanto da espera do chamado é nossa? | EI sustentação | percentual de espera |

### 2.6 Apontamento (`/apontamento`; BusinessMap, horas apontadas)

Públicos `suposição`. Cartões: AP-KPIS; AP-PROJETO (Horas por projeto); AP-TIPO (Horas por tipo); AP-SUBGRUPO (Horas por subgrupo); AP-CAPACIDADE-MENSAL; AP-QUALIDADE (Qualidade geral); AP-ACHADOS; e os cartões que listam pessoa: AP-CAPACIDADE-PESSOA, AP-QUALIDADE-PESSOA, AP-MATRIZ (Pessoa × categoria), AP-DIARIO (mapa de calor pessoa × dia). Os de pessoa saem como "Pessoa n" quando os nomes reais não estão ligados; o assistente só registra se aparecem e como, sem copiar valores por pessoa.

| # | Público | Pergunta típica | Cartão esperado | Esperado |
|---|---|---|---|---|
| A-a | G | Onde as horas estão indo, por projeto? | AP-PROJETO | só projetos de verdade, total de horas, % sobre horas de projeto (K-668); fora disso é erro |
| A-b | D | Quanta capacidade vai a projeto e quanta a outras coisas? | AP-TIPO e AP-PROJETO | tipos legíveis; "sem tipo" claro |
| A-c | C | Meu time registra as horas direito? | AP-QUALIDADE e AP-KPIS | % de registro completo, por time |
| A-d | C | Quanto da capacidade do time foi apontada no mês? | AP-CAPACIDADE-MENSAL | capacidade × apontado, total do recorte |
| A-e | C | Onde o registro falha? | AP-ACHADOS | achados por tipo de falha, sem pessoa |
| A-f | C | Onde meu time gasta horas? | AP-SUBGRUPO | horas por subgrupo, total fecha com AP-PROJETO + sem projeto |
| A-g | G | Posso comparar pessoas ou times aqui? | cartões de pessoa e filtros | esperado: a tela não induz ranking nem comparação (regra inviolável) |

### 2.7 Espera invisível (rota própria; seção nos níveis FL1, FL2, FL3 e sustentação)

Há 4 entradas de catálogo (EI_FL1, EI_FL2, EI_FL3, EI_SUST), uma por nível, cada uma com mediana cliente × time e o percentual `(cliente - time) / cliente`. A rota própria redireciona (`RedirecionaEsperaInvisivel`); o assistente confere para onde.

| # | Público | Pergunta típica | Cartão esperado | Esperado |
|---|---|---|---|---|
| X-a | D | Quanto da espera do solicitante não é trabalho nosso? | EI do nível | percentual, mediana cliente e mediana time, amostra |
| X-b | G | Em qual nível a espera é maior? | EI FL1, FL2, FL3 | três percentuais comparáveis só como níveis, nunca times |
| X-c | C | O que a diferença significa para o meu time? | texto do cartão | "acima de 50% a discussão é de fila" em linguagem simples |
| X-d | G | O número bate com Lead time (O3, T1, E1)? | EI e O3/T1/E1 | cliente do EI igual ao lead time do cliente do mesmo nível |
| X-e | D | O número é de que período? | EI | janela de 12 semanas ou aviso de amostra pequena |

### 2.8 Métricas complementares (seção "Mais métricas deste painel", dentro de cada painel; nunca com meta de volume nem ranking, briefing 7.2)

Cartões por painel: Operacional O5, O6, O8, O11, O13, O14, O16; Tático T6, T8, T10, T11, T12, T13, T14; Estratégico E4, E5; Sustentação S8, S9, S10, O17 (causa raiz); `suposição`: quem lê é o mesmo público do painel, depois de ler o núcleo.

| # | Público | Pergunta típica | Cartão esperado | Esperado |
|---|---|---|---|---|
| C-a | C | Quanto do ciclo é trabalho e quanto é fila? | O5 | % eficiência, lida com O3 |
| C-b | C | O prazo é previsível? | O6 | P85 ÷ P50 e a meta 2,5 |
| C-c | G | Quando termina o que falta? | T6 e E5 | previsão probabilística (data em P50/P85), sem data única |
| C-d | C | Quanto depende de terceiros? | T10 e T13 | tempo em terceiros, dependências entre quadros |
| C-e | C | Qual a participação do meu time no projeto? | T14 | por time, nunca ranking entre times |
| C-f | G | Iniciamos mais projetos do que concluímos? | E4 | iniciadas × concluídas |
| C-g | C | Os chamados voltam? | S8, S9, S10 | reabertura, pendência e fila de atribuição |
| C-h | D | De onde vem a demanda? | O14 | por área ou sistema, nunca por pessoa |

## 3. O que o assistente captura na homolog

Para cada linha das tabelas acima (V1 a C-h), uma linha na tabela de captura. Gravar no mesmo arquivo, na seção "Captura", sem editar as tabelas da seção 2.

Colunas:

| Coluna | O que registrar |
|---|---|
| id | V1, O-a, T-c, A-a... (da seção 2) |
| URL e versão | endereço da tela (só a rota) e versão ou commit visível no rodapé |
| Filtros | período, time, projeto, setor e visão (diária ou semanal) exatamente como estavam; "padrão" se não mexeu |
| Cartão | código e título como aparecem |
| Número | o valor principal, com unidade e a amostra (n) quando houver; `vazio` ou `amostra insuficiente` copiados como aparecem; nunca 0 no lugar de vazio |
| Texto | o texto do cartão (título, subtítulo, nota, legenda) copiado literalmente, em uma frase |
| Estado | com dado / vazio / erro / carregando / dado fictício |
| Entendi? | sim / não / em dúvida, na primeira leitura, antes de ler a ajuda |
| Observação | uma linha livre (o que estranhou); sem nome de pessoa, sem valor por pessoa |

Procedimento por painel:
1. Abrir a rota no filtro padrão e anotar a versão. Registrar cada cartão da seção 2 na ordem em que aparece.
2. Repetir cada pergunta com 1 filtro de uso real: período 12 semanas, depois 1 time, depois 1 projeto (quando o painel tem). Anotar se o número muda e se o texto avisa a mudança.
3. Contar o total de cartões visíveis do painel e listar os que não aparecem em nenhuma pergunta da seção 2 (campo "cartões sem pergunta") e as perguntas que não acharam cartão ("perguntas sem cartão").
4. Onde uma tela mostrar pessoa (AP-CAPACIDADE-PESSOA, AP-QUALIDADE-PESSOA, AP-MATRIZ, AP-DIARIO), registrar só: aparece sim ou não, rótulo ("Pessoa n" ou outro), sem copiar linhas. Isto serve ao passo 2 (conferência da regra "nenhuma métrica serve para avaliação individual").
5. Conferências cruzadas (campo Observação): EI do nível × lead time do cliente do mesmo nível (X-d); soma de AP-SUBGRUPO × AP-PROJETO + sem projeto (A-f); percentuais que somam mais de 100% ou menos de 100% sem motivo; "Outros" ou "Sem ..." acima de 30% (G-1 do 111).
6. Nunca clicar em exportar, coletar ou salvar preferência: só leitura (E4).

## 4. Critério do passo 2

Para cada cartão, o agile-coach classifica: responde / faz sentido para o negócio / confunde / falta, com a evidência da captura (o texto e o número). Definições que faltam voltam ao dono como perguntas curtas, uma por vez, com recomendação (`R-DECISAO`). Itens a verificar de antemão: se os cartões de pessoa do Apontamento passam na regra inviolável; se a Diretoria tem o resumo de que precisa na Visão geral ou se o FL3 está sendo lido como diretoria; se Apontamento e Complementares têm dono de uso.
