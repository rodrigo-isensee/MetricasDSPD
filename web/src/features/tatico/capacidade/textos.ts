/**
 * Textos da aba Capacidade (119, F1). Sem número escrito à mão: esta fatia ainda não tem dado.
 */

export const TITULO = 'Capacidade'

export const PERGUNTA = 'Como o tempo apontado se distribui por categoria e por equipe?'

export const FINALIDADE =
  'Esta aba serve só para ver como o tempo apontado se distribui. Não há ranking, meta por pessoa, comparação entre equipes nem avaliação individual.'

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
