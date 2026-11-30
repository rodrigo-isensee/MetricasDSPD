import { textoTermo } from '@/content/termos'
import { comForaDoRecorteEm, type TextoNota } from '@/components/ui'

/** Notas metodológicas do painel Operacional: um objeto por métrica, texto da spec de UX (seção 4). */
const NOTAS_OPERACIONAL_BASE: Record<
  'O1' | 'O2' | 'BLOQUEADOS' | 'O3' | 'O4' | 'O7' | 'O9' | 'O10' | 'O12' | 'O15' | 'O18',
  TextoNota
> = {
  O1: {
    oQueE:
      'Quantos itens estão em andamento ao mesmo tempo (em inglês, WIP), por coluna e no total, comparado ao limite combinado.',
    comoSeCalcula:
      'Todo dia contamos os itens que já começaram e ainda não foram entregues. Itens parados esperando (em fila ou bloqueados) também contam. Comparamos esse total com o limite do quadro: a soma dos limites das colunas cadastrados no BusinessMap. Para o time que não tem limite cadastrado usamos 2 itens por pessoa. Conta como pessoa do time quem lançou horas em cards do time nos últimos 28 dias (só a contagem de pessoas, nunca nomes). Time com menos de 2 pessoas nessa conta fica sem limite. Com vários times, basta um sem limite para o total ficar sem limite definido.',
    comoLer:
      'Veja por quantos dias a linha ficou acima do limite. Depois veja se os itens passaram a levar mais tempo para ser entregues (o tempo de ciclo: do começo do trabalho até a entrega). Muito trabalho começado ao mesmo tempo costuma atrasar todos.',
    meta: 'Dentro do limite em 90% dos dias.',
    cuidados:
      'Se uma coluna de espera for criada fora do limite o número melhora e a entrega piora; aqui toda fila conta.',
  },
  O2: {
    oQueE: 'A idade de cada item ainda em andamento, posicionado na etapa onde está.',
    comoSeCalcula:
      'Para cada item que já começou e ainda não foi entregue, contamos há quantos dias úteis ele está em andamento. O começo é o dia em que o item entrou pela primeira vez numa coluna de trabalho. Comparamos essa idade com o tempo que os itens do mesmo tipo, entregues nas últimas 12 semanas, levaram: o tempo típico (P50), o prazo seguro (P85) e o limite do normal (P95). O destaque "sem mover" mostra os itens que ficaram mais de 5 dias úteis na mesma coluna. O percentual só aparece com 20 itens em andamento ou mais; com menos, aparece só a contagem, no formato "k de n" (por exemplo, "3 de 8"). Se menos de 20 itens do tipo foram entregues, as linhas P50, P85 e P95 e a situação de cada item aparecem mesmo assim, com o selo de amostra pequena e quantos itens entregues entraram; nesse caso o alerta de "Pede atenção" só conta com referência de 20 itens ou mais.',
    comoLer:
      'Leia da direita (itens mais velhos) para a esquerda. Comece pelos itens acima do limite do normal (P95): eles já estão mais velhos do que 95 de cada 100 itens que terminaram, e o alerta e a meta usam esse limite. Para cada um, pergunte: o que precisa acontecer hoje para este item andar? Acima do limite do normal é exceção e pede um plano de ação. O prazo seguro (P85) fica só como referência: serve para ver quais itens estão chegando perto do limite, sem entrar na conta do alerta. Abaixo do gráfico, a legenda explica P50, P85 e P95.',
    meta: 'Nenhum item acima do limite do normal (P95) sem plano de ação.',
    cuidados:
      'É um retrato de hoje e só olha o que ainda dá para salvar; não substitui o tempo de ciclo.',
  },
  BLOQUEADOS: {
    oQueE: 'Os itens que estão parados esperando alguém ou alguma coisa, e há quanto tempo.',
    comoSeCalcula:
      'Listamos os itens marcados como bloqueados no card (a ficha do trabalho no quadro) que ainda não foram liberados. O tempo é o número de dias úteis desde que o bloqueio começou; sábados, domingos e feriados não contam.',
    comoLer:
      'Comece pelo bloqueio mais antigo. Pergunte: que ajuda ou decisão libera este item? Um item bloqueado não sai da coluna onde está; por isso ele continua aparecendo no andamento.',
    meta: 'Sem meta numérica.',
    cuidados:
      'O bloqueio não move o card de coluna; o tempo continua na etapa onde o problema ocorreu. Esta lista não é a análise de bloqueios por causa.',
  },
  O3: {
    oQueE: 'Tempo entre o início efetivo e a entrega.',
    comoSeCalcula:
      'Para cada item entregue nas últimas 12 semanas, contamos os dias úteis desde que ele começou (a primeira entrada numa coluna de trabalho) até a entrega em produção. Itens descartados e subtarefas ficam de fora. Depois ordenamos os tempos e mostramos o tempo típico (P50), o prazo seguro (P85) e o limite do normal (P95). Por exemplo, se o prazo seguro (P85) é de 9 dias úteis, 85 de cada 100 itens entregues levaram 9 dias úteis ou menos.',
    comoLer:
      'Use o prazo seguro (P85) para combinar prazos: "em 85 de cada 100 casos entregamos em até tantos dias úteis". Não use a média: os poucos itens muito demorados a puxam para cima e ela engana. Leia um tipo de demanda por vez. A legenda abaixo do gráfico explica P50, P85 e P95.',
    meta: 'Reduzir o prazo seguro (P85) em 20% no semestre.',
    cuidados:
      'Nunca misture tipos (um incidente de 4 horas e um projeto de 40 dias não têm distribuição comum); abaixo de 20 itens não há percentil.',
  },
  O4: {
    oQueE: textoTermo('vazao'),
    comoSeCalcula:
      'Contamos quantas demandas foram entregues em cada semana. Subtarefas não entram. Um item reaberto volta a ser o item original, em vez de contar como um item novo. Mostramos a faixa (do mínimo ao máximo semanal) e a mediana: a semana do meio, com 50 de cada 100 semanas acima e 50 abaixo.',
    comoLer:
      'Olhe a faixa em que a vazão costuma ficar e a linha da mediana. Faixa estreita quer dizer ritmo estável e previsão mais fácil; faixa larga quer dizer semanas muito diferentes entre si. É com esse ritmo que se prevê quanto cabe em cada prazo.',
    meta: 'Reduzir a amplitude da variação.',
    cuidados:
      'Vazão não é produtividade individual nem serve para comparar equipes; só prevê o próprio futuro.',
  },
  O7: {
    oQueE: 'Cards criados e concluídos por mês e tipo.',
    comoSeCalcula:
      'Por mês e por tipo de demanda, contamos quantos pedidos chegaram (entrada: o dia em que o card foi criado) e quantos foram entregues (saída). O saldo é a entrada menos a saída: saldo positivo quer dizer que ficaram itens a mais esperando.',
    comoLer:
      'Se o saldo fica positivo mês após mês, a fila cresce naquele tipo. Olhe vários meses seguidos: um mês isolado pode refletir férias ou feriados.',
    meta: 'Saída maior ou igual à entrada por tipo, em cada mês (a meta é mensal; a tela marca mês a mês).',
    cuidados:
      'Mês é um recorte grosseiro (feriados, férias, sazonalidade); dois meses não são tendência.',
  },
  O9: {
    oQueE: 'Três medidas do mesmo item com pontos de partida diferentes.',
    comoSeCalcula:
      'Medimos o mesmo item a partir de três pontos de partida, sempre até a entrega e em dias úteis. Relógio do cliente: desde o dia em que o pedido chegou. Relógio da equipe: desde o dia em que o item saiu da fila de espera (o backlog). Relógio do ciclo: desde o dia em que a equipe se comprometeu a fazer. A etapa de aceite fica de fora. O cartão mostra o tempo típico (P50, a mediana) e o prazo seguro (P85) de cada relógio.',
    comoLer:
      'Compare os três relógios. Se o do cliente é bem maior que o da equipe, o pedido esperou muito na fila antes de ser puxado (prioridade e fila). Se o da equipe é bem maior que o do ciclo, o item esperou entre sair da fila e o compromisso da equipe. O selo do cartão mostra só a diferença entre o relógio do cliente e o do ciclo. O melhor é os três ficarem próximos.',
    meta: 'Reduzir a distância entre o tempo do pedido (Cliente) e o do compromisso (Ciclo).',
    cuidados:
      'Faixas largas escondem a distribuição; exige que o card nasça na chegada do pedido, senão o relógio do cliente não existe.',
  },
  O10: {
    oQueE: 'Idade dos itens que ainda não começaram.',
    comoSeCalcula:
      'Para cada item que ainda não começou, contamos há quantos dias ele existe: da criação do card até hoje. Aqui os dias são corridos (contam sábados, domingos e feriados), diferente dos outros cartões, que contam dias úteis.',
    comoLer:
      'As barras dos itens mais velhos são as mais importantes: um item parado há mais de 180 dias provavelmente nunca será feito; decida mantê-lo ou encerrá-lo. As linhas mês a mês mostram a idade típica (P50: 50 de cada 100 itens parados têm esta idade ou menos) e a idade do prazo seguro (P85: 85 de cada 100 itens parados têm esta idade ou menos).',
    meta: 'Nenhum item acima de 180 dias sem decisão explícita de manter ou encerrar.',
    cuidados:
      'Mostra só a visão do time: tudo o que está registrado como não iniciado. Exige que o card nasça na chegada do pedido.',
  },
  O12: {
    oQueE:
      'Compromissos com prazo acordado, quantos venceram sem entrega e, quando o campo existir no quadro, de que tipo foi a responsabilidade do atraso.',
    comoSeCalcula:
      'Contamos os itens que têm prazo combinado no BusinessMap e que já passaram do ponto em que a equipe se comprometeu a fazê-los. Item que ainda está na fila de espera do quadro (o backlog) não entra, mesmo com prazo. Um item vence quando o prazo é anterior à data de entrega; se ainda não foi entregue, vale o dia de hoje. O prazo usado é o que está no item hoje: se mudou depois do compromisso, vale o novo (o histórico fica guardado). Item descartado antes do prazo sai da conta; descartado depois do prazo conta como vencido.',
    comoLer:
      'Veja quantos acordos venceram sem entrega. A linha que desce é a que se mostra às áreas que fizeram o pedido. Enquanto o quadro não tiver o campo que diz o tipo de responsabilidade pelo atraso, as barras mostram só "sem vencer" e "vencidos", sem dividir por esse tipo.',
    meta: 'Zero vencidos por causa interna. Não avaliada enquanto a responsabilidade do atraso estiver sem dado real.',
    cuidados:
      'O prazo pode ser mudado depois do compromisso, e o cartão usa o prazo atual: um prazo empurrado reduz os vencidos sem que a entrega tenha melhorado. O BusinessMap não diz quando o prazo foi acordado; a base só sabe desde quando a coleta o viu. Quando o campo de responsabilidade existir, ele precisa ser preenchido no vencimento, nunca depois; "Não classificado" mostra o que ficou sem preencher. Não compara times nem avalia pessoas.',
  },
  O15: {
    oQueE: 'Distribuição dos bugs pela fase em que foram detectados.',
    comoSeCalcula:
      'Cada bug entra na fase em que estava a demanda quando o bug foi aberto (a fase é a coluna do quadro). Contenção: dos bugs, quantos foram achados antes da homologação (a etapa em que o negócio valida antes de ir para produção). Escape: dos bugs, quantos foram achados já em produção. Fase com menos de 20 bugs mostra a contagem com o aviso de amostra pequena.',
    comoLer:
      'Olhe onde os bugs aparecem, mais do que quantos são: quanto mais cedo achamos, mais barato é corrigir. Muitos bugs achados cedo é bom sinal, porque a detecção funciona. A meta é subir a contenção e baixar o escape.',
    meta: 'Elevar a contenção e reduzir o escape; não há meta sobre o volume de bugs internos.',
    cuidados:
      'Bug interno registrado é sinal de que a detecção funciona; cobrar o volume faz a equipe parar de registrar. Número baixo pode ser qualidade boa ou detecção ruim.',
  },
  O18: {
    oQueE: 'A vazão do mês decomposta em entregas limpas e com bug.',
    comoSeCalcula:
      'Pegamos o que foi entregue no mês e separamos o que saiu limpo do que teve bug. Um bug ligado a uma entrega em até 30 dias depois dela conta para o mês dessa entrega. Depois de 30 dias, conta como defeito em produção do mês em que apareceu.',
    comoLer:
      'Leia sempre junto com a vazão semanal (O4): entregar limpo é bom, e mais ainda quando o ritmo se mantém ou aumenta. Um mês recente ainda pode receber bugs ligados nos 30 dias seguintes.',
    meta: 'Elevar a taxa de entrega limpa mantendo ou aumentando a vazão.',
    cuidados:
      'Sem o corte de 30 dias nenhum mês fecha; densidade entre os afetados bem maior que a geral aponta tamanho e complexidade, não qualidade geral.',
  },
}

/** Com o texto do "fora do recorte" (K-568) depois do Como ler de cada cartão. */
export const NOTAS_OPERACIONAL = comForaDoRecorteEm(NOTAS_OPERACIONAL_BASE)
