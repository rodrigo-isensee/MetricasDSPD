import { comForaDoRecorteEm, type TextoNota } from '@/components/ui'

/** Notas metodológicas do painel Estratégico (spec de UX, seção 4). */
const NOTAS_ESTRATEGICO_BASE = {
  E1: {
    oQueE:
      'Quanto tempo um projeto leva desde a aprovação na comissão (quando o card do projeto nasce) até a entrega, e quanto desse tempo é espera antes de começar.',
    comoSeCalcula:
      'Cada projeto concluído tem dois trechos. Antes do início: da aprovação até o trabalho começar. Execução: do começo até a entrega. Tudo em dias úteis. O cartão mostra o tempo típico (P50, a mediana: 50 de cada 100 projetos levaram até esse tempo) e o prazo seguro (P85: 85 de cada 100 projetos levaram até esse tempo). Entram os projetos concluídos nas últimas 12 semanas, todos os tipos juntos (Iniciativa e Melhoria), porque ainda não há projetos concluídos suficientes para separar. Com menos de 20 projetos concluídos nessa janela, o cartão mostra cada projeto como ponto e quantos projetos entraram, e ainda não calcula o tempo típico (P50) nem o prazo seguro (P85) (poucos projetos enganariam). A separação por tipo volta quando houver 20 projetos concluídos de cada tipo em 12 semanas.',
    comoLer:
      'Veja os dois números: se mais da metade do tempo fica entre a aprovação e o início do trabalho, a demora está em decidir e priorizar, não em construir. A variação do tempo típico (P50) compara com a janela anterior: negativa significa projetos mais rápidos. O número reúne todos os tipos de projeto, então não diz nada sobre Iniciativa ou Melhoria em separado.\n\nA "fração antes do início" daqui pode ser bem diferente do percentual do cartão "Quanto do tempo do solicitante fica fora da nossa gestão?". Os dois olham o mesmo trecho, o tempo antes de o trabalho começar, mas de jeitos diferentes. Aqui, a fração é calculada em cada projeto e mostramos o valor do projeto típico (a mediana das frações). No outro cartão, compara-se o tempo total típico com o tempo de trabalho típico (a razão entre as duas medianas). Por isso os percentuais não coincidem, e os dois estão corretos.',
    meta: '−25% do tempo típico (P50) ao ano.',
    cuidados:
      'Poucos projetos por ano tornam a amostra pequena: abaixo de 20 o cartão mostra só os pontos e quantos projetos entraram, sem o tempo típico (P50) nem o prazo seguro (P85). O tempo do termo de abertura do projeto (TAP) anterior à aprovação está fora do escopo.',
  },
  E2: {
    oQueE:
      'De tudo o que foi entregue para evoluir produtos e serviços no trimestre, quanto serve a cada objetivo estratégico da empresa e quanto não serve a nenhum.',
    comoSeCalcula:
      'Conta as demandas entregues no trimestre e as agrupa pelo objetivo estratégico do projeto de origem. Só entra a evolução (Melhoria, Iniciativa e Dívida técnica); manutenção e obrigação legal ficam fora desta conta. Percentual = entregas ligadas a objetivo ÷ entregas de evolução. A barra de cada trimestre é a divisão por objetivo; "Fora de objetivo" é o que não está ligado a nenhum.',
    comoLer:
      'É o teste de coerência entre o que a empresa diz que prioriza e o que de fato foi entregue. "Fora de objetivo" é o que precisa de explicação. Manutenção e obrigação legal são legítimas e não precisam ser forçadas dentro de um objetivo. Trimestre com poucas entregas mostra os percentuais com o aviso de amostra pequena e a quantidade de itens: use com cuidado.',
    meta: '≥ 60% da evolução vinculada a objetivos declarados.',
    cuidados:
      'Manutenção e obrigação legal são categorias legítimas; forçar tudo em um objetivo gera classificação decorativa.',
  },
  E3: {
    oQueE:
      'Se aquilo que foi entregue trouxe o resultado que justificou fazer a iniciativa. Compara o ganho que se mediu depois com o ganho que foi previsto antes de começar.',
    comoSeCalcula:
      'Cada iniciativa declara, antes de começar, o resultado esperado (o ganho previsto). Depois da entrega, mede-se o ganho real. Atingimento = ganho medido ÷ ganho previsto; 100% quer dizer que o previsto foi alcançado. O cartão também conta quantas iniciativas ainda não têm resultado declarado.',
    comoLer:
      'Entregar não é o mesmo que resolver o problema. Um atingimento de 40% não é falha: é aprendizado sobre aquilo que se previa. Sem resultado declarado antes do início, o painel mede movimento, não valor.',
    meta: '100% das iniciativas com resultado declarado antes do início.',
    cuidados: 'Sem esse fechamento o painel mede movimento, não valor.',
  },
} satisfies Record<string, TextoNota>

/** Com o texto do "fora do recorte" (K-568) depois do Como ler de cada cartão. */
export const NOTAS_ESTRATEGICO = comForaDoRecorteEm(NOTAS_ESTRATEGICO_BASE)
