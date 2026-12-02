/**
 * Textos da aba Capacidade (119, F1). Sem número escrito à mão: esta fatia ainda não tem dado. Estrutura do HTML do dono com um cabeçalho só (G2).
 */
import type { CategoriaCapacidade } from '@metricas-dspd/contratos'

export const TITULO = 'Capacidade'

export const PERGUNTA = 'Onde investimos nossa capacidade e o que ela gerou?'

/** E1.460 (P2): rótulo da faixa índigo, igual ao do protótipo. O selo "PROTÓTIPO · DADOS SIMULADOS" fica fora: a tela usa dado real. */
export const FAIXA_ROTULO = 'Unifique · Depto de Desenvolvimento · Capacidade & resultados'

/** Seção de abertura da Visão executiva (protótipo): título e linha de escopo (mês · equipe · meses da linha de base). */
export const SECAO_TOPO = {
  titulo: 'Capacidade e investimento',
  escopo: (mes: string, equipe: string, base: string) =>
    `${mes} · ${equipe} · linha de base: ${base}`,
  baseMedia: (meses: string) => `média de ${meses}`,
  semBase: 'sem linha de base',
} as const

/** Linha explicativa de cada seção da Visão executiva (textos do protótipo). */
export const LINHA_SECAO = {
  governanca:
    'O limite de 100 h (esforço total da demanda) define o rito: melhoria fica no Unidesk; projeto é registrado no PPM (direto, quando já se sabe que passa de 100 h, ou após a triagem no Unidesk) e passa pelo Comitê de Portfólio. Não define a finalidade.',
  evolucao: 'Mesma equipe selecionada · meses até o período escolhido.',
  transversais:
    'Valem para todas as categorias. Sem boa cobertura, nenhum outro indicador é confiável.',
} as const

export const SUBTITULO =
  '9 categorias de investimento, ausências medidas à parte, resultados comparados com a linha de base'

export const FINALIDADE =
  'Esta aba mostra, para o departamento, como o tempo apontado se distribui por categoria e que resultados acompanham cada uma, para leitura em conjunto. Não há ranking, meta por pessoa, comparação entre equipes nem avaliação individual.'

/** FK2: tipos de card que a regra da BK1b manda para o Administrativo (capacidade-categorias.json da develop do back, versão 2026-11-29-v3: tipo gestao, status-report e sprint). */
export const TIPOS_ADMINISTRATIVO = ['Gestão', 'Status report', 'Sprint'] as const

const listaTipos = TIPOS_ADMINISTRATIVO.join(', ').replace(/, ([^,]*)$/, ' e $1')

/** FK3 (decisão do dono de 08:30): lido pelo tipo do card, sem coleta nova. */
const REGRA_POR_TIPO =
  'Entram os cards do template Gestão / Administrativa (lidos pelo tipo Gestão ou Status report) e os cards do ciclo (lidos pelo tipo Sprint).'

/** Decisão do dono de 01/12: só o tipo Incidente de Produção do BusinessMap vai para a Sustentação; o Acelerato fica à parte. */
export const LEGENDA_SUSTENTACAO = 'Sustentação: horas de cards do tipo Incidente de Produção.'

const REGRA_SUSTENTACAO =
  'Sustentação reúne as horas apontadas em cards do tipo Incidente de Produção do BusinessMap. Os chamados do Acelerato aparecem à parte, em indicadores próprios, e nunca são somados a estas horas. A regra é por tipo de card, não por pessoa.'

export const LEGENDA_ADMINISTRATIVO = `Horas apontadas em cards dos tipos ${listaTipos}. ${REGRA_POR_TIPO}`

export const COMO_LER = {
  titulo: 'Como ler esta aba',
  itens: [
    'Ausência de apontamento significa dia útil sem apontamento. Não é controle de ponto.',
    'Nenhuma visão compara equipes entre si.',
    'Esta aba fica fora da exportação do painel.',
    'Administrativo reúne as horas apontadas em cards dos tipos ' +
      listaTipos +
      '. ' +
      REGRA_POR_TIPO +
      ' Exceção: card desses tipos com objetivo Obrigação legal vai para o Regulatório. A regra é por tipo de card, não por pessoa.',
    REGRA_SUSTENTACAO,
  ],
} as const

export const AVISO_AUSENCIA = COMO_LER.itens[0]

export const CARREGANDO = 'Carregando a capacidade.'

export const VAZIO = {
  titulo: 'Ainda não há dado de capacidade',
  texto:
    'Esta aba aguarda a primeira carga de apontamentos por categoria e por equipe. Quando ela chegar, a distribuição do tempo aparece aqui.',
} as const

