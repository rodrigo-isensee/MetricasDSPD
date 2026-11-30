import { CALENDARIO_PADRAO, diaDeIso, instanteDeIso } from './calendario'
import {
  METRICA_IDS,
  O26_DATA_DADO_REAL,
  fonteDaMetrica,
  type Intervalo,
  type MarcacaoCriterio,
  type MetricaId,
  type VersaoCriterio,
} from '@metricas-dspd/contratos'

export type { VersaoCriterio }

/**
 * Início dos dados das métricas (decisão 7a, ADR 0037, K-569): primeiro dia civil de Brasília (1º de janeiro de 2025).
 * Constante única: quem corta por data importa daqui; arquivados e descartados contam a partir deste dia.
 */
export const INICIO_DOS_DADOS = '2025-01-01'

/** Instante (epoch ms) em que `INICIO_DOS_DADOS` começa em Brasília (03:00 UTC): sempre derivado do dia civil, nunca um segundo literal. */
export function instanteInicioDosDados(cal = CALENDARIO_PADRAO): number {
  return instanteDeIso(INICIO_DOS_DADOS, cal)
}

/**
 * O23 (estoque parado dentro do WIP, bloco do O2): limite em dias úteis, em constante única (A8).
 * Mudar o valor é mudar esta constante e registrar nova VersaoCriterio no mesmo commit (T2.6).
 */
export const LIMITE_PARADO_DIAS_UTEIS = 5

/** v1 do limite do O23: registro do critério que as bases (mock e real) incluem na sua lista de versões. */
export const VERSAO_CRITERIO_PARADOS_V1: VersaoCriterio = {
  id: 'criterio-2026-10-14-parados-v1',
  data: '2026-10-14',
  descricao: 'Estoque parado do O2: item sem mudar de coluna há mais de 5 dias úteis (v1)',
  afeta: ['O2'],
}

/**
 * Ids nascidas depois de 2026-10-15 (data da versão do descarte nativo): não entram no `afeta` dela nem no da versão
 * "excluído entregue" (a lista vale para as duas, que compartilham `METRICAS_DO_DESCARTE_NATIVO`), mesmo sendo do
 * BusinessMap. Quem criar uma métrica nova a lista aqui, nominalmente.
 * T11 (B11b): conta demandas criadas por mês, não usa `descartado()` nem o `ativo` do descarte.
 * Fase 2 do pedido 011 (O22, O26, T13, T14, E6 e E8): nasceram com o descarte nativo já vigente (nunca existiram com o
 * critério anterior), então nenhuma marcação de "mudou o critério" faz sentido nelas.
 * O27 (pedido 105, E7.218) e T15 (pedido 105, E7.504): nasceram com o descarte nativo vigente; têm a sua própria versão de critério.
 */
export const NASCIDAS_DEPOIS_DO_DESCARTE_NATIVO: readonly MetricaId[] = [
  'T11',
  'O22',
  'O26',
  'T13',
  'T14',
  'E6',
  'E8',
  'O27',
  'T15',
]

/** `afeta` do descarte nativo, derivado do catálogo: toda métrica de fonte BusinessMap, menos as nascidas depois. */
const METRICAS_DO_DESCARTE_NATIVO: MetricaId[] = METRICA_IDS.filter(
  (id) => fonteDaMetrica(id) === 'businessmap' && !NASCIDAS_DEPOIS_DO_DESCARTE_NATIVO.includes(id),
)

/**
 * P-1 = A (pedido 011): "descartado" passa a ser o estado nativo `discarded` do BusinessMap ou o card excluído, em todas
 * as métricas. Card com motivo de descarte preenchido e sem descarte deixa de sair dos cálculos e vira aviso no O25.
 */
export const VERSAO_CRITERIO_DESCARTE_NATIVO: VersaoCriterio = {
  id: 'criterio-2026-10-15-descarte-nativo',
  data: '2026-10-15',
  descricao:
    'Descartado passou a ser o estado nativo do BusinessMap (descartado ou excluído); motivo preenchido sem descarte não sai mais dos cálculos',
  afeta: METRICAS_DO_DESCARTE_NATIVO,
}

/**
 * O25(b) = B (pedido 011, 2026-10-16): card entregue e excluído depois deixa de ser descarte e continua como entrega na
 * vazão e no ciclo. Mesma abrangência do descarte nativo (todas as métricas de fonte BusinessMap).
 */
export const VERSAO_CRITERIO_EXCLUIDO_ENTREGUE: VersaoCriterio = {
  id: 'criterio-2026-10-16-excluido-entregue',
  data: '2026-10-16',
  descricao:
    'Card entregue e depois excluído deixou de contar como descarte: segue como entrega na vazão e no ciclo',
  afeta: METRICAS_DO_DESCARTE_NATIVO,
}

/** O19-pct = B (pedido 011, 2026-10-16): o percentual de cada causa passa a ser sobre os dias úteis bloqueados. */
export const VERSAO_CRITERIO_O19_PCT_DIAS: VersaoCriterio = {
  id: 'criterio-2026-10-16-o19-pct-em-dias-uteis',
  data: '2026-10-16',
  descricao:
    'Percentual de cada causa de bloqueio passou a ser sobre os dias úteis bloqueados (antes, sobre o número de bloqueios); mínimo de 20 segue sobre os bloqueios da causa',
  afeta: ['O19'],
}

/** O20-destaque = A (pedido 011, 2026-10-16): o destaque do fluxo cumulativo não considera mais o Backlog. */
export const VERSAO_CRITERIO_O20_DESTAQUE_V2: VersaoCriterio = {
  id: 'criterio-2026-10-16-o20-destaque-sem-backlog',
  data: '2026-10-16',
  descricao:
    'Destaque do fluxo cumulativo considera só as filas a partir do compromisso (sem o Backlog)',
  afeta: ['O20'],
}

/** B11-001 = sim (pedido 011, 2026-10-17): o fornecedor do T10 é agrupado pelo nome normalizado (caixa e espaços). */
export const VERSAO_CRITERIO_T10_FORNECEDOR_NORMALIZADO: VersaoCriterio = {
  id: 'criterio-2026-10-17-t10-fornecedor-normalizado',
  data: '2026-10-17',
  descricao:
    'Fornecedor agrupado sem diferença de maiúsculas, minúsculas e espaços; exibe a grafia mais frequente',
  afeta: ['T10'],
}

/** E7.77 = A (pedido 105, decisão do dono de 2026-11-16): o T10 publica o tempo total esperando fornecedores (motivo "Aguardando fornecedor"), sem separar por fornecedor; substitui a P-075-11 "B". */
export const VERSAO_CRITERIO_T10_TEMPO_TOTAL_FORNECEDOR: VersaoCriterio = {
  id: 'criterio-2026-11-16-t10-tempo-total-fornecedor',
  data: '2026-11-16',
  descricao:
    'T10 passou a ter dado real: tempo total dos bloqueios encerrados com o motivo Aguardando fornecedor, sem separar por fornecedor',
  afeta: ['T10'],
}

/** Pedido 105 (E7.264, decisão do dono, 2026-11-16): o T10 soma o tempo dos bloqueios com motivo Aguardando fornecedor (14) e Dependência Externa (11). */
export const VERSAO_CRITERIO_T10_MOTIVOS_FORNECEDOR: VersaoCriterio = {
  id: 'criterio-2026-11-16-t10-motivos-fornecedor',
  data: '2026-11-16',
  descricao:
    'T10 passou a contar o tempo dos bloqueios encerrados com os motivos Aguardando fornecedor e Dependência Externa (antes só o primeiro)',
  afeta: ['T10'],
}

/**
 * D2 = A (pedido 011, decisão de 2026-10-17; pedido 024): o E7 deixou de trazer custo em R$ e passou a mostrar só a
 * participação percentual de cada sistema pelas entregas do período. Revê a D-1' e a Q-E7-1.
 */
export const VERSAO_CRITERIO_E7_SEM_REAIS: VersaoCriterio = {
  id: 'criterio-2026-10-17-e7-sem-reais',
  data: '2026-10-17',
  descricao:
    'Capacidade por sistema passou a mostrar só a participação percentual nas entregas do período, sem custo em R$',
  afeta: ['E7'],
}

/** Pedido 065 (K-205): a parte de bloqueio do O1 e do O2 e o O5 inteiro saíram como "Sem dado real" na base real (antes saía zero). */
export const VERSAO_CRITERIO_BLOQUEIO_SEM_DADO_REAL: VersaoCriterio = {
  id: 'criterio-2026-11-04-bloqueio-sem-dado-real',
  data: '2026-11-04',
  descricao:
    'Na base real, a parte de bloqueio do O1 e do O2 e o O5 inteiro passaram a sair como "Sem dado real" (antes saía zero): a coleta ainda não grava os bloqueios',
  afeta: ['O1', 'O2', 'O5'],
}

/**
 * Pedido 075, lote 6b: data da primeira coleta real do BusinessMap (primeiro `coletado_em` de `stg_card`), da consulta do dono
 * (Histórico de 2026-11-10 22:10) e da versão de critério (2026-11-10 22:39). Ponto único: o id, a versão e o corte da série do
 * O1 derivam desta constante.
 */
export const DATA_BLOQUEIO_COM_DADO_REAL = '2026-11-01'

/** Pedido 075 (K-204, via A): bloqueio volta com dado real, derivado da comparação entre coletas; histórico parcial (P-075-6). */
export const VERSAO_CRITERIO_BLOQUEIO_COM_DADO_REAL: VersaoCriterio = {
  id: `criterio-${DATA_BLOQUEIO_COM_DADO_REAL}-bloqueio-com-dado-real`,
  data: DATA_BLOQUEIO_COM_DADO_REAL,
  descricao: `histórico parcial de bloqueios: só há dado a partir de ${DATA_BLOQUEIO_COM_DADO_REAL} (primeira coleta); antes disso o tempo bloqueado é desconhecido. Início e fim do bloqueio são o instante da coleta que viu a mudança, não o instante real`,
  afeta: ['O1', 'O2', 'O5', 'O19', 'BLOQUEADOS'],
}

/** Pedido 105 (E7.184, decisão B do dono, 2026-11-16): motivos de bloqueio do BusinessMap no lugar dos 7 do briefing. */
export const VERSAO_CRITERIO_MOTIVOS_BLOQUEIO_BM: VersaoCriterio = {
  id: 'criterio-2026-11-16-motivos-bloqueio-bm',
  data: '2026-11-16',
  descricao:
    'Os motivos de bloqueio passaram a ser os habilitados no BusinessMap (11 motivos, ids 1 a 3, 6, 7 e 9 a 14), no lugar dos 7 do briefing; o fornecedor do T10 são os motivos "Aguardando fornecedor" e "Dependência Externa"',
  afeta: ['BLOQUEADOS', 'O2', 'O19', 'T10', 'T12'],
}

/** Pedido 077 (L5, K-211): a tendência do fluxo passou de "Sem dado real" para o dado real do BusinessMap (data do PR; a do merge corrige se escorregar). */
export const VERSAO_CRITERIO_TENDENCIA_FLUXO_DADO_REAL: VersaoCriterio = {
  id: 'criterio-2026-11-10-tendencia-fluxo-dado-real',
  data: '2026-11-10',
  descricao:
    'A tendência mensal do fluxo passou a ser calculada com o dado real do BusinessMap (antes saía como "Sem dado real")',
  afeta: ['TENDENCIA_FLUXO'],
}

/** Pedido 077 (L7, K-211): a tendência da sustentação passou de "Sem dado real" para o dado real do Acelerato (data do PR; a do merge corrige se escorregar). */
export const VERSAO_CRITERIO_TENDENCIA_SUST_DADO_REAL: VersaoCriterio = {
  id: 'criterio-2026-11-10-tendencia-sust-dado-real',
  data: '2026-11-10',
  descricao:
    'A tendência mensal da sustentação passou a ser calculada com o dado real do Acelerato (antes saía como "Sem dado real")',
  afeta: ['TENDENCIA_SUST'],
}

/** Pedido 099 (E3.20, B' da Q-099-7): o O17 passou de "Sem dado real" inteiro para dado real por sistema; a causa raiz segue sem dado real. */
export const VERSAO_CRITERIO_O17_POR_SISTEMA_DADO_REAL: VersaoCriterio = {
  id: 'criterio-2026-11-12-o17-por-sistema-dado-real',
  data: '2026-11-12',
  descricao:
    'Os defeitos por sistema passaram a ser calculados com o dado real do Acelerato (antes o cartão saía inteiro como "Sem dado real"); a causa raiz segue "sem dado real" até o Registro de Problemas com vínculo ao incidente',
  afeta: ['O17'],
}

