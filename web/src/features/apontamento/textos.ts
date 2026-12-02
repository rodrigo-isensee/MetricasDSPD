import type { TextoNota } from '@/components/ui'
import { fmtInteiro, fmtMes, fmtNumero } from '@/lib/formatar'
import { fmtApontamentos } from './formatar'
import type { FaixaDiario, FiltroQualidade, FlagQualidade, NivelMatriz } from './types'

/**
 * Textos da aba (docs/ux/059-aba-apontamento-textos.md, E2.9). Sem número escrito à mão: valores entram
 * pelos parâmetros. Nenhum texto cita pessoa; a redação das cláusulas o1 a o4 é a aprovada em 2026-11-01 21:30.
 */

export const CLAUSULAS = [
  'a lista de pessoas vem em ordem neutra (alfabética); ordenar por total é escolha de quem lê;',
  'a utilização por pessoa não tem semáforo, faixa de bom ou ruim, nem comparação com a média;',
  'percentual por pessoa só aparece com 20 apontamentos ou mais; abaixo disso, só soma e contagem;',
  'a aba fica fora da exportação do painel.',
] as const

export const FINALIDADE_CURTA =
  'Estas horas servem para ver capacidade, utilização e distribuição do tempo do time e de cada pessoa. Não medem esforço de entrega, velocidade, custo de card nem meta.'

export const FINALIDADE_LONGA_ABERTURA =
  'A aba Apontamento é uma exceção à regra de que as métricas do painel não olham para pessoas. Ela existe só para entender onde o tempo apontado foi gasto e se a capacidade acompanha o período. Por isso:'

export const FINALIDADE_LONGA_FECHO =
  'O comentário do apontamento não é guardado nem exibido. Os dados vêm só do BusinessMap.'

export const AVISO_NOME_REAL =
  'Esta tela mostra nomes reais de pessoas. Não compartilhe prints nem o conteúdo da tela fora de quem deve vê-lo.'

/** Fora da região `role="status"` do aviso (118, A3 da UX): frase própria, lida uma vez. */
export const AVISO_COPIAR_LINK =
  'O link de "Copiar link" leva só os filtros, sem nomes, e serve só para quem tem acesso a esta aba.'

export const AVISO_NOME_REAL_DETALHE =
  'Nomes aparecem porque o ambiente está configurado para isso (máquina ou rede local sob controle do responsável). Os dados servem à finalidade descrita acima. Para pedir a retirada dos seus dados, fale com o responsável pelo painel.'

export const LINHA_NOMES_OCULTOS = "Pessoas aparecem como 'Pessoa 1', 'Pessoa 2'..."

/** Provisório (decisão do dono de 2026-11-02, A-3 da revisão de UX): o texto é ajustável depois. */
export const NOTA_OUTRA_AREA =
  'Outra área: pessoas que não foram responsáveis por card do DSPD nos últimos 12 meses, somadas, sem nome.'

/** Recorte pequeno (P-S4-1, 118): com poucas pessoas, o cabeçalho lembra o que a tabela por pessoa mostra. Só texto. */
export const LIMITE_RECORTE_PEQUENO = 3
export const avisoRecortePequeno = (n: number) =>
  `Este recorte tem ${n} ${n === 1 ? 'pessoa' : 'pessoas'}: o que se vê é o apontamento ${n === 1 ? 'dela' : 'delas'}, não esforço nem meta.`

/** Decisão 2a do dono (2026-11-12): link antigo com o filtro Pessoa, que saiu; não repete o valor recebido. */
export const AVISO_PESSOA_RETIRADA = 'O filtro Pessoa foi retirado; use Equipe.'

/** Capacidade por pessoa não mostra a linha Outra área (A-4); a frase explica a ausência (K-289, A2 da revisão de UX). */
export const NOTA_OUTRA_AREA_FORA_CAPACIDADE =
  'Outra área soma várias pessoas e por isso não entra na capacidade por pessoa.'