/** Mês de hoje sem apontamento ainda (início do mês): vazio claro, sem número. */
export const VAZIO_MES_CORRENTE = {
  titulo: 'Este mês ainda não tem apontamentos',
  texto:
    'Ainda não há horas apontadas neste mês. Os números aparecem aqui assim que houver apontamento; enquanto isso, escolha um mês anterior no filtro de período.',
  avisoAba:
    'Os números que dependem das horas apontadas aparecem quando houver apontamento; os indicadores de sustentação abaixo seguem normais.',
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

export const RODAPE =
  'Unifique · Depto de Desenvolvimento · Nenhum indicador isolado demonstra produtividade, eficiência ou causalidade.'

/** F2a: filtros, restaurar, imprimir e nota da linha de base (HTML do dono; G3: Todas as equipes é o total do departamento). */
export const FILTROS = {
  rotulo: 'Filtros da capacidade',
  mes: 'Período (mês)',
  equipe: 'Equipe',
  todas: 'Todas as equipes',
  restaurar: 'Restaurar filtros',
  imprimir: 'Imprimir visão',
} as const

/** A base é a média de até 3 meses anteriores no mesmo recorte (L5/L2c). */
export const MESES_BASE_MAXIMO = 3

export const SEM_BASE = 'Sem linha de base: nenhum mês anterior com dado neste recorte.'

/** F2b: cartões do topo e bloco Capacidade (nomes do HTML do dono; a cobertura segue a G4). */
export const SEM_DADO_AINDA = 'sem dado ainda'
export const SEM_BASE_CARTAO = 'Sem linha de base'
export const VS_BASE = 'vs. linha de base'

export const CARTOES_TOPO = {
  rotulo: 'Resumo do mês',
  horas: 'Horas trabalhadas',
  evolucao: 'Evolução e adequação',
  sustentacao: 'Sustentação',
  cobertura: 'Cobertura do apontamento',
  descHoras: 'Inclui horas extras',
  descEvolucao: 'Negócio + saúde + eficiência + regulatório',
  descSustentacao: 'Horas em cards do tipo Incidente de Produção',
} as const

/** Legenda da cobertura (G4): o teto vem do contrato, formatado "8 h 48". */
export const legendaCobertura = (teto: string) =>
  'Contam as horas apontadas até ' + teto + ' por dia útil, só em dias úteis.'

export const BLOCO_CAPACIDADE = {
  titulo: 'Capacidade: nominal → ausências → disponível',
  barras: {
    nominal: 'Nominal',
    ausencia: 'Ausências',
    disponivel: 'Disponível',
    extras: 'Horas extras',
    trabalhadas: 'Trabalhadas',
    apontadas: 'Apontadas',
  },
  disponibilidade: 'Disponibilidade',
  indisponibilidade: 'Indisponibilidade',
  explicacao: 'Ausências são apontadas, mas ficam fora da soma das categorias.',
} as const

/** Aviso 4b: horas apontadas em dia sem vigência na lista do RH. */
export const avisoForaDaVigencia = (horas: string) =>
  horas +
  ' apontadas em dias em que a pessoa não estava ativa na lista do RH. Contam como apontadas, mas não como hora extra nem na cobertura.'

/** F2c: distribuição nas 9 categorias e indicadores transversais. */
export const ROTULO_CATEGORIA: Record<CategoriaCapacidade, string> = {
  'evolucao-negocio': 'Evolução de negócio',
  'saude-tecnologica': 'Saúde tecnológica',
  'eficiencia-engenharia': 'Eficiência de engenharia',
  regulatorio: 'Regulatório',
  sustentacao: 'Sustentação',
  consultoria: 'Consultoria',
  discovery: 'Discovery',
  capacitacao: 'Capacitação',
  administrativo: 'Administrativo',
  'nao-classificado': 'Não classificado',
}

export const DISTRIBUICAO = {
  titulo: 'Distribuição nas 9 categorias de investimento',
  legenda:
    '% sobre as horas apontadas. Mostra composição, não produtividade. Não classificado é hora apontada sem regra. ' +
    LEGENDA_SUSTENTACAO,
  vsBase: 'vs. base',
  barra: 'Distribuição proporcional das horas apontadas por categoria',
  tabela: 'Distribuição por categoria, equivalente à barra',
  colunas: ['Categoria', '% das horas', 'Horas', 'p.p. contra a base'],
  semBase: 'sem linha de base',
  amostra: (n: number) => `Amostra pequena: ${n} apontamento${n === 1 ? '' : 's'}`,
} as const

export const TRANSVERSAIS = {
  titulo: 'Indicadores transversais',
  cobertura: 'Cobertura do apontamento',
  disponibilidade: 'Disponibilidade',
  indisponibilidade: 'Indisponibilidade',
  custo: 'Custo por entrega',
  semDado: 'sem dado ainda',
  formulaDisponibilidade: 'Capacidade disponível ÷ nominal × 100',
  formulaIndisponibilidade: 'Horas de ausência ÷ nominal × 100',
  formulaCusto: 'Todas as horas do card até a entrega, por entrega concluída',
} as const

/** F2e: tabela por pessoa (G1, F = B, G10, decisão H). Leitura em conjunto: abre em ordem alfabética; qualquer coluna ordena por escolha de quem lê, com o aviso de que a ordem não mede desempenho (decisão do dono de 2026-12-01 18:01); sem cor, meta ou total em destaque. */
export const PESSOAS = {
  titulo: 'Por pessoa',
  legenda: 'Capacidade por pessoa, em ordem alfabética',
  naoEControle: 'Não é controle de ponto nem avaliação individual: serve para leitura em conjunto.',
  comoLer:
    'Entra quem está na lista do RH ligado à equipe no período, mesmo sem hora apontada; essa pessoa aparece com zero.',
  nomesReais: 'Nomes reais da lista do RH. Não use esta tabela para comparar pessoas.',
  semDado: 'sem dado',
  colunas: [
    'Nome',
    'Nominal',
    'Apontadas',
    'Extras',
    'Ausência',
    'Disponível',
    'Disponibilidade',
    'Cobertura',
  ],
  amostra: (dias: number) => `Amostra pequena, ${dias} ${dias === 1 ? 'dia útil' : 'dias úteis'}`,
} as const

/** F3: Placar esforço × resultado (G6, G6b, P10). A frase da Leitura e o aviso de amostra vêm do DTO; o front só formata. */
export const PLACAR = {
  titulo: 'Placar: esforço e resultado lado a lado',
  legenda:
    'Cada linha compara as horas da categoria com os resultados que ela deve gerar, contra a linha de base. A etiqueta indica se o resultado melhorou, não se o número subiu. A leitura é uma hipótese a investigar.',
  tabela: 'Placar esforço × resultado por categoria',
  colunas: [
    'Categoria',
    'Esforço · % horas',
    'Resultados · valor atual, linha de base e situação',
    'Leitura (hipótese)',
  ],
  semDado: 'sem dado ainda',
  semBase: 'sem linha de base',
  semLeitura: 'sem leitura automática',
  base: 'base',
  janelaCiclo: 'janela de 12 semanas',
  fonteAcelerato: 'Acelerato · todas as equipes',
  listaAcelerato: 'Indicadores do Acelerato',
  notas: [
    '* Indicadores sugeridos, a validar.',
    'Contexto = volume sem julgamento.',
    'O tempo de ciclo mostra só a mediana, na janela móvel de 12 semanas.',
  ],
} as const

/** Etiqueta da situação: sempre texto, com o símbolo como apoio (nunca só cor). */
export const SITUACAO: Record<string, { texto: string; simbolo: string }> = {
  melhor: { texto: 'Melhor', simbolo: '▲' },
  pior: { texto: 'Pior', simbolo: '▼' },
  estavel: { texto: 'Estável', simbolo: '▬' },
  contexto: { texto: 'Contexto', simbolo: '●' },
  'sem-base': { texto: 'Sem base', simbolo: '○' },
}

export const MOVIMENTO_ESFORCO: Record<string, { texto: string; simbolo: string }> = {
  alta: { texto: 'em alta', simbolo: '▲' },
  queda: { texto: 'em queda', simbolo: '▼' },
  estavel: { texto: 'estável', simbolo: '▬' },
}

/** Cor de identificação da categoria (apoio visual; o nome vem sempre em texto). */
export const COR_CATEGORIA: Record<CategoriaCapacidade, string> = {
  'evolucao-negocio': '#212492',
  'saude-tecnologica': '#127a70',
  'eficiencia-engenharia': '#6a4c93',
  regulatorio: '#8c564b',
  sustentacao: '#c0392b',
  consultoria: '#2b8cc4',
  discovery: '#4f7a16',
  capacitacao: '#b7791f',
  administrativo: '#6b7280',
  'nao-classificado': '#c8ccd2',
}

/** F2d: Evolução histórica (gráficos de linhas com tabela equivalente). Os percentuais vêm prontos do DTO. */
export const EVOLUCAO = {
  titulo: 'Evolução histórica',
  legenda: 'Mês a mês, a partir do primeiro mês com horas apontadas. O mês parcial vem marcado.',
  semDado: 'sem dado ainda',
  parcial: 'mês parcial',
  mes: 'Mês',
  criterioNoMes: (descricao: string) => `Mudança de critério neste mês: ${descricao}`,
  graficoGrupos: {
    titulo: 'Distribuição do investimento (%)',
    tabela: 'Participação por grupo, equivalente ao gráfico',
  },
  graficoCapacidade: {
    titulo: 'Disponibilidade e cobertura de apontamentos (%)',
    tabela: 'Disponibilidade e cobertura por mês, equivalente ao gráfico',
    eixo: 'Eixo de 80% a 100%',
  },
  disponibilidade: 'Disponibilidade',
  cobertura: 'Cobertura',
  verComoTabela: 'Ver como tabela',
} as const

/** Grupos da série do investimento, com rótulo e cor fixos (cor e traço distinguem as linhas). */
export const GRUPOS_SERIE = [
  { id: 'evolucao-adequacao', rotulo: 'Evolução e adequação', cor: '#4f46e5' },
  { id: 'sustentacao', rotulo: 'Sustentação', cor: '#ea580c' },
  { id: 'consultoria-discovery', rotulo: 'Consultoria + Discovery', cor: '#059669' },
  { id: 'capacitacao-administrativo', rotulo: 'Capacitação + Administrativo', cor: '#64748b' },
] as const

export const COR_DISPONIBILIDADE = '#4f46e5'
export const COR_COBERTURA = '#ea580c'

/** GV-F: Governança × finalidade (G5, G11 = A). Sem conta no front: tudo vem do DTO; "x h sem projeto" é `semProjetoSegundos`. */
export const GOVERNANCA = {
  titulo: 'Governança × finalidade',
  tabela: 'Horas por categoria, em projeto do quadro 35, na categoria própria e no total',
  colunas: [
    'Categoria de investimento',
    'Melhoria ≤100 h (Unidesk)',
    'Projeto (quadro 35)',
    'Categoria própria',
    'Total',
  ],
  semDado: 'sem dado ainda',
  traco: '—',
  totalRotulo: 'Total',
  semProjeto: (horas: string) => `${horas} sem projeto no quadro 35`,
  /** GV-F2: prova real (G11b = 1a, P-GV-T). Fora do Total e de qualquer conta; a marca é texto, não só cor. */
  prova: {
    rotulo: 'Prova, só comparação',
    tabela: 'Prova real: horas apontadas por projeto do quadro 35, só para comparação',
    nota: 'Não entra no Total nem em nenhuma outra conta. O acumulado é o do projeto inteiro, em todo o histórico até o fim do mês.',
    colunas: ['Projeto', 'Horas no mês', 'Horas acumuladas', 'Situação'],
    projeto: (cardId: string) => `Projeto ${cardId}`,
    abaixo: (limite: string) => 'menos de ' + limite + ' acumuladas',
    naoAbaixo: (limite: string) => limite + ' acumuladas ou mais',
  },
} as const

/** F5b: botões de CSV da aba. Só aparecem com dados; o arquivo 2 tem nome de pessoa, por isso o aviso. */
export const EXPORTAR = {
  rotulo: 'Exportar a aba',
  indicadores: 'Exportar indicadores CSV',
  pessoas: 'Exportar lista por pessoa CSV',
  avisoPessoas:
    'A lista por pessoa não é controle de ponto nem avaliação individual. Contém nomes reais; não circule fora da gestão.',
  baixouPessoas: 'Lista por pessoa baixada. Contém nomes reais; não circule fora da gestão.',
  semPessoas: 'Sem pessoas no recorte: não há lista por pessoa para baixar.',
} as const

/** F5a: textos fixos dos CSV (cabeçalho do arquivo 1, fonte, linha de esforço e coluna de amostra do arquivo 2). */
export const CSV = {
  fonteBusinessMap: 'BusinessMap',
  esforco: 'Esforço (horas apontadas)',
  avisoAmostra: 'Aviso de amostra',
  cabecalhoIndicadores: [
    'Fonte',
    'Categoria',
    'Indicador',
    'Atual',
    'Base ou variação',
    'Situação',
    'Aviso',
  ],
} as const
