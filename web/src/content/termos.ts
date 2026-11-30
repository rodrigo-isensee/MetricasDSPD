import { JANELA_PERCENTIS_PADRAO } from '@metricas-dspd/contratos'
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
  TEXTO_LINK_PERCENTIL,
  type PercentilPublicado,
} from './termos-base'

/** Nome de cada prioridade da Sustentação, como no processo de incidente (docs/analises/099-proc-sla-incidentes.md). */
export const NOMES_PRIORIDADE = {
  P1: 'P1 (Crítico)',
  P2: 'P2 (Alto)',
  P3: 'P3 (Médio)',
  P4: 'P4 (Baixo)',
  P5: 'P5 (Planejado / Muito baixo)',
} as const

/**
 * Nome antes do código (K-533, F3): "Idade do trabalho em progresso (O2)". O código fica entre parênteses, depois do
 * nome; sem nome conhecido, só o código. Usado por faixas, alertas, popover e Preferências.
 */
export function nomeComCodigo(nome: string | undefined, codigo: string): string {
  if (!nome) return codigo
  // Identificador interno (ex.: BLOQUEADOS) não é código de métrica: não aparece ao lado do nome.
  return /^[A-Z]{1,2}\d*$/.test(codigo) ? `${nome} (${codigo})` : nome
}

/** Frase das cinco prioridades, para a dica do SLA e a Ajuda. */
export const LISTA_PRIORIDADES = Object.values(NOMES_PRIORIDADE).join(', ')

/** Textos fixos do Resumo em linguagem simples (E2.373): escritos aqui uma vez, lidos pelos componentes (CA-12). */
export const TEXTO_RESUMO = {
  selosCalibracao: 'Período de ajuste: ainda não dizemos se está bom ou ruim',
  foraDaMeta: 'Fora da meta: pede atenção',
  rotuloBase: 'Calculado com',
  oculto: 'Este número está oculto nas suas preferências.',
  mostrarOculto: 'Mostrar este número nesta visita',
  semDadoReal: 'Ainda sem dados reais',
  semSemanaCompleta: 'Ainda não há semana completa para mostrar.',
  leiaAoLado: 'Leia ao lado dos prazos por prioridade, sem cálculo cruzado.',
  urgentes: `Urgentes, ${NOMES_PRIORIDADE.P1} e ${NOMES_PRIORIDADE.P2}`,
} as const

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
    'Um jeito de resumir muitos tempos: ordene todos do menor para o maior e escolha o que está numa posição. P85 é o que está na posição 85 de 100: 85 de cada 100 itens levaram este tempo ou menos.',
  ),
  n(
    'p50',
    'Tempo típico (P50)',
    'Tempo típico: 50 de cada 100 itens terminaram em até este tempo, ou seja, metade. É o valor do meio, o mesmo que a mediana.',
  ),
  n(
    'p85',
    'Prazo seguro (P85)',
    '85 de cada 100 itens terminaram em até este tempo. É o prazo seguro para combinar com o cliente, com segurança razoável.',
  ),
  n(
    'p95',
    'Limite do normal (P95)',
    'Limite do normal: 95 de cada 100 itens terminaram em até este tempo. Passar daqui é exceção e merece atenção.',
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
    'Itens em andamento há mais tempo que o normal (P95)',
    `Item em andamento que já está mais velho do que 95 de cada 100 itens do mesmo tipo entregues na janela de ${J}.`,
  ),
  n(
    'entre-p85-p95',
    'Entre P85 e P95',
    'Item em andamento mais velho do que 85 de cada 100 itens entregues do mesmo tipo, mas dentro do limite do P95.',
  ),
  n(
    'variacao-p85',
    'Variação do prazo seguro (P85)',
    'Quanto o P85 de hoje mudou em relação ao P85 da janela anterior. Subiu = os prazos estão ficando mais longos.',
  ),
  n(
    'razao-p85-p50',
    'Razão entre o prazo seguro (P85) e o tempo típico (P50)',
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
    'Amostra pequena',
    'Com poucos itens o percentil oscila demais de uma semana para outra. Com valor calculado, ele aparece com o aviso de amostra pequena e quantos itens; sem valor, aparece só o aviso.',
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
    'Em 50 de cada 100 simulações o trabalho termina até este período. É o cenário típico.',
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
    'Em 50 de cada 100 simulações cabem pelo menos tantos itens no prazo. É o cenário típico.',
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
    'Tempo entre o ponto de partida do relógio e a entrega, em dias úteis. No O9 (Ciclo), parte do compromisso da equipe; nos demais painéis de tempo, do início do trabalho.',
  ),
  f('lead-cliente', 'Lead time do cliente', 'Tempo da entrada do pedido até a entrega.'),
  f(
    'lead-equipe',
    'Lead time da equipe',
    'Tempo da saída do item da fila (backlog) até a entrega, em dias úteis. É o relógio da Equipe no O9.',
  ),
  f(
    'sla',
    'SLA',
    `Prazo para atender e para resolver os chamados da Sustentação, definido pela prioridade de cada chamado: ${LISTA_PRIORIDADES}.`,
  ),
  f('mtta', 'MTTA', 'Tempo até o primeiro atendimento do chamado.'),
  f('mttr', 'MTTR', 'Tempo até o chamado ser resolvido e a solução confirmada.'),
  f(
    'aging',
    'Aging',
    'Idade de um item ainda em andamento: do início até a data de corte, em dias úteis.',
  ),
  f(
    'vazao',
    'Vazão',
    'Quantas demandas foram entregues por semana. É o ritmo de entrega, contado em demandas, não em horas.',
  ),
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
  f(
    'prazo-combinado',
    'Prazo combinado',
    'O tempo máximo esperado para resolver um chamado de cada prioridade. Cada prioridade tem o seu.',
  ),
  f(
    'calibracao',
    'Período de ajuste',
    'Nas primeiras semanas de uma fonte nova, os números servem para acertar o processo. Ainda não dizem se está bom ou ruim e não servem para cobrar pessoas ou times.',
  ),
  f(
    'prioridades-urgentes',
    'Chamados urgentes',
    `Os chamados das duas prioridades mais urgentes: ${NOMES_PRIORIDADE.P1} e ${NOMES_PRIORIDADE.P2}.`,
  ),
  f(
    'resolver-chamado',
    'Resolver um chamado',
    'O chamado foi resolvido e a solução confirmada. É o que o sistema chama de restauração validada.',
  ),
  f(
    'meta-resumo',
    'Meta',
    'O resultado que o processo busca. Dentro da meta é bom; fora da meta pede atenção.',
  ),
]

/** Termo pelo id; id desconhecido falha alto (um termo novo entra aqui antes de aparecer na tela). */
export function termo(id: string): Termo {
  const t = TERMOS.find((x) => x.id === id)
  if (!t) throw new Error(`Termo desconhecido: ${id}`)
  return t
}

export const textoTermo = (id: string): string => termo(id).curto
