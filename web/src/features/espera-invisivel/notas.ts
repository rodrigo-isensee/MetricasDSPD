import { comForaDoRecorte, type TextoNota } from '@/components/ui'

const BASE: TextoNota = {
  oQueE:
    'Quanto do tempo que o solicitante espera acontece antes de o trabalho entrar na gestão do time (por exemplo, na fila de decisão). É o tempo que o cliente sente, mas que a equipe, olhando só o próprio quadro, não vê.',
  comoSeCalcula:
    'São dois relógios sobre os mesmos itens. Visão do cliente: do dia em que o pedido entrou até a entrega (lead time). Visão do time: do dia em que a equipe se comprometeu até a entrega (tempo sob gestão). Cada relógio é uma mediana, o tempo típico (P50: 50 de cada 100 itens levaram até esse tempo). A espera invisível é a distância entre os dois, em percentual do tempo do cliente: (cliente − time) ÷ cliente. Só entram os itens das últimas 12 semanas, uma classe por vez (aba); com menos de 20 itens em qualquer dos dois relógios, os números saem com o aviso de amostra pequena e a quantidade de itens.',
  comoLer:
    'Os dois números são verdadeiros: um é a experiência de quem pediu, o outro é o que o time controla. O que vale é a distância entre eles. Acima de 50%, o maior problema é a fila antes de começar, não a execução. A visão do cliente é a que se comunica para fora; a do time orienta a melhoria interna.',
  meta: 'Reduzir; acima de 50% a discussão é de fila.',
  cuidados:
    'Só é comparável se os marcos estiverem registrados com disciplina: se o card nascer só quando o trabalho começa, a visão do cliente não existe e o índice dá zero quando deveria ser o mais alto. Nunca compare tipos entre si como ranking.',
}

/** Notas da Espera invisível por nível (spec de UX, seção "Espera invisível"). */
export const NOTAS_EI: Record<'FL1' | 'FL2' | 'FL3' | 'SUST', TextoNota> = {
  FL1: comForaDoRecorte({
    ...BASE,
    oQueE:
      'A parte do tempo de uma demanda, entre a criação e a entrega, em que ela esperava antes de o time assumi-la.',
    comoSeCalcula:
      'Visão do cliente: do dia em que o cartão foi criado no quadro até a entrega. Visão do time: do dia em que o cartão entrou pela primeira vez na coluna de compromisso (aquela em que o time se compromete a fazer a demanda; se o quadro não tem essa coluna, vale a primeira coluna de trabalho) até a entrega. Tudo em dias úteis, no tempo típico (P50) das demandas entregues nas últimas 12 semanas, em um tipo de demanda por vez (aba). Espera invisível = (visão do cliente − visão do time) ÷ visão do cliente. Só entram demandas entregues que passaram pelo compromisso. Com menos de 20 demandas entregues no tipo, as duas visões saem com o aviso de amostra pequena e a quantidade de demandas.',
    comoLer:
      'As duas visões são verdadeiras e medem pontos de partida diferentes; o que importa é a distância entre elas. Exemplo (números de ilustração) para ler o número: se uma demanda leva 20 dias úteis da criação à entrega e 15 depois de o time assumir, 5 dias foram de espera, 25% do total: de cada 100 dias úteis da demanda, 25 foram de espera. A visão do cliente é a que o solicitante sente; a do time orienta a melhoria interna. Acima de 50%, mais da metade do tempo foi espera antes de o time assumir. Percentual baixo quer dizer que o time assume a demanda logo depois de ela nascer; percentual alto, que ela espera na fila antes de começar.',
    cuidados:
      'Só serve para comparar se as datas estiverem registradas com disciplina: se o cartão só for criado quando o trabalho começa, a visão do cliente deixa de existir e o percentual sai perto de zero mesmo havendo fila. Nunca use para comparar tipos de demanda entre si como ranking.',
  }),
  FL2: comForaDoRecorte(BASE),
  FL3: comForaDoRecorte({
    ...BASE,
    comoSeCalcula:
      'São dois relógios sobre os mesmos projetos. Visão do cliente: do dia em que o pedido entrou até a entrega. Visão do time: só o tempo sob gestão do time, depois que o projeto foi iniciado, até a entrega. Cada relógio é uma mediana, o tempo típico (P50: 50 de cada 100 projetos levaram até esse tempo). A espera invisível é a distância entre os dois, em percentual do tempo do cliente: (cliente − time) ÷ cliente, e inclui a espera antes de o projeto ser iniciado. Hoje todos os projetos entram juntos, sem separar Iniciativa e Melhoria. Com menos de 20 projetos concluídos nas últimas 12 semanas, as duas visões saem com o aviso de amostra pequena e a quantidade de projetos. A separação por tipo volta quando houver 20 projetos concluídos de cada tipo em 12 semanas.',
    cuidados:
      'Só é comparável se os marcos estiverem registrados com disciplina: se o card nascer só quando o trabalho começa, a visão do cliente não existe e o índice dá zero quando deveria ser o mais alto. O número reúne todos os tipos de projeto; não use para comparar Iniciativa com Melhoria.',
  }),
  SUST: {
    ...BASE,
    comoLer:
      'Os dois números são verdadeiros: um é a experiência de quem pediu, o outro é o tempo que o chamado ficou com o time. O que vale é a distância entre eles. A visão do cliente é a que se comunica para fora; a do time orienta a melhoria interna. A parte parada inclui a espera do solicitante e de fornecedores, que não é fila do time. A fila inicial (antes de alguém assumir o chamado) aparece à parte na composição do cartão, na tabela abaixo.',
    meta: 'Reduzir.',
    oQueE:
      'Quanto do tempo do chamado fechado ficou parado em espera, sem trabalho em andamento (fila inicial, solicitante, fornecedor, janela de mudança, validação e pendência).',
    comoSeCalcula:
      'Visão do cliente: soma do tempo de todas as etapas do chamado, sem as etapas finais (Concluído, Encerramento, Causa Raiz e Revisão). Visão do time: a do cliente menos as esperas (Pendente, Aguardando Solicitante, Suporte Terceiros, Fornecedor, Janela de Mudança e Validação, as mesmas que pausam o SLA) e a fila inicial (Novo, Novo Atendimento, Em triagem e Aguardando Atribuição). Índice = (cliente − time) ÷ cliente, sobre as medianas (tempo típico, P50) da mesma janela, por prioridade, em horas úteis (1 dia útil = 8 h 48 min). Com menos de 20 chamados na prioridade, as duas visões saem com o aviso de amostra pequena e a quantidade de chamados.',
    cuidados:
      'Aguardando Equipe Interna, Aprovação, Mudança e Data Acordada ainda não foram classificadas: contam como tempo do time, então o índice sai menor do que seria, e o tempo nelas é informado à parte, na tabela "Composição dos chamados da janela" do cartão (com chamados sem etapas, fila inicial e etapas finais). Vem de outra fonte (Acelerato): não compare com os níveis do BusinessMap. Horas úteis, por prioridade.',
  },
}