/** Pedido 099 (A4, Q-099-4): o O8 passou de "Sem dado real" inteiro para o tempo em execução real; a divisão por tamanho segue sem dado real até o campo do WS1. */
export const VERSAO_CRITERIO_O8_TEMPO_REAL: VersaoCriterio = {
  id: 'criterio-2026-11-14-o8-tempo-real',
  data: '2026-11-14',
  descricao:
    'O tempo em execução das demandas passou a ser calculado com o dado real do BusinessMap (antes o cartão saía inteiro como "Sem dado real"); a divisão por tamanho segue "sem dado real" até o campo de tamanho no quadro (WS1)',
  afeta: ['O8'],
}

/** Pedido 099 (D9): o S12 entrou no mapa real só com o volume; a exceção de SLA por registro posterior sai nula (sem fonte), antes ficava no mock. */
export const VERSAO_CRITERIO_S12_VOLUME_REAL: VersaoCriterio = {
  id: 'criterio-2026-11-12-s12-volume-real',
  data: '2026-11-12',
  descricao:
    'O volume por sistema passou a ser calculado com o dado real do Acelerato; a exceção de SLA por registro posterior e a reincidência saem sem fonte (nulas, nunca 0%) até a coleta trazer os campos',
  afeta: ['S12'],
}

/**
 * Pedido 099 (O12, Q-099-10 = B, Q-099-23 = AAA, Q-099-4 = A): a data acordada é o prazo nativo (`deadline`) do card, convertido ao dia civil de Brasília
 * (Q-RO-6c, L13 opção c do dono de 2026-11-15: meia-noite UTC em ponto fica no dia gravado); a Visão geral entra porque o alerta de vencidos internos deixa de ser gerado sem o campo de
 * responsabilidade. Data do PR (a do merge corrige se escorregar): o dono confirma a da primeira projeção real com o prazo.
 */
export const VERSAO_CRITERIO_O12_PRAZO_DO_CARD: VersaoCriterio = {
  id: 'criterio-2026-11-14-o12-prazo-do-card',
  data: '2026-11-14',
  descricao:
    'O12 usa como data acordada o prazo nativo (deadline) do card do BusinessMap, que pode mudar depois do compromisso; o prazo com hora vira o dia de Brasília; a responsabilidade do atraso segue sem dado real',
  afeta: ['O12', 'VISAO_GERAL'],
}

/**
 * Pedido 099 (D5a): a S9 passa a ler as esperas reais do Acelerato como pendência e a S1 as desconta do relógio. Decisão do dono (Q-099-8
 * revista e Q-099-21): Aguardando Solicitante, Suporte Terceiros, Fornecedor e Janela de Mudança contam; `Pendente` sem motivo é
 * "Não classificado". Equipe Interna, Aprovação, Mudança e Data Acordada ficam fora até o dono decidir.
 */
export const VERSAO_CRITERIO_S1_S9_ESPERAS_PENDENCIA: VersaoCriterio = {
  id: 'criterio-2026-11-14-s1-s9-esperas-pendencia',
  data: '2026-11-14',
  descricao:
    'As esperas Aguardando Solicitante, Suporte Terceiros, Fornecedor e Janela de Mudança contam como pendência no tempo em pendência (S9) e saem do relógio de resolução da S1; Pendente sem motivo é "Não classificado"; Equipe Interna, Aprovação, Mudança e Data Acordada ficam fora até decisão do dono',
  afeta: ['S1', 'S9'],
}

/**
 * Pedido 099 (D4, Q-099-5b = A): o S1 entrou no mapa real. O primeiro atendimento passa a ser o primeiro comentário da tabela do Acelerato
 * (inclui resposta automática) e a restauração segue `data_pronto`; antes o S1 não tinha dado real publicado.
 */
export const VERSAO_CRITERIO_S1_DADO_REAL: VersaoCriterio = {
  id: 'criterio-2026-11-15-s1-dado-real',
  data: '2026-11-15',
  descricao:
    'O S1 passou a ser calculado com o dado real do Acelerato: o primeiro atendimento é o primeiro comentário do chamado (inclui resposta automática) e a restauração vai até a data de pronto',
  afeta: ['S1'],
}

/**
 * Pedido 105 (E7.5, decisão do dono de 2026-11-15): o O15 passou de "Sem dado real" para dado real. A fase de detecção do bug é a coluna em que
 * estava o card da demanda (o pai do bug, vínculo parent e child) quando o bug foi criado, pela tabela coluna para fase aprovada (`fase_deteccao_coluna`);
 * só entram os bugs com pai na base. Data do PR (a do merge corrige se escorregar): o dono confirma a da primeira projeção com a tabela.
 */
export const VERSAO_CRITERIO_O15_FASE_DADO_REAL: VersaoCriterio = {
  id: 'criterio-2026-11-15-o15-fase-dado-real',
  data: '2026-11-15',
  descricao:
    'O15 passou a ser calculado com a fase em que o bug foi encontrado: a coluna do card da demanda (pai do bug) na abertura do bug, pela tabela coluna para fase aprovada; só entram os bugs com pai na base, com a nota de quantos ficaram fora; cada fase só publica a contagem com 20 bugs ou mais',
  afeta: ['O15'],
}

/**
 * Pedido 113, K-623b (decisão do dono de 2026-11-26 22:01; lista final de 2026-11-27 09:27 a 09:29): o O15 passou a mostrar também a etapa em
 * que o bug foi achado. A data é a da primeira projeção com a tabela de etapas na homolog (o dono confirma, como na do pedido 105); até lá,
 * a data do PR, que o merge corrige se escorregar.
 */
export const VERSAO_CRITERIO_O15_ETAPA_COLUNA: VersaoCriterio = {
  id: 'criterio-2026-11-27-o15-etapa-coluna',
  data: '2026-11-27',
  descricao:
    'O O15 passou a mostrar também a etapa em que o bug foi achado: a coluna do quadro em que estava o card da demanda quando o bug foi aberto, agrupada nas etapas que os quadros separam, com as colunas de espera (aguardando e pronto) em etapas próprias; bug aberto depois da entrega fica na etapa de produção em que o card estava; fases, contenção e escape não mudaram',
  afeta: ['O15'],
}

/**
 * Pedido 105 (D2): o campo "Prioridade ajustada manualmente?" passa a alimentar o S3 (`ajustesManuais`) e o S7; só "Sim" conta, e a coleta não
 * separa "Não" de campo vazio. Antes o S3 publicava `ajustesManuais: null` e o S7 não tinha dado real.
 */
export const VERSAO_CRITERIO_AJUSTE_PRIORIDADE_DADO_REAL: VersaoCriterio = {
  id: 'criterio-2026-11-15-ajuste-prioridade-dado-real',
  data: '2026-11-15',
  descricao:
    'O ajuste manual de prioridade passou a vir do campo "Prioridade ajustada manualmente?" do Acelerato (só "Sim" conta; "Não" e campo vazio não se separam), no S3 e no S7',
  afeta: ['S3', 'S7'],
}

/**
 * Pedido 105 (D2, P1 a P3 do dono): S5, S6 e S7 passam a ter dado real, só dos cinco fluxos do PROC; os motivos gravados entram por de-para só
 * dos pares óbvios (caixa e vírgula) e o preenchido sem par vira a faixa "Outro", separada de "Não informado".
 */
export const VERSAO_CRITERIO_MOTIVOS_PROC_DADO_REAL: VersaoCriterio = {
  id: 'criterio-2026-11-15-motivos-proc-dado-real',
  data: '2026-11-15',
  descricao:
    'S5, S6 e S7 passaram a ser calculados com o dado real do Acelerato, só dos cinco fluxos do PROC; motivo sem par no domínio vira "Outro", separado de "Não informado"',
  afeta: ['S5', 'S6', 'S7'],
}

/** Pedido 113 (E18.35, decisões 35b e 36b, 2026-11-24): O18 conta só o bug ativo e liga o bug ao pai primeiro. */
export const VERSAO_CRITERIO_O18_ATIVO_E_PAI: VersaoCriterio = {
  id: 'criterio-2026-11-24-o18-ativo-e-pai',
  data: '2026-11-24',
  descricao:
    'O18: só o bug ativo conta (bug descartado ou excluído deixa de marcar a entrega); com bug ligado ao pai e a um relacionado, vale o pai, e o relacionado só quando não há pai',
  afeta: ['O18'],
}

/**
 * Pedido 105 (E7.4, O18 = c do dono, 2026-11-15): o bug é da entrega quando ligado a ela no BusinessMap por vínculo pai e filho ou relacionado;
 * vínculo de bug com bug não liga a entrega; a janela de 30 dias da entrega (briefing 4.2) segue. O bug conta pelo tipo, sem exigir fase de detecção.
 * Data do PR (a do merge corrige se escorregar).
 */
export const VERSAO_CRITERIO_O18_VINCULOS: VersaoCriterio = {
  id: 'criterio-2026-11-15-o18-vinculos',
  data: '2026-11-15',
  descricao:
    'O18 passou a ser calculado com o dado real do BusinessMap: o bug é da entrega quando ligado a ela por vínculo pai e filho ou relacionado, até 30 dias após a entrega; vínculo de bug com bug não liga a uma entrega',
  afeta: ['O18'],
}

/**
 * Pedido 105 (E7.68, D-T9 "T9 A", decisão do dono de 2026-11-16): o T9 passou de "Sem dado real" para dado real. Frente adicionada depois do início
 * é a frente criada depois do início do projeto; a frente criada antes e ligada depois conta como original (a base não guarda o instante do vínculo).
 * Data do PR (a do merge corrige se escorregar).
 */
export const VERSAO_CRITERIO_T9_ESCOPO_CRIADO_EM: VersaoCriterio = {
  id: 'criterio-2026-11-16-t9-escopo-criado-em',
  data: '2026-11-16',
  descricao:
    'T9 passou a ser calculado com o dado real do BusinessMap: o avanço é frentes concluídas sobre o total das filhas; frente adicionada depois do início é a criada depois do início do projeto (a criada antes e ligada depois conta como original); projeto sem início fica fora, com a contagem',
  afeta: ['T9'],
}

/**
 * Pedido 105 (E7.64, D-T11 "A" do dono, 2026-11-16): o T11 passa a ler `dim_card` (história real, 25 meses) em vez da série da extensão;
 * a demanda criada é a story que não é Bug interno (a chegada do T4 e do O7): arquivados entram; excluídos e subtarefas ficam fora; abaixo de 20 demandas não se publica.
 * Data do PR (a do merge corrige se escorregar).
 */
export const VERSAO_CRITERIO_T11_DADO_REAL: VersaoCriterio = {
  id: 'criterio-2026-11-16-t11-dado-real',
  data: '2026-11-16',
  descricao:
    'T11 passou a ser calculado com o dado real do BusinessMap: demandas criadas por mês (story que não é Bug interno; as arquivadas entram, as excluídas e as subtarefas ficam fora), sem publicar com menos de 20 demandas',
  afeta: ['T11'],
}

/**
 * Pedido 105 (E7.214): o O12 passa a dividir os vencidos pela responsabilidade do atraso lida do campo 51 do BusinessMap ("Responsabilidade do Atraso",
 * casado pelo value_id); a parte só é publicada quando algum card vencido vem classificado, e a contagem começa em 16/11/2026. A Visão geral entra porque o
 * alerta de vencidos por causa interna volta a poder ser gerado. Data do PR (a do merge corrige se escorregar).
 */
export const VERSAO_CRITERIO_O12_RESPONSABILIDADE_DADO_REAL: VersaoCriterio = {
  id: 'criterio-2026-11-16-o12-responsabilidade-dado-real',
  data: '2026-11-16',
  descricao:
    'O12 passou a dividir os vencidos pela responsabilidade do atraso (campo Responsabilidade do Atraso do BusinessMap: Interno, Solicitante, Terceiro); a divisão só é publicada quando algum card vencido vem classificado, e a contagem começa em 16/11/2026',
  afeta: ['O12', 'VISAO_GERAL'],
}