/** K-774: a soma dos meses fica abaixo dos totais do topo; a capacidade mensal só conta as pessoas do time. */
export const NOTA_MESES_SO_TIME =
  'Os meses contam só as horas das pessoas do time. As horas e os apontamentos de outra área e sem pessoa identificada ficam apenas nos totais do topo, por isso a soma dos meses pode ser menor que eles.'

/** K-743: com equipe escolhida a capacidade não se calcula (a pessoa pode estar em mais de um time). */
export const NOTA_CAPACIDADE_POR_EQUIPE =
  'Com equipe escolhida, a capacidade não é calculada: a mesma pessoa pode estar em mais de um time e as horas seriam contadas duas vezes. Para ver capacidade e utilização, remova o filtro de equipe.'

export const PESSOA_NAO_IDENTIFICADA = 'Pessoa não identificada'
export const DICA_NAO_IDENTIFICADA =
  'Não foi possível ligar este apontamento a uma pessoa. Ele não é somado a outra.'

export const SELO_LEITURA_RELATIVA = 'Comparação relativa; não é jornada total'
export const DICA_LEITURA_RELATIVA =
  'O apontamento cobre só parte da jornada. Por isso a utilização serve para comparar períodos, não para medir quanto alguém trabalhou. Pode passar de 100%.'

export const ROTULO_FILTRO_SETOR = 'Setor'
export const ROTULO_FILTRO_EQUIPE = 'Equipe'

/** O servidor chama a opção sem equipe de "Sem time"; na tela o rótulo é "Equipe" (097, UX), então a opção se chama assim. */
export const ROTULO_SEM_EQUIPE = 'Sem equipe'
export const ID_SEM_EQUIPE = 'sem-time'

export const FLAGS: Record<FlagQualidade | 'completo', string> = {
  'sem-comentario': 'Sem comentário',
  generico: 'Comentário genérico',
  'sem-vinculo': 'Sem vínculo claro',
  'sem-iniciativa': 'Card sem iniciativa',
  'valor-atipico': 'Possível erro de apontamento',
  completo: 'Completo',
}

/**
 * K-742 F1: o "completo" mede só os apontamentos de card com iniciativa. Os números vêm do servidor
 * (`completos`, `porFlag`); aqui ficam só os rótulos. O "Como ler" de `qualidadeGeral` não muda (decisão do dono).
 */
export const COMPLETO = {
  rotulo: 'Completo (com iniciativa)',
  /** Unidade da base do cartão de qualidade (o singular está em `SINGULAR_DE_FRASE`). */
  base: 'apontamentos com iniciativa',
  /** Complemento do KPI e da linha da tabela: "k de n com iniciativa". */
  comIniciativa: 'com iniciativa',
  /** Linha à parte da qualidade geral: o que ficou fora da base do completo. */
  semIniciativaRotulo: 'Fora da base do Completo, sem iniciativa',
  /** n = 0: nunca "0 de 0 completos". */
  nenhum: 'Nenhum apontamento de card com iniciativa no recorte.',
  kpiNenhum: 'nenhum apontamento de card com iniciativa no recorte',
  /** Cartão de qualidade geral: frase que vem antes do gráfico. */
  maisDeUmProblema: 'Cada apontamento pode ter mais de um problema.',
  /** Recorte sem nenhum problema de qualidade: texto no lugar do gráfico sem barras. */
  semProblema: 'Nenhum problema de qualidade neste recorte.',
} as const

export const FAIXAS: Record<FaixaDiario, string> = {
  zero: '0 h',
  'ate-4h': 'até 4 h',
  '4h-a-8h': '4 a 8 h',
  'mais-de-8h': 'mais de 8 h',
}

/** K-627 F1 (SG-7): aviso de finalidade, fixo e sempre visível; "meta" só aparece negada (decisão de UX, E1.543). */
export const AVISO_FINALIDADE_DIARIO =
  'Estas horas são o registro do apontamento, para a gestão: não são ponto, meta nem avaliação, e não comparam pessoas.'

