import {
  O26_DATA_DADO_REAL,
  O26_INICIO_HISTORICO_PASSAGENS,
  ORIGENS_DEMANDA_CAMPO49,
} from '@metricas-dspd/contratos'
import { comForaDoRecorteEm, type TextoNota } from '@/components/ui'
import { dataEmDiaMesAno } from '@/lib/fraseDoMotivo'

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

/**
 * K-549 F3b: "Como ler" do O26, igual ao texto aprovado na F3a (docs/ux/121-k549-f3-texto.md). A demanda é o sujeito;
 * as duas datas vêm das constantes do contrato, para não divergir do servidor.
 */
export const COMO_LER_O26 = [
  'Mostra quantas vezes a responsabilidade por uma demanda mudou de mãos até ela ser entregue, contadas desde o compromisso. As demandas entregues ficam em faixas: 0, 1, 2, 3 e 4 ou mais passagens.',
  'Há uma passagem quando o atendimento da demanda é trocado por outro. Acrescentar mais um registro de atendimento, sem retirar nenhum, não conta. Mudar de equipe ou de quadro também não conta. Uma troca de {A, B} para {C, D} conta uma vez.',
  'A contagem é feita por coleta: a demanda é comparada a cada vez que os dados do BusinessMap são coletados, não a cada alteração. Por isso duas trocas entre duas coletas contam como uma, ou como nenhuma se a demanda voltar ao atendimento de antes. Uma troca feita antes da entrega, mas só vista numa coleta depois dela, não conta. O erro é sempre para menos.',
  `O histórico de atendimento começa em ${dataEmDiaMesAno(O26_INICIO_HISTORICO_PASSAGENS)}. A demanda que foi comprometida antes dessa data não tem o começo coberto e aparece em "sem dado", nunca como "0 passagens". Esta métrica passa a mostrar dado real em ${dataEmDiaMesAno(O26_DATA_DADO_REAL)}, quando o histórico completa as 12 semanas da janela.`,
  'A demanda sem dado fica fora das faixas, dos percentuais e do tempo de ciclo, e a tela a mostra como "sem dado", nunca como "0 passagens". Isso vale para a demanda comprometida antes do início do histórico, para a que não teve registro de atendimento em nenhuma versão registrada, para a que ainda não foi entregue e para a que não tem data de compromisso.',
  'A contagem de cada faixa aparece sempre. O percentual de cada faixa só aparece com 20 ou mais entregas com dado no tipo, e o tempo de ciclo (P85) da faixa, com 20 ou mais entregas na faixa, na janela de 12 semanas. Abaixo disso, o painel diz que não há entregas suficientes.',
  'Não mostra, não ordena nem filtra por nome, e não compara equipes. Serve para ver o quanto as demandas trocam de mãos, não para avaliar ninguém.',
].join('\n\n')

const SEM_ALVO = 'Sem meta numérica. Não vale como alvo de volume nem para comparar times.'