/**
 * Pedido 105 (E7.218, O27 do dono de 2026-11-16): nasce o cartão "Causa raiz dos bugs" (BusinessMap, campo 48), distinto do O17 do Acelerato.
 * Entram os bugs (Bug interno e Defeito em produção) fechados, concluídos ou descartados, nas 12 semanas; "Não é bug" e "Outros" contam como causa;
 * sem causa fica de fora do denominador; cada tipo só publica a distribuição com 20 bugs com causa ou mais. Data provisória (a do PR): o dono confirma
 * a da primeira projeção com o campo, depois da recoleta, como no O15.
 */
export const VERSAO_CRITERIO_O27_CAUSA_RAIZ_BUG: VersaoCriterio = {
  id: 'criterio-2026-11-16-o27-causa-raiz-bug',
  data: '2026-11-16',
  descricao:
    'O27 passou a mostrar a causa raiz dos bugs do BusinessMap, pelo campo Causa Raiz, nos bugs concluídos ou descartados nas últimas 12 semanas, uma coluna por tipo; Não é bug e Outros contam como causa, a causa não informada fica fora dos percentuais, e cada tipo só publica a distribuição com 20 bugs com causa ou mais',
  afeta: ['O27'],
}

/**
 * Pedido 105 (E7.499, D-T8 "A" do dono, 2026-11-17): o T8 passa a ler o dado real do BusinessMap. A janela da sprint vai do primeiro início ao primeiro
 * fim de execução do próprio card Sprint; janela com mais de 30 dias úteis, ou sem as duas datas, fica fora da conta (contada à parte); sem a data do vínculo,
 * "não planejado" é o filho criado depois do início da sprint; abaixo de 20 sprints no recorte não se publica; a sprint entra no período pela conclusão (first_end dentro do período, E7.536, decisão 2 = A), o recorte vem antes da contagem de fora da conta e sprint sem first_end fica de fora até concluir. Data do PR (a do merge corrige se escorregar).
 */
export const VERSAO_CRITERIO_T8_DADO_REAL: VersaoCriterio = {
  id: 'criterio-2026-11-17-t8-dado-real',
  data: '2026-11-17',
  descricao:
    'T8 passou a ser calculado com o dado real do BusinessMap: a sprint vai do primeiro início à primeira conclusão de execução do card Sprint (mais de 30 dias úteis, ou sem as duas datas, fica fora da conta e é contada); entrada não planejada é o filho criado depois do início da sprint; sem publicar com menos de 20 sprints; a sprint entra no período pela conclusão (primeira conclusão dentro do período), a contagem de fora da conta considera só as sprints do período e a sprint sem primeira conclusão fica de fora até concluir',
  afeta: ['T8'],
}

/**
 * Pedido 105 (E7.496, T3 = A do dono, 2026-11-17): o Enabler deixou "Trabalho de produto" e virou a categoria Habilitador em todo o painel (filtro Tipo,
 * P85 por tipo da tendência, O24 e T13 por tipo, e toda métrica segmentada por tipo). O T3 passou ao dado real com quatro fatias pelo tipo do card (Produto,
 * Habilitador, Correção em produção, Saúde técnica e de processo = Dívida técnica + Melhoria), sem acordado, desvio nem selo de meta; fatia com menos de
 * 20 entregas mostra só a contagem. A coluna `dim_card.tipo` muda para os cards Enabler com o `bm:ref-sync` e a reprojeção (versão nova em `dim_card_versao`,
 * nada sobrescrito). Data do PR (a do merge corrige se escorregar).
 */
export const VERSAO_CRITERIO_HABILITADOR_T3: VersaoCriterio = {
  id: 'criterio-2026-11-17-habilitador-t3',
  data: '2026-11-17',
  descricao:
    'O tipo Enabler passou a ser a categoria Habilitador (antes dentro de Trabalho de produto) no filtro Tipo e em toda métrica segmentada por tipo; o T3 passou ao dado real com as fatias Produto, Habilitador, Correção em produção e Saúde técnica e de processo, e a fatia com menos de 20 entregas mostra só a contagem',
  afeta: [
    'O1',
    'O2',
    'O3',
    'O4',
    'O5',
    'O6',
    'O7',
    'O8',
    'O9',
    'O10',
    'O11',
    'O14',
    'O19',
    'O20',
    'O21',
    'O22',
    'O24',
    'O25',
    'O26',
    'T1',
    'T2',
    'T3',
    'T4',
    'T5',
    'T10',
    'T11',
    'T12',
    'T13',
    'BLOQUEADOS',
    'EI_FL1',
    'TENDENCIA_FLUXO',
  ],
}

/**
 * Pedido 113 (E13.20, decisões do dono de 2026-11-24 19:56 e 19:58, pergunta 31a): acaba a categoria "Trabalho de produto". Os tipos que caíam nela (Item de trabalho,
 * História, Gestão, Acompanhamento Atividades, Projeto/Épico e os tipos novos do BusinessMap) aparecem com o nome real, uma linha, série ou opção de filtro por tipo, em
 * toda métrica segmentada por tipo. As outras categorias (Bug interno, Melhoria, Defeito em produção, Requisição, Dívida técnica, Habilitador) continuam juntando, e o
 * que é item (`eh_item`) não muda. O T3 não muda de número: tipo sem categoria especial segue na fatia Produto. A coluna `dim_card.tipo` muda com o `bm:ref-sync` e a
 * reprojeção (versão nova em `dim_card_versao`, nada sobrescrito); cada tipo passa a ter a própria amostra (abaixo de 20 itens não publica estatística). Data do PR.
 */
export const VERSAO_CRITERIO_TIPOS_NOME_REAL: VersaoCriterio = {
  id: 'criterio-2026-11-24-tipos-nome-real',
  data: '2026-11-24',
  descricao:
    'Acabou o Trabalho de produto: os tipos do BusinessMap sem categoria especial (Item de trabalho, História, Gestão, Acompanhamento Atividades, Projeto/Épico e os novos) passaram a aparecer com o nome real em toda métrica por tipo e no filtro Tipo, cada um com a própria estatística (abaixo de 20 itens não publica); as outras categorias seguem juntando tipos e o T3 não muda',
  afeta: VERSAO_CRITERIO_HABILITADOR_T3.afeta.filter((m) => m !== 'T3'),
}

/**
 * Pedido 105 (E7.504, dono, 2026-11-17): métrica nova T15, tamanho das sprints. Duração da sprint em dias úteis (primeiro início à primeira conclusão do card Sprint, a mesma
 * janela do T8, teto de 30 dias úteis), com P50, P85 e a média juntos; recorte pelo filtro de time (mais de um time ou nenhum: as sprints se somam); abaixo de 20 sprints só a contagem. Data do critério = 2026-11-19 (P-110-33 = A, dono): conta a partir do marco zero.
 */
export const VERSAO_CRITERIO_T15_TAMANHO_SPRINT: VersaoCriterio = {
  id: 'criterio-2026-11-19-t15-tamanho-sprint',
  data: '2026-11-19',
  descricao:
    'T15 (tamanho das sprints) passou a existir: duração da sprint em dias úteis, do primeiro início à primeira conclusão do card Sprint (a mesma janela do T8; mais de 30 dias úteis, ou sem as duas datas, fica fora da conta e é contada), com P50, P85 e a média; sem publicar com menos de 20 sprints',
  afeta: ['T15'],
}

/**
 * Pedido 105 (O22, B8; plano do O22 versão 3, seção 5; decisões do dono de 2026-11-16 e P2/P3 de 2026-11-19): o primeiro toque passa ao dado real do BusinessMap. Data = a do
 * PR (a do merge corrige se escorregar). O O22 segue em `NASCIDAS_DEPOIS_DO_DESCARTE_NATIVO`.
 */
export const VERSAO_CRITERIO_O22_PRIMEIRO_TOQUE: VersaoCriterio = {
  id: 'criterio-2026-11-19-o22-primeira-atualizacao-com-autor',
  data: '2026-11-19',
  descricao:
    "O primeiro toque passou a ser calculado com o dado real do BusinessMap: a primeira atualização do card (movimento, edição ou comentário) feita por uma conta de pessoa depois da criação. Regras automáticas rodam com contas de pessoas e contam como toque. Antes o cartão saía como 'Sem dado real'.",
  afeta: ['O22'],
}

/**
 * Pedido 110 (plano 110-plano-taticas-estrategicas, L1, decisão D-T7): o T7 (Fluxo de frentes) e o EI_FL2 passam a ler o dado real do BusinessMap. Nenhum cálculo muda
 * (o T7 já usa só a frente); a métrica entra no mapa de origem real. Data = 2026-11-20, depois do marco zero de 19/11: marca nos gráficos.
 */
export const VERSAO_CRITERIO_T7_DADO_REAL: VersaoCriterio = {
  id: 'criterio-2026-11-20-t7-dado-real',
  data: '2026-11-20',
  descricao:
    'T7 (fluxo de frentes) e o EI_FL2 passaram a ser calculados com o dado real do BusinessMap; o cálculo não mudou; sem publicar com menos de 20 frentes',
  afeta: ['T7', 'EI_FL2'],
}

/**
 * Pedido 110 (plano 110-plano-taticas-estrategicas, L2): a previsão de término (E5) passa a ler o dado real do BusinessMap. Nenhum cálculo muda
 * (a frente adicionada após o início segue o K-376); a métrica entra no mapa de origem real. Data = 2026-11-20, depois do marco zero de 19/11.
 */
export const VERSAO_CRITERIO_E5_DADO_REAL: VersaoCriterio = {
  id: 'criterio-2026-11-20-e5-dado-real',
  data: '2026-11-20',
  descricao:
    'A previsão de término (E5) passou a ser calculada com o dado real do BusinessMap; o cálculo não mudou; sem publicar com menos de 20 itens',
  afeta: ['E5'],
}

/**
 * Pedido 110 (plano 110-plano-taticas-estrategicas, L3, Q-5): E1 e E9 passam a um segmento único com todos os projetos (sai a separação
 * Iniciativa × Melhoria) e entram no mapa de origem real. Data = 2026-11-20, depois do marco zero de 19/11: marca nos gráficos.
 */
export const VERSAO_CRITERIO_E1_E9_SEGMENTO_UNICO: VersaoCriterio = {
  id: 'criterio-2026-11-20-e1-e9-segmento-unico',
  data: '2026-11-20',
  descricao:
    'E1 e E9 passaram a ser calculados com o dado real do BusinessMap e com um segmento único, todos os projetos (sem separar Iniciativa e Melhoria); abaixo de 20 projetos concluídos em 12 semanas o percentil não é publicado e os pontos de cada projeto saem sempre',
  afeta: ['E1', 'E9', 'EI_FL3'],
}

/**
 * Pedido 110 (plano 110-plano-taticas-estrategicas, L4, decisão do dono Q-4, 2026-11-20): o T12 conta a volta do compromisso para qualquer coluna anterior ao compromisso
 * do quadro (não só o backlog); a volta de coluna de trabalho para o backlog não conta; card sem área solicitante vai para "Área não informada", contado à parte.
 */
export const VERSAO_CRITERIO_T12_RETORNO_ANTES_DO_COMPROMISSO: VersaoCriterio = {
  id: 'criterio-2026-11-21-t12-retorno-antes-do-compromisso',
  data: '2026-11-21',
  descricao:
    'T12 passou a contar o card que volta da coluna de compromisso para qualquer coluna anterior ao compromisso do quadro (antes, só o backlog); a volta de coluna de trabalho para o backlog não conta; card sem área solicitante aparece em "Área não informada", contado à parte; sem publicar com menos de 20 itens',
  afeta: ['T12'],
}

/**
 * Pedido 113 (E18.138, decisão 44b do dono, 2026-11-25): o T12 entra no mapa de origem real com o total de ida e volta de todas as demandas na linha
 * "Área não informada" e a nota de que a separação por área chega com o campo Gerência (41). Só o BusinessMap; abaixo de 20 demandas não publica o percentual.
 */
export const VERSAO_CRITERIO_T12_DADO_REAL: VersaoCriterio = {
  id: 'criterio-2026-11-25-t12-dado-real',
  data: '2026-11-25',
  descricao:
    'T12 passou a ser calculado com o dado real do BusinessMap; enquanto o campo Gerência não carrega, todas as demandas ficam na linha "Área não informada", com nota; abaixo de 20 demandas o percentual não é publicado',
  afeta: ['T12'],
}

/**
 * Pedido 118 (K-741, decisão do dono P-118-D de 26/11 16:48, 4a): o E5 mostra a previsão do portfólio (frentes restantes, quando terminam) e não publica
 * data por projeto enquanto não houver como dividir a vazão; some o "1 semana" por projeto. Data = 2026-11-27, depois do marco zero de 19/11.
 */