/** K-627 F1 (SG-7, F-1, D-1 a): a legenda separa o corte da faixa da jornada e diz que a escala não julga. */
export const NOTA_FAIXA_JORNADA =
  'Quanto mais intensa a cor, mais horas apontadas; a cor não indica bom nem ruim. Os cortes de 4 h e 8 h só separam as faixas de cor; não são a jornada.'

export const ANOMALIA = {
  marca: 'Possível erro de apontamento',
  filtro: 'Ocultar possíveis erros',
  dica: (limiteHoras: number) =>
    `Mais de ${fmtNumero(limiteHoras, 0)} h apontadas por uma pessoa em um dia. O valor foi mantido na soma e marcado para conferência.`,
  /** Só no mapa com Setor ou Equipe ativo: as horas da célula são as do recorte, o atípico olha o dia todo. */
  dicaRecorte:
    'O dia é avaliado com todas as horas da pessoa, não só as do setor ou da equipe escolhidos.',
} as const

export const ROTULO_CHIP_ORDEM = { rotulo: 'Ordem', valor: 'total de horas' } as const

export const ORDENS = [
  { valor: 'alfabetica', rotulo: 'Alfabética (padrão)' },
  { valor: 'total', rotulo: 'Total de horas (maior primeiro)' },
] as const

export const NIVEIS = [
  { valor: 'tipo', rotulo: 'Tipo' },
  { valor: 'subtarefa', rotulo: 'Subtarefa' },
  { valor: 'subgrupo', rotulo: 'Subgrupo' },
] as const

export const ROTULO_NIVEL: Record<NivelMatriz, string> = {
  tipo: 'Tipo',
  subtarefa: 'Subtarefa',
  subgrupo: 'Subgrupo',
}

/** Seletor de modo e avisos do K-600 (docs/ux/113-k600-modos.md). */
export const MODOS = {
  rotulo: 'Recortar por',
  opcoes: [
    { valor: 'projeto', rotulo: 'Por projeto' },
    { valor: 'equipe', rotulo: 'Por setor e equipe' },
  ],
  ajuda: {
    projeto:
      'Todas as pessoas que lançaram horas no projeto escolhido, de qualquer setor ou equipe.',
    equipe:
      'Só as pessoas do setor ou da equipe escolhida, com as horas delas em qualquer projeto.',
  },
  trava: {
    projeto:
      'Setor e Equipe ficam de fora no modo Por projeto: aqui entram as horas lançadas no projeto, de todas as pessoas. Para ver um time, escolha Por setor e equipe.',
    equipe:
      'Projeto fica de fora no modo Por setor e equipe: aqui entram todas as horas das pessoas do setor ou da equipe, em qualquer projeto. Para ver um projeto, escolha Por projeto.',
  },
  indisponivel: '(indisponível neste modo)',
} as const
export const NOTA_EQUIPE_PELO_CARD =
  'A equipe vale pelo card em que a hora foi lançada. O setor vale pela pessoa (lista do RH).'
/**
 * Prefixo do id da versão de critério do setor da pessoa que o back devolve em `criterios` (`setor-<versao_id>`, por
 * exemplo `setor-8`, com data = vigente_desde; E18.415).
 */
export const FAMILIA_CRITERIO_SETOR = 'setor-'
export const DESCRICAO_CRITERIO_SETOR =
  'o setor segue o setor da pessoa, e não mais o do card. Os períodos anteriores foram recalculados pelo mesmo critério.'
export const NOTA_MAPA_PROJETO =
  'O mapa mostra todas as horas das pessoas, em qualquer projeto: ele serve para ver dias sem apontamento, não o total do projeto.'
export const NOTA_MAPA_EQUIPE = 'O mapa segue o setor e a equipe escolhidos.'
/** K-722 (UX A1): com muitas pessoas o mapa rola por dentro e a busca do navegador só alcança as linhas à vista. */
export const NOTA_MAPA_ROLAGEM = (n: number) =>
  `Mostrando ${n} pessoas, com rolagem. Para achar alguém, use o filtro Setor ou Equipe.`