/** Notas das métricas complementares (briefing seção 06 e regras 4.x e 7.2). Valores finais de regra ainda pendentes são ditos no texto. */
const NOTAS_COMPLEMENTARES_BASE: Record<Id, TextoNota> = {
  O5: {
    oQueE:
      'A parte do tempo de ciclo em que o item esteve em coluna de execução, sem fila nem bloqueio.',
    comoSeCalcula:
      'Para cada item entregue, dividimos as horas úteis em que ele esteve em coluna de trabalho pelas horas úteis do começo até a entrega. Fila e bloqueio contam como tempo parado, e o bloqueio conta como parado mesmo dentro de uma coluna de trabalho. O gráfico mostra, por tipo, uma barra: a mediana por item, que é a eficiência do item do meio, em que cada item pesa igual. A tabela traz também a razão agregada: somamos todas as horas de trabalho e dividimos pela soma de todas as horas do ciclo, de modo que os itens mais longos pesam mais. As duas podem diferir no mesmo tipo: se poucos itens muito longos passaram quase o tempo todo esperando, a razão agregada cai e a mediana quase não se mexe.',
    comoLer:
      'Eficiência baixa quer dizer que o tempo vai para a espera, não para o trabalho: 30%, por exemplo, quer dizer que o item esperou 70% do tempo. Se a razão agregada, na tabela, fica bem abaixo da mediana, os itens mais longos são os que mais esperam. Leia junto com o tempo de ciclo (O3).',
    meta: SEM_ALVO,
    cuidados:
      'Bloqueio conta como não-execução mesmo dentro de coluna de execução: o tempo bloqueado sai do tempo de execução (decisão de 11/10). Itens de tipos diferentes não se somam.',
  },
  O6: {
    oQueE:
      'O quanto o prazo varia: a razão entre o prazo seguro (P85) e o tempo típico (P50) do tempo de ciclo.',
    comoSeCalcula:
      'Dividimos o prazo seguro (P85) pelo tempo típico (P50) do tempo de ciclo, por prioridade (Crítica, Alta, Média e Baixa), nas últimas 12 semanas. Com menos de 20 itens na prioridade, a razão aparece com o aviso de amostra pequena e quantos itens entraram.',
    comoLer:
      'Vezes que o prazo seguro (P85) é maior que o tempo típico (P50). Perto de 1: os itens levam tempos parecidos e o prazo é fácil de prever. Acima de 2,5: o prazo varia demais para prometer com segurança.',
    meta: 'Referência de leitura, não meta de pessoa: abaixo de 2,5.',
    cuidados: 'Use junto com O3 e O8. Não compara times.',
  },
  O8: {
    oQueE:
      'O tamanho das demandas, medido pelo tempo em execução, e quantos passam do prazo seguro (P85) anterior.',
    comoSeCalcula:
      'Para cada tipo, medimos o tempo que os itens entregues levaram em trabalho (em dias úteis, o mesmo dado do O3) e mostramos o tempo típico (a mediana), o prazo seguro (P85) e a média. A divisão por tamanho declarado (PP a XG, pela régua de cada time) aparece quando o item tem tamanho no quadro; sem tamanho ou sem régua, o item entra na faixa "Sem tamanho". Com menos de 20 itens, o tipo aparece com o aviso de amostra pequena e quantos itens entraram; a divisão por tamanho só mostra o tempo típico com 20 itens ou mais na faixa.',
    comoLer:
      'Olhe primeiro o tempo típico e o prazo seguro (P85). A média vem sempre ao lado, porque um item muito grande a puxa para cima. Se o prazo seguro é muito maior que o tempo típico, há itens bem maiores que os demais.',
    meta: 'Sem meta; leia com O3 e O4.',
    cuidados:
      'A média isolada esconde itens muito grandes. O tamanho declarado, quando existir, é do card, não da pessoa.',
  },
  O11: {
    oQueE: 'O backlog dividido em itens ainda em definição e itens prontos para começar.',
    comoSeCalcula:
      'Tiramos uma foto no fim de cada mês, por tipo: quantos itens estão ainda em definição (na seção "Requested" do quadro) e quantos já estão prontos para começar (comprometidos, na seção "In Progress"). "Semanas de backlog pronto" é a quantidade de itens prontos dividida pela vazão semanal típica (a mediana das semanas); com poucos itens na vazão, o valor aparece com o aviso de amostra pequena e quantos itens entraram. O backlog é a fila de itens que ainda não começaram.',
    comoLer:
      'Pouco pronto quer dizer que o time pode ficar sem o que fazer. Muito pronto parado quer dizer que os itens envelhecem esperando. Cada mês é uma foto; não é uma série dia a dia.',
    meta: SEM_ALVO,
    cuidados: 'É um retrato mensal, não uma série diária.',
  },
  O13: {
    oQueE: 'Quantos defeitos em produção foram entregues no mês e quanto pesam na vazão total.',
    comoSeCalcula:
      'Contamos, por mês, as entregas do tipo "Defeito em produção" e o percentual sobre todas as demandas entregues no mês. Abaixo de 20 entregas no mês, o percentual aparece com o aviso de amostra pequena e o "k de n" (por exemplo, "3 de 14": 3 defeitos em 14 entregas).',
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
      'Bug é "Bug interno" ou "Defeito em produção". Por mês, mostramos quantos bugs entraram, quantos foram corrigidos e quantos seguem abertos (o estoque), por gravidade, e a idade dos mais antigos em dias úteis. A densidade é o número de bugs por entrega concluída no mês; por exemplo, 1 bug a cada 5 entregas é densidade 0,2. Com menos de 20 entregas no mês, ela aparece com o aviso de amostra pequena e quantas entregas entraram.',
    comoLer:
      'Veja se o estoque aberto cresce: se sim, entram mais bugs do que saem. Leia junto com "Onde os bugs são encontrados" (O15). Os mais antigos aparecem só pelo código do card.',
    meta: 'Sem alvo de volume.',
    cuidados: 'Os itens mais antigos aparecem pelo identificador do card, sem nome de pessoa.',
  },
  O17: {
    oQueE:
      'Em quais sistemas nascem os incidentes já encerrados, para saber onde vale investir em prevenção.',
    comoSeCalcula:
      'Contamos os incidentes encerrados por sistema (dado do Acelerato). A causa raiz não é contada, porque no Acelerato ela é escrita em texto livre. Não há mínimo de 20: é só contagem.',
    comoLer:
      'Se poucos sistemas concentram muitos incidentes, é ali que prevenir dá mais retorno. Os números são por sistema, nunca por pessoa.',
    meta: SEM_ALVO,
    cuidados:
      'A causa raiz não é contada, porque é texto livre no Acelerato. Por sistema, nunca por pessoa.',
  },
  T6: {
    oQueE:
      'Uma estimativa de quando um conjunto de itens deve ficar pronto, ou de quantos itens cabem em um prazo, com base no ritmo real de entregas por semana.',
    comoSeCalcula:
      'Pega a quantidade de itens entregues em cada uma das últimas 12 semanas da prioridade escolhida e simula o futuro milhares de vezes (simulação de Monte Carlo), sorteando, com repetição, as semanas reais. Cada simulação termina em uma data. Tempo típico (P50): em 50 de cada 100 simulações o trabalho terminou até essa data (chance de meio a meio). Prazo seguro (P85): em 85 de cada 100. Limite do normal (P95): em 95 de cada 100, o cenário mais cauteloso. Para quantidade o raciocínio é o mesmo: no prazo seguro (P85), em 85 de cada 100 simulações cabem pelo menos aquele número de itens no prazo. Com menos de 20 itens na prioridade, a previsão aparece com o aviso de amostra pequena e quantos itens entraram; uma prioridade por vez.',
    comoLer:
      'Para prometer algo a alguém use o prazo seguro (P85); o tempo típico (P50) tem só meia chance de acontecer. A previsão mostra chances, não promessas, e só vale se o escopo não crescer.',
    meta: 'Compromisso externo no prazo seguro (P85).',
    cuidados:
      'Vale se o escopo não crescer. Uma prioridade por vez; stories de prioridades diferentes não se misturam. Cartão sem prioridade fica fora e é contado à parte.',
  },
  T8: {
    oQueE:
      'Em cada sprint, quantos itens foram combinados no começo, quantos ficaram prontos, quantos sobraram para a sprint seguinte e quantos entraram no meio do caminho sem estar no plano.',
    comoSeCalcula:
      'A sprint começa quando o primeiro item entra em execução e termina quando o card da própria Sprint é concluído pela primeira vez. Sprint sem as duas datas, ou com mais de 30 dias úteis, fica fora da conta e é contada à parte. Entregue do comprometido = itens prontos ÷ itens combinados. Passou para a próxima sprint (carry-over) = o que foi comprometido e não foi entregue. Entrada não planejada = filhos criados depois do início da sprint ÷ itens da sprint. Cada barra é uma sprint; sprints de times diferentes não se comparam.',
    comoLer:
      'Entregar 100% do combinado não é o objetivo. Um número alto pode esconder uma sprint com pouco combinado; um número baixo pode ser só muita coisa nova no meio. Por isso leia a entrega junto com a entrada não planejada. Com menos de 20 sprints no recorte, a taxa aparece com o aviso de amostra pequena e quantas sprints entraram (poucas sprints enganam); se ela não puder ser calculada, só o aviso aparece.',
    meta: 'Sem alvo de 100%.',
    cuidados:
      'Limite do dado: o BusinessMap não guarda a data em que o filho foi ligado à sprint. Por isso o não planejado é o filho criado depois do início da sprint; quem foi criado antes e ligado depois conta como planejado. Não compara sprints entre times nem usa pontos como meta.',
  },
  T15: {
    oQueE:
      'Quantos dias úteis dura uma sprint, do começo ao fim, nas sprints do recorte do filtro de time.',
    comoSeCalcula:
      'Cada sprint dura do primeiro início de execução à primeira conclusão do próprio card Sprint, em dias úteis (a mesma janela do cartão Sprint). O cartão mostra três números. Tempo típico (P50): 50 de cada 100 sprints duraram até esse tempo. Prazo seguro (P85): 85 de cada 100 sprints duraram até esse tempo. E a média, que é a soma das durações ÷ o número de sprints. Sprint sem as duas datas, ou com mais de 30 dias úteis, fica fora da conta e é contada à parte.',
    comoLer:
      'Leia primeiro o tempo típico (P50) e o prazo seguro (P85): se os dois estão perto, as sprints têm duração parecida; se estão distantes, há sprints bem mais longas do que o normal. A média sozinha engana, porque uma sprint muito longa a empurra para cima. Com menos de 20 sprints no recorte, os valores aparecem com o aviso de amostra pequena e quantas sprints entraram; se não puderem ser calculados, só o aviso aparece.',
    meta: 'Sem meta numérica.',
    cuidados:
      'Com mais de um time no filtro (ou nenhum), as sprints dos times se somam; para ver um time, filtre por ele. Não compara times nem ordena sprints. Só BusinessMap.',
  },
  E4: {
    oQueE:
      'Em cada trimestre, quantos projetos começaram, quantos terminaram e quantos continuam abertos, além de quanto do trabalho foi para manter o que existe e quanto foi para evoluir.',
    comoSeCalcula:
      'Conta os projetos com data de início e os com data de conclusão em cada trimestre. "Iniciados e não concluídos" é o acumulado dos que começaram e ainda não terminaram. Manter e evoluir: o tipo de trabalho de um projeto vem das entregas que ele já concluiu, e não da data de início. Manter = Correção em produção e Saúde técnica; Evoluir = Produto e Habilitador. Um projeto com entregas dos dois tipos entra nos dois, em proporção; por isso o número pode ter uma casa decimal (por exemplo, 2,5 projetos em Evoluir: 2 inteiros mais metade de outro). Um número assim não é erro. Projeto iniciado sem nenhuma entrega concluída fica fora de manter e evoluir e é contado à parte, em linha própria.',
    comoLer:
      'Se começam muito mais projetos do que terminam, a fila de projetos iniciados e não concluídos só cresce. Com poucos projetos por trimestre, leia como tendência, não como precisão.',
    meta: SEM_ALVO,
    cuidados:
      'Poucos projetos por trimestre: a leitura é de tendência, não de precisão. Um n como 2,5 não é erro: é a divisão de um projeto entre as duas naturezas.',
  },
  E5: {
    oQueE:
      'Quando devem terminar as frentes (pacotes de entrega) que ainda faltam em todos os projetos em andamento, olhando o ritmo com que as frentes foram concluídas nas últimas semanas.',
    comoSeCalcula:
      'Soma as frentes que faltam nos projetos em andamento, pega quantas frentes foram concluídas em cada uma das últimas 12 semanas (frentes, não histórias) e simula o futuro milhares de vezes (simulação de Monte Carlo), sorteando, com repetição, as semanas reais, até acabarem as frentes que faltam. Cada simulação termina em um prazo. Tempo típico (P50): em 50 de cada 100 simulações o conjunto terminou até esse prazo (chance de meio a meio). Prazo seguro (P85): em 85 de cada 100. Limite do normal (P95): em 95 de cada 100. Com menos de 20 frentes concluídas, a previsão aparece com o aviso de amostra pequena e quantas frentes entraram.',
    comoLer:
      'Leia como a previsão do conjunto dos projetos em andamento, não de um projeto isolado. Para prometer a alguém, use o prazo seguro (P85). Sempre olhe junto o crescimento do escopo: frentes acrescentadas depois do início atrasam o fim e a previsão não as conhece. A previsão mostra chances, não promessas.',
    meta: 'Compromisso externo no prazo seguro (P85).',
    cuidados:
      'Frentes adicionadas após o início atrasam o término; nunca leia a previsão sem elas.',
  },
  S8: {
    oQueE:
      'De cada 100 incidentes com resposta, quantos são a volta de um problema que já tinha ocorrido nos últimos 90 dias. Conta por mês de abertura.',
    comoSeCalcula:
      'A pergunta no chamado é: "Este problema já ocorreu nos últimos 90 dias?". Taxa = chamados com resposta "sim" ÷ chamados com resposta (sim ou não). Chamado sem resposta fica fora da conta, e o cartão diz quantos ficaram sem resposta. Só mostra o percentual com 20 incidentes com resposta ou mais; antes, "dados insuficientes".',
    comoLer:
      'A meta é abaixo de 5%. Taxa alta sugere que a correção anterior não resolveu a causa. Cada incidente responde "sim" ou "não" à pergunta "Este problema já ocorreu nos últimos 90 dias?"; reincidente é o "sim". Incidente sem resposta fica fora da conta, e o cartão diz quantos são. Quanto mais respostas, mais confiável a taxa.',
    meta: 'Abaixo de 5%.',
    cuidados:
      'Depende do preenchimento da pergunta dos 90 dias no Acelerato: com menos de 20 incidentes com resposta, o cartão mostra dados insuficientes até ela ser respondida.',
  },
  S9: {
    oQueE:
      'Quanto tempo o chamado fica parado esperando algo de quem está fora da sustentação, e se essa parte respondeu dentro da data que ela mesma prometeu.',
    comoSeCalcula:
      'Cada pendência vai de quando o chamado entra na etapa "Pendente" até ele sair dela, em horas úteis. Para cada motivo, o cartão mostra o tempo típico (P50: 50 de cada 100 pendências duraram até esse tempo), o prazo seguro (P85: 85 de cada 100) e o limite do normal (P95: 95 de cada 100). O retorno no prazo = pendências em que o retorno veio até a data prevista ÷ pendências que tinham data prevista. Motivo com menos de 20 pendências não mostra tempo típico (P50), prazo seguro (P85) nem limite do normal (P95).',
    comoLer:
      'P1 a P5 são prioridades de chamado, não percentis. Os percentis aparecem escritos como tempo típico (P50) e prazo seguro (P85). Mostra onde o chamado fica esperando alguém de fora. Hoje o motivo da pendência não é preenchido no Acelerato; por isso quase tudo aparece como "Não classificado".',
    meta: SEM_ALVO,
    cuidados:
      'Motivos com menos de 20 pendências não publicam o tempo típico (P50), o prazo seguro (P85) nem o limite do normal (P95). O motivo da pendência não está sendo preenchido no Acelerato; por isso aparece como Não classificado.',
  },
  S10: {
    oQueE:
      'Quanto tempo um chamado escalado fica na fila antes de alguém aceitá-lo. Conta da entrada na etapa "Aguardando atribuição" até o aceite, em horas úteis.',
    comoSeCalcula:
      'Para cada prioridade, o cartão mostra o tempo típico (P50: 50 de cada 100 chamados esperaram até esse tempo), o prazo seguro (P85: 85 de cada 100) e o limite do normal (P95: 95 de cada 100), e um histograma (gráfico de barras que mostra quantos chamados caíram em cada faixa de tempo de espera). Também mostra o percentual aceito em até 15 minutos, que é a meta.',
    comoLer:
      'P1 a P5 são prioridades de chamado, não percentis. Os percentis aparecem escritos como tempo típico (P50) e prazo seguro (P85). Quanto mais barras longas à direita do histograma, mais chamados esperaram. Uma fila longa antes do aceite aumenta o tempo até restaurar o serviço (S1). A meta é que o aceite ocorra em até 15 minutos.',
    meta: 'Aceite em até 15 minutos.',
    cuidados:
      'Prioridades com menos de 20 chamados não publicam o tempo típico (P50), o prazo seguro (P85) nem o limite do normal (P95).',
  },
  S11: {
    oQueE:
      'De cada 100 chamados que mereciam uma análise de causa (os de prioridade P1, os de P2 e os encerrados por contorno), quantos foram de fato avaliados. E, das avaliações, quantas viraram um Registro de Problema (o cadastro para tratar a causa de fundo). P1 e P2 são prioridades do chamado, não percentis.',
    comoSeCalcula:
      '"Problema" é o registro que investiga a causa de fundo de incidentes repetidos. Entre os chamados que pedem análise de causa (os P1, os P2 e os encerrados por contorno), contamos quantos receberam uma avaliação registrada. P1 e P2 são prioridades do chamado, não percentis. Contorno é o chamado encerrado com o motivo "Contorno aplicado". Avaliação é o campo próprio de avaliação de Problema; nos fluxos antigos, é a passagem do chamado pela etapa "Causa Raiz". Chamados sem fluxo definido ficam de fora e são contados à parte.\n\nConversão: das avaliações, quantas terminaram com um Registro de Problema aberto. Vale a decisão registrada no chamado, não o vínculo: "Aberto" no campo de avaliação conta como Registro de Problema aberto; "Não aplicável e com justificativa" só entra no total. Vale só para os fluxos do PROC (o procedimento de gestão de incidentes de sistemas) e, com menos de 20 avaliações, aparece com o aviso de amostra pequena e quantas avaliações entraram.',
    comoLer:
      'Avaliação baixa deixa causas sem tratamento, e elas voltam como novos chamados. Os grupos se sobrepõem (um P1 pode ter contorno), então os percentuais dos grupos não somam 100%.',
    meta: SEM_ALVO,
    cuidados: 'Os grupos se sobrepõem: um P1 pode ter contorno.',
  },
  S12: {
    oQueE:
      'Quais sistemas recebem mais chamados e em quais deles os problemas voltam. Conta chamados por sistema e mês.',
    comoSeCalcula:
      'Conta os chamados do mês, por sistema. Reincidente é o chamado que repete um problema já ocorrido (resposta "sim" à pergunta dos 90 dias). Proporção de reincidência de um sistema = reincidentes ÷ chamados do sistema, nas últimas 12 semanas. Também mostra a parte dos chamados abertos no sistema depois do atendimento. O volume por sistema é sempre publicado; a reincidência só quando há resposta à pergunta dos 90 dias no período, e os chamados abertos depois do atendimento ficam "sem dado" (hoje essa marca não vem do Acelerato). Sem dado não é zero: quer dizer que ainda não sabemos.',
    comoLer:
      'Um sistema com muitos chamados, ou com reincidência alta, é candidato a tratar a causa. Os números são por sistema, nunca por pessoa.',
    meta: 'Sem meta; por sistema, nunca por pessoa.',
    cuidados:
      'Reincidência depende de a pergunta dos 90 dias ser respondida nos chamados: sem nenhuma resposta no período, ela fica sem dado. Chamados abertos no sistema depois do atendimento ficam sem dado (hoje essa marca não vem do Acelerato); sem dado não é zero.',
  },
  O19: {
    oQueE: 'Quantos dias úteis de bloqueio cada causa somou e quantas vezes ela travou o trabalho.',
    comoSeCalcula:
      'Somamos, por motivo (a lista fechada de 7 motivos possíveis), os dias úteis dos bloqueios já encerrados no período e contamos quantas vezes cada motivo travou o trabalho. O percentual é sobre o total de dias bloqueados. Mostramos também o tempo típico (P50) e o prazo seguro (P85) da duração; com menos de 20 bloqueios no motivo, o percentual e a duração saem com o selo de amostra pequena e o número de bloqueios. Bloqueios ainda abertos ficam fora desta soma: estão em "Bloqueados agora".',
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
      'Cada faixa é uma etapa do quadro. Uma faixa que engorda enquanto as entregas ficam estáveis indica trabalho se acumulando ali. A linha tracejada marca o dia em que a regra de cálculo mudou. Leia junto com o limite de trabalho em andamento (O1) e com entrada × saída (O7). Desmarque uma etapa para escondê-la e ler melhor as outras; o eixo se ajusta ao que está visível. A tabela continua com todas as etapas. A escolha vale só enquanto esta aba do navegador estiver aberta.',
    meta: 'Sem meta numérica.',
    cuidados: 'Não é estatística: é contagem. Sem transição no período, não há o que mostrar.',
  },
  O21: {
    oQueE: 'Quanto das entregas voltou para uma etapa anterior e por onde essa volta acontece.',
    comoSeCalcula:
      'Das entregas do período, vemos quantas voltaram pelo menos uma vez para uma etapa anterior antes de ficarem prontas. A tabela mostra de qual etapa para qual etapa os itens voltaram (voltar de "Entregue" é uma reabertura). Comparamos o prazo seguro (P85) e o tempo típico (P50) das entregas com retorno e sem retorno, por tipo, e o selo de amostra pequena aparece quando algum grupo tem menos de 20 entregas. O percentual de 1 a 19 entregas também sai com o selo e o n.',
    comoLer:
      'Mostra o quanto o retrabalho aumenta o prazo, não quem errou. Com "Todas" as equipes, a tabela usa o tipo da coluna. Leia junto com a vazão de defeitos (O13) e a eficiência de fluxo (O5).',
    meta: 'Sem meta numérica.',
    cuidados:
      'Abaixo de 20 entregas, o valor sai com o selo de amostra pequena e o n; sem nenhuma entrega, só "0 de 0". Não compara times.',
  },
  O22: {
    oQueE: 'Quanto tempo um pedido espera até alguém reagir a ele.',
    comoSeCalcula:
      'Contamos os dias úteis entre a criação do pedido e o primeiro comentário humano nele. Mudar de coluna, atribuir ou comentário de automação não contam como reação. Mostramos o tempo típico (P50), o prazo seguro (P85) e o limite do normal (P95) por tipo, nas últimas 12 semanas; com menos de 20 pedidos com reação no tipo, a faixa sai com o selo de amostra pequena e o n. Só o momento da reação é guardado, nunca quem comentou nem o texto.',
    comoLer:
      'Veja um tipo por vez. Por exemplo: prazo seguro de 3 dias úteis quer dizer que, em 85 de cada 100 pedidos, houve uma reação em até 3 dias úteis. O bloco "Ainda sem toque" é a foto de hoje: os pedidos abertos sem nenhuma reação e a idade do mais antigo. Leia junto com os três relógios (O9) e o envelhecimento do backlog (O10).',
    meta: 'Sem meta numérica.',
    cuidados: 'Não mede quem reage, só o tempo da fila.',
  },
  O24: {
    oQueE:
      'Quantos pedidos começaram antes de outros mais antigos e quanto esperaram os que foram ultrapassados.',
    comoSeCalcula:
      'Olhamos só a prioridade Média, no mesmo tipo, na fila de cada equipe. Um item começou "fora de ordem" quando havia um pedido mais antigo que ainda não tinha começado. A espera é o número de dias úteis entre o início do item que passou na frente e o início do pedido mais antigo que foi ultrapassado. O percentual e o tempo típico (P50) e o prazo seguro (P85) da espera saem também com menos de 20 inícios, ou menos de 20 pedidos ultrapassados no tipo, com o selo de amostra pequena e o n. A prioridade é a do card no BusinessMap; card sem prioridade fica de fora e é contado à parte.',
    comoLer:
      'O cartão mostra o custo de passar na frente, não um erro: às vezes há motivo para isso. Valem só os pedidos de prioridade Média; Crítica, Alta e Baixa têm regra própria. Leia junto com o envelhecimento do backlog (O10) e a aderência ao prazo esperado (T2).',
    meta: 'Sem meta numérica.',
    cuidados: 'Não aponta quem escolheu o que começar.',
  },
  O25: {
    oQueE: 'Quanto do que encerrou foi descartado e quanto esforço já tinha sido consumido.',
    comoSeCalcula:
      'Descartado é o item cancelado sem ser entregue (inclui o card excluído sem entrega). A taxa de descarte é descartados ÷ encerrados (entregues mais descartados) no período; com menos de 20 encerrados, o percentual sai com o selo de amostra pequena e o n. Mostramos também quantos dias úteis de trabalho já tinham sido gastos até o descarte, separando o descarte antes e depois do início do trabalho. O mês atual é parcial. Motivo preenchido sem descarte vira aviso de preenchimento e fica fora da taxa.',
    comoLer:
      'Descartar cedo é saudável; o que custa caro é descartar depois de começar. Leia junto com a vazão (O4) e com entrada × saída (O7).',
    meta: 'Sem meta numérica.',
    cuidados:
      'A divisão por motivo só aparece quando a integração lê o catálogo de motivos do BusinessMap; sem ela, o cartão mostra a taxa e o tempo consumido.',
  },
  O26: {
    oQueE: 'Quantas vezes a demanda trocou de mãos até ser entregue.',
    comoSeCalcula:
      'Contamos quantas vezes a demanda troca de mãos até ser entregue. Conta quando ela sai de uma mão e passa a outra, ou quando todo o conjunto de mãos muda; acrescentar uma mão sem tirar nenhuma não conta. Agrupamos os itens em faixas: 0, 1, 2, 3 e 4 ou mais trocas, e mostramos, por tipo, a parte de entregas em cada faixa e o prazo seguro (P85) do tempo de ciclo da faixa. Com menos de 20 entregas na faixa, o percentual e o P85 aparecem com o aviso de amostra pequena e quantas entregas entraram. Entregas sem a contagem ficam à parte.',
    comoLer: COMO_LER_O26,
    meta: 'Sem meta numérica.',
    cuidados: 'Mede o caminho da demanda; não serve para avaliar ninguém nem time.',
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
      'Quanto tempo o trabalho ficou parado esperando algo de fora (fornecedor ou dependência externa) e quantas vezes isso aconteceu. Cada bloqueio conta do dia em que o item foi bloqueado até o dia em que foi liberado, em dias úteis.',
    comoSeCalcula:
      'Entram os bloqueios já encerrados com os motivos "Dependência Externa" e "Aguardando fornecedor", somados sem separar por fornecedor: o nome do fornecedor fica em texto livre, que não entra na base. O cartão mostra quantas vezes (contagem) e quantos dias úteis ao todo, pelo período do painel. Mostra também quanto cada bloqueio durou nas últimas 12 semanas: tempo típico (P50: 50 de cada 100 bloqueios duraram até esse tempo), prazo seguro (P85: 85 de cada 100) e limite do normal (P95: 95 de cada 100). Com menos de 20 bloqueios, os valores aparecem com o aviso de amostra pequena e quantos bloqueios entraram.',
    comoLer:
      'Uma linha só, com o total de tempo esperando terceiros. Serve para saber se essa espera pesa no prazo. Leia junto com os bloqueados agora e os acordos e vencidos (O12). Não há prazo contratado nesta fase, então o cartão não diz se está "dentro" ou "acima" do contrato.',
    meta: 'Sem meta numérica.',
    cuidados:
      'Nesta fase não há prazo contratado: o cartão não compara com contrato nem diz "dentro" ou "acima". Não vale como nota do fornecedor nem de pessoa.',
  },
  T11: {
    oQueE:
      'Quantos pedidos chegam em cada mês, ano a ano, para ver se há meses que se repetem como mais cheios.',
    comoSeCalcula:
      'Conta os pedidos criados em cada mês: os 24 meses fechados e o mês corrente (ainda parcial). Não é percentil nem tempo: é só contagem de pedidos. A média mensal que aparece é uma referência de contagem; com poucos pedidos, ela e os meses aparecem com o aviso de amostra pequena e quantos pedidos entraram. O período do painel não muda esta janela.',
    comoLer:
      'Cada célula tem o número de pedidos do mês; a cor mais escura só reforça o número maior. Compare o mesmo mês em anos diferentes: se ele é alto todo ano, é sazonal. Um tipo de demanda por vez ou todos. Leia junto com demanda × capacidade (T4) e a previsão (T6).',
    meta: 'Sem meta numérica.',
    cuidados:
      'Com menos de dois anos de histórico, ainda não dá para separar padrão de acaso. Mostra chegada de demanda, não desempenho.',
  },
  T12: {
    oQueE:
      'De cada 100 pedidos de uma área, quantos precisaram voltar para esclarecimento antes de começar. Conta do pedido até o início do trabalho.',
    comoSeCalcula:
      'Um pedido teve "ida e volta" se foi bloqueado com o motivo de ida e volta antes do início, ou se voltou da coluna de compromisso para o backlog. O percentual de cada área = pedidos com ida e volta ÷ todos os pedidos da área. Ordem inicial: da área com mais demandas para a com menos. Área com menos de 20 pedidos mostra o "k de n" com o aviso de amostra pequena (o percentual, quando o servidor o manda, vem com o mesmo aviso).',
    comoLer:
      'Mostra se os pedidos chegam claros o bastante para começar de primeira, para combinar com cada área o que um pedido precisa trazer. Não é nota da área nem comparação entre áreas.',
    meta: 'Sem meta numérica.',
    cuidados: 'Não compara áreas nem times. Leia junto com a origem da demanda (O14).',
  },
  T13: {
    oQueE:
      'De cada 100 entregas, quantas só puderam terminar depois que um trabalho de outro quadro ficou pronto, e quanto isso aumenta o tempo de espera do solicitante.',
    comoSeCalcula:
      'Depende de outro quadro a entrega que tem um card de outro quadro ligado como "predecessor" (precisa ficar pronto antes). Ligação do tipo pai/filho ou relacionado não conta; ligação removida antes da entrega conta. Percentual = entregas com dependência ÷ todas as entregas; com menos de 20 entregas, o percentual aparece com o aviso de amostra pequena e o "k de n". O gráfico compara o lead time (do pedido à entrega) das entregas com e sem dependência: tempo típico (P50: 50 de cada 100 entregas levaram até esse tempo) e prazo seguro (P85: 85 de cada 100). Grupo com menos de 20 entregas no tipo aparece com o aviso de amostra pequena e quantas entregas entraram. Demandas ou frentes, uma por vez.',
    comoLer:
      'A diferença entre os dois grupos mostra quanto a dependência pesa no prazo. O outro quadro não é identificado, para não virar comparação entre times. Leia junto com o lead time ponta a ponta (T1).',
    meta: 'Sem meta numérica.',
    cuidados:
      'Entregas com quadro do vínculo desconhecido ficam à parte, nunca contam como "não dependeu".',
  },
  T14: {
    oQueE:
      'De cada projeto em andamento, quanto das demandas está sob responsabilidade do time escolhido no filtro e quanto está com outros times.',
    comoSeCalcula:
      'Para cada projeto, conta as demandas (ou as frentes, se escolhido) pelo campo "Time responsável" do card, em três grupos: o time do filtro, outros times (somados) e sem time informado. Percentual = demandas do grupo ÷ demandas com time informado; com menos de 20 demandas com time informado, aparece com o aviso de amostra pequena e o "k de n". O time do filtro é a equipe escolhida no filtro; no gráfico, ele aparece como "Meu time". Ordem inicial: do projeto com mais demandas para o com menos (o total não aparece nos projetos com restante não exibido); esses vão ao fim, por código.',
    comoLer:
      'Ajuda a entender quanto de um projeto passa por este time e quanto passa por outros, para conversar sobre prazos que dependem de várias partes. Nenhum outro time é nomeado ou comparado. Quando os outros times somam poucos integrantes, só a fatia do time do filtro é mostrada, sem o total do projeto.',
    meta: 'Sem meta numérica; não existe participação mínima esperada.',
    cuidados:
      'Não é nota do time nem comparação: nenhum outro time é nomeado, listado nem ordenado.',
  },
  E6: {
    oQueE:
      'Se a data prometida para um projeto foi cumprida. Para cada projeto concluído, mostra quantos dias úteis ele terminou antes ou depois da data comprometida.',
    comoSeCalcula:
      'O deslize = dias úteis entre a data comprometida (a registrada no compromisso) e o dia da conclusão. Número negativo: terminou antes. Zero: terminou na data. Positivo: terminou depois. Não há tolerância: entregar até a data é cumprir. Se a data mudou depois, a mudança conta como replanejamento. O percentual cumprido, o tempo típico (P50) e o prazo seguro (P85) do deslize só aparecem com 20 projetos ou mais; abaixo disso só os pontos e o "k de n".',
    comoLer:
      'Cada ponto é um projeto. A forma diz quantos replanejamentos ele teve (círculo: nenhum; losango: um; triângulo: dois ou mais). Pontos acima de zero são atrasos. Leia junto com a previsão de término (E5) e o avanço real (T9). Poucos projetos terminam por ano, então é normal ficar abaixo de 20 e ver só os pontos.',
    meta: 'Sem meta numérica.',
    cuidados:
      'Poucos projetos terminam por ano: é esperado ficar abaixo de 20. Projeto concluído sem data comprometida registrada fica fora da conta e é contado à parte.',
  },
  E7: {
    oQueE:
      'De todas as entregas do período, quantas foram para cada sistema, e de que tipo de trabalho.',
    comoSeCalcula:
      'Conta as demandas entregues no período por sistema (sem subtarefa) e divide pelo total de entregas. A barra de cada sistema é dividida nas naturezas que a resposta traz: Produto, Habilitador, Correção em produção e Saúde técnica e de processo (as do T3) ou, enquanto o servidor não muda, Sustentação, Evolução, Projetos e Dívida técnica. Com menos de 20 entregas no sistema, o percentual aparece com o aviso de amostra pequena e o "k de n". Os sistemas com menos entregas ficam no fim.',
    comoLer:
      'Mostra onde as entregas se concentram. Ordem inicial: do sistema com mais entregas para o com menos. É participação nas entregas, não horas nem valor em dinheiro. Leia junto com a alocação da capacidade (T3) e a capacidade por objetivo (E2).',
    meta: 'Sem meta numérica.',
    cuidados:
      'É participação nas entregas, não esforço medido nem valor em dinheiro. Nunca horas apontadas, nunca por equipe nem por pessoa. Não inclui os chamados da sustentação (Acelerato), que estão no S12.',
  },
  E8: {
    oQueE:
      'Em quantos sistemas o conhecimento está concentrado em poucas mãos, o que é um risco para a continuidade. Para cada sistema olha quantos contribuidores distintos entregaram nos últimos 12 meses e conta os sistemas por faixa: 1, 2, ou 3 ou mais.',
    comoSeCalcula:
      'O número de contribuidores por sistema já chega contado, sem identificar ninguém. Cada sistema entra em uma faixa. Só entram os últimos 12 meses. Com menos de 5 sistemas com entregas, as faixas não são mostradas.',
    comoLer:
      'Quanto mais sistemas na faixa "1", maior o risco de parar se esse conhecimento faltar. O cartão não nomeia sistema nem pessoa e não pode ser filtrado por equipe ou sistema.',
    meta: 'Sem meta numérica.',
    cuidados:
      'Não mostra nem avalia pessoas. Não há filtro por equipe nem por sistema, para não apontar quem entrega.',
  },
  E9: {
    oQueE:
      'Quanto tempo cada projeto já aprovado está esperando para começar, hoje. Conta do dia em que o card do projeto nasceu (a aprovação na comissão) até hoje, em dias úteis.',
    comoSeCalcula:
      'É uma foto do dia: só os projetos aprovados e ainda não iniciados. A espera de cada um entra em uma faixa: 0 a 30, 31 a 90, 91 a 180 ou mais de 180 dias úteis. A linha de referência é o prazo seguro (P85) do tempo de espera antes do início dos projetos já concluídos (E1), todos os tipos juntos: 85 de cada 100 projetos concluídos esperaram até esse tempo para começar. A linha só aparece com 20 projetos concluídos nas últimas 12 semanas; antes disso, o retrato aparece sem a linha.',
    comoLer:
      'Cada ponto é um projeto; a forma indica a faixa de espera. Um projeto acima da linha já espera mais do que 85 de cada 100 projetos concluídos esperaram, e merece uma decisão: começar ou desistir. Leia junto com o lead time de projetos (E1) e as iniciadas × concluídas (E4).',
    meta: 'Sem meta numérica.',
    cuidados:
      'O filtro de período não se aplica: é o retrato de hoje. A referência reúne Iniciativa e Melhoria. A separação por tipo volta quando houver 20 projetos concluídos de cada tipo em 12 semanas.',
  },
}