export const VERSAO_CRITERIO_E5_PORTFOLIO: VersaoCriterio = {
  id: 'criterio-2026-11-27-e5-portfolio',
  data: '2026-11-27',
  descricao:
    'O E5 passou a mostrar só a previsão do portfólio (frentes restantes de todos os projetos em andamento) e deixou de publicar data por projeto, por não haver como dividir a vazão entre projetos; a vazão e a biblioteca não mudaram',
  afeta: ['E5'],
}

/**
 * Pedido 118 (K-671 e K-738, decisão do dono P-K671-1 = 1a, 26/11 16:43): nos cartões de frente e projeto do Tático (T7, T9 e EI-FL2) os filtros de equipe e de setor
 * deixam de atuar, porque frente e projeto não têm time; o cartão avisa "Não afetado por". Data = 2026-11-27, depois do marco zero de 19/11.
 */
export const VERSAO_CRITERIO_FRENTE_SEM_EQUIPE: VersaoCriterio = {
  id: 'criterio-2026-11-27-frente-sem-equipe',
  data: '2026-11-27',
  descricao:
    'T7, T9 e EI-FL2 deixaram de aplicar os filtros de equipe e de setor, porque frente e projeto não têm time (antes, com um desses filtros o cartão zerava); o cálculo, os percentis e a regra dos 20 itens não mudaram',
  afeta: ['T7', 'T9', 'EI_FL2'],
}

/**
 * Pedido 110 (plano 110-plano-taticas-estrategicas, L6, decisões do dono Q-10 refeita de 2026-11-20 10:22 e Q-16 = A de 12:45): a data comprometida do E6 é o prazo do
 * card na versão vigente no instante em que o projeto entrou na coluna Comprometido; o deslize é a conclusão menos esse prazo. Sem fallback para a primeira coluna de trabalho.
 */
export const VERSAO_CRITERIO_E6_COMPROMISSO_COLUNA_COMPROMETIDO: VersaoCriterio = {
  id: 'criterio-2026-11-21-e6-compromisso-coluna-comprometido',
  data: '2026-11-21',
  descricao:
    'E6 passou a tomar como data comprometida o prazo do card na versão vigente no instante em que o projeto entrou na coluna Comprometido (antes, a data registrada no compromisso, que podia ser a primeira coluna de trabalho); o deslize é a conclusão menos esse prazo; o replanejamento conta só depois da entrada; o projeto que nunca passou pela coluna, o sem versão naquele instante e o sem prazo ficam fora, contados à parte; sem publicar com menos de 20 projetos',
  afeta: ['E6'],
}

/**
 * Pedido 110 (plano 110-plano-taticas-estrategicas, L5, decisões do dono Q-9, Q-13 C e Q-13b, 2026-11-20): o E4 deriva Evoluir e Manter das fatias do T3 das entregas
 * filhas concluídas (a natureza de hoje); o projeto aparece nas duas, proporcional às filhas; projeto sem filha concluída fica numa contagem à parte.
 */
export const VERSAO_CRITERIO_E4_NATUREZA_PELAS_FATIAS_T3: VersaoCriterio = {
  id: 'criterio-2026-11-21-e4-natureza-pelas-fatias-t3',
  data: '2026-11-21',
  descricao:
    'E4 passou a derivar Evoluir e Manter das fatias do T3 das entregas filhas concluídas do projeto (Produto e Habilitador = Evoluir; Correção em produção e Saúde técnica e de processo = Manter), pela natureza de hoje; o projeto conta nas duas naturezas, proporcional às filhas concluídas; projeto sem entrega concluída fica fora da conta e é contado à parte',
  afeta: ['E4'],
}

/**
 * Pedido 110 (plano 110-plano-taticas-estrategicas, L7, decisão do dono Q-12, 2026-11-20): o T13 conta como "dependeu" o vínculo predecessor que já existia na primeira
 * coleta do card, mesmo para entrega anterior a ela; o vínculo visto depois conta a partir do dia em que foi visto; o removido antes da primeira coleta é invisível.
 */
export const VERSAO_CRITERIO_T13_VINCULO_ANTERIOR_CONTA: VersaoCriterio = {
  id: 'criterio-2026-11-21-t13-vinculo-anterior-conta',
  data: '2026-11-21',
  descricao:
    'T13 passou a contar como "dependeu" o vínculo predecessor com card de outro quadro que já existia na primeira coleta do card, inclusive para entrega anterior a ela (antes, só o vínculo visto antes da entrega); o vínculo que aparece depois conta a partir do dia em que foi visto; o vínculo removido antes da primeira coleta não é visto e não conta; sem publicar com menos de 20 itens',
  afeta: ['T13'],
}

/**
 * Pedido 113 (plano 113-relogios, L4, decisão do dono 32a, 2026-11-24): os relógios Equipe e Ciclo do O9 (e a visão do time da espera invisível EI_FL1) mudam
 * de ponto de partida. O Tempo de ciclo do O3 e as demais métricas seguem do início do trabalho até a entrega.
 */
export const VERSAO_CRITERIO_TRES_RELOGIOS: VersaoCriterio = {
  id: 'criterio-2026-11-24-tres-relogios',
  data: '2026-11-24',
  descricao:
    'Equipe passa a contar da saída do backlog; Ciclo passa a contar do compromisso (os dois até a entrega); isso vale para o O9 e para a espera invisível da visão operacional; o Tempo de ciclo do O3 e as demais métricas não mudam',
  afeta: ['O9', 'EI_FL1'],
}

/**
 * Pedido 113 (E3.23, decisões 12a e 20a, T2.6): o limite do O1 sem filtro de equipe deixou de somar só os times com limite no BusinessMap;
 * agora só existe quando todos os times do recorte têm limite (BusinessMap ou 2 por pessoa), senão o O1 fica sem referência.
 */
export const VERSAO_CRITERIO_O1_LIMITE_DE_TODOS_OS_TIMES: VersaoCriterio = {
  id: 'criterio-2026-11-24-o1-limite-de-todos-os-times',
  data: '2026-11-24',
  descricao:
    'O1 passou a calcular o limite de WIP de vários times só quando todos os times do recorte têm limite (limite do BusinessMap ou 2 itens por pessoa que lançou horas nas últimas 4 semanas); antes somava só os times com limite e comparava com o WIP de todos; sem limite em algum time, o O1 aparece sem aderência (sem referência)',
  afeta: ['O1'],
}

/**
 * Pedido 118 (K-695, achado N17 do exploratório): o T7 deixou de contar o grupo Sem projeto como um projeto em `projetosComFrentes`
 * (13 virou 12 no caso observado). O grupo segue como linha à parte da lista por projeto; as frentes abertas não mudam.
 */
export const VERSAO_CRITERIO_T7_SEM_PROJETO_NAO_CONTA: VersaoCriterio = {
  id: 'criterio-2026-11-26-t7-sem-projeto-nao-conta',
  data: '2026-11-26',
  descricao:
    'T7 (fluxo de frentes): a contagem de projetos com frentes em andamento deixou de incluir o grupo Sem projeto; o grupo continua como linha à parte da lista e as frentes abertas não mudam',
  afeta: ['T7'],
}

/**
 * Pedido 113 (E18.44, decisão do dono 34a, 2026-11-24): no O21, coluna final para coluna final não conta como volta nem como reabertura;
 * reabertura é só sair de "Entregue" para uma etapa anterior.
 */
export const VERSAO_CRITERIO_O21_ENTREGA_PARA_ENTREGA: VersaoCriterio = {
  id: 'criterio-2026-11-24-o21-entrega-para-entrega',
  data: '2026-11-24',
  descricao:
    'O21 deixou de contar como volta e como reabertura a passagem de uma coluna final para outra coluna final; reabertura passa a ser só sair de "Entregue" para uma etapa anterior',
  afeta: ['O21'],
}

/**
 * Pedido 115 (B3, K-657 D1, 2026-11-26): situação da fila do T4 em 3 estados pela soma exata das semanas completas; com chegada igual à saída a fila é "estável", e não mais "cresce".
 */
export const VERSAO_CRITERIO_T4_SITUACAO_DA_FILA: VersaoCriterio = {
  id: 'criterio-2026-11-26-t4-situacao-da-fila',
  data: '2026-11-26',
  descricao:
    'T4: com chegada igual à saída nas semanas completas a fila passa a "estável", e não mais "cresce"; cresce e diminui valem pela soma exata de itens',
  afeta: ['T4'],
}

/**
 * Pedido 115 (B2, decisão do dono P-115-2 = 4a, 2026-11-26): o mínimo de 20 do T4 conta os itens concluídos (saídas) da prioridade nas semanas completas.
 */
export const VERSAO_CRITERIO_T4_MINIMO_DE_ITENS: VersaoCriterio = {
  id: 'criterio-2026-11-28-t4-minimo-de-itens',
  data: '2026-11-28',
  descricao:
    'T4: o mínimo de 20 itens por prioridade passa a contar os itens concluídos (saídas) nas semanas completas, e não mais chegadas mais saídas; a base mostra "itens concluídos"',
  afeta: ['T4'],
}

/** `afeta` do "fora do recorte" do BusinessMap, derivado do catálogo: toda métrica de fonte BusinessMap (sem lista manual; métrica nova entra sozinha). */
const METRICAS_DO_FORA_DO_RECORTE_BM: MetricaId[] = METRICA_IDS.filter(
  (id) => fonteDaMetrica(id) === 'businessmap',
)

/**
 * Pedido 113 (K-567 L3b, decisões do dono 6a e 29a): o card movido para um quadro que não é acompanhado, ou de um quadro que deixou de ser
 * acompanhado, ganha a marca "fora do recorte" na varredura e sai da população de todas as métricas do BusinessMap (antes, o movido
 * virava "excluído" e contava como descartado). A data é a do merge do grupo 0.20.0 (review A2 do L3b).
 */
export const VERSAO_CRITERIO_BM_FORA_DO_RECORTE: VersaoCriterio = {
  id: 'criterio-2026-11-28-bm-fora-do-recorte',
  data: '2026-11-28',
  descricao:
    'Card movido para um quadro que não é acompanhado, ou de um quadro que deixou de ser acompanhado, passou a sair das métricas (fora do recorte), em vez de contar como excluído; volta se o quadro voltar a ser acompanhado',
  afeta: METRICAS_DO_FORA_DO_RECORTE_BM,
}

/**
 * Pedido 113 (E18.480, decisão do dono K-603 = b, 2026-11-27): as barras por natureza do E7 deixam de ter lista própria (Sustentação, Evolução, Projetos, Dívida técnica)
 * e passam às quatro fatias do T3, a mesma classificação do T3 e do E4.
 */
export const VERSAO_CRITERIO_E7_NATUREZA_PELAS_FATIAS_T3: VersaoCriterio = {
  id: 'criterio-2026-11-27-e7-natureza-pelas-fatias-t3',
  data: '2026-11-27',
  descricao:
    'E7 passou a repartir as entregas de cada sistema pelas quatro fatias do T3 (Produto, Habilitador, Correção em produção e Saúde técnica e de processo), pelo tipo do card (antes, por Sustentação, Evolução, Projetos e Dívida técnica, e o item com projeto acima caía em Projetos); o item com projeto acima passa a contar na fatia do seu tipo; o total de entregas e a participação do sistema não mudam; sem publicar percentual com menos de 20 entregas',
  afeta: ['E7'],
}

/**
 * Pedido 118 (K-768, decisão do dono K-750 = 1a, 2026-11-26): o sinal "entrada acima da saída" do O7 passa a somar todos os meses mostrados, e não os 3 últimos.
 */
export const VERSAO_CRITERIO_O7_MESES_MOSTRADOS: VersaoCriterio = {
  id: 'criterio-2026-11-27-o7-meses-mostrados',
  data: '2026-11-27',
  descricao:
    'O7: o sinal "entrada acima da saída" passa a somar todos os meses mostrados no período, e não só os 3 últimos',
  afeta: ['O7'],
}

/**
 * Versão de critério do apontamento (aba Apontamento e Regularidade do apontamento, pedido 113): não é métrica do
 * catálogo (`afeta` vazio), então fica fora de `VERSOES_DA_BIBLIOTECA` e nunca marca gráfico de métrica. A marca T2.6
 * da aba lê estas versões; `ocultaNaHomologacao` (42a) diz que o registro existe no código e a marca só aparece em
 * produção.
 */