export const VAZIO = {
  secao: 'Período dos filtros',
  titulo: 'Nenhum apontamento no período dos filtros',
  texto:
    'Nenhum apontamento atende aos filtros atuais. O mapa dia a dia abaixo usa a janela própria dele.',
  anuncio: 'Nenhum apontamento no período dos filtros. O mapa dia a dia tem janela própria.',
} as const

const JANELA_DO_MAPA = 'O mapa dia a dia abaixo usa a janela própria dele.'

/**
 * Corpo do vazio por modo, citando só os filtros de recorte aplicados (K-739 A5, CA-18). Sem nenhum deles, o texto genérico.
 * A frase da equipe só entra quando a equipe está aplicada.
 */
export function textoDoVazio(
  modo: 'projeto' | 'equipe',
  aplicados: { projeto: boolean; setor: boolean; equipe: boolean },
): string {
  const { projeto, setor, equipe } = aplicados
  let alvo: string | undefined
  if (modo === 'projeto') {
    if (projeto) alvo = 'ao projeto escolhido'
  } else if (setor && equipe) alvo = 'ao setor e à equipe escolhidos'
  else if (setor) alvo = 'ao setor escolhido'
  else if (equipe) alvo = 'à equipe escolhida'
  if (!alvo) return VAZIO.texto
  const periodo = `Nenhum apontamento atende ${alvo} neste período.`
  const vinculo =
    modo === 'equipe' && equipe ? ' A equipe vale pelo card em que a hora foi lançada.' : ''
  return `${periodo}${vinculo} ${JANELA_DO_MAPA}`
}

/** Vazio do próprio mapa diário (K-286): a janela dele é a escolhida no cartão, não o período dos filtros. */
export const DIARIO_VAZIO = {
  semRecorte: 'Nenhum apontamento nesta janela. Troque as datas do mapa.',
  comSetor:
    'Nenhum apontamento do setor escolhido nesta janela. Troque as datas do mapa ou remova o filtro Setor.',
  comSetorEEquipe:
    'Nenhum apontamento do setor e da equipe escolhidos nesta janela. Troque as datas do mapa ou remova os filtros Setor e Equipe.',
  comEquipe:
    'Nenhum apontamento da equipe escolhida nesta janela. Troque as datas do mapa ou remova o filtro Equipe.',
} as const

export const CARREGANDO = 'Carregando apontamentos'

export const SECOES = {
  kpis: 'Quanto foi apontado e com que qualidade?',
  distribuicao: 'Onde o esforço apontado está sendo gasto?',
  qualidade: 'Os apontamentos dizem o que foi feito?',
  capacidade: 'A capacidade apontada acompanha o período?',
  achados: 'O que mais chama atenção neste período?',
  diario: 'Como os apontamentos se distribuem dia a dia?',
} as const

const SEM_META = 'Esta aba não tem meta: nenhum valor aqui é avaliado como bom ou ruim.'
const CUIDADO_FINALIDADE =
  'Horas apontadas servem só para capacidade, utilização e distribuição do tempo; nunca como esforço de entrega, velocidade, custo de card ou meta.'

export interface TextosCartao {
  pergunta: string
  /** "Como ler" do UX. */
  comoLer: string
  /** Linha "Critério" do UX. */
  criterio: string
}

