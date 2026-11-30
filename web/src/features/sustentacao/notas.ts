import type { TextoNota } from '@/components/ui'

/** Notas metodológicas do painel Sustentação (spec de UX, seção "Sustentação"). */
export const NOTAS_SUSTENTACAO: Record<string, TextoNota> = {
  S1: {
    oQueE:
      'Dois tempos de cada chamado, por prioridade. Primeiro atendimento (MTTA): do momento em que o chamado é aberto até alguém da sustentação tocar nele. Restauração (MTTR): do momento em que é aberto até o serviço voltar e a solução ser confirmada por quem pediu.',
    comoSeCalcula:
      'O primeiro atendimento é o primeiro comentário do chamado; um pedido de informação ao solicitante já conta. A restauração só termina quando a solução é validada; o tempo em que o chamado ficou nas pendências (esperando o solicitante, um fornecedor, outra área ou uma janela de mudança) ou em validação não entra na conta. Outras esperas, como aguardar a equipe interna, uma aprovação, uma data acordada, uma RDM ou um teste, continuam contando.\n\nMede só os chamados da escala P1 a P5 da matriz Impacto × Urgência (P1 é o mais grave; aqui "P" é prioridade, não percentil); os de outras escalas (DSPD-*, SSSC-*, com prazos próprios) e os sem prazo ficam de fora e o cartão diz quantos são. P1 (primeiro atendimento e restauração) e o primeiro atendimento de P2 contam em horas corridas, 24 h por dia. Os demais prazos contam em horas úteis do expediente da Sustentação (1 dia útil = 8 h 48 min).\n\nPara cada prioridade o cartão mostra o tempo típico (P50, a mediana: 50 de cada 100 chamados levaram até esse tempo), o prazo seguro (P85: 85 de cada 100 levaram até esse tempo), o limite do normal (P95: 95 de cada 100 levaram até esse tempo) e a média. Entram os chamados das últimas 12 semanas; prioridade com menos de 20 chamados mostra os números com o aviso de amostra pequena e quantos chamados entraram. As barras de proporção do prazo combinado seguem a mesma regra: aparecem com (amostra pequena) no nome da prioridade. Chamados registrados depois de o atendimento já ter acontecido ficam de fora do cálculo, quando o Acelerato informa essa marca; quando não informa, nenhum chamado sai por esse motivo.',
    comoLer:
      'P1 a P5 são prioridades de chamado, não percentis. Os percentis aparecem escritos como tempo típico (P50) e prazo seguro (P85). Cada barra é um tempo comparado ao prazo combinado da sua prioridade: 100% é exatamente o prazo combinado; abaixo de 100%, mais rápido que o prazo combinado; acima, mais lento. Use o tempo típico (P50) e o prazo seguro (P85); a média só está na tabela porque um chamado muito demorado a puxa para cima. Nunca some prioridades: P1 e P5 têm compromissos muito diferentes.',
    meta: 'Os prazos da matriz Impacto × Urgência.',
    cuidados:
      'O pedido de informação ao solicitante, sendo o primeiro comentário, já marca o primeiro atendimento. Use o tempo típico (P50) e o prazo seguro (P85); a média aparece só na tabela, nunca sozinha. Nunca agregue prioridades.',
  },
  S2: {
    oQueE:
      'De cada 100 chamados, quantos tiveram o primeiro atendimento dentro do prazo e quantos foram restaurados dentro do prazo (SLA: o prazo combinado para atender e para resolver). Dois placares separados, por prioridade.',
    comoSeCalcula:
      'Cada prioridade tem o seu prazo, os mesmos do cartão de primeiro atendimento e restauração (S1). Percentual = chamados fechados dentro do prazo ÷ chamados fechados. O primeiro atendimento e a restauração são contados cada um por si. Só entram os chamados fechados no período escolhido no painel; prioridade com menos de 20 chamados mostra o percentual com o aviso de amostra pequena e quantos chamados entraram. Chamados registrados depois de o atendimento já ter acontecido ficam de fora do cálculo, quando o Acelerato informa essa marca; quando não informa, nenhum chamado sai por esse motivo.',
    comoLer:
      'P1 a P5 são prioridades de chamado, não percentis. Falhar no primeiro atendimento aponta problema na triagem e na fila; falhar na restauração aponta diagnóstico difícil, escalação ou dependência de terceiros. P1 e P5 não se somam, porque os prazos são muito diferentes.',
    meta: 'Acima de 90%.',
    cuidados: 'P1 e P5 têm compromissos incomparáveis; nunca agregar.',
  },
  S3: {
    oQueE:
      'Quantos chamados chegam por mês e de que prioridade, para ver se a mistura de chamados graves e leves está mudando.',
    comoSeCalcula:
      'Conta os chamados abertos em cada mês, pela prioridade da matriz Impacto × Urgência (P1 crítico a P5 planejado; aqui "P" é prioridade, não percentil). Pode ser visto em quantidade ou em proporção. Em mês com menos de 20 chamados, as proporções aparecem com o aviso de amostra pequena e quantos chamados entraram. O mês em andamento aparece listrado, porque ainda está incompleto.',
    comoLer:
      'P1 a P5 são prioridades de chamado, não percentis. Se a aderência ao prazo (S2) piorou num mês, pode ser que o atendimento tenha piorado ou que simplesmente tenham chegado mais chamados graves; este gráfico mostra qual dos dois foi. Quando se usa prioridade alta só para furar a fila, a mistura muda sem o ambiente ter piorado; confira com o cartão de reclassificação (S7).',
    meta: 'Proporção de P1 e P2 estável, sem semáforo.',
    cuidados:
      'Inflação de prioridade (prioridade como fila preferencial) desloca a distribuição sem que o ambiente piore; cruze com S7.',
  },
  S4: {
    oQueE:
      'Em qual nível de atendimento cada chamado foi resolvido: o primeiro nível (N1), os intermediários ou o especialista (N3), ou pelo fornecedor, e quanto tempo o chamado passou em cada etapa. Uma prioridade por vez.',
    comoSeCalcula:
      'Entram os chamados fechados. O nível é o da etapa de atendimento em que o chamado terminou (fonte da verdade), não o da equipe a que foi atribuído. Percentual = chamados resolvidos naquele nível ÷ chamados fechados da prioridade. O tempo por etapa é o tempo típico (P50, a mediana: 50 de cada 100 chamados passaram até esse tempo naquela etapa). Prioridade com menos de 20 chamados fechados mostra o percentual com o aviso de amostra pequena e quantos chamados entraram. O tempo na etapa vem das últimas 12 semanas, e não do período escolhido, por isso o número de chamados do tempo pode ser diferente do da linha; com menos de 20 chamados na célula (prioridade × nível) a célula traz só o aviso de amostra pequena.',
    comoLer:
      'P1 a P5 são prioridades de chamado, não percentis. Os percentis aparecem escritos como tempo típico (P50) e prazo seguro (P85). Mostra se a base de conhecimento do primeiro nível (N1) dá conta dos chamados e quanto sobra para o especialista (N3), que é o recurso mais escasso. Resolver mais no N1 é bom desde que o chamado não fique preso lá; por isso olhe junto com o tempo de restauração (S1) e a reabertura (S8). Não compara níveis nem pessoas.',
    meta: 'Nenhuma isolada.',
    cuidados:
      'Se o primeiro nível (N1) for cobrado por resolver, vai segurar chamados que deveriam escalar e o custo aparece no tempo de restauração. Não é comparação de níveis nem de pessoas.',
  },
  S5: {
    oQueE:
      'Por que os chamados saíram do primeiro nível (N1) e foram resolvidos em outro nível (N2 ou N3) ou pelo fornecedor: quantos foram por cada motivo. Escalar é passar o chamado adiante porque o primeiro nível não pôde resolver.',
    comoSeCalcula:
      'Conta os chamados escalados, pelo campo "Motivo da escalação", nos cinco fluxos do PROC (o procedimento de gestão de incidentes de sistemas). Percentual = chamados do motivo ÷ chamados escalados. Um motivo preenchido que não está na lista vira "Outro"; campo vazio vira "Não informado" e só aparece na tabela. Com menos de 20 chamados escalados, os percentuais aparecem com o aviso de amostra pequena e quantos chamados entraram.',
    comoLer:
      'Cada motivo pede uma ação diferente: falta de conhecimento pede treinamento ou base de conhecimento; falta de acesso, liberação de acesso. Um motivo pequeno também merece leitura própria.',
    meta: 'Reduzir a escalação por falta de conhecimento técnico no primeiro nível (N1); meta acompanhada, sem número.',
    cuidados:
      'Separa escalação por falta de conhecimento ou de acesso de escalação por outro motivo.',
  },
  S6: {
    oQueE:
      'Como os chamados terminaram: resolvidos de verdade, resolvidos com contorno, reclassificados (nem eram incidente), sem retorno do solicitante ou duplicados.',
    comoSeCalcula:
      'Conta os chamados encerrados pelo campo "Motivo de encerramento", nos cinco fluxos do PROC (o procedimento de gestão de incidentes de sistemas). Percentual = chamados do motivo ÷ chamados encerrados. Contorno é uma solução provisória: o serviço volta, mas a causa de fundo continua. Taxa de contorno = encerrados por contorno ÷ todos os encerrados. Motivo preenchido que não está na lista vira "Outro"; campo vazio vira "Não informado" (só na tabela). Com menos de 20 chamados, o percentual e a taxa de contorno aparecem com o aviso de amostra pequena e quantos chamados entraram.',
    comoLer:
      'Contorno é a matéria-prima da Gestão de Problemas: cada um pode virar um Registro de Problema (o cadastro para tratar a causa de fundo). "Reclassificado" mostra a qualidade do que entra (aqui só entre incidentes; o S7 conta o mesmo motivo em chamados de todas as naturezas, por isso os números podem diferir); "sem retorno" e "duplicado" mostram a organização da fila.',
    meta: 'Acompanhamento contínuo da taxa de contorno, sem número.',
    cuidados:
      'Um quinto a um terço por contorno significa causa raiz viva. "Outro" e "Não informado" aparecem separados.',
  },
  S7: {
    oQueE:
      'Duas coisas diferentes, contadas separadas. Ajuste de prioridade: quantos chamados tiveram a prioridade mudada à mão, e quantos desses têm justificativa. Reclassificação de tipo: quantos chamados, de qualquer natureza, foram encerrados como "Reclassificado, não é incidente" (não eram incidente). No S6 esse mesmo motivo conta só incidentes, por isso os números podem diferir.',
    comoSeCalcula:
      'Conta, por mês, os chamados com o campo "Prioridade ajustada manualmente" marcado "Sim" (ajuste de prioridade); desses, "justificado" é o que tem o campo de justificativa preenchido (não vazio). A reclassificação de tipo conta os chamados de todas as naturezas encerrados com o motivo "Reclassificado, não é incidente"; o S6 conta esse motivo só entre incidentes. Em mês com menos de 20 chamados, o percentual aparece com o aviso de amostra pequena e quantos chamados entraram. Os dois blocos nunca são somados.',
    comoLer:
      'Ajuste de prioridade frequente e constante sugere que a matriz Impacto × Urgência não está bem calibrada. Reclassificação de tipo frequente sugere que o catálogo de tipos confunde quem abre o chamado. Os motivos do ajuste ainda são texto livre; por isso a tela não os lista.',
    meta: 'Sempre justificada; reduzir a reclassificação de tipo.',
    cuidados:
      'As razões ficam em campo livre e ainda não há lista fechada; por isso esta tela não lista motivos. Os dois blocos nunca são somados.',
  },
}