export type VersaoCriterioApontamento = VersaoCriterio & {
  ocultaNaHomologacao: boolean
  /** Prefixo do `id` na resposta da aba: o front desenha a marca pelo prefixo (`calendario-` é a família da capacidade de 8 h 48 min do apontamento; `capacidade-` é a das regras da aba Capacidade, fora do Apontamento). */
  familia: 'calendario' | 'regularidade' | 'qualidade' | 'capacidade'
}

/**
 * Capacidade da aba Apontamento (pedido 113, decisão 46c): 8 h 48 min (31.680 s) por dia útil, no lugar das 8 h do
 * calendário, a partir de `vigenteDesde`. Só a capacidade do apontamento muda; o calendário das métricas de fluxo
 * segue com o seu expediente. Data provisória (a do PR): o dono confirma a da release. Mudar o valor ou a data é
 * registrar nova versão no mesmo commit (T2.6).
 */
export const PARAMETROS_CAPACIDADE_APONTAMENTO = {
  vigenteDesde: '2026-11-25',
  jornadaSegundos: 31680,
} as const

/** Jornada do apontamento (8 h 48 min): um valor só, lido pela capacidade e pela regularidade. */
export const JORNADA_APONTAMENTO_SEGUNDOS = PARAMETROS_CAPACIDADE_APONTAMENTO.jornadaSegundos

export const VERSAO_CRITERIO_APONTAMENTO_CAPACIDADE: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-25-apontamento-capacidade-8h48',
  data: PARAMETROS_CAPACIDADE_APONTAMENTO.vigenteDesde,
  descricao:
    'A capacidade da aba Apontamento passou a usar a jornada de 8 h 48 min por dia útil, no lugar de 8 h; a utilização cai nos mesmos períodos porque o denominador sobe',
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'calendario',
}

/**
 * Regularidade do apontamento por pessoa (pedido 113, 46c, ADR 0020 R10-9): jornada de 8 h 48 min e tolerância de 1 min
 * são parâmetros desta versão, não constantes do cálculo. Classes: sem = 0 s; abaixo = de 1 s até jornada - tolerância - 1 s;
 * completo = jornada ± tolerância (31.620 s a 31.740 s); acima = mais que isso.
 */
export const PARAMETROS_REGULARIDADE_APONTAMENTO = {
  jornadaSegundos: JORNADA_APONTAMENTO_SEGUNDOS,
  toleranciaSegundos: 60,
} as const

export const VERSAO_CRITERIO_APONTAMENTO_REGULARIDADE: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-25-apontamento-regularidade',
  data: '2026-11-25',
  descricao:
    'Regularidade do apontamento por pessoa: jornada de 8 h 48 min com tolerância de 1 min, quatro classes por dia útil (sem, abaixo, completo, acima), dia com hora de ausência fora da conta',
  afeta: [],
  ocultaNaHomologacao: false,
  familia: 'regularidade',
}

/**
 * K-742 (pedido 121, P-118-A = 1a de 2026-11-26 e P-K742-1 = a de 2026-11-28, T2.6): o "completo" da aba Apontamento mede só o texto. O apontamento de card
 * sem iniciativa sai do numerador e do denominador; o valor atípico continua tirando o completo. Data provisória (a do PR): o dono confirma a da release.
 */
export const VERSAO_CRITERIO_APONTAMENTO_COMPLETO_SO_TEXTO: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-28-apontamento-completo-so-texto',
  data: '2026-11-28',
  descricao:
    "O 'completo' da aba Apontamento passou a medir só o texto: apontamento de card sem iniciativa sai da base e aparece em linha própria; o valor atípico continua contando",
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'qualidade',
}

/**
 * Pedido 119 (P6, decisão do dono de 2026-11-28, T2.6): a capacidade da aba Capacidade do apontamento parte da lista do RH (`ref_pessoa_setor`):
 * pessoa ativa em cada dia x dia útil x 8 h 48 min. Vale só na aba nova. Data provisória (a do PR): o dono confirma a da release.
 */
export const VERSAO_CRITERIO_CAPACIDADE_LISTA_DO_RH: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-28-capacidade-lista-do-rh',
  data: '2026-11-28',
  descricao:
    'Capacidade da aba Capacidade do apontamento: pessoa ativa na lista do RH em cada dia, vezes dia útil, vezes 8 h 48 min; vale só na aba nova',
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'capacidade',
}

/**
 * Pedido 119 (P7, decisão do dono de 2026-11-28, T2.6): horas extras são tudo o que passa de 8 h 48 min no dia útil, mais o trabalho em feriado e fim de semana.
 * Data provisória (a do PR): o dono confirma a da release.
 */
export const VERSAO_CRITERIO_CAPACIDADE_HORAS_EXTRAS: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-28-capacidade-horas-extras',
  data: '2026-11-28',
  descricao:
    'Horas extras: tudo o que passa de 8 h 48 min no dia útil e todo o trabalho apontado em feriado e fim de semana',
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'capacidade',
}

/**
 * Pedido 119 (P8, decisão do dono de 2026-11-28, T2.6): ausência é o que falta para 8 h 48 min no dia útil, e o dia útil sem apontamento conta inteiro;
 * feriado e fim de semana não geram ausência. Data provisória (a do PR): o dono confirma a da release.
 */
export const VERSAO_CRITERIO_CAPACIDADE_AUSENCIA: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-28-capacidade-ausencia',
  data: '2026-11-28',
  descricao:
    'Ausência: o que falta para 8 h 48 min no dia útil, e o dia útil sem apontamento conta inteiro; feriado e fim de semana não geram ausência',
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'capacidade',
}

/** Frases da coluna Leitura do Placar (P2): esforço (horas da categoria) x resultado (indicadores), como no protótipo do dono. */
export interface FrasesLeituraPlacar {
  semBase: string
  estavel: string
  /** Só indicadores de 1 a 19 itens na linha: nenhum conta para a leitura (decisão D = b do dono). */
  amostraPequena: string
  misto: string
  /** Linha sem horas (Sustentação, k917 §3.1): sem esforço medido não há leitura de esforço x resultado. Só a v2 traz; a v1 não muda (T2.6). */
  semHoras?: string
  /** Por movimento do esforço (`alta`, `estavel`, `queda`) e por resultado (`melhor`, `pior`). */
  porMovimento: Record<'alta' | 'estavel' | 'queda', Record<'melhor' | 'pior', string>>
}

/**
 * Pedido 119 (BK1b, E1.176, decisão do dono de 2026-11-29 10:21 e decisão do time, T2.6): o Administrativo da aba Capacidade passa a ter horas, pelo nome do tipo do card
 * no BusinessMap (`ref_tipo_card.nome`). Data provisória (a do PR): o dono confirma a da release.
 */
export const VERSAO_CRITERIO_CAPACIDADE_ADMINISTRATIVO_TIPOS: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-29-capacidade-administrativo-tipos',
  data: '2026-11-29',
  descricao:
    'Administrativo: horas apontadas em cards do tipo Gestão ou Status Report e horas apontadas direto no card da Sprint (não nos cards filhos); o objetivo Obrigação legal vale antes; data provisória (a do PR)',
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'capacidade',
}

/**
 * Pedido 119 (C2, K-900, decisões do dono de 2026-11-28 e de 2026-11-29 06:21, T2.6): a categoria de investimento pela Finalidade principal do card
 * (campo 52 do BusinessMap). Regulatório vem do objetivo Obrigação legal, que vale primeiro, e da opção Regulatório do campo (value_id 143). Data provisória (a do PR): o dono confirma a da release.
 */
export const VERSAO_CRITERIO_CAPACIDADE_CATEGORIA_FINALIDADE: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-29-capacidade-categoria-finalidade',
  data: '2026-11-29',
  descricao:
    'Categoria de investimento pela Finalidade principal do card: Evolução de negócio, Saúde tecnológica, Eficiência de engenharia e Regulatório; o objetivo Obrigação legal vale primeiro e também leva a Regulatório; sem o campo, não classificado',
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'capacidade',
}

/**
 * Pedido 119 (K-920, decisões 4, complemento e 4b do dono de 2026-11-29, T2.6): a cobertura do apontamento conta no máximo 8 h 48 min
 * por dia útil (0 a 100%); sábado, domingo e feriado ficam fora da cobertura e a hora apontada neles conta inteira como hora extra;
 * hora num dia fora da lista do RH conta como apontada, mas não como extra nem na cobertura, e a saída traz a quantidade para o aviso.
 * O teto é parâmetro desta versão. Data provisória (a do PR): o dono confirma a da release.
 */
export const PARAMETROS_COBERTURA_APONTAMENTO = {
  tetoApontadasPorDiaSegundos: JORNADA_APONTAMENTO_SEGUNDOS,
} as const

export const VERSAO_CRITERIO_CAPACIDADE_COBERTURA: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-29-capacidade-cobertura',
  data: '2026-11-29',
  descricao:
    'Cobertura do apontamento: no máximo 8 h 48 min por dia útil, só dia útil conta, sábado, domingo e feriado são hora extra inteira fora da cobertura, e dia fora da lista do RH não conta como extra nem na cobertura',
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'capacidade',
}

/**
 * Limiares e frases do Placar esforço x resultado. Parâmetros de versão (P12): trocar a versão troca o resultado sem
 * mudar o código dos cálculos.
 */
export interface ParametrosPlacar {
  /** Máximo de meses anteriores que formam a linha de base (média). */
  mesesBaseMax: number
  /** Indicador em %: variação abaixo disto, em pontos percentuais, é estável. */
  limiarPontosPercentuais: number
  /** Indicador em número: variação abaixo desta fração da base é estável (com o piso `limiarMinimoAbsoluto`). */
  limiarRelativo: number
  limiarMinimoAbsoluto: number
  /** Esforço (parte das horas da categoria): variação abaixo deste valor, em p.p., é "estável". */
  limiarEsforcoPontosPercentuais: number
  frases: FrasesLeituraPlacar
}

/**
 * Pedido 119 (P12 = a, decisão do dono de 2026-11-28, T2.6): limiares do Placar como no protótipo do dono, como versão de critério:
 * 1 p.p. para indicador em %, 5% da base (piso 0,5) para indicador em número, 0,5 p.p. para o esforço, linha de base de até 3 meses.
 * Data provisória (a do PR): o dono confirma a da release.
 */
export const VERSAO_CRITERIO_PLACAR_LIMIARES: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-28-placar-limiares-v1',
  data: '2026-11-28',
  descricao:
    'Placar esforço x resultado: linha de base com a média de até 3 meses anteriores; variação abaixo de 1 p.p. (indicador em %) ou abaixo de 5% da base (indicador em número) é estável; esforço estável abaixo de 0,5 p.p. (0,5 já é alta ou queda); frases da coluna Leitura como no protótipo; indicador de 1 a 19 itens fica fora da frase e, se só sobrar amostra pequena, a frase é "Amostra pequena: sem leitura automática"',
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'capacidade',
}

export const PARAMETROS_PLACAR_V1: ParametrosPlacar = {
  mesesBaseMax: 3,
  limiarPontosPercentuais: 1,
  limiarRelativo: 0.05,
  limiarMinimoAbsoluto: 0.5,
  limiarEsforcoPontosPercentuais: 0.5,
  frases: {
    semBase: 'Sem linha de base suficiente',
    estavel: 'Estável: seguir acompanhando',
    amostraPequena: 'Amostra pequena: sem leitura automática',
    misto: 'Sinais mistos: investigar indicador a indicador',
    porMovimento: {
      alta: {
        melhor: 'Investimento possivelmente rendendo',
        pior: 'Atenção: mais horas e resultado pior',
      },
      estavel: {
        melhor: 'Mesmo esforço, resultado melhor',
        pior: 'Atenção: resultado piorou sem mudança de esforço',
      },
      queda: {
        melhor: 'Eficiência: menos horas, resultado melhor',
        pior: 'Possível subinvestimento',
      },
    },
  },
}

/**
 * Pedido 119 (BK2b-lib, k917 §3.1, T2.6): Placar v2 = os mesmos limiares da v1 mais a frase `semHoras` da linha Sustentação (sem horas no BusinessMap).
 * A v1 não muda. Data provisória (a do PR): o dono confirma a da release.
 */