export const CARTOES = {
  kpis: {
    pergunta: 'Quanto foi apontado neste período?',
    comoLer:
      "Horas, apontamentos e pessoas que apontaram no período e nos filtros escolhidos. As horas incluem as de Outra área; o número de pessoas conta só as do time, sem Outra área. Horas são a soma do tempo registrado no BusinessMap, não a jornada de trabalho. 'Completos' é a parte dos apontamentos de card com iniciativa sem nenhum problema de qualidade; só aparece como percentual com 20 apontamentos com iniciativa ou mais.",
    criterio: 'Fonte: apontamentos de horas do BusinessMap. O Acelerato não entra.',
  },
  qualidadeGeral: {
    pergunta: 'Os apontamentos descrevem o trabalho feito?',
    comoLer:
      "Cada apontamento pode ter mais de um problema (por exemplo, sem comentário e sem vínculo). Por isso, se algum apontamento tiver dois ou mais problemas, a soma das barras passa do total de apontamentos e os percentuais somam mais de 100%. 'Completo' significa nenhum problema encontrado. A qualidade avalia o texto do apontamento, não a pessoa nem o trabalho.",
    criterio:
      'Classificação automática por palavras do comentário; pode errar. Confira alguns apontamentos antes de concluir.',
  },
  qualidadePessoa: {
    pergunta: 'Em quais recortes os apontamentos têm menos detalhe?',
    comoLer:
      "Mostra, para cada pessoa, quantos apontamentos tiveram cada problema. O percentual só aparece com 20 apontamentos ou mais; abaixo disso você vê só a contagem. A lista segue ordem alfabética; use 'Ordem' se quiser outra. Não há meta nem comparação com a média.",
    criterio:
      'Classificação automática por palavras do comentário; pode errar. Confira alguns apontamentos antes de concluir.',
  },
  projeto: {
    pergunta: 'Quais projetos receberam mais horas apontadas?',
    comoLer:
      "Só entram cards do tipo Projeto do quadro do Gerente. Cada barra é um projeto, com as horas apontadas nele. A parte (%) é sobre as horas de projeto, e não sobre todas as horas da aba. Horas fora de projeto aparecem nos outros cartões desta aba. 'Projeto' aqui é só um rótulo para agrupar as horas: não mede entrega nem esforço de conclusão.",
    criterio:
      'Cards do tipo Projeto no quadro do Gerente; cada apontamento conta no projeto do seu card.',
  },
  tipo: {
    pergunta: 'Em que tipos de card o tempo foi apontado?',
    comoLer:
      'Horas apontadas por tipo de card do BusinessMap (por exemplo, tarefa, correção). Cada barra mostra as horas apontadas naquele tipo; a parte do total está na tabela.',
    criterio: 'Tipo de card do BusinessMap.',
  },
  subgrupo: {
    pergunta: 'Que tipo de atividade as horas descrevem?',
    comoLer:
      "O subgrupo vem das palavras do comentário e do tipo do card, segundo a lista de palavras que o painel usa para classificar. É uma estimativa, não uma verdade. 'Sem comentário' aqui conta só os apontamentos sem comentário que também não se encaixam em nenhum grupo por tipo de card. 'Execução técnica' mostra comentários que nenhuma palavra dessa lista reconheceu: é um sinal para ampliar a lista, não uma falha de preenchimento.",
    criterio: 'Lista de palavras por subgrupo. Mudanças aparecem como marca no gráfico.',
  },
  matriz: {
    pergunta: 'Como o tempo de cada pessoa se divide entre as categorias?',
    comoLer:
      "Cada linha é uma pessoa; cada coluna, uma categoria do nível escolhido (tipo, subtarefa ou subgrupo). Um nível por vez: troque o nível no seletor acima da tabela. As células mostram horas e a parte da linha. A ordem inicial é alfabética; 'Ordem' é escolha de quem lê. A soma da linha é o total apontado, não a jornada.",
    criterio: 'Um nível por vez; os três níveis nunca aparecem juntos.',
  },
  capacidadeMensal: {
    pergunta: 'O tempo apontado acompanha a capacidade de cada mês?',
    comoLer:
      'Capacidade é a soma, por pessoa, dos dias úteis do mês que caem dentro do intervalo dela (do primeiro ao último apontamento do recorte, sem fins de semana e feriados) vezes as horas por dia do calendário. Quem entrou ou saiu no mês, ou foi filtrado por tipo, tem capacidade menor que a do mês inteiro. Utilização é o apontado dividido pela capacidade e pode passar de 100%. A base cobre só parte da jornada, então leia como comparação entre meses, não como ocupação total. ' +
      NOTA_MESES_SO_TIME,
    criterio: 'Calendário com feriados.',
  },
  capacidadePessoa: {
    pergunta: 'Quanto cada pessoa apontou frente aos dias úteis do seu intervalo?',
    comoLer:
      'Para cada pessoa, vai do primeiro ao último apontamento do período; conta os dias úteis desse intervalo vezes as horas por dia. A utilização é uma comparação relativa, sem meta, sem faixa de bom ou ruim e sem comparação com a média. Quem entrou ou saiu no meio do período tem intervalo menor. Com menos de 20 apontamentos, só aparecem soma e contagem.',
    criterio: 'Calendário com feriados.',
  },
  achados: {
    pergunta: 'O que os dados deste período destacam?',
    comoLer:
      'Frases geradas pelos dados do recorte, por regras fixas. Cada achado aponta algo para conferir, não é um julgamento. Nenhum achado cita pessoa. Se nada se destaca, a lista aparece vazia.',
    criterio: 'Regras fixas sobre os números do recorte.',
  },
  diario: {
    pergunta: 'Como as horas se distribuem pelos dias, por pessoa?',
    comoLer:
      "Serve para a gestão do apontamento: ver os dias em que o registro das horas ficou em falta ou fora do padrão. Não é ponto, meta nem avaliação, e não compara pessoas. Cada célula é o total apontado por uma pessoa em um dia, em faixas fixas: até 4 h, de 4 a 8 h e mais de 8 h. Esses cortes só separam as faixas de cor; não são a jornada de trabalho nem um limite de dia completo. A escala tem uma cor só: quanto mais escura, mais horas apontadas, sem leitura de bom ou ruim. As faixas não mudam com a carga, então a mesma cor sempre significa a mesma faixa. Cinza neutro é fim de semana ou feriado; célula vazia com borda é dia útil sem apontamento. 'Possível erro de apontamento' marca dias acima do limite. O Setor e a Equipe escolhidos na barra recortam este mapa; os demais filtros e o período da barra não o afetam, e a janela dele é a escolhida aqui. O dia atípico é decidido sobre o dia inteiro da pessoa, em qualquer setor ou equipe.",
    criterio: 'Faixas fixas; limite de possível erro configurável no servidor.',
  },
} satisfies Record<string, TextosCartao>

