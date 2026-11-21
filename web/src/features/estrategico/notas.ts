import { textoTermo } from '@/content/termos'
import type { TextoNota } from '@/components/ui'

/** Notas metodológicas do painel Estratégico (spec de UX, seção 4). */
export const NOTAS_ESTRATEGICO = {
  E1: {
    oQueE: 'Tempo da aprovação na comissão até a entrega.',
    comoSeCalcula:
      'Do dia em que o card do projeto é criado até a entrega, em dias úteis, dividido em tempo antes do início e tempo de execução. Hoje todos os projetos entram juntos, sem separar Iniciativa e Melhoria, porque ainda não há projetos concluídos suficientes para separar. Com menos de 20 projetos concluídos nas últimas 12 semanas, não publicamos mediana nem P85. A separação por tipo volta quando houver 20 projetos concluídos de cada tipo em 12 semanas.',
    comoLer: `Se mais da metade do tempo passa antes do início, o gargalo está na priorização, não na execução. O número reúne todos os tipos de projeto, então não diz nada sobre Iniciativa ou Melhoria em separado. Mediana: ${textoTermo('mediana')} P85: ${textoTermo('p85')}`,
    meta: '−25% da mediana ao ano.',
    cuidados:
      'Poucos projetos por ano tornam a amostra pequena: abaixo de 20 não publicamos mediana nem P85. O tempo do TAP anterior à aprovação está fora do escopo.',
  },
  E2: {
    oQueE: 'Percentual da capacidade entregue por objetivo estratégico.',
    comoSeCalcula:
      'Itens entregues no trimestre, agrupados pelo objetivo estratégico do projeto de origem. Evolução = Melhoria, Iniciativa e Dívida técnica.',
    comoLer:
      'É o teste de coerência entre discurso e execução; "Fora de objetivo" é o que merece explicação.',
    meta: '≥ 60% da evolução vinculada a objetivos declarados.',
    cuidados:
      'Manutenção e obrigação legal são categorias legítimas; forçar tudo em um objetivo gera classificação decorativa.',
  },
  E3: {
    oQueE: 'O ganho medido contra o previsto.',
    comoSeCalcula: 'Ganho medido ÷ ganho previsto, com o previsto declarado antes do início.',
    comoLer: 'Entregar não é o mesmo que resolver; 40% do ganho é aprendizado, não falha.',
    meta: '100% das iniciativas com resultado declarado antes do início.',
    cuidados: 'Sem esse fechamento o painel mede movimento, não valor.',
  },
} satisfies Record<string, TextoNota>