export const VERSAO_CRITERIO_PLACAR_LIMIARES_V2: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-29-placar-limiares-v2',
  data: '2026-11-29',
  descricao:
    'Placar esforço x resultado v2: os mesmos limiares e frases da v1, mais a frase da linha sem horas (Sustentação): "Horas de sustentação vêm do Acelerato, que não traz horas: sem leitura automática"; a linha sem horas sai sem percentual, sem variação e sem base, nunca 0%',
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'capacidade',
}

export const PARAMETROS_PLACAR_V2: ParametrosPlacar = {
  ...PARAMETROS_PLACAR_V1,
  frases: {
    ...PARAMETROS_PLACAR_V1.frases,
    semHoras: 'Horas de sustentação vêm do Acelerato, que não traz horas: sem leitura automática',
  },
}

/** Parâmetros por id de versão: quem lê a versão do critério acha aqui os limiares e as frases dela. */
export const PARAMETROS_PLACAR_POR_VERSAO: Readonly<Record<string, ParametrosPlacar>> = {
  [VERSAO_CRITERIO_PLACAR_LIMIARES.id]: PARAMETROS_PLACAR_V1,
  [VERSAO_CRITERIO_PLACAR_LIMIARES_V2.id]: PARAMETROS_PLACAR_V2,
}

/**
 * Pedido 119 (BK2b-lib, k917 §3.1, decisão do dono de 2026-11-29 10:21, T2.6): Sustentação vem só do Acelerato. Nenhuma hora do BusinessMap entra na categoria
 * Sustentação; a linha mostra os indicadores do Acelerato, sem horas e sem leitura de esforço. Data provisória (a do PR): o dono confirma a da release.
 */
export const VERSAO_CRITERIO_CAPACIDADE_SUSTENTACAO_ACELERATO: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-29-capacidade-sustentacao-acelerato',
  data: '2026-11-29',
  descricao:
    'Sustentação vem só do Acelerato: nenhuma hora do BusinessMap entra na categoria Sustentação; a linha mostra os indicadores do Acelerato, sem horas e sem leitura de esforço; C1 e C2 sem dado até haver horas de sustentação; substitui a regra de 2026-11-28 (hora do BusinessMap em card de sustentação)',
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'capacidade',
}

/**
 * Pedido 119 (K-914, E1.128, decisões do dono de 2026-11-28 13:33 e 21:49, T2.6): custo estimado em reais = horas apontadas x valor médio da hora
 * (R$ 140/h, configuração versionada), por entrega e administrativo; por faixa de tamanho fica sem dado (o BusinessMap não traz o campo de tamanho).
 * Só na aba Capacidade/Tático; nunca por pessoa, nunca como meta. Data provisória (a do PR): o dono confirma a da release.
 */
export const VERSAO_CRITERIO_CAPACIDADE_CUSTO: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-29-capacidade-custo-reais',
  data: '2026-11-29',
  descricao:
    'Custo estimado da aba Capacidade/Tático: horas apontadas vezes o valor médio da hora (R$ 140/h, ajustável por configuração); custo por entrega (cards entregues) e custo administrativo; custo por faixa de tamanho sem dado até o campo de tamanho existir; nunca por pessoa nem como meta',
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'capacidade',
}

/**
 * Pedido 119 (CPE-1, decisão do dono de 2026-11-30 06:33, T2.6): o custo por entrega soma todas as horas do card e das subtarefas até o dia da entrega,
 * nas stories entregues no mês (P-CPE1 = 1a, decisão provisória do time). Data provisória (a do PR): o dono confirma a da release.
 */
export const VERSAO_CRITERIO_CAPACIDADE_CUSTO_POR_ENTREGA: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-30-capacidade-custo-por-entrega',
  data: '2026-11-30',
  descricao:
    'Custo por entrega: horas do card e das subtarefas até o dia da entrega, nas stories entregues no mês; hora apontada depois da entrega fica fora; nunca por pessoa nem como meta',
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'capacidade',
}

/**
 * Pedido 119 (PE-1, decisão P-PE1 = 1a, provisória do time, 2026-11-30, T2.6): com uma equipe escolhida, a tabela por pessoa traz as pessoas da lista do RH que apontaram
 * hora ativa em card da equipe (o card-alvo: o pai, se a hora é de subtarefa) em qualquer data até o fim do período, mesmo sem hora no período. Data provisória (a do PR): o dono confirma a da release.
 */
export const VERSAO_CRITERIO_CAPACIDADE_PESSOA_EQUIPE: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-30-capacidade-pessoa-equipe',
  data: '2026-11-30',
  descricao:
    'Pessoa e equipe na aba Capacidade: com equipe escolhida, aparecem as pessoas da lista do RH que já apontaram hora em card da equipe até o fim do período, mesmo sem hora no período; não é controle de ponto nem avaliação',
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'capacidade',
}

/**
 * Pedido 119 (GV-B1, G5 e G11 = A, T2.6): a tabela Governança x finalidade conta a hora de uma finalidade em Projeto quando ela traz `iniciativaCardId`
 * (a raiz da cadeia de pais é um card do tipo Projeto no quadro 35, regra do K-668); sem projeto fica só no Total, sem recontar o limite de 100 h.
 * A coluna do Unidesk fica sem dado até existir fonte. Data provisória (a do PR): o dono confirma a da release.
 */
export const VERSAO_CRITERIO_CAPACIDADE_GOVERNANCA: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-29-capacidade-governanca-projeto',
  data: '2026-11-29',
  descricao:
    'Governança x finalidade da aba Capacidade/Tático: a hora de uma finalidade conta em Projeto quando está sob um projeto do quadro 35 (mesma regra de hora de projeto do Apontamento), sem recontar o limite de 100 h; as demais ficam só no Total e na frase de horas sem projeto; a coluna do Unidesk fica sem dado',
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'capacidade',
}

/**
 * CRZ-1 (pedido 119, decisão do dono de 2026-11-28 06:3x, T2.6): os Cruzamentos usam a mesma regra do Placar para "sobe", "estável" e "cai" do
 * indicador (5% da base com mínimo de 0,5; em pct, 1 p.p.), e o "sem melhora" do C4 e do C5 passa a contar a variação pequena. Base 0 deixa de dar sem-base.
 */
export const VERSAO_CRITERIO_CAPACIDADE_CRUZAMENTOS_REGRA_PLACAR: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-30-cruzamentos-regra-placar',
  data: '2026-11-30',
  descricao:
    'Cruzamentos da aba Capacidade/Tático com a regra do Placar: o indicador sobe, fica estável ou cai pela mesma variação pequena do Placar (5% da base com mínimo de 0,5; em pct, 1 p.p.); o sem melhora do C4 e do C5 conta a variação pequena; base 0 deixa de dar sem-base',
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'capacidade',
}

/**
 * Pedido 119 (K916-L1, E1.176, P-K916-1 = 1a e P-K916-2 = 1a, T2.6): faixa de tamanho pelo Esforço em horas (até 2,2 PP; 4,4 P; 8,8 M; 17,6 G; 35,2 GG; 70,4 XG;
 * acima, quebrar; vazio ou 0, sem esforço), vale o Esforço do dia da entrega (card antigo: o primeiro valor lido). Só stories, janela de 12 semanas,
 * faixa com menos de 20 itens sem número. Data provisória (a do PR): o dono confirma a da release.
 */
export const VERSAO_CRITERIO_CAPACIDADE_FAIXA: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-30-capacidade-faixa-esforco',
  data: '2026-11-30',
  descricao:
    'Faixa de tamanho pelo Esforço em horas (PP até 2,2; P até 4,4; M até 8,8; G até 17,6; GG até 35,2; XG até 70,4; acima de XG, quebrar; vazio ou 0, sem esforço), com o Esforço do dia da entrega; só stories da janela de 12 semanas; faixa com menos de 20 itens sem número; nunca por pessoa nem como meta',
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'capacidade',
}

/**
 * Pedido 119 (GV-B3a, prova real da Governança, T2.6): o projeto fica "abaixo do limite" quando as horas acumuladas do projeto inteiro (sem corte inicial,
 * P-GV-E) somam menos de 100 h, e só entra na prova o projeto com horas no mês. A prova é só comparação: não muda o Total nem o Projeto da Governança.
 */
export const LIMITE_PROVA_REAL_SEGUNDOS = 100 * 3600

export const VERSAO_CRITERIO_CAPACIDADE_PROVA_REAL: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-30-capacidade-prova-real-governanca',
  data: '2026-11-30',
  descricao:
    'Prova real da Governança: lista os projetos com horas no mês e marca os que têm menos de 100 h acumuladas no projeto inteiro (sem corte inicial); só comparação, fora de qualquer soma; o Total e o Projeto da Governança não mudam',
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'capacidade',
}

/**
 * Pedido 119 (K916-L1b, E1.246, T2.6): custo médio por faixa de tamanho = horas até a entrega (card e subtarefas, gravado no pedido 119 às 06:33) x valor médio
 * da hora, dividido pelas stories da faixa; esforço em horas (P-K916-1); só stories, janela de 12 semanas, faixa com menos de 20 itens sem número.
 * Data provisória (a do PR): o dono confirma a da release.
 */
export const VERSAO_CRITERIO_CAPACIDADE_FAIXA_CUSTO: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-30-capacidade-faixa-custo',
  data: '2026-11-30',
  descricao:
    'Custo médio por faixa de tamanho: horas do card e das subtarefas até a entrega vezes o valor médio da hora, dividido pelas stories da faixa (esforço em horas); só stories da janela de 12 semanas; faixa com menos de 20 itens sem número; nunca por pessoa nem como meta',
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'capacidade',
}

/** Valor médio da hora (decisão do dono de 2026-11-28 13:33): vigente desde a data da versão; a rota lê o valor da configuração e passa à biblioteca. */
export const VALOR_HORA_PADRAO_REAIS = 140

/**
 * Pedido 123 (RH-CONTAS, B3a, E1.281, T2.6): contas do BusinessMap da mesma linha do RH contam como uma pessoa na aba Capacidade (`juntarContasDaPessoa`).
 * Extra pela soma do dia: provisória até a resposta do dono à P-RHC1. Data provisória (a do PR): o dono confirma a da release.
 */
export const VERSAO_CRITERIO_CAPACIDADE_CONTAS_DA_PESSOA: VersaoCriterioApontamento = {
  id: 'criterio-2026-11-30-capacidade-contas-da-pessoa',
  data: '2026-11-30',
  descricao:
    'Contas do BusinessMap da mesma linha do RH contam como uma pessoa na aba Capacidade: horas somadas no dia; nominal e ausência uma vez só; um nome só; a extra vale pela soma do dia (provisório até a resposta do dono à P-RHC1)',
  afeta: [],
  ocultaNaHomologacao: true,
  familia: 'capacidade',
}

/**
 * Versões da aba Capacidade (pedido 119, P6 a P8, P12, C2 e K-920), à parte do Apontamento: as regras da aba nova não mudam o Apontamento,
 * então `GET /api/apontamento` não as devolve. A rota da Capacidade (L8 e L9) lê esta lista.
 */
export const VERSOES_DA_CAPACIDADE: readonly VersaoCriterioApontamento[] = [
  VERSAO_CRITERIO_CAPACIDADE_LISTA_DO_RH,
  VERSAO_CRITERIO_CAPACIDADE_HORAS_EXTRAS,
  VERSAO_CRITERIO_CAPACIDADE_AUSENCIA,
  VERSAO_CRITERIO_CAPACIDADE_CATEGORIA_FINALIDADE,
  VERSAO_CRITERIO_CAPACIDADE_ADMINISTRATIVO_TIPOS,
  VERSAO_CRITERIO_CAPACIDADE_COBERTURA,
  VERSAO_CRITERIO_PLACAR_LIMIARES,
  VERSAO_CRITERIO_PLACAR_LIMIARES_V2,
  VERSAO_CRITERIO_CAPACIDADE_CUSTO,
  VERSAO_CRITERIO_CAPACIDADE_CUSTO_POR_ENTREGA,
  VERSAO_CRITERIO_CAPACIDADE_PESSOA_EQUIPE,
  VERSAO_CRITERIO_CAPACIDADE_SUSTENTACAO_ACELERATO,
  VERSAO_CRITERIO_CAPACIDADE_GOVERNANCA,
  VERSAO_CRITERIO_CAPACIDADE_CRUZAMENTOS_REGRA_PLACAR,
  VERSAO_CRITERIO_CAPACIDADE_FAIXA,
  VERSAO_CRITERIO_CAPACIDADE_FAIXA_CUSTO,
  VERSAO_CRITERIO_CAPACIDADE_CONTAS_DA_PESSOA,
  VERSAO_CRITERIO_CAPACIDADE_PROVA_REAL,
]