/** Monta as cinco seções da nota do `CartaoMetrica` a partir do "Como ler" e do "Critério" do UX. */
export function notaDe(t: TextosCartao): TextoNota {
  return {
    oQueE: t.pergunta,
    comoSeCalcula: t.criterio,
    comoLer: t.comoLer,
    meta: SEM_META,
    cuidados: CUIDADO_FINALIDADE,
  }
}

/** Lê o valor de `valores` como número; ausente ou inválido devolve `null` (o achado é descartado). */
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
const txt = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null)

export interface AchadoLido {
  codigo: string
  valores: Record<string, unknown>
  rotuloRef: string | null
}

export type AtalhoDoAchado =
  | { tipo: 'filtro'; rotulo: string; chave: 'subgrupo' | 'qualidade'; valor: string }
  | { tipo: 'projeto'; rotulo: string }
  | { tipo: 'ancora'; rotulo: string; ancora: string }

export interface FraseDoAchado {
  frase: string
  /** Atalho que leva ao que o achado cita: aplica o filtro correspondente ou vai ao cartão. */
  atalho: AtalhoDoAchado
}

/**
 * Frase de cada código de achado (textos do UX, item 2). Código desconhecido (versão nova do servidor) ou
 * `valores` sem as chaves esperadas: devolve `null` e o achado é descartado sem erro visível.
 */
