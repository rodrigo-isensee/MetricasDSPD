import { JANELA_PERCENTIS_PADRAO, MINIMO_AMOSTRA } from '@metricas-dspd/contratos'
import { textoJanela } from '@/lib/formatar'

/**
 * Fonte única dos termos (E2.324): cada texto é escrito aqui uma vez e lido pela legenda, pela dica
 * e pela Ajuda. A janela e o mínimo vêm dos parâmetros únicos, nunca digitados.
 */
export interface Termo {
  id: string
  rotulo: string
  /** Texto padrão (legenda, dica e Ajuda): no máximo duas frases. */
  curto: string
  grupo: 'numeros' | 'fluxo'
}

const J = textoJanela(JANELA_PERCENTIS_PADRAO)

// A parte curta (percentis publicados, leitura, âncora) mora em `termos-base.ts`; reexportada para quem lê tudo daqui.
export {
  ancoraTermo,
  leituraPercentil,
  PERCENTIS_PUBLICADOS,
  PORQUE_MINIMO,
  type PercentilPublicado,
} from './termos-base'

const n = (id: string, rotulo: string, curto: string): Termo => ({
  id,
  rotulo,
  curto,
  grupo: 'numeros',
})
const f = (id: string, rotulo: string, curto: string): Termo => ({
  id,
  rotulo,
  curto,
  grupo: 'fluxo',
})

