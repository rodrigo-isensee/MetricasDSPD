import { comForaDoRecorteEm, type TextoNota } from '@/components/ui'

/** Notas metodológicas do painel Tático (spec de UX, seção 4). */
const NOTAS_TATICO_BASE = {
  T1: {
    oQueE:
      'Quanto tempo o solicitante espera, do dia em que o pedido entra no quadro até o dia da entrega, e em que etapa esse tempo passou: Fila, Espera, Execução ou Homologação. Só dias úteis.',
    comoSeCalcula:
      'Começa quando o pedido entra e termina quando ele é entregue. O tempo é dividido em quatro etapas. Fila: do pedido até a equipe se comprometer com ele. Espera: depois do compromisso, o tempo parado em coluna de fila ou bloqueado. Execução: o tempo em coluna de trabalho. Homologação: o tempo na validação, antes da entrega. Cada etapa mostra o tempo típico (a mediana: 50 de cada 100 pedidos levaram até esse tempo). Essas medianas não somam o total, porque a mediana de cada etapa e a mediana do total são calculadas cada uma por si. Só entram as entregas das últimas 12 semanas que têm data de compromisso (o pedido que foi direto para a entrega, sem passar no quadro pela coluna em que a equipe assume o pedido nem por uma coluna de trabalho, fica fora deste cartão e é contado à parte), e uma prioridade com menos de 20 entregas não aparece.',
    comoLer:
      'Cada cor é uma etapa, e cada etapa pede uma ação de um responsável diferente: Fila é de quem prioriza; Espera, do fluxo do time; Execução, do time que faz; Homologação, de quem valida no negócio. A régua abaixo do gráfico mostra o prazo seguro (P85) do tempo total, do dia em que o pedido entra até a entrega: em 85 de cada 100 pedidos o total ficou nesse número de dias úteis ou menos. No cartão de prazo combinado (T2) o P85 é outro, medido do início do trabalho até a entrega. Fila grande quer dizer pedido esperando para começar; não quer dizer equipe lenta.',
    meta: 'Publicar por prioridade e reduzir a fila.',
    cuidados:
      'Expor a fila costuma incomodar no primeiro ciclo; leia com a demanda × capacidade: "temos mais pedidos do que capacidade", não "o time é lento". Aceite fica fora (medido à parte).',
  },
  T2: {
    oQueE:
      'De cada 100 demandas entregues, quantas ficaram prontas dentro do prazo combinado para a sua prioridade (SLE). O tempo conta do início do trabalho até a entrega, em dias úteis.',
    comoSeCalcula:
      'O prazo combinado (SLE) de cada prioridade é o prazo seguro (P85) do ciclo, contado do início do trabalho até a entrega (sem a fila anterior ao início, ao contrário do tempo total do pedido, que o T1 mostra): o prazo em que 85 de cada 100 demandas daquela prioridade ficaram prontas, publicado com data. Entre as entregas das últimas 12 semanas, contamos quantas levaram esse prazo ou menos.\n\nCartão sem prioridade fica fora e é contado à parte. Por isso o total deste cartão pode ser maior que o do tempo total (T1), que deixa de fora as entregas sem data de compromisso. Pedido que foi direto para a entrega, sem passar por coluna de trabalho, entra com prazo de zero dia.\n\nO percentual de entregas no prazo aparece desde a primeira entrega. Quando há poucas entregas, ele vem com o selo "amostra pequena" e o número de itens: leia como indício, não como conclusão. O prazo em dias só aparece quando o sistema o informa, junto com a data em que foi publicado. Os prazos publicados em 17/11/2026 são provisórios: saíram antes de reunir 60 dias de dados confiáveis (a contagem começa quando o jeito de calcular mudou) e serão recalculados em janeiro de 2027. A prioridade sem prazo publicado aparece com a frase "Prazo combinado (SLE) não definido".',
    comoLer:
      'Se o resultado está bem abaixo da meta (85%), as entregas estão passando do prazo combinado; se está sempre perto de 100%, o prazo combinado pode estar folgado demais. Cada prioridade tem o seu prazo, não há um prazo único, e os prazos não seguem a ordem das prioridades: a Baixa pode ter um prazo menor que o da Crítica. Compare cada prioridade com o prazo dela (o publicado no cartão, com a data), nunca com o de outra. O mapa de calor mostra, para as entregas que passaram do prazo, em qual etapa o tempo mais pesou (Fila, Espera, Execução ou Homologação); quanto mais escura a célula, mais entregas. A Fila é o tempo de espera antes de o prazo começar a contar: ela entra no mapa, mas fica na primeira coluna, separada por uma linha, porque não faz parte do prazo combinado. Enquanto o prazo combinado (SLE) for provisório, leia a aderência como uma referência: o prazo pode mudar no recálculo de janeiro de 2027, e o percentual muda junto.',
    meta: '85% por prioridade.',
    cuidados:
      'O prazo combinado (SLE) é um valor de configuração, publicado com data. Os prazos de hoje, publicados em 17/11/2026, são provisórios: saíram antes dos 60 dias de dados confiáveis e serão recalculados em janeiro de 2027. A data de cada prazo continua visível no cartão; quando o novo prazo for publicado, o anterior fica no histórico e os gráficos marcam a mudança. Prioridade sem prazo publicado fica como não definida.',
  },
  T3: {
    oQueE:
      'Em que tipo de trabalho as entregas do período foram gastas: produto novo, habilitador, correção em produção ou saúde técnica e de processo. Cada demanda entregue conta uma vez, pelo tipo do card.',
    comoSeCalcula:
      'Entram as demandas entregues no período filtrado. Cada uma cai em uma só fatia, conforme o tipo do card: Produto (Trabalho de produto e qualquer tipo sem categoria própria), Habilitador (o que prepara o terreno para outras entregas), Correção em produção (Defeito em produção, Incidente, Requisição) e Saúde técnica e de processo (Dívida técnica, Melhoria). Os nomes são os do filtro Tipo de demanda. Bug interno fica fora, projeto e frente acima não mudam a fatia, e o setor é só filtro. O percentual de cada fatia é as entregas dela ÷ todas as entregas. Você pode contar por itens (quantas demandas) ou por tempo em execução, que aqui é o ciclo inteiro: os dias úteis do início do trabalho até a entrega, com esperas e bloqueios dentro. Não é o bloco Execução do T1, que conta só o tempo em coluna de trabalho.',
    comoLer:
      'Mostra como o trabalho se dividiu de fato; não compara com nenhum combinado. Uma fatia com poucas entregas mostra o percentual com o selo de amostra pequena e o número de itens: leia como indício, porque com poucas entregas o percentual muda muito. Quando o sistema não manda o percentual da fatia, a tela mostra só a contagem, e a soma dos percentuais na tela pode ficar abaixo de 100%.',
    meta: 'Sem meta numérica.',
    cuidados:
      'Contar cards distorce quando os tamanhos diferem muito; use o tempo de ciclo (do início à entrega) para conferir. Critério com data: o Enabler passou a ser Habilitador em 17/11/2026 (marca no gráfico).',
  },
  T4: {
    oQueE:
      'Quantos pedidos novos chegam por semana e quantos saem prontos por semana, para saber se a fila está crescendo ou diminuindo. Conta cada semana, por prioridade.',
    comoSeCalcula:
      'Chegada: pedidos criados na semana. Vazão: demandas entregues na semana. A tabela mostra a faixa das últimas semanas (do menor ao maior valor) e a mediana, que é o valor típico. Razão: total de pedidos que chegaram ÷ total de entregas, nas semanas completas do período. A frase do cartão, a razão e as semanas para zerar usam essa mesma conta, a média semanal das semanas completas; a mediana da tabela é o valor típico e pode ficar longe da média quando uma semana foge muito do padrão. A razão aparece com duas casas: 1,00 quer dizer que chega tanto quanto sai (a fila fica estável), e pode vir com "um pouco mais" ou "um pouco menos" quando a conta pende para um lado; acima de 1,00 a fila cresce; abaixo, ela encolhe. Backlog: pedidos que já chegaram e ainda esperam. Semanas para zerar: quantas semanas a fila levaria para acabar; só existe quando a fila está diminuindo. Entram as semanas completas do período escolhido no painel; prioridade com poucos itens concluídos no período mostra razão, faixas e semanas para zerar com o selo de amostra pequena e o número de itens: leia como indício, não como conclusão (a contagem do selo são os itens concluídos, não as chegadas).',
    comoLer:
      'A meta é razão entre 0,9 e 1,0: a chegada quase igual à capacidade. Enquanto a chegada ficar acima da vazão (linha tracejada acima da linha cheia, com a faixa colorida entre as duas), a fila só cresce e o prazo não estabiliza, por mais que se trabalhe. A diferença entre as linhas é o tamanho desse crescimento. Os números deste cartão não fecham com os do tempo total (T1) nem com os do prazo combinado (T2), por três motivos. O período é outro: este cartão usa o período escolhido no painel e só as semanas completas, e o T1 e o T2 usam sempre as últimas 12 semanas até o fim do período. A tabela conta também os pedidos que chegaram, e o T1 e o T2 contam só entregas. E o T1 deixa de fora as entregas sem data de compromisso. A base do cartão conta os itens concluídos no período; as chegadas seguem na tabela e na razão, mas não entram no número da base.',
    meta: 'Razão entre 0,9 e 1,0.',
    cuidados: 'Calcule por prioridade; leia junto do tempo total do pedido (T1).',
  },
  T5: {
    oQueE:
      'Quanto do trabalho que chega só existe porque algo feito antes não saiu certo (correção, retrabalho). Conta, por sistema ou por área, quantos pedidos são de falha em relação a todos os pedidos.',
    comoSeCalcula:
      'Cada pedido que chegou no período é classificado pela origem da demanda; os de origem "falha" são a demanda de falha. Parcela de falha = pedidos de falha ÷ todos os pedidos. Grupo com poucos pedidos mostra a parcela com o selo de amostra pequena e o número de itens: leia como indício, não como conclusão. A variação do cartão compara o período escolhido com o mesmo período seis meses antes, com a mesma conta.',
    comoLer:
      'Trabalho de falha é o que pode deixar de existir se a causa for tratada, em vez de apenas ser feito mais rápido. A barra mostra de onde vem cada falha (a origem). Esta tela fala de sistemas e áreas, não de pessoas, e não serve para ranquear.',
    meta: '−15% ao semestre nos dois sistemas mais afetados.',
    cuidados: 'Mostra sistemas e áreas, não pessoas ou equipes; não use para ranquear.',
  },
  T7: {
    oQueE:
      'Quantas frentes estão em andamento ao mesmo tempo, há quanto tempo cada uma está aberta e quanto tempo as frentes já concluídas levaram. Frente é um pacote de entrega que reúne várias histórias (stories), entre a história e o projeto.',
    comoSeCalcula:
      'Em andamento: a frente já começou e ainda não foi entregue; frente em fila ou bloqueada também conta. Idade: do início da frente até hoje, em dias úteis. Tempo de ciclo: do início da frente até a entrega, nas frentes entregues nas últimas 12 semanas. As linhas de referência vêm das frentes já entregues. Tempo típico (P50): 50 de cada 100 frentes levaram até esse tempo. Prazo seguro (P85): 85 de cada 100 levaram até esse tempo. Limite do normal (P95): 95 de cada 100 levaram até esse tempo. Uma frente aberta acima da linha do prazo seguro (P85) já está mais velha do que 85 de cada 100 frentes entregues. Feature e pacote contam igual. Frente nunca se mistura com história nem com projeto no mesmo gráfico. Com poucas frentes entregues (de 1 a 19), as linhas, o histograma e a situação de cada frente aparecem com o selo de amostra pequena e o número de frentes: leia como indício.',
    comoLer:
      'Ter poucas histórias em andamento não basta: o time pode estar espalhado por seis frentes ao mesmo tempo. Olhe as barras de frentes abertas por projeto e, no gráfico de idade, as que passaram da linha do prazo seguro (P85): são as que precisam de atenção ou de ser quebradas em partes menores.',
    meta: 'Sem limite de frentes.',
    cuidados:
      'Frente que não cabe em 1 ou 2 sprints precisa ser quebrada; a granularidade de frente nunca entra no histograma de story.',
  },
  T9: {
    oQueE:
      'Quanto de um projeto está de fato pronto e quanto ele cresceu desde o início. Conta as frentes (pacotes de entrega) do projeto: quantas foram concluídas e quantas foram acrescentadas depois que o projeto começou.',
    comoSeCalcula:
      'Avanço = frentes concluídas ÷ todas as frentes do projeto (as que existiam no início mais as adicionadas depois). Frentes adicionadas depois do início: as criadas depois da data de início do projeto; é o critério da frase "projetos com frentes adicionadas depois do início" da Visão geral, que conta todo projeto com pelo menos uma, tenha ou não frente original. O percentual de crescimento (adicionadas ÷ originais) só existe para projeto com frente original; sem ela a linha mostra só o número de frentes adicionadas. O avanço é sempre calculado pelas frentes, nunca declarado por alguém. Projeto sem data de início fica fora e é contado à parte.',
    comoLer:
      'O projeto pode entregar frentes e ainda estar mais longe do fim do que no mês anterior, se o escopo crescer mais depressa do que as entregas. Escopo que cresce é informação, não erro; ele só precisa estar visível. Contar frentes é uma aproximação, porque elas têm tamanhos diferentes.',
    meta: 'Avanço calculado, nunca declarado.',
    cuidados:
      'Contar frentes é aproximação (têm tamanhos diferentes); escopo crescente é informação, não erro.',
  },
} satisfies Record<string, TextoNota>

/** Com o texto do "fora do recorte" (K-568) depois do Como ler de cada cartão. */
export const NOTAS_TATICO = comForaDoRecorteEm(NOTAS_TATICO_BASE)