/** Versões do apontamento, à parte das métricas. */
export const VERSOES_DO_APONTAMENTO: readonly VersaoCriterioApontamento[] = [
  VERSAO_CRITERIO_APONTAMENTO_COMPLETO_SO_TEXTO,
  VERSAO_CRITERIO_APONTAMENTO_CAPACIDADE,
  VERSAO_CRITERIO_APONTAMENTO_REGULARIDADE,
]

/**
 * Pedido 118 (E6.72, K-713, decisão do dono P-BD-2 = 1a, 2026-11-26, T2.6): a conversão do S11 em Registro de Problema e as avaliações deixam de partir de
 * todos os chamados fechados do período e passam a olhar só o escopo do cartão (P1, P2 e encerrados por contorno), a mesma base do cabeçalho.
 */
export const VERSAO_CRITERIO_S11_CONVERSAO_SO_NO_ESCOPO: VersaoCriterio = {
  id: 'criterio-2026-11-26-s11-conversao-so-no-escopo',
  data: '2026-11-26',
  descricao:
    'S11 passou a contar as avaliações de Problema e a conversão em Registro de Problema só entre os chamados P1, P2 e encerrados por contorno, os mesmos do cabeçalho; antes contava também chamados de outras prioridades (P3 a P5) que tinham sido avaliados, por isso o número de avaliações era maior que o do cabeçalho; sem publicar com menos de 20 avaliações',
  afeta: ['S11'],
}

/**
 * Pedido 118 (K-711, E6.42): o S12 real passa a publicar a reincidência (extensão dos 90 dias do Acelerato, como o S8); a exceção de SLA segue sem fonte (nula).
 * O número publicado do S12 muda, por isso a mudança é registrada (T2.6). O texto do S8 não muda aqui.
 */
export const VERSAO_CRITERIO_S12_REINCIDENCIA: VersaoCriterio = {
  id: 'criterio-2026-11-26-s12-reincidencia',
  data: '2026-11-26',
  descricao:
    'O S12 passou a publicar a reincidência por sistema, calculada com o dado real do Acelerato nos últimos 90 dias (antes saía sem valor); a exceção de SLA por registro posterior segue sem fonte',
  afeta: ['S12'],
}

/**
 * Pedido 111, decisão do dono Q-18 (2026-11-21 19:47, resposta A), aplicada quando o E6 vai ao mapa real (K-471; pedido 118, E6.70): o replanejamento do E6 conta só a troca
 * de uma data por outra entre versões vizinhas do prazo; o prazo que some e o que volta não contam.
 */
export const VERSAO_CRITERIO_E6_PRAZO_QUE_SOME_E_VOLTA: VersaoCriterio = {
  id: 'criterio-2026-11-26-e6-prazo-que-some-e-volta',
  data: '2026-11-26',
  descricao:
    'E6 passou a contar como replanejamento só a troca de uma data de prazo por outra; o prazo que some e o que volta não contam (antes, qualquer prazo diferente do anterior, inclusive quando sumia ou voltava); o E6 passa a ser calculado com o dado real do BusinessMap, sem publicar com menos de 20 projetos',
  afeta: ['E6'],
}

/**
 * K-758 (pedido 118, decisão do dono de 2026-11-27 10:05, resposta A; substitui a Q-18 do pedido 111): o replanejamento do E6 compara cada prazo com a
 * última data conhecida e ignora o período sem prazo; o prazo que some e volta com outra data conta 1, com a mesma data não conta, e a troca direta conta 1.
 */
export const VERSAO_CRITERIO_E6_REPLANEJAMENTO_ULTIMA_DATA: VersaoCriterio = {
  id: 'criterio-2026-11-27-e6-replanejamento-ultima-data-conhecida',
  data: '2026-11-27',
  descricao:
    'E6 passou a contar o replanejamento comparando o prazo com a última data conhecida, ignorando o período sem prazo: o prazo que some e volta com outra data conta 1 replanejamento (antes não contava), com a mesma data não conta, e a troca direta de uma data por outra segue contando 1',
  afeta: ['E6'],
}

/**
 * Métricas do BusinessMap que NÃO leem a data de entrega (`marcos.entrega`), nem direto nem pelo caminho excluído e ativo. Só entra aqui a métrica que
 * passa no teste de prova pela fonte (entrega.primeira-entrada.test.ts), com amostra não vazia, em duas mudanças: (1) a entrega de cada card entregue
 * deslocada no índice; (2) um card excluído entregue antes ou depois da exclusão. O `afeta` da K-679 é o resto das métricas do BusinessMap. Métrica
 * nova do BusinessMap entra marcada até alguém provar, no teste, que não lê a entrega.
 * `entregueAntesDeExcluir` (businessmap/descartado.ts) lê a entrega ao montar `ativo`/`excluido` do card; por isso toda métrica que filtra por `ativo`
 * (O1, O15, O19, O20, O24, T5, T10, T11, T12 e T15) muda de número quando a entrega cruza a data da exclusão e saiu desta lista na terceira volta do
 * W6-12 (E1.100), passando a ser marcada. O10 (`idadesNaoIniciados` descarta `excluido`) e BLOQUEADOS (`selecionar` só traz `ativo`) também leem a entrega pela
 * marca de excluído, mesmo olhando o card no backlog ou em WIP no instante da medida: `ativo` e `excluido` vêm da entrega vigente de hoje; saíram desta lista
 * na quarta volta do W6-12 (E1.123), provados pelo controle do teste. Fica só o E8, que lê o agregado pronto do coletor. O6 e O8 leem a entrega por
 * `entreguesDe` (o3.ts) e por isso não estão aqui.
 */
export const METRICAS_QUE_NAO_LEEM_A_ENTREGA: readonly MetricaId[] = ['E8']

const METRICAS_QUE_LEEM_A_ENTREGA: MetricaId[] = METRICA_IDS.filter(
  (id) => fonteDaMetrica(id) === 'businessmap' && !METRICAS_QUE_NAO_LEEM_A_ENTREGA.includes(id),
)

/**
 * Pedido 120 (W6-12, K-679, decisão do dono P-K679-1 = 1a, 2026-11-26): a data de entrega do card passa a ser a primeira entrada na entrega, e só muda se o
 * card voltou a trabalho e foi entregue de novo; mover o card entregue para outra coluna de entrega ou para coluna sem papel não re-data (fechamento em lote).
 * Muda toda métrica do BusinessMap que lê o campo (o campo é um só, lido por quase todas; ver METRICAS_QUE_NAO_LEEM_A_ENTREGA). Data do PR (a do merge corrige se escorregar).
 */
export const VERSAO_CRITERIO_ENTREGA_PRIMEIRA_ENTRADA: VersaoCriterio = {
  id: 'criterio-2026-11-28-entrega-primeira-entrada',
  data: '2026-11-28',
  descricao:
    'A data de entrega do card passou a ser a primeira entrada na entrega (antes, a última movimentação do card); só muda se o card voltou a trabalho ou a coluna de fila e foi entregue de novo, e mover o card já entregue para outra coluna não re-data; as entregas por semana e por mês deixam de empilhar o fechamento em lote',
  afeta: METRICAS_QUE_LEEM_A_ENTREGA,
}

/**
 * Pedido 120 (W6-12, K-740, decisão do dono P-118-C = 1a, 2026-11-26): um só projeto concluído em todo o Estratégico, o do E1 (projeto entregue, com a data
 * em que passou a entregue). O E4 e o EI_FL3 passam a usar a mesma lista; o projeto entregue sem início deixa de contar como concluído no E4.
 * Data do PR (a do merge corrige se escorregar).
 */
export const VERSAO_CRITERIO_PROJETO_CONCLUIDO_DO_E1: VersaoCriterio = {
  id: 'criterio-2026-11-28-projeto-concluido-do-e1',
  data: '2026-11-28',
  descricao:
    'O projeto concluído passou a ser um só em todo o Estratégico, o do E1 (entregue e com início, com a data em que o projeto passou a entregue); o E4 e a Espera invisível dos projetos usam a mesma lista, e o projeto entregue sem início deixa de contar como concluído no E4',
  afeta: ['E4', 'EI_FL3'],
}

/**
 * Pedido 118 (K-728, decisão do dono P-S1-2, 2026-11-26): o O4 passa a contar Bug interno, com os mesmos tipos do O3; muda a vazão, a faixa e a mediana.
 * A tendência mensal (concluídos do mês) herda por ORIGEM_DA_TENDENCIA.
 */
export const VERSAO_CRITERIO_O4_BUG_INTERNO: VersaoCriterio = {
  id: 'criterio-2026-11-26-o4-bug-interno',
  data: '2026-11-26',
  descricao:
    'O4 passou a contar o Bug interno entre os itens concluídos, com os mesmos tipos do O3 (antes, só demanda entregável ao solicitante); a vazão semanal, a faixa e a mediana mudam',
  afeta: ['O4'],
}

/**
 * Pedido 118 (K-712, P-S3-2 = 2a, decisão do dono de 2026-11-26): no Acelerato, o sistema marcado "(inativo)" e a versão ativa do
 * mesmo nome passam a somar numa linha só, pelo nome sem o "(inativo)"; muda o S12 (volume e reincidência por sistema) e o O17 (por sistema),
 * e com isso o destaque e o top 10 por sistema.
 */
export const VERSAO_CRITERIO_SISTEMA_INATIVO_JUNTO: VersaoCriterio = {
  id: 'criterio-2026-11-26-sistema-inativo-junto',
  data: '2026-11-26',
  descricao:
    'O sistema marcado "(inativo)" e a versão ativa do mesmo nome passaram a somar numa linha só, pelo nome sem o "(inativo)"; antes eram duas barras; nomes que só diferem por espaço nas pontas também passam a somar juntos; o sistema com mais chamados e o top 10 por sistema podem mudar',
  afeta: ['S12', 'O17'],
}

/**
 * K-731 (pedido 113, decisão do dono P-K668-FL3 = 1a, 2026-11-26): a mesma regra do Apontamento (K-668) vale nos painéis do fluxo. A data é a da implantação (a
 * reprojeção é que muda os números), nunca a da decisão. Na data da mudança todos os projetos já eram do tipo Projeto (Q-3b: 52 da amostra do E1; Q-3c: 461 cards),
 * então nenhum número mudou; a regra vale daqui para a frente.
 */
export const VERSAO_CRITERIO_PROJETO_TIPO_PROJETO_QUADRO_GERENTE: VersaoCriterio = {
  id: 'criterio-2026-11-27-projeto-tipo-projeto-quadro-gerente',
  data: '2026-11-27',
  descricao:
    'Projeto passou a ser só o card do tipo Projeto que está no quadro do Gerente; card de outro tipo nesse quadro não conta como projeto, e o trabalho abaixo dele fica sem projeto. Na data da mudança todos os projetos já eram do tipo Projeto e nenhum número mudou',
  afeta: [
    'E1',
    'E2',
    'E3',
    'E4',
    'E5',
    'E6',
    'E7',
    'E9',
    'EI_FL3',
    'T7',
    'T9',
    'T14',
    'VISAO_GERAL',
  ],
}

/**
 * Pedido 118 (K-755, decisão do dono P-K728-1 = 1a, 2026-11-26): o O11 (previsão de backlog pronto) e o T6 passam a contar o Bug interno na vazão semanal, coerente com o O4 (K-728).
 * O numerador do O11 (`prontos`) já contava todos os tipos; só o denominador (vazão) muda.
 */
export const VERSAO_CRITERIO_VAZAO_COM_BUG_INTERNO: VersaoCriterio = {
  id: 'criterio-2026-11-27-vazao-com-bug-interno',
  data: '2026-11-27',
  descricao:
    'O11 e T6 passaram a contar o Bug interno na vazão semanal, como o O4 (antes, só demanda entregável ao solicitante); a mediana de vazão, as semanas de backlog pronto e as previsões do T6 mudam',
  afeta: ['O11', 'T6'],
}

/**
 * Pedido 115 (K-656, decisão do dono P-115-6 = 2a): as séries mensais passam a cobrir exatamente o período escolhido
 * (`mesesEntre` corta o primeiro e o último mês no período). Lista fechada: as 21 métricas que chamam `mesesEntre` e
 * mudam de número (T11 fica fora: já começa no dia 1 e termina hoje).
 */
