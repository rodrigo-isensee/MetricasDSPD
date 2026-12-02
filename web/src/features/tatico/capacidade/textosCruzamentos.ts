import type { RespostaCapacidadeV2 } from '@metricas-dspd/contratos'

type Cruzamento = NonNullable<RespostaCapacidadeV2['cruzamentos']>[number]

/**
 * F3b: textos da aba Cruzamentos (119, HTML do dono; G7, G8). O estado de cada cruzamento vem do servidor; aqui só há texto fixo, por id.
 * Hipótese e "Como investigar" sugerem, não provam causa. Nenhum texto liga meta a pessoa ou compara equipes.
 */

export const CRUZAMENTOS = {
  titulo: 'Cruzamentos para tomada de decisão',
  legenda:
    'Cada cruzamento compara a variação das horas de uma categoria com o indicador ligado a ela. Destacados em amarelo: padrões presentes no período selecionado. Hipóteses, não causas. As horas de Sustentação vêm do BusinessMap e os incidentes do Acelerato; o paralelo é hipótese, não confirmação.',
  legendaSelos:
    'Amostra pequena: poucos itens para afirmar o padrão. Sem base: ainda não há meses de referência. "p.p." quer dizer pontos percentuais.',
  lista: 'Cruzamentos de esforço e resultado',
  horas: 'Horas da categoria',
  fato: 'O que os dados mostram',
  hipotese: 'Hipótese, não é fato',
  hipoteseAviso: 'Uma explicação possível, ainda não confirmada.',
  comoInvestigar: 'Como investigar',
  semIndicador: 'Este cruzamento testa só as horas da categoria.',
  base: 'base',
  semDado: 'sem dado ainda',
} as const

/** Selo do estado, sempre em texto; o símbolo é apoio (G7: amostra pequena nunca vira "Padrão presente"). */
export const SELO_CRUZAMENTO: Record<Cruzamento['estado'], { texto: string; simbolo: string }> = {
  presente: { texto: 'Padrão presente', simbolo: '◆' },
  'nao-observado': { texto: 'Não observado', simbolo: '○' },
  'sem-base': { texto: 'Sem base', simbolo: '○' },
  'amostra-pequena': { texto: 'Amostra pequena', simbolo: '△' },
  'sem-dado': { texto: 'Sem dado', simbolo: '–' },
}

/** Nome do indicador dos cartões sem fonte no DTO (C6 e C7): o protótipo mostra o nome, aqui com "sem dado ainda" no lugar do valor. */
export const INDICADOR_SEM_FONTE: Partial<Record<Cruzamento['id'], string>> = {
  'consultoria-alta': 'Iniciativas amadurecidas',
  'discovery-alta': 'Hipóteses testadas',
}

export const TEXTO_CRUZAMENTO: Record<
  Cruzamento['id'],
  { titulo: string; hipotese: string; comoInvestigar: string }
> = {
  'sustentacao-incidentes-alta': {
    titulo: 'Sustentação ↑ e incidentes ↑',
    hipotese: 'A qualidade piorou ou a exposição operacional aumentou.',
    comoInvestigar:
      'Verifique a reincidência (incidentes que voltam), o MTTR (tempo médio para restaurar o serviço), quais sistemas concentram os incidentes e se houve entregas ou aumento de uso recentes.',
  },
  'sustentacao-incidentes-estaveis': {
    titulo: 'Sustentação ↑ e incidentes estáveis',
    hipotese: 'Os incidentes ficaram mais complexos ou há ineficiência operacional.',
    comoInvestigar:
      'Compare as horas de Sustentação e o número de incidentes, cada um na sua fonte, e o MTTR (tempo médio para restaurar o serviço) com a linha de base; procure retrabalho, falta de automação ou de documentação.',
  },
  'saude-incidentes-queda': {
    titulo: 'Saúde tecnológica ↑ e incidentes ↓',
    hipotese: 'A evolução técnica possivelmente está dando efeito.',
    comoInvestigar:
      'Confirme se a queda ocorreu nos sistemas que receberam o investimento e se se mantém por mais de um período.',
  },
  'capacitacao-sem-evolucao': {
    titulo: 'Capacitação ↑ sem evolução de competências',
    hipotese: 'A capacitação teve baixa efetividade ou o prazo de avaliação foi curto.',
    comoInvestigar:
      'Verifique a aplicação prática do conhecimento e quanto tempo passou desde o treinamento.',
  },
  'administrativo-sem-melhora': {
    titulo: 'Administrativo ↑ sem melhoria dos resultados',
    hipotese: 'A burocracia cresceu ou as necessidades de gestão mudaram.',
    comoInvestigar:
      'Identifique quais atividades administrativas aumentaram e se o aumento é pontual ou recorrente.',
  },
  'consultoria-alta': {
    titulo: 'Consultoria ↑',
    hipotese: 'Há mais demanda por assessoramento do negócio.',
    comoInvestigar:
      'Veja quantas conversas viraram melhorias ou projetos e o impacto na capacidade disponível.',
  },
  'discovery-alta': {
    titulo: 'Discovery ↑',
    hipotese: 'As iniciativas estão mais complexas ou incertas.',
    comoInvestigar:
      'Acompanhe hipóteses validadas ou refutadas, iniciativas descartadas cedo e o desvio da estimativa.',
  },
}

/** Os seis passos do HTML do dono (G8: o texto "antes de definir metas" fica, é orientação geral). Ficam nesta aba, longe da tabela por pessoa. */
export const PASSOS = {
  titulo: 'Como conduzir a análise, em seis passos',
  itens: [
    {
      titulo: 'Garanta a base',
      texto: 'Confira a cobertura de apontamentos e deixe explícitas as horas não classificadas.',
    },
    {
      titulo: 'Compare com a linha de base',
      texto:
        'Olhe a tendência ao longo dos períodos, não um ponto isolado. Cerca de três meses antes de definir metas.',
    },
    {
      titulo: 'Cruze esforço e resultado',
      texto:
        'Coloque lado a lado o % de horas da categoria e os indicadores de resultado dela (aba Placar).',
    },
    {
      titulo: 'Controle o contexto',
      texto: 'Considere escopo, complexidade, dependências, volume e qualidade das entregas.',
    },
    {
      titulo: 'Investigue a hipótese',
      texto:
        'Converse com a equipe e busque evidências: um cruzamento sugere, mas não prova a causa.',
    },
    {
      titulo: 'Decida e acompanhe',
      texto:
        'Registre a decisão e acompanhe o efeito: semanal por equipe, mensal por setor, trimestral no alinhamento estratégico.',
    },
  ],
} as const
