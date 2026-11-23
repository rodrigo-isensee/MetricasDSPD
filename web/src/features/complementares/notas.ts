import { ORIGENS_DEMANDA_CAMPO49 } from '@metricas-dspd/contratos'
import type { TextoNota } from '@/components/ui'

const N_ORIGENS = ORIGENS_DEMANDA_CAMPO49.length

type Id =
  | 'O5'
  | 'O6'
  | 'O8'
  | 'O11'
  | 'O13'
  | 'O14'
  | 'O16'
  | 'O17'
  | 'O19'
  | 'O20'
  | 'O21'
  | 'O22'
  | 'O24'
  | 'O25'
  | 'O26'
  | 'O27'
  | 'T6'
  | 'T10'
  | 'T11'
  | 'T12'
  | 'T13'
  | 'T14'
  | 'T8'
  | 'T15'
  | 'E4'
  | 'E5'
  | 'E6'
  | 'E7'
  | 'E8'
  | 'E9'
  | 'S8'
  | 'S9'
  | 'S10'
  | 'S11'
  | 'S12'

const SEM_ALVO = 'Sem meta numérica. Não vale como alvo de volume nem para comparar times.'

/** Notas das métricas complementares (briefing seção 06 e regras 4.x e 7.2). Valores finais de regra ainda pendentes são ditos no texto. */
export const NOTAS_COMPLEMENTARES: Record<Id, TextoNota> = {
  O5: {
    oQueE:
      'A parte do tempo de ciclo em que o item esteve em coluna de execução, sem fila nem bloqueio.',
    comoSeCalcula:
      'Para cada item entregue, dividimos as horas úteis em que ele esteve em coluna de trabalho pelas horas úteis do começo até a entrega. Fila e bloqueio contam como tempo parado, e o bloqueio conta como parado mesmo dentro de uma coluna de trabalho. O cartão mostra, por tipo, duas barras. Mediana por item (barra azul): calculamos a eficiência de cada item e mostramos a do item do meio, em que cada item pesa igual. Razão agregada (barra laranja hachurada): somamos todas as horas de trabalho e dividimos pela soma de todas as horas do ciclo, de modo que os itens mais longos pesam mais. As duas barras podem diferir no mesmo tipo: se poucos itens muito longos passaram quase o tempo todo esperando, a razão agregada cai e a mediana quase não se mexe.',
    comoLer:
      'Eficiência baixa quer dizer que o tempo vai para a espera, não para o trabalho: 30%, por exemplo, quer dizer que o item esperou 70% do tempo. Se a razão agregada fica bem abaixo da mediana, os itens mais longos são os que mais esperam. Leia junto com o tempo de ciclo (O3).',
    meta: SEM_ALVO,
    cuidados:
      'Bloqueio conta como não-execução mesmo dentro de coluna de execução: o tempo bloqueado sai do tempo de execução (decisão de 11/10). Itens de tipos diferentes não se somam.',
  },
  O6: {
    oQueE: 'O quanto o prazo varia: a razão entre o P85 e o P50 do tempo de ciclo.',
    comoSeCalcula:
      'Dividimos o prazo seguro (P85) pelo tempo típico (P50) do tempo de ciclo, por prioridade (Crítica, Alta, Média e Baixa), nas últimas 12 semanas. Só com 20 itens ou mais na prioridade.',
    comoLer:
      'Perto de 1: os itens levam tempos parecidos e o prazo é fácil de prever. Acima de 2,5: o prazo varia demais para prometer com segurança.',
    meta: 'Referência do briefing: abaixo de 2,5.',
    cuidados: 'Use junto com O3 e O8. Não compara times.',
  },
  O8: {
    oQueE:
      'O tamanho das demandas, medido pelo tempo em execução, e quantas passam do P85 anterior.',
    comoSeCalcula:
      'Para cada tipo, medimos o tempo que os itens entregues levaram em trabalho (em dias úteis, o mesmo dado do O3) e mostramos o tempo típico (a mediana), o prazo seguro (P85) e a média. A divisão por tamanho declarado (P, M, G) fica sem dado real até o campo de tamanho existir no quadro. Só com 20 itens ou mais.',
    comoLer:
      'Olhe primeiro o tempo típico e o prazo seguro (P85). A média vem sempre ao lado, porque um item muito grande a puxa para cima. Se o prazo seguro é muito maior que o tempo típico, há itens bem maiores que os demais.',
    meta: 'Sem meta; leia com O3 e O4.',
    cuidados:
      'A média isolada esconde itens muito grandes. O tamanho declarado, quando existir, é do card, não da pessoa.',
  },
  O11: {
    oQueE: 'O backlog dividido em itens ainda em definição e itens prontos para começar.',
    comoSeCalcula:
      'Tiramos uma foto no fim de cada mês, por tipo: quantos itens estão ainda em definição (na seção "Requested" do quadro) e quantos já estão prontos para começar (comprometidos, na seção "In Progress"). "Semanas de backlog pronto" é a quantidade de itens prontos dividida pela vazão semanal típica (a mediana das semanas). O backlog é a fila de itens que ainda não começaram.',
    comoLer:
      'Pouco pronto quer dizer que o time pode ficar sem o que fazer. Muito pronto parado quer dizer que os itens envelhecem esperando. Cada mês é uma foto; não é uma série dia a dia.',
    meta: SEM_ALVO,
    cuidados: 'É um retrato mensal, não uma série diária.',
  },
  O13: {
    oQueE: 'Quantos defeitos em produção foram entregues no mês e quanto pesam na vazão total.',
    comoSeCalcula:
      'Contamos, por mês, as entregas do tipo "Defeito em produção" e o percentual sobre todas as demandas entregues no mês. Abaixo de 20 entregas no mês, mostramos só a contagem, no formato "k de n" (por exemplo, "3 de 14": 3 defeitos em 14 entregas).',
    comoLer:
      'Leia junto com "Onde os bugs são encontrados" (O15). Mais defeitos entregues não significam mais valor: é capacidade gasta em consertar o que já estava em produção.',
    meta: 'Sem alvo de volume.',
    cuidados: 'Nunca vale como meta de volume, nem por equipe nem por pessoa.',
  },
  O14: {
    oQueE: `De onde vem a demanda: volume por Origem da demanda, o campo do card com ${N_ORIGENS} categorias.`,
    comoSeCalcula: `Contamos os itens entregues no período por Origem da demanda (um campo do card com uma lista fixa de ${N_ORIGENS} categorias), separados por tipo. Item sem origem informada fica fora do gráfico e é contado ao lado.`,
    comoLer:
      'Mostra de onde vem o trabalho. Serve para conversar sobre a demanda com quem a origina, não para cobrar nada da origem.',
    meta: 'Sem meta numérica.',
    cuidados:
      'Nunca por pessoa. Demanda entregue ou criada no período sem origem informada fica fora do gráfico e é contada ao lado.',
  },
  O16: {
    oQueE:
      'A entrada e a correção de bugs por mês, o estoque aberto, por severidade, e a idade dos mais antigos.',
    comoSeCalcula:
      'Bug é "Bug interno" ou "Defeito em produção". Por mês, mostramos quantos bugs entraram, quantos foram corrigidos e quantos seguem abertos (o estoque), por gravidade, e a idade dos mais antigos em dias úteis. A densidade é o número de bugs por entrega concluída no mês, só com 20 entregas ou mais; por exemplo, 1 bug a cada 5 entregas é densidade 0,2.',
    comoLer:
      'Veja se o estoque aberto cresce: se sim, entram mais bugs do que saem. Leia junto com "Onde os bugs são encontrados" (O15). Os mais antigos aparecem só pelo código do card.',
    meta: 'Sem alvo de volume.',
    cuidados: 'Os itens mais antigos aparecem pelo identificador do card, sem nome de pessoa.',
  },
  O17: {
    oQueE: 'A causa raiz e o sistema dos incidentes já encerrados.',
    comoSeCalcula:
      'Contamos os incidentes encerrados por sistema (dado do Acelerato). A causa raiz não é contada, porque no Acelerato ela é escrita em texto livre. Como é contagem, não há mínimo de 20.',
    comoLer:
      'Onde os incidentes se concentram, vale investir em prevenção. Os números são por sistema, nunca por pessoa.',
    meta: SEM_ALVO,
    cuidados:
      'A causa raiz não é contada, porque é texto livre no Acelerato. Por sistema, nunca por pessoa.',
  },
  T6: {
    oQueE: 'Uma previsão de prazo ou de quantidade de itens a partir da vazão semanal real.',
    comoSeCalcula:
      'Simulação de Monte Carlo sobre a vazão semanal de uma prioridade na janela de percentis. Mostra P50, P85 e P95; só com 20 itens ou mais.',
    comoLer:
      'Para um compromisso externo use o P85. Em 50 de cada 100 simulações, o prazo sai no P50 ou antes e a quantidade fica no P50 ou mais.',
    meta: 'Compromisso externo no P85.',
    cuidados:
      'Vale se o escopo não crescer. Uma prioridade por vez; stories de prioridades diferentes não se misturam. Cartão sem prioridade fica fora e é contado à parte.',
  },
  T8: {
    oQueE: 'O que a sprint entregou do que comprometeu, o que sobrou e o que entrou depois.',
    comoSeCalcula:
      'A sprint vai do primeiro início de execução à primeira conclusão do próprio card Sprint. Sprint sem as duas datas, ou com mais de 30 dias úteis, fica fora da conta e é contada à parte. Entregue do comprometido ÷ comprometido; carry-over = o que foi comprometido e não foi entregue; entrada não planejada = filhos criados depois do início da sprint ÷ itens da sprint. Mostra por sprint, sem comparar times.',
    comoLer:
      'Leia sempre junto com a entrada não planejada. 100% não é objetivo. Com menos de 20 sprints no recorte nenhuma estatística é publicada.',
    meta: 'Sem alvo de 100%.',
    cuidados:
      'Limite do dado: o BusinessMap não guarda a data em que o filho foi ligado à sprint. Por isso o não planejado é o filho criado depois do início da sprint; quem foi criado antes e ligado depois conta como planejado. Não compara sprints entre times nem usa pontos como meta.',
  },
  T15: {
    oQueE:
      'Quantos dias úteis dura uma sprint, do começo ao fim, nas sprints do recorte do filtro de time.',
    comoSeCalcula:
      'Cada sprint dura do primeiro início de execução à primeira conclusão do próprio card Sprint, em dias úteis (a mesma janela do cartão Sprint). Mostra o P50 (mediana), o P85 e a média juntos. Sprint sem as duas datas, ou com mais de 30 dias úteis, fica fora da conta e é contada à parte.',
    comoLer:
      'Leia o P50 e o P85 primeiro: a média sozinha engana quando há sprints muito longas ou muito curtas. Com menos de 20 sprints no recorte só se mostra a contagem.',
    meta: 'Sem meta numérica.',
    cuidados:
      'Com mais de um time no filtro (ou nenhum), as sprints dos times se somam; para ver um time, filtre por ele. Não compara times nem ordena sprints. Só BusinessMap.',
  },
  E4: {
    oQueE: 'Quantos projetos começaram e quantos terminaram por trimestre.',
    comoSeCalcula:
      'Projetos com início e conclusão no trimestre, acumulado em aberto e a proporção entre manter e evoluir. A natureza vem das entregas concluídas de cada projeto, hoje, e não da data de início: cada projeto conta nas duas naturezas, na proporção dessas entregas (Manter = Correção em produção e Saúde técnica; Evoluir = Produto e Habilitador). Por isso o número por natureza é fracionário e aparece com uma casa decimal. Projeto iniciado sem nenhuma entrega concluída não entra na conta de manter e evoluir: é contado à parte, em linha própria.',
    comoLer: 'Muito começar e pouco terminar enche o fluxo de projetos abertos.',
    meta: SEM_ALVO,
    cuidados:
      'Poucos projetos por trimestre: a leitura é de tendência, não de precisão. Um n como 2,5 não é erro: é a divisão de um projeto entre as duas naturezas.',
  },
  E5: {
    oQueE: 'Uma previsão de término de cada projeto, pela vazão das frentes concluídas.',
    comoSeCalcula:
      'Monte Carlo sobre a vazão semanal de frentes (não de stories) na janela, para as frentes que restam. Só com 20 frentes ou mais.',
    comoLer: 'Sempre ao lado do crescimento de escopo. Para compromisso externo use o P85.',
    meta: 'Compromisso externo no P85.',
    cuidados:
      'Frentes adicionadas após o início atrasam o término; nunca leia a previsão sem elas.',
  },
  S8: {
    oQueE:
      'A parcela dos incidentes abertos que são reincidentes, isto é, voltaram como novo chamado com o ticket anterior informado.',
    comoSeCalcula:
      'No campo "Este problema já ocorreu nos últimos 90 dias?", contamos os incidentes abertos no mês que têm resposta (sim ou não). A taxa é os "sim" ÷ o total com resposta. Sem resposta fica de fora, e o cartão diz quantos ficaram sem (decisão do dono, pedido 105). Só é mostrada com 20 incidentes com resposta ou mais.',
    comoLer: 'Taxa alta sugere que a correção anterior não resolveu de vez. A meta é abaixo de 5%.',
    meta: 'Abaixo de 5%.',
    cuidados:
      'Depende do preenchimento do campo no Acelerato: com menos de 20 incidentes com resposta, o cartão mostra dados insuficientes até o campo ser preenchido.',
  },
  S9: {
    oQueE:
      'O tempo que o chamado passa em Pendente, por motivo, e se o retorno veio no prazo prometido.',
    comoSeCalcula:
      'Somamos as horas úteis que cada chamado ficou na etapa "Pendente" (esperando retorno de alguém de fora da sustentação), por motivo. Mostramos o tempo típico (P50), o prazo seguro (P85) e o limite do normal (P95) por motivo. Também mostramos quantos retornos vieram até a data prevista: retornos no prazo ÷ pendências com previsão.',
    comoLer:
      'Mostra onde o chamado espera por retorno de fora da sustentação. O motivo ainda não é preenchido no Acelerato; por isso aparece como "Não classificado".',
    meta: SEM_ALVO,
    cuidados:
      'Motivos com menos de 20 pendências não publicam percentis. O motivo da pendência não está sendo preenchido no Acelerato; por isso aparece como Não classificado.',
  },
  S10: {
    oQueE: 'Quanto o chamado espera entre a escalação e o aceite por alguém.',
    comoSeCalcula:
      'Contamos as horas úteis que o chamado ficou em "Aguardando atribuição", entre ser escalado e alguém aceitá-lo. Mostramos o tempo típico (P50), o prazo seguro (P85), o limite do normal (P95), um histograma (gráfico de barras que mostra quantos chamados caíram em cada faixa de tempo) e o percentual aceito em até 15 minutos, por prioridade.',
    comoLer:
      'Fila longa antes do aceite atrasa a resolução (veja S1). A meta é aceite em até 15 minutos.',
    meta: 'Aceite em até 15 minutos.',
    cuidados: 'Prioridades com menos de 20 chamados não publicam percentis.',
  },
  S11: {
    oQueE:
      'Se os chamados que pedem análise de causa (P1, P2 e encerrados por contorno) receberam avaliação de Problema.',
    comoSeCalcula:
      '"Problema" é o registro que investiga a causa de fundo de incidentes repetidos. Entre os chamados que pedem análise de causa (os P1, os P2 e os encerrados por contorno), contamos quantos receberam uma avaliação registrada. P1 e P2 são prioridades do chamado, não percentis. Contorno é o chamado encerrado com o motivo "Contorno aplicado". Avaliação é o campo próprio de avaliação de Problema; nos fluxos antigos, é a passagem do chamado pela etapa "Causa Raiz". Chamados sem fluxo definido ficam de fora e são contados à parte.\n\nConversão: das avaliações, quantas terminaram com um Registro de Problema aberto. Vale a decisão registrada no chamado, não o vínculo: "Aberto" no campo de avaliação conta como Registro de Problema aberto; "Não aplicável e com justificativa" só entra no total. Vale só para os fluxos do PROC (o processo de atendimento de chamados) e, com menos de 20 avaliações, não é publicada.',
    comoLer:
      'Poucas avaliações deixam causas sem tratamento. Os grupos se sobrepõem: um chamado P1 pode ter sido encerrado por contorno.',
    meta: SEM_ALVO,
    cuidados: 'Os grupos se sobrepõem: um P1 pode ter contorno.',
  },
  S12: {
    oQueE:
      'Quais sistemas geram mais chamados, a reincidência por sistema e quantos chamados foram abertos no sistema depois do atendimento.',
    comoSeCalcula:
      'Contamos os chamados por sistema em cada mês. Mostramos também os chamados reincidentes (campo de reincidência preenchido) e a proporção por sistema nas últimas 12 semanas, e a parte dos chamados abertos no sistema depois do atendimento. Hoje só o volume por sistema vem com dado real; os outros dois ficam "sem dado". Sem dado não é zero: quer dizer que ainda não sabemos.',
    comoLer:
      'Veja quais sistemas geram mais chamados. Reincidência alta num sistema sugere olhar a causa. Os números são por sistema, nunca por pessoa.',
    meta: 'Sem meta; por sistema, nunca por pessoa.',
    cuidados:
      'Reincidência depende do preenchimento do campo. Hoje só o volume por sistema vem da base real. Reincidência e chamados abertos no sistema depois do atendimento ficam sem dado (hoje essa marca não vem do Acelerato); sem dado não é zero.',
  },
  O19: {
    oQueE: 'Quantos dias úteis de bloqueio cada causa somou e quantas vezes ela travou o trabalho.',
    comoSeCalcula:
      'Somamos, por motivo (a lista fechada de 7 motivos possíveis), os dias úteis dos bloqueios já encerrados no período e contamos quantas vezes cada motivo travou o trabalho. O percentual é sobre o total de dias bloqueados. Quando um motivo tem 20 bloqueios ou mais, mostramos também o tempo típico (P50) e o prazo seguro (P85) da duração. Bloqueios ainda abertos ficam fora desta soma: estão em "Bloqueados agora".',
    comoLer:
      'A lista vai do motivo que mais somou dias ao que menos somou. Mostra onde o fluxo trava; o motivo é uma causa, não uma pessoa. Leia junto com "Bloqueados agora" e com a eficiência de fluxo (O5).',
    meta: 'Sem meta numérica.',
    cuidados:
      'Mostra onde o fluxo trava, não quem bloqueou. Não vale como nota de pessoa nem de time.',
  },
  O20: {
    oQueE:
      'Quantos itens estão em cada etapa do quadro, dia a dia, para ver onde o trabalho se acumula.',
    comoSeCalcula:
      'Todo dia contamos os itens em cada coluna do quadro (quando uma equipe está filtrada) ou em cada tipo de coluna, como fila ou trabalho (com "Todas"). Itens arquivados ou excluídos continuam contados até o dia em que saíram. A frase de leitura aponta a fila que mais cresceu no período; o Backlog nunca é o destaque.',
    comoLer:
      'Cada faixa é uma etapa do quadro. Uma faixa que engorda enquanto as entregas ficam estáveis indica trabalho se acumulando ali. A linha tracejada marca o dia em que a regra de cálculo mudou. Leia junto com o limite de trabalho em andamento (O1) e com entrada × saída (O7).',
    meta: 'Sem meta numérica.',
    cuidados: 'Não é estatística: é contagem. Sem transição no período, não há o que mostrar.',
  },
  O21: {
    oQueE: 'Quanto das entregas voltou para uma etapa anterior e por onde essa volta acontece.',
    comoSeCalcula:
      'Das entregas do período, vemos quantas voltaram pelo menos uma vez para uma etapa anterior antes de ficarem prontas. A tabela mostra de qual etapa para qual etapa os itens voltaram (voltar de "Entregue" é uma reabertura). Comparamos o prazo seguro (P85) e o tempo típico (P50) das entregas com retorno e sem retorno, por tipo, só quando cada grupo tem 20 entregas ou mais. O percentual também só aparece com 20 entregas ou mais.',
    comoLer:
      'Mostra o quanto o retrabalho aumenta o prazo, não quem errou. Com "Todas" as equipes, a tabela usa o tipo da coluna. Leia junto com a vazão de defeitos (O13) e a eficiência de fluxo (O5).',
    meta: 'Sem meta numérica.',
    cuidados: 'Abaixo de 20 entregas, só "k de n". Não compara times.',
  },
  O22: {
    oQueE: 'Quanto tempo um pedido espera até alguém reagir a ele.',
    comoSeCalcula:
      'Contamos os dias úteis entre a criação do pedido e o primeiro comentário humano nele. Mudar de coluna, atribuir ou comentário de automação não contam como reação. Mostramos o tempo típico (P50), o prazo seguro (P85) e o limite do normal (P95) por tipo, nas últimas 12 semanas, só com 20 pedidos com reação no tipo. Só o momento da reação é guardado, nunca quem comentou nem o texto.',
    comoLer:
      'Veja um tipo por vez. Por exemplo: prazo seguro de 3 dias úteis quer dizer que, em 85 de cada 100 pedidos, houve uma reação em até 3 dias úteis. O bloco "Ainda sem toque" é a foto de hoje: os pedidos abertos sem nenhuma reação e a idade do mais antigo. Leia junto com os três relógios (O9) e o envelhecimento do backlog (O10).',
    meta: 'Sem meta numérica.',
    cuidados: 'Não mede quem reage, só o tempo da fila.',
  },
  O24: {
    oQueE:
      'Quantos pedidos começaram antes de outros mais antigos e quanto esperaram os que foram ultrapassados.',
    comoSeCalcula:
      'Olhamos só a prioridade Média, no mesmo tipo, na fila de cada equipe. Um item começou "fora de ordem" quando havia um pedido mais antigo que ainda não tinha começado. A espera é o número de dias úteis entre o início do item que passou na frente e o início do pedido mais antigo que foi ultrapassado. O percentual só aparece com 20 inícios; o tempo típico (P50) e o prazo seguro (P85) da espera, só com 20 pedidos ultrapassados no tipo. A prioridade é a do card no BusinessMap; card sem prioridade fica de fora e é contado à parte.',
    comoLer:
      'O cartão mostra o custo de passar na frente, não um erro: às vezes há motivo para isso. Valem só os pedidos de prioridade Média; Crítica, Alta e Baixa têm regra própria. Leia junto com o envelhecimento do backlog (O10) e a aderência ao prazo esperado (T2).',
    meta: 'Sem meta numérica.',
    cuidados: 'Não aponta quem escolheu o que começar.',
  },
  O25: {
    oQueE: 'Quanto do que encerrou foi descartado e quanto esforço já tinha sido consumido.',
    comoSeCalcula:
      'Descartado é o item cancelado sem ser entregue (inclui o card excluído sem entrega). A taxa de descarte é descartados ÷ encerrados (entregues mais descartados) no período, só com 20 encerrados ou mais. Mostramos também quantos dias úteis de trabalho já tinham sido gastos até o descarte, separando o descarte antes e depois do início do trabalho. O mês atual é parcial. Motivo preenchido sem descarte vira aviso de preenchimento e fica fora da taxa.',
    comoLer:
      'Descartar cedo é saudável; o que custa caro é descartar depois de começar. Leia junto com a vazão (O4) e com entrada × saída (O7).',
    meta: 'Sem meta numérica.',
    cuidados:
      'A divisão por motivo só aparece quando a integração lê o catálogo de motivos do BusinessMap; sem ela, o cartão mostra a taxa e o tempo consumido.',
  },
  O26: {
    oQueE: 'Quantas vezes o responsável por uma demanda mudou até ela ser entregue.',
    comoSeCalcula:
      'Contamos quantas vezes o responsável de um card mudou até ele ser entregue. Conta quando um sai e outro entra, ou quando todo o grupo é trocado; incluir mais um responsável não conta. Agrupamos os itens em faixas: 0, 1, 2, 3 e 4 ou mais trocas, e mostramos, por tipo, a parte de entregas em cada faixa e o prazo seguro (P85) do tempo de ciclo da faixa. O percentual e o P85 só aparecem com 20 entregas ou mais na faixa. Entregas sem a contagem ficam à parte.',
    comoLer:
      'O cartão conta quantas trocas houve, nunca quais. Não existe filtro nem abertura por pessoa. Leia junto com a eficiência de fluxo (O5) e o tempo de ciclo (O3).',
    meta: 'Sem meta numérica.',
    cuidados: 'Não é avaliação de pessoa nem de time.',
  },
  O27: {
    oQueE: 'Por que os bugs do BusinessMap acontecem: a causa raiz registrada, por tipo de bug.',
    comoSeCalcula:
      'Reunimos os bugs concluídos ou descartados nas últimas 12 semanas (inclui arquivados). Bug em aberto está no O16. Os filtros de equipe, sistema e setor valem; o de tipo não. Mostramos duas colunas separadas: "Bug interno" e "Defeito em produção", sem somá-las. Cada causa mostra quantos bugs tem e o percentual sobre os bugs que têm causa informada; "Não é bug" e "Outros" contam como causa. Bug sem causa informada é contado à parte e fica fora dos percentuais. Cada coluna só mostra a distribuição com 20 bugs com causa ou mais.',
    comoLer:
      'As causas seguem a ordem do campo no BusinessMap. As 3 maiores levam o destaque "3 maiores" e viram a ação do trimestre. Leia junto com "Onde os bugs são encontrados" (O15), com o estoque e a idade de bugs (O16) e com a causa raiz dos incidentes (O17, do Acelerato). Não some com os incidentes do Acelerato.',
    meta: 'Sem meta numérica; as 3 maiores causas viram ação trimestral.',
    cuidados:
      'É bug do BusinessMap, não incidente do Acelerato: não somar com o O17 nem com o S3. Nenhuma pessoa e nenhuma comparação entre equipes; a equipe é só filtro. A descrição de "Outros" nunca aparece.',
  },
  T10: {
    oQueE:
      'Quanto tempo o trabalho fica bloqueado esperando fornecedores e quantas vezes isso aconteceu.',
    comoSeCalcula:
      'Bloqueios encerrados com os motivos "Dependência Externa" e "Aguardando fornecedor", somados sem separar por fornecedor: o nome do fornecedor fica em texto livre, que não entra na base. Contagem e dias úteis somados pelo período do painel; P50, P85 e P95 da duração na janela móvel de 12 semanas, só com 20 bloqueios ou mais.',
    comoLer:
      'Uma linha só, com o total esperando fornecedores. Leia junto com os bloqueados agora e os acordos e vencidos (O12).',
    meta: 'Sem meta numérica.',
    cuidados:
      'Nesta fase não há prazo contratado: o cartão não compara com contrato nem diz "dentro" ou "acima". Não vale como nota do fornecedor nem de pessoa.',
  },
  T11: {
    oQueE: 'Quantas demandas chegam em cada mês, ano a ano, para ver o que se repete.',
    comoSeCalcula:
      'Contagem (censo) de demandas criadas por mês, nos 24 meses fechados mais o mês corrente. O período do painel não atua: a janela é fixa. A média mensal é só uma referência de contagem, não estatística de tempo.',
    comoLer:
      'O número está em cada célula; a cor só reforça. Um tipo de demanda por vez ou todos. O mês corrente é parcial. Leia junto com demanda × capacidade (T4) e a previsão (T6).',
    meta: 'Sem meta numérica.',
    cuidados:
      'Com menos de dois anos de histórico, ainda não dá para separar padrão de acaso. Mostra chegada de demanda, não desempenho.',
  },
  T12: {
    oQueE: 'Quanto das demandas de cada área precisou de ida e volta antes de começar.',
    comoSeCalcula:
      '"Ida e volta" é o bloqueio com o motivo de ida e volta antes do início, ou o retorno do card da coluna de compromisso para o backlog. Por área solicitante, em ordem de volume. Percentual só com 20 demandas ou mais na área; abaixo, "k de n".',
    comoLer:
      'Mede a clareza do pedido que chega, para combinar com a área o que um pedido precisa trazer. Não é nota da área.',
    meta: 'Sem meta numérica.',
    cuidados: 'Não compara áreas nem times. Leia junto com a origem da demanda (O14).',
  },
  T13: {
    oQueE: 'Quanto das entregas dependeu de trabalho de outro quadro.',
    comoSeCalcula:
      'Entregas com vínculo predecessor com card de outro quadro (pai/filho e relacionado não contam; o vínculo removido antes da entrega conta). Percentual só com 20 entregas ou mais. O par P50/P85 do lead time com × sem dependência é por tipo, só se cada grupo tiver 20 ou mais. Demandas ou frentes, uma granularidade por vez.',
    comoLer:
      'Mostra o peso da dependência no prazo. O outro quadro não é identificado, para não virar comparação entre times. Leia junto com o lead time ponta a ponta (T1).',
    meta: 'Sem meta numérica.',
    cuidados:
      'Entregas com quadro do vínculo desconhecido ficam à parte, nunca contam como "não dependeu".',
  },
  T14: {
    oQueE: 'Que parte de cada projeto em andamento é do meu time.',
    comoSeCalcula:
      'Demandas do projeto (frentes, se escolhido) pelo campo "Time responsável" do card: meu time, outros times (somados) e sem time informado. Percentual só com 20 demandas ou mais com time informado. A equipe escolhida no filtro define "meu time". Projetos em ordem de total de demandas, do maior para o menor (o total não aparece nos projetos com restante não exibido); esses vão ao fim, por código.',
    comoLer:
      'Mostra a parte do projeto que é do meu time, para entender a cobrança por entregas em que atuo pouco. Quando os outros times somam poucas pessoas, só a fatia do meu time é mostrada, sem o total do projeto.',
    meta: 'Sem meta numérica; não existe participação mínima esperada.',
    cuidados:
      'Não é nota do time nem comparação: nenhum outro time é nomeado, listado nem ordenado.',
  },
  E6: {
    oQueE: 'Se a data comprometida de um projeto se confirma: o deslize de cada projeto concluído.',
    comoSeCalcula:
      'Dias úteis entre a data comprometida (a registrada no compromisso) e a conclusão, com sinal: negativo é antes, 0 é na data. Tolerância zero: entregar até a data é cumprir. Alterações posteriores da data contam como replanejamentos. Percentual e P50/P85 só com 20 projetos ou mais; abaixo, os pontos e o "k de n".',
    comoLer:
      'Cada ponto é um projeto; a forma mostra os replanejamentos (círculo 0, losango 1, triângulo 2 ou mais). Leia junto com a previsão de término (E5) e o avanço real (T9).',
    meta: 'Sem meta numérica.',
    cuidados:
      'Poucos projetos terminam por ano: é esperado ficar abaixo de 20. Projeto concluído sem data comprometida registrada fica fora da conta e é contado à parte.',
  },
  E7: {
    oQueE:
      'Quanto das entregas do período vai para cada sistema do parque, por natureza do trabalho.',
    comoSeCalcula:
      'Contagem de demandas entregues por sistema ÷ total de entregas do período, sem subtarefa, dividida nas quatro naturezas do T3 (Sustentação, Evolução, Projetos, Dívida técnica). Percentual só com 20 entregas ou mais no sistema; abaixo, "k de n". Sistemas de menos volume ficam no fim.',
    comoLer:
      'Mostra onde as entregas se concentram, em ordem de volume. Leia junto com a alocação da capacidade (T3) e a capacidade por objetivo (E2).',
    meta: 'Sem meta numérica.',
    cuidados:
      'É participação nas entregas, não esforço medido nem valor em dinheiro. Nunca horas apontadas, nunca por equipe nem por pessoa. Não inclui os chamados da sustentação (Acelerato), que estão no S12.',
  },
  E8: {
    oQueE:
      'Quantos sistemas tiveram as entregas feitas por uma só pessoa, por duas, ou por três ou mais.',
    comoSeCalcula:
      'Contagem de sistemas por faixa de pessoas distintas nas entregas dos últimos 12 meses. O número de pessoas por sistema chega já contado; com menos de 5 sistemas com entregas, as faixas não são mostradas.',
    comoLer:
      'Mede o risco de continuidade do parque. Mostra só quantos sistemas estão em cada faixa, sem nomear sistema nem pessoa.',
    meta: 'Sem meta numérica.',
    cuidados:
      'Não mostra nem avalia pessoas. Não há filtro por equipe nem por sistema, para não apontar quem entrega.',
  },
  E9: {
    oQueE: 'Quanto tempo um projeto aprovado espera para começar.',
    comoSeCalcula:
      'Retrato do dia dos projetos aprovados e ainda não iniciados, com a espera em dias úteis desde a criação do card do projeto (que nasce com a aprovação na comissão), em faixas de 0–30, 31–90, 91–180 e mais de 180. A linha de referência é o P85 do tempo antes do início dos projetos concluídos (E1), todos os tipos juntos. Ela só aparece com 20 projetos concluídos nas últimas 12 semanas; antes disso, o retrato aparece sem a linha.',
    comoLer:
      'Cada ponto é um projeto; a forma indica a faixa. Projeto acima da linha de referência já espera mais do que 85 de cada 100 projetos concluídos esperaram. Leia junto com o lead time de projetos (E1) e as iniciadas × concluídas (E4).',
    meta: 'Sem meta numérica.',
    cuidados:
      'O filtro de período não se aplica: é o retrato de hoje. A referência reúne Iniciativa e Melhoria. A separação por tipo volta quando houver 20 projetos concluídos de cada tipo em 12 semanas.',
  },
}
