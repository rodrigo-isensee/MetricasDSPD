import type { TextoNota } from '@/components/ui'

const BASE: TextoNota = {
  oQueE:
    'Quanto do tempo que o solicitante espera acontece antes de o trabalho entrar na gestão do time (por exemplo, na fila de decisão). É o tempo que o cliente sente, mas que a equipe, olhando só o próprio quadro, não vê.',
  comoSeCalcula:
    'São dois relógios sobre os mesmos itens. Visão do cliente: do dia em que o pedido entrou até a entrega (lead time). Visão do time: do dia em que a equipe se comprometeu até a entrega (tempo sob gestão). Cada relógio é uma mediana, o tempo típico (P50: metade dos itens levou menos). A espera invisível é a distância entre os dois, em percentual do tempo do cliente: (cliente − time) ÷ cliente. Só entram os itens das últimas 12 semanas, uma classe por vez (aba); com menos de 20 itens em qualquer dos dois relógios, nenhum é mostrado.',
  comoLer:
    'Os dois números são verdadeiros: um é a experiência de quem pediu, o outro é o que o time controla. O que vale é a distância entre eles. Acima de 50%, o maior problema é a fila antes de começar, não a execução. A visão do cliente é a que se comunica para fora; a do time orienta a melhoria interna.',
  meta: 'Reduzir; acima de 50% a discussão é de fila.',
  cuidados:
    'Só é comparável se os marcos estiverem registrados com disciplina: se o card nascer só quando o trabalho começa, a visão do cliente não existe e o índice dá zero quando deveria ser o mais alto. Nunca compare tipos entre si como ranking.',
}

/** Notas da Espera invisível por nível (spec de UX, seção "Espera invisível"). */
export const NOTAS_EI: Record<'FL1' | 'FL2' | 'FL3' | 'SUST', TextoNota> = {
  FL1: BASE,
  FL2: BASE,
  FL3: {
    ...BASE,
    comoSeCalcula:
      'São dois relógios sobre os mesmos projetos. Visão do cliente: do dia em que o pedido entrou até a entrega. Visão do time: só o tempo sob gestão do time, depois que o projeto foi iniciado, até a entrega. Cada relógio é uma mediana, o tempo típico (P50: metade dos projetos levou menos). A espera invisível é a distância entre os dois, em percentual do tempo do cliente: (cliente − time) ÷ cliente, e inclui a espera antes de o projeto ser iniciado. Hoje todos os projetos entram juntos, sem separar Iniciativa e Melhoria. Com menos de 20 projetos concluídos nas últimas 12 semanas, nenhuma das duas visões é publicada. A separação por tipo volta quando houver 20 projetos concluídos de cada tipo em 12 semanas.',
    cuidados:
      'Só é comparável se os marcos estiverem registrados com disciplina: se o card nascer só quando o trabalho começa, a visão do cliente não existe e o índice dá zero quando deveria ser o mais alto. O número reúne todos os tipos de projeto; não use para comparar Iniciativa com Melhoria.',
  },
  SUST: {
    ...BASE,
    oQueE:
      'Quanto do tempo do chamado fechado ficou parado em espera, fora do trabalho do time (fila inicial, solicitante, fornecedor, janela de mudança, validação e pendência).',
    comoSeCalcula:
      'Visão do cliente: soma do tempo de todas as etapas do chamado, sem as etapas finais (Concluído, Encerramento, Causa Raiz e Revisão). Visão do time: a do cliente menos as esperas (Pendente, Aguardando Solicitante, Suporte Terceiros, Fornecedor, Janela de Mudança e Validação, as mesmas que pausam o SLA) e a fila inicial (Novo, Novo Atendimento, Em triagem e Aguardando Atribuição). Índice = (cliente − time) ÷ cliente, sobre as medianas (tempo típico, P50) da mesma janela, por prioridade, em horas úteis (1 dia útil = 8 h 48 min). Com menos de 20 chamados na prioridade, nenhuma das duas visões é publicada.',
    cuidados:
      'Aguardando Equipe Interna, Aprovação, Mudança e Data Acordada ainda não foram classificadas: contam como tempo do time, então o índice sai menor do que seria, e o tempo nelas é informado à parte, na tabela "Composição dos chamados da janela" do cartão (com chamados sem etapas, fila inicial e etapas finais). Vem de outra fonte (Acelerato): não compare com os níveis do BusinessMap. Horas úteis, por prioridade.',
  },
}