export const VERSAO_CRITERIO_MESES_PARCIAIS: VersaoCriterio = {
  id: 'criterio-2026-11-26-meses-parciais',
  data: '2026-11-26',
  descricao:
    'Séries mensais passam a cobrir exatamente o período escolhido: o primeiro mês entra mesmo incompleto e o último termina no fim do período; o total do cartão passa a ser o do período. No O12, acordo descartado com prazo depois do fim do período deixa de contar como vencido. Abre 60 dias de calibração nas métricas afetadas.',
  afeta: [
    'S3',
    'S5',
    'S6',
    'S7',
    'S8',
    'S12',
    'EI_SUST',
    'O7',
    'O9',
    'O10',
    'O11',
    'O12',
    'O13',
    'O15',
    'O16',
    'O18',
    'O24',
    'O25',
    'EI_FL1',
    'EI_FL2',
    'EI_FL3',
  ],
}

/**
 * Pedido 121 (K-757 L4, ADR 0041 item 7): início, fim e motivo do bloqueio do BusinessMap passam a vir da lista `block_times` do card, por base
 * (a leitura troca quando a base tem a carga inicial do coletor `bm-f3/2`). A correção vale para todo o período (U-1 da ADR 0016), com a marca nesta data
 * (a do PR; a do merge corrige se escorregar). A descrição da versão de 2026-11-01 não é editada (histórico).
 */
export const VERSAO_CRITERIO_BLOQUEIO_POR_TEMPOS: VersaoCriterio = {
  id: 'criterio-2026-11-29-bloqueio-por-tempos',
  data: '2026-11-29',
  descricao:
    'Início, fim e motivo do bloqueio passaram a vir do histórico de bloqueios do card no BusinessMap: instantes reais, inclusive bloqueios mais curtos que o intervalo entre coletas (antes, o instante da coleta que viu a mudança)',
  afeta: ['O1', 'O2', 'O5', 'O19', 'BLOQUEADOS', 'T1', 'T2', 'T10', 'T12'],
}

/**
 * K-549 F2 (pedido 121, E1.627): o O26 (passagens de mão por demanda) passa a ser contado por coleta, a partir do histórico de
 * passagens que a base guarda desde o início do histórico (constante única `O26_INICIO_HISTORICO_PASSAGENS_ISO`, em `contratos`), e vale
 * como dado real desde a virada (início + 84 dias). A data do critério NÃO é literal: sai da virada do contrato (`O26_DATA_DADO_REAL`,
 * dd/mm/aaaa) e vira aaaa-mm-dd. O sujeito do texto é a demanda, nunca pessoa. Só o O26 é afetado.
 */
export const DATA_CRITERIO_O26_POR_COLETA: string = O26_DATA_DADO_REAL.split('/')
  .reverse()
  .join('-')

export const VERSAO_CRITERIO_O26_PASSAGENS_POR_COLETA: VersaoCriterio = {
  id: `criterio-${DATA_CRITERIO_O26_POR_COLETA}-o26-passagens-por-coleta`,
  data: DATA_CRITERIO_O26_POR_COLETA,
  descricao:
    'O26 passa a contar as passagens de mão de cada demanda por coleta, a partir do histórico guardado na base desde o início do histórico de passagens; a métrica vale como dado real desde a virada, 12 semanas depois do início do histórico',
  afeta: ['O26'],
}

/** Versões de critério que pertencem à biblioteca (constantes únicas); somam-se às da base, sem repetir id. */
export const VERSOES_DA_BIBLIOTECA: readonly VersaoCriterio[] = [
  VERSAO_CRITERIO_PARADOS_V1,
  VERSAO_CRITERIO_DESCARTE_NATIVO,
  VERSAO_CRITERIO_EXCLUIDO_ENTREGUE,
  VERSAO_CRITERIO_O19_PCT_DIAS,
  VERSAO_CRITERIO_O20_DESTAQUE_V2,
  VERSAO_CRITERIO_T10_FORNECEDOR_NORMALIZADO,
  VERSAO_CRITERIO_T10_TEMPO_TOTAL_FORNECEDOR,
  VERSAO_CRITERIO_T10_MOTIVOS_FORNECEDOR,
  VERSAO_CRITERIO_E7_SEM_REAIS,
  VERSAO_CRITERIO_BLOQUEIO_SEM_DADO_REAL,
  VERSAO_CRITERIO_BLOQUEIO_COM_DADO_REAL,
  VERSAO_CRITERIO_MOTIVOS_BLOQUEIO_BM,
  VERSAO_CRITERIO_TENDENCIA_FLUXO_DADO_REAL,
  VERSAO_CRITERIO_TENDENCIA_SUST_DADO_REAL,
  VERSAO_CRITERIO_O17_POR_SISTEMA_DADO_REAL,
  VERSAO_CRITERIO_O8_TEMPO_REAL,
  VERSAO_CRITERIO_S12_VOLUME_REAL,
  VERSAO_CRITERIO_O12_PRAZO_DO_CARD,
  VERSAO_CRITERIO_S1_S9_ESPERAS_PENDENCIA,
  VERSAO_CRITERIO_S1_DADO_REAL,
  VERSAO_CRITERIO_O15_FASE_DADO_REAL,
  VERSAO_CRITERIO_O15_ETAPA_COLUNA,
  VERSAO_CRITERIO_AJUSTE_PRIORIDADE_DADO_REAL,
  VERSAO_CRITERIO_MOTIVOS_PROC_DADO_REAL,
  VERSAO_CRITERIO_O18_VINCULOS,
  VERSAO_CRITERIO_O18_ATIVO_E_PAI,
  VERSAO_CRITERIO_T9_ESCOPO_CRIADO_EM,
  VERSAO_CRITERIO_T11_DADO_REAL,
  VERSAO_CRITERIO_O12_RESPONSABILIDADE_DADO_REAL,
  VERSAO_CRITERIO_O27_CAUSA_RAIZ_BUG,
  VERSAO_CRITERIO_HABILITADOR_T3,
  VERSAO_CRITERIO_TIPOS_NOME_REAL,
  VERSAO_CRITERIO_T8_DADO_REAL,
  VERSAO_CRITERIO_T15_TAMANHO_SPRINT,
  VERSAO_CRITERIO_O22_PRIMEIRO_TOQUE,
  VERSAO_CRITERIO_T7_DADO_REAL,
  VERSAO_CRITERIO_E5_DADO_REAL,
  VERSAO_CRITERIO_E1_E9_SEGMENTO_UNICO,
  VERSAO_CRITERIO_T12_RETORNO_ANTES_DO_COMPROMISSO,
  VERSAO_CRITERIO_T12_DADO_REAL,
  VERSAO_CRITERIO_E4_NATUREZA_PELAS_FATIAS_T3,
  VERSAO_CRITERIO_E6_COMPROMISSO_COLUNA_COMPROMETIDO,
  VERSAO_CRITERIO_E6_PRAZO_QUE_SOME_E_VOLTA,
  VERSAO_CRITERIO_E6_REPLANEJAMENTO_ULTIMA_DATA,
  VERSAO_CRITERIO_T13_VINCULO_ANTERIOR_CONTA,
  VERSAO_CRITERIO_TRES_RELOGIOS,
  VERSAO_CRITERIO_O1_LIMITE_DE_TODOS_OS_TIMES,
  VERSAO_CRITERIO_T7_SEM_PROJETO_NAO_CONTA,
  VERSAO_CRITERIO_O21_ENTREGA_PARA_ENTREGA,
  VERSAO_CRITERIO_T4_SITUACAO_DA_FILA,
  VERSAO_CRITERIO_T4_MINIMO_DE_ITENS,
  VERSAO_CRITERIO_O7_MESES_MOSTRADOS,
  VERSAO_CRITERIO_S11_CONVERSAO_SO_NO_ESCOPO,
  VERSAO_CRITERIO_S12_REINCIDENCIA,
  VERSAO_CRITERIO_E5_PORTFOLIO,
  VERSAO_CRITERIO_FRENTE_SEM_EQUIPE,
  VERSAO_CRITERIO_O4_BUG_INTERNO,
  VERSAO_CRITERIO_VAZAO_COM_BUG_INTERNO,
  VERSAO_CRITERIO_SISTEMA_INATIVO_JUNTO,
  VERSAO_CRITERIO_E7_NATUREZA_PELAS_FATIAS_T3,
  VERSAO_CRITERIO_PROJETO_TIPO_PROJETO_QUADRO_GERENTE,
  VERSAO_CRITERIO_MESES_PARCIAIS,
  VERSAO_CRITERIO_ENTREGA_PRIMEIRA_ENTRADA,
  VERSAO_CRITERIO_PROJETO_CONCLUIDO_DO_E1,
  VERSAO_CRITERIO_BM_FORA_DO_RECORTE,
  VERSAO_CRITERIO_BLOQUEIO_POR_TEMPOS,
  VERSAO_CRITERIO_O26_PASSAGENS_POR_COLETA,
]

/**
 * P-077-3: a tendência herda as marcações de critério das métricas de origem (tabela única; ADR 0019: O3/O4 no fluxo,
 * S2/S3 na sustentação). Métrica fora da tabela só vale por si.
 */
export const ORIGEM_DA_TENDENCIA: Readonly<Partial<Record<MetricaId, readonly MetricaId[]>>> = {
  TENDENCIA_FLUXO: ['O3', 'O4'],
  TENDENCIA_SUST: ['S2', 'S3'],
}

/**
 * Marco zero da T2.6 (P-110-29 = A): versões de critério com data anterior a este dia (mudanças feitas durante o
 * desenvolvimento) não geram marcação nos gráficos, nem na série nem na janela de percentis. O registro delas
 * permanece intacto (VersaoCriterio, ref_versao_criterio; nunca sobrescrever histórico) e segue aparecendo onde a
 * lista de versões é mostrada. Versões com data igual ou posterior ao marco marcam normalmente, salvo a exceção nominal
 * abaixo: a T15 (P-110-33, opção a da E2.252) e o O22 com dado real (carga do passado preenche a janela inteira com o critério novo) nasceram no dia do marco e fazem parte do marco zero, sem marcação.
 */
export const MARCO_ZERO_CRITERIO = '2026-11-19'

/**
 * Versões de critério que fazem parte do marco zero mesmo com data igual ao marco: não marcam (P-110-33). Lista nominal,
 * no padrão da NASCIDAS_DEPOIS_DO_DESCARTE_NATIVO; as demais versões seguem a regra de data (>= marco).
 */
export const VERSOES_DO_MARCO_ZERO: readonly string[] = [
  'criterio-2026-11-19-t15-tamanho-sprint',
  'criterio-2026-11-19-o22-primeira-atualizacao-com-autor',
]

/**
 * Mudanças de critério de cálculo (T2.6). A lista vive na configuração da base; aqui só se
 * decide quais cruzam um período. Percentil tipo 7 e janela de 12 semanas são o critério v1.
 */
export function marcacoesNoPeriodo(
  metrica: MetricaId,
  periodo: Intervalo,
  versoes: readonly VersaoCriterio[],
  marco: string = MARCO_ZERO_CRITERIO,
): MarcacaoCriterio[] {
  const a = diaDeIso(periodo.inicio)
  const b = diaDeIso(periodo.fim)
  const todas = [
    ...versoes,
    ...VERSOES_DA_BIBLIOTECA.filter((l) => !versoes.some((v) => v.id === l.id)),
  ]
  const alvos: readonly MetricaId[] = [metrica, ...(ORIGEM_DA_TENDENCIA[metrica] ?? [])]
  return todas
    .filter((v) => v.afeta.some((m) => alvos.includes(m)))
    .filter((v) => v.data.slice(0, 10) >= marco)
    .filter((v) => !VERSOES_DO_MARCO_ZERO.includes(v.id))
    .filter((v) => {
      const d = diaDeIso(v.data)
      return d > a && d <= b
    })
    .map(({ id, data, descricao }) => ({ id, data, descricao }))
    .sort((x, y) => x.data.localeCompare(y.data))
}

export function criteriosDe(
  metrica: MetricaId,
  serie: Intervalo,
  janela: Intervalo,
  versoes: readonly VersaoCriterio[],
  marco: string = MARCO_ZERO_CRITERIO,
) {
  return {
    serie: marcacoesNoPeriodo(metrica, serie, versoes, marco),
    janela: marcacoesNoPeriodo(metrica, janela, versoes, marco),
  }
}