export const TERMOS: readonly Termo[] = [
  n(
    'percentil',
    'Percentil',
    'Valor que separa uma parte dos itens do resto. P85 = 85 de cada 100 itens ficam neste valor ou abaixo.',
  ),
  n('p50', 'P50 (mediana)', 'Metade dos itens terminou em até este tempo. É o tempo típico.'),
  n(
    'p85',
    'P85',
    '85 de cada 100 itens terminaram em até este tempo. É o prazo seguro para combinar com o cliente.',
  ),
  n(
    'p95',
    'P95',
    '95 de cada 100 itens terminaram em até este tempo. Acima disso é exceção e merece atenção.',
  ),
  n(
    'mediana',
    'Mediana',
    'O valor do meio: metade dos itens fica abaixo e metade acima. Mesmo que P50.',
  ),
  n(
    'media',
    'Média',
    'Soma dividida pelo número de itens. Puxada por casos extremos; por isso nunca aparece sozinha.',
  ),
  n(
    'acima-p95',
    'Acima do P95 (itens abertos)',
    `Item em andamento que já está mais velho do que 95 de cada 100 itens do mesmo tipo entregues na janela de ${J}.`,
  ),
  n(
    'entre-p85-p95',
    'Entre P85 e P95',
    'Item em andamento mais velho do que 85 de cada 100 itens entregues do mesmo tipo, mas dentro do limite do P95.',
  ),
  n(
    'variacao-p85',
    'Variação do P85',
    'Quanto o P85 de hoje mudou em relação ao P85 da janela anterior. Subiu = os prazos estão ficando mais longos.',
  ),
  n(
    'razao-p85-p50',
    'Razão P85 ÷ P50',
    'Quantas vezes o prazo seguro (P85) é maior que o tempo típico (P50). Quanto menor, mais previsível.',
  ),
  n(
    'janela',
    `Janela móvel de ${J}`,
    `Os números usam só as últimas ${J} e andam um dia a cada dia. Entregas mais antigas saem do cálculo.`,
  ),
  n(
    'dias-uteis',
    'Dias úteis',
    'Dias de trabalho, sem sábados, domingos e feriados. No fluxo de projeto, 1 dia útil = 8 h.',
  ),
  n(
    'horas-uteis',
    'Horas úteis',
    'Horas dentro do expediente, sem noites, fins de semana e feriados. Na Sustentação, 1 dia útil = 8 h 48 min.',
  ),
  n(
    'minimo-20',
    `Mínimo de ${MINIMO_AMOSTRA} itens`,
    `Com menos de ${MINIMO_AMOSTRA} itens o percentil oscila demais e enganaria; por isso não é mostrado.`,
  ),
  n(
    'monte-carlo',
    'Monte Carlo',
    `Simulação que repete milhares de vezes o ritmo de entrega das últimas ${J} para ver quando o trabalho tende a terminar. Mostra chances, não promessas.`,
  ),
  n(
    'previsao',
    'Previsão P50 / P85 / P95',
    'Em 50, 85 ou 95 de cada 100 simulações o trabalho termina até este período (ou cabem pelo menos tantos itens, na previsão de quantidade). P85 é a recomendada para compromisso externo.',
  ),
  n(
    'prev-p50',
    'P50 da previsão de prazo',
    'Em 50 de cada 100 simulações o trabalho termina até este período. É o cenário típico, com metade de chance.',
  ),
  n(
    'prev-p85',
    'P85 da previsão de prazo',
    'Em 85 de cada 100 simulações o trabalho termina até este período. É o indicado para compromisso externo.',
  ),
  n(
    'prev-p95',
    'P95 da previsão de prazo',
    'Em 95 de cada 100 simulações o trabalho termina até este período. É o cenário mais cauteloso.',
  ),
  n(
    'prev-itens-p50',
    'P50 da previsão de quantidade',
    'Em 50 de cada 100 simulações cabem pelo menos tantos itens no prazo. É o cenário típico, com metade de chance.',
  ),
  n(
    'prev-itens-p85',
    'P85 da previsão de quantidade',
    'Em 85 de cada 100 simulações cabem pelo menos tantos itens no prazo. É o indicado para compromisso externo.',
  ),
  n(
    'prev-itens-p95',
    'P95 da previsão de quantidade',
    'Em 95 de cada 100 simulações cabem pelo menos tantos itens no prazo. É o cenário mais cauteloso.',
  ),
  f(
    'sle',
    'SLE',
    'Prazo esperado de entrega por prioridade: 85 de cada 100 itens saíram em até este prazo.',
  ),
  f(
    'wip',
    'WIP',
    'Itens em andamento: já começaram e ainda não foram entregues. Itens em fila e bloqueados contam.',
  ),
  f(
    'cycle-time',
    'Cycle time (tempo de ciclo)',
    'Tempo entre o início efetivo e a entrega, em dias úteis.',
  ),
  f('lead-cliente', 'Lead time do cliente', 'Tempo da entrada do pedido até a entrega.'),
  f('lead-equipe', 'Lead time da equipe', 'Tempo do compromisso da equipe até a entrega.'),
  f(
    'sla',
    'SLA',
    'Prazo de atendimento e de restauração dos chamados da Sustentação, definido pela matriz Impacto × Urgência.',
  ),
  f('mtta', 'MTTA', 'Tempo até o primeiro atendimento do chamado.'),
  f('mttr', 'MTTR', 'Tempo até a restauração validada do chamado.'),
  f(
    'aging',
    'Aging',
    'Idade de um item ainda em andamento: do início até a data de corte, em dias úteis.',
  ),
  f('vazao', 'Vazão', 'Demandas entregáveis ao solicitante concluídas por semana.'),
  f(
    'espera-invisivel',
    'Espera invisível',
    'A fração do tempo do cliente que acontece fora da gestão do time: (visão do cliente − visão do time) ÷ visão do cliente, sobre as medianas.',
  ),
  f('contencao', 'Contenção', 'Bugs detectados antes da homologação ÷ total de bugs.'),
  f('escape', 'Escape', 'Bugs encontrados em produção ÷ total de bugs.'),
  f(
    'densidade',
    'Densidade',
    'Quantidade de bugs em relação às entregas, olhada entre as entregas afetadas.',
  ),
  f(
    'objetivo-estrategico',
    'Objetivo estratégico',
    'O objetivo do projeto de origem, ao qual a capacidade entregue é atribuída.',
  ),
  f(
    'frente',
    'Frente',
    'Feature ou pacote de entrega que reúne stories; entre a story e o projeto.',
  ),
  f('projeto', 'Projeto', 'Iniciativa que reúne frentes; o nível estratégico.'),
]

/** Termo pelo id; id desconhecido falha alto (um termo novo entra aqui antes de aparecer na tela). */
export function termo(id: string): Termo {
  const t = TERMOS.find((x) => x.id === id)
  if (!t) throw new Error(`Termo desconhecido: ${id}`)
  return t
}

export const textoTermo = (id: string): string => termo(id).curto