export function fraseDoAchado(a: AchadoLido): FraseDoAchado | null {
  const v = a.valores
  switch (a.codigo) {
    case 'nao-classificado-alto': {
      const pct = num(v.pct)
      const n = num(v.n)
      if (pct === null || n === null) return null
      return {
        frase: `${fmtNumero(pct, 0)}% das horas apontadas (${fmtApontamentos(n)}) estão em 'Sem comentário' e sem regra por tipo de card. Falta comentário no apontamento.`,
        atalho: {
          tipo: 'filtro',
          rotulo: SUBGRUPO_SEM_COMENTARIO.atalho,
          chave: 'subgrupo',
          valor: 'nao-classificado',
        },
      }
    }
    case 'sem-comentario-alto': {
      const pct = num(v.pct)
      const n = num(v.n)
      if (pct === null || n === null) return null
      return {
        frase: `${fmtNumero(pct, 0)}% dos apontamentos (${fmtNumero(n, 0)}) estão sem comentário. Sem texto, não dá para saber o que foi feito.`,
        atalho: {
          tipo: 'filtro',
          rotulo: 'Ver apontamentos',
          chave: 'qualidade',
          valor: 'sem-comentario',
        },
      }
    }
    case 'concentracao-em-projeto': {
      const pct = num(v.pct)
      if (pct === null) return null
      const nome = txt(a.rotuloRef)
      return {
        frase: `${nome ? `O projeto '${nome}'` : 'Um projeto'} concentra ${fmtNumero(pct, 0)}% das horas de projeto no período.`,
        atalho: { tipo: 'projeto', rotulo: 'Ver apontamentos' },
      }
    }
    case 'dias-atipicos': {
      const n = num(v.n)
      const limite = num(v.limite)
      if (n === null || limite === null) return null
      return {
        frase:
          n === 1
            ? `1 dia com mais de ${fmtNumero(limite, 0)} h apontadas por uma pessoa foi marcado como possível erro de apontamento.`
            : `${fmtNumero(n, 0)} dias com mais de ${fmtNumero(limite, 0)} h apontadas por uma pessoa foram marcados como possível erro de apontamento.`,
        atalho: { tipo: 'ancora', rotulo: 'Ver mapa diário', ancora: 'ap-diario' },
      }
    }
    case 'utilizacao-mensal-variou': {
      const antes = num(v.pctAnterior)
      const pct = num(v.pct)
      const mesAnterior = txt(v.mesAnterior)
      const mes = txt(v.mes)
      if (antes === null || pct === null || mesAnterior === null || mes === null) return null
      return {
        frase: `A utilização da equipe passou de ${fmtNumero(antes, 0)}% em ${fmtMes(mesAnterior)} para ${fmtNumero(pct, 0)}% em ${fmtMes(mes)}.`,
        atalho: { tipo: 'ancora', rotulo: 'Ver capacidade mensal', ancora: 'ap-capacidade-mensal' },
      }
    }
    default:
      return null
  }
}

export const VAZIO_ACHADOS = 'Nenhum destaque neste período com os filtros atuais.'

export const QUALIDADE_FILTRO_OPCOES: { id: FiltroQualidade; nome: string }[] = [
  { id: 'sem-comentario', nome: FLAGS['sem-comentario'] },
  { id: 'generico', nome: FLAGS.generico },
  { id: 'sem-vinculo', nome: FLAGS['sem-vinculo'] },
  { id: 'sem-iniciativa', nome: FLAGS['sem-iniciativa'] },
  { id: 'valor-atipico', nome: FLAGS['valor-atipico'] },
  { id: 'completo', nome: FLAGS.completo },
]