/**
 * Fonte de dado de cada cartão, declarada num lugar só (K-568). O texto do "fora do recorte" fala de
 * cards do BusinessMap; cartão do Acelerato não o recebe (as duas fontes nunca se misturam).
 * Cartão novo sem fonte declarada não compila.
 */
export const FONTE_DO_CARTAO: Record<Id, 'businessmap' | 'acelerato'> = {
  O5: 'businessmap',
  O6: 'businessmap',
  O8: 'businessmap',
  O11: 'businessmap',
  O13: 'businessmap',
  O14: 'businessmap',
  O16: 'businessmap',
  O17: 'acelerato',
  O19: 'businessmap',
  O20: 'businessmap',
  O21: 'businessmap',
  O22: 'businessmap',
  O24: 'businessmap',
  O25: 'businessmap',
  O26: 'businessmap',
  O27: 'businessmap',
  T6: 'businessmap',
  T10: 'businessmap',
  T11: 'businessmap',
  T12: 'businessmap',
  T13: 'businessmap',
  T14: 'businessmap',
  T8: 'businessmap',
  T15: 'businessmap',
  E4: 'businessmap',
  E5: 'businessmap',
  E6: 'businessmap',
  E7: 'businessmap',
  E8: 'businessmap',
  E9: 'businessmap',
  S8: 'acelerato',
  S9: 'acelerato',
  S10: 'acelerato',
  S11: 'acelerato',
  S12: 'acelerato',
}

const DO_ACELERATO = Object.keys(FONTE_DO_CARTAO).filter(
  (id) => FONTE_DO_CARTAO[id as Id] === 'acelerato',
)

export const NOTAS_COMPLEMENTARES = comForaDoRecorteEm(NOTAS_COMPLEMENTARES_BASE, DO_ACELERATO)
