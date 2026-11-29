/**
 * Textos da aba Capacidade (119, F1). Sem número escrito à mão: esta fatia ainda não tem dado. Estrutura do HTML do dono com um cabeçalho só (G2).
 */

export const TITULO = 'Capacidade'

export const PERGUNTA = 'Onde investimos nossa capacidade e o que ela gerou?'

export const SUBTITULO =
  '9 categorias de investimento, ausências medidas à parte, resultados comparados com a linha de base'

export const FINALIDADE =
  'Esta aba mostra, para o departamento, como o tempo apontado se distribui por categoria e que resultados acompanham cada uma, para leitura em conjunto. Não há ranking, meta por pessoa, comparação entre equipes nem avaliação individual.'

export const COMO_LER = {
  titulo: 'Como ler esta aba',
  itens: [
    'Ausência de apontamento significa dia útil sem apontamento. Não é controle de ponto.',
    'Nenhuma visão compara equipes entre si.',
    'Esta aba fica fora da exportação do painel.',
  ],
} as const

export const AVISO_AUSENCIA = COMO_LER.itens[0]

export const CARREGANDO = 'Carregando a capacidade.'

export const VAZIO = {
  titulo: 'Ainda não há dado de capacidade',
  texto:
    'Esta aba aguarda a primeira carga de apontamentos por categoria e por equipe. Quando ela chegar, a distribuição do tempo aparece aqui.',
} as const

export const ERRO = {
  titulo: 'Não foi possível carregar a capacidade',
  texto: 'Tivemos um problema ao buscar os dados desta aba. Os outros painéis não foram afetados.',
  acao: 'Tentar de novo',
} as const

export const ABAS = {
  rotulo: 'Visões da capacidade',
  itens: [
    { valor: 'executiva', rotulo: 'Visão executiva' },
    { valor: 'placar', rotulo: 'Placar esforço × resultado' },
    { valor: 'cruzamentos', rotulo: 'Cruzamentos e análise' },
  ],
} as const

export const VAZIO_ABA = {
  placar: {
    titulo: 'Placar ainda sem dado',
    texto: 'O Placar esforço × resultado aparece aqui quando houver dado de capacidade.',
  },
  cruzamentos: {
    titulo: 'Cruzamentos ainda sem dado',
    texto: 'Os cruzamentos e a análise aparecem aqui quando houver dado de capacidade.',
  },
} as const

export const RODAPE = 'Nenhum indicador isolado demonstra produtividade, eficiência ou causalidade.'