/** Aviso de registro de horas incompleto (pedido 063, K-200; UX docs/ux/063-aviso-registro-incompleto.md). Sem prazo (Q-1). */
export const INCOMPLETO = {
  titulo: (n: number) => `Registro de horas incompleto em ${n} ${n === 1 ? 'card' : 'cards'}`,
  corpo:
    'As horas apontadas nesses cards estão incompletas, então os totais desta aba podem estar abaixo do real. Estamos buscando o restante.',
  abrirLista: 'Ver quais cards',
  fecharLista: 'Ocultar lista de cards',
  colunaCard: 'Card',
  colunaProjeto: 'Projeto',
  selo: 'Horas incompletas',
  dicaSelo:
    'Há card deste projeto com registro de horas incompleto. A soma pode estar abaixo do real.',
  colunaObservacao: 'Observação',
  irAoAviso: 'Ir ao aviso',
  notaKpis: 'Totais de horas podem estar abaixo do real: veja o aviso no topo.',
  comoLer: 'Cards com registro de horas incompleto entram nos totais só com o que já foi coletado.',
  projetosComSelo: 'Projetos com horas incompletas',
} as const
// AP-PROJETO mostra todos os projetos, sem corte nem Outros (K-668, F1).
/** Início da frase de leitura dos três cartões de horas (113, K-605 L3, A5). */
export const FRASE_TOPO = {
  projeto: 'O projeto que mais recebeu horas',
  tipo: 'O tipo que mais recebeu horas',
  subgrupo: 'O subgrupo que mais recebeu horas',
} as const

/** Quando a maior fatia é a linha sem classificação (Sem tipo, Sem comentário), a frase abre assim (118, K-721). */
export const FRASE_MAIOR_FATIA = {
  tipo: 'A maior fatia das horas por tipo',
  subgrupo: 'A maior fatia das horas por subgrupo',
} as const

/** Linha de card sem tipo no BusinessMap: rótulo na exibição e frase do mesmo padrão da linha sem projeto. */
export const TIPO_SEM_TIPO = {
  rotulo: 'Sem tipo no BusinessMap',
  frase: (horas: string, pct?: string) =>
    `${horas}${pct ? ` (${pct})` : ''} foram apontadas em cards sem tipo no BusinessMap; não dá para dizer em que tipo foram gastas.`,
} as const

/** Região rolável do gráfico do AP-PROJETO: todos os projetos, sem corte (K-668, F1). */
export const REGIAO_PROJETOS = 'Todos os projetos, com rolagem'

/** AP-PROJETO recolhido (CA-32: total de projetos e de horas de projeto, nunca nome, pessoa, equipe ou setor). */
export const RESUMO_PROJETO = (n: number, horas: string) =>
  n === 0
    ? 'Recolhido. Nenhum projeto com horas apontadas no período.'
    : `Recolhido. ${fmtInteiro(n)} ${n === 1 ? 'projeto' : 'projetos'}, ${horas} no total.`

export const ID_AVISO_INCOMPLETO = 'aviso-registro-incompleto'

/** Subgrupo "Sem comentário" (não é a marca de qualidade de mesmo nome): explicação visível e atalho do subgrupo. */
export const SUBGRUPO_SEM_COMENTARIO = {
  explicacao:
    "Aqui, 'Sem comentário' conta só apontamentos sem comentário e sem regra por tipo de card. No cartão de Qualidade, 'Sem comentário' conta todos os apontamentos sem comentário, por isso o número lá é maior.",
  atalho: 'Ver apontamentos do subgrupo Sem comentário',
} as const

/** Nota de execução técnica no cartão de Qualidade (pedido 089, D2): sinal para ampliar a lista de palavras, não falha. */
export const EXECUCAO_TECNICA = {
  titulo: 'Execução técnica',
  /** Contagem na linha abaixo do título; singular com 1 (B-1); unidade das horas dita por extenso. */
  contagem: (n: number, nTexto: string, pctTexto: string | null): string =>
    `${nTexto} ${n === 1 ? 'apontamento' : 'apontamentos'} (${
      pctTexto === null
        ? 'percentual com 20 apontamentos ou mais'
        : `${pctTexto}% das horas apontadas`
    })`,
  explicacao:
    'Comentário com texto que a lista de palavras usada na classificação não reconheceu. Não conta como problema de qualidade: é um sinal para ampliar essa lista.',
  atalho: 'Ver apontamentos de execução técnica',
} as const
