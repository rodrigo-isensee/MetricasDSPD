/**
 * Origem de cada métrica (ADR 0030): `real` = dado da base alimentada pela coleta (BusinessMap no fluxo, Acelerato na
 * sustentação); `sem-dado` = a métrica ainda não tem dado real e o painel mostra o estado "sem dado real" com o motivo.
 * Cada métrica vem inteira de UMA origem; nunca se misturam. Fonte única do estado por cartão, da contagem do cabeçalho e do Exportar.
 */
import { z } from 'zod'
import type { MetricaId } from './comum'

export type OrigemDaMetrica = 'real' | 'sem-dado'

/** Métricas com dado real: o painel operacional com dado no quadro (H-13: as 11 do FL1 e a Espera invisível do FL1) e a sustentação carregada do Acelerato. */
export const METRICAS_ORIGEM_REAL: ReadonlySet<MetricaId> = new Set<MetricaId>([
  'O1',
  'O2',
  'O3',
  'O4',
  'O5',
  'O6',
  'O7',
  // Pedido 099 (A4, Q-099-4): o O8 publica o tempo em execução real (o mesmo do O3); a divisão por tamanho segue sem dado real até o campo do WS1.
  'O8',
  'O9',
  'O10',
  'O11',
  'O13',
  'O19',
  // Pedido 099 (lote A2, E3.222): o O20 Fluxo cumulativo lê a varredura da vida dos cards da base real (Q-RO-1: avanço 24289, retorno 602); a frio custa ~110 a 140 ms em processo na escala 3 do mock (A1 do ADR 0003).
  'O20',
  // Pedido 099 (lote A3, E3.43): o O25 Descarte lê o descarte nativo (`motivo_descarte`, `arquivado_em`, `excluido_em`) já na base (Q-RO-2).
  'O25',
  // Pedido 105 (E7.100, decisões do dono de 2026-11-16: campo de urgência do BM, "leitura 2", P-1): o O24 usa a fila da prioridade Média (campo `priority` do BusinessMap) no lugar da classe Padrão; card sem prioridade fica fora da fila e contado à parte, nunca Média por omissão.
  'O24',
  // Pedido 105 (O22, B8; E2.355; P2 = A do dono): o O22 lê o primeiro toque projetado em `dim_card`; o que ficou fora da conta (leitura incompleta, autor ainda não disponível) vai contado em `foraDoCalculo`.
  'O22',
  // Pedido 105 (E7.100, decisões do dono de 2026-11-16, P-7: "liga já"): T1, T2, T4 e T6 separam pela prioridade nativa do BusinessMap (Crítica, Alta, Média, Baixa); as quatro passam de 20 entregues em 12 semanas (consulta pri-d). Card sem prioridade fica fora e contado (P-3); abaixo de 20 por nível = insuficiente, nunca somado a outro; T4 nunca agregado.
  // T2: o SLE segue "não definido" até o dono aprovar os prazos propostos (D-T2); os 60 dias de dado limpo recomeçam na troca (P-5).
  'T1',
  'T2',
  'T4',
  'T6',
  // Pedido 105 (E7.496, T3 = A do dono, 2026-11-17): o T3 lê `dim_card.tipo` do BusinessMap (quatro fatias pelo tipo: Produto, Habilitador, Correção em produção, Saúde técnica e de processo); sem acordado, desvio nem selo de meta; fatia abaixo de 20 mostra só a contagem. Versão de critério `criterio-2026-11-17-habilitador-t3`.
  'T3',
  // Pedido 113 (E18.138, decisão 44b do dono): o T12 lê a base real; sem o campo Gerência (41) carregado, todas as demandas ficam na linha "Área não informada" (com a nota `t12-area-nao-informada-todas`; com área em parte delas, `t12-area-nao-informada-parte`); a separação por área aparece quando o campo carregar, sem mudar o código. Versão de critério `criterio-2026-11-25-t12-dado-real`.
  'T12',
  // Pedido 099 (lote C8, E3.237): O16 real pelos bugs (`ref_tipo_card`) e transições; o bug sem severidade aparece como "Sem severidade" até o `bm:ref-sync` com a reprojeção do C8a.
  'O16',
  // Pedido 099 (lote A1, E3.219): o O21 Fluxo reverso lê a `direcao` (avanço, retorno) das transições já na base (Q-RO-1) e o ciclo do O3.
  'O21',
  // Pedido 105 (E7.4, O18 = c): entregas com e sem bug pelos vínculos do BusinessMap (pai e filho ou relacionado) projetados em `dim_card.origem_bug`.
  'O18',
  'EI_FL1',
  // Pedido 105 (E7.68, D-T9 "T9 A", decisão do dono de 2026-11-16): o T9 lê o avanço pelas frentes filhas (concluídas ÷ total) e as adicionadas pela regra
  // do `criado_em` da frente depois do `iniciado_em` do projeto, derivada na leitura (a base não guarda o instante do vínculo: a frente criada antes e
  // ligada depois conta como original, e a nota do cartão diz isso); projeto sem início fica fora, contado. Só 13 projetos ativos têm frente filha:
  // o T9 não publica estatística agregada (só "k de n"), e o por projeto segue a regra do briefing (censo).
  'T9',
  // Pedido 105 (E7.64, D-T11 "A" do dono, 2026-11-16): o T11 lê `dim_card` (criado_em; story que não é Bug interno, a chegada do T4 e do O7; arquivados entram;
  // excluídos e subtarefas ficam fora; sem pessoa nem `equipeResponsavel`); a base real tem 25 meses sem buraco (consulta tat-i). Abaixo de 20 demandas não publica.
  'T11',
  // Pedido 105 (E7.499, D-T8 "A" do dono, 2026-11-17): o T8 lê a janela da sprint pelas datas de execução do card Sprint (primeiro início a primeira conclusão; teto de
  // 30 dias úteis; sem as duas datas = "sem datas", fora da conta e contada) e o vínculo dos filhos com a Sprint (`fato_sprint_filho`). Só BusinessMap; abaixo de 20 sprints não publica.
  'T8',
  // Pedido 105 (E7.504): o T15 (tamanho das sprints) usa a mesma janela do T8 (`dim_sprint`); só BusinessMap, abaixo de 20 sprints só a contagem.
  'T15',
  // Pedido 060 (Q2, decisão do dono de 2026-11-02): a pesquisa de percepção (mostra `sem-pesquisa` enquanto não houver carga).
  // Pedido 075 (lote 6b, K-204): BLOQUEADOS, O5 e O19 voltam ao mapa real com a coleta gravando `fato_bloqueio`. T12 segue fora (P-075-12, "B").
  'BLOQUEADOS',
  // Pedido 105 (E7.77, decisão do dono de 2026-11-16, opção A): o T10 publica o tempo total dos bloqueios encerrados com o motivo "Aguardando fornecedor", sem separar por fornecedor (o nome fica no texto livre, fora da base). Substitui a P-075-11 "B".
  'T10',
  // Pedido 110 (P-110-47, E2.299): O14 real; campo ligado na coleta (critério 105 já o afeta). Abaixo de 20 não publica; campo vazio sai contado (`semCampo`).
  'O14',
  'PV1',
  // Sustentação (E2.115 e E2.117, plano 056 §3): as que o plano calcula só com o dado do Acelerato já carregado (S2, S3, S4, S8, S10). S12 entrou no pedido 099 (D9) só com o volume.
  'S2',
  'S3',
  'S4',
  'S8',
  'S10',
  // Pedido 099 (E3.20, B' da Q-099-7): o O17 publica por sistema (categoria_sistema) com dado real; a causa raiz segue sem dado real.
  'O17',
  // Pedido 099 (D4, Q-099-5b = A): S1 real com o primeiro atendimento = primeiro comentário (com a nota de resposta automática) e a restauração por `data_pronto`.
  // Portão (ADR 0026 P3, ADR 0030 D4): o merge espera as consultas Q-RO-11 e Q-RO-12 e o `ac:ref-sync` dos alvos (sem `ref_alvo_prioridade` a API responde 503).
  'S1',
  // Pedido 099 (D9): S12 real só com o volume por sistema; reincidência e exceção de SLA por registro posterior saem sem fonte (nulas, com nota).
  'S12',
  // Pedido 105 (E7.243, P-EI-1 B, P-EI-2 A, P-EI-3): EI_SUST pelo tempo por etapa e o de-para D5a; versão de critério `105:EI_SUST`.
  'EI_SUST',
  // Pedido 099 (O12, E3.223): acordos e vencidos pelo prazo nativo do card; a parte de responsabilidade do atraso sai nula com o motivo (`RESPONSABILIDADE_ATRASO_COM_FONTE`).
  'O12',
  // Pedido 105 (E7.5): O15 real pela coluna do card da demanda na abertura do bug (`dim_card.fase_deteccao`, tabela `fase_deteccao_coluna` aprovada pelo dono); só entram os bugs com pai na base, com a nota de quantos ficaram fora.
  'O15',
  // Pedido 099 (D5a): S9 real pelas esperas decididas (Solicitante, Suporte Terceiros, Fornecedor, Janela de Mudança; Pendente como não classificado); a previsão de retorno segue sem data na base (n = 0, insuficiente).
  'S9',
  // Pedido 105 (D2, P1 a P3 do dono): S5, S6 e S7 reais só para os cinco fluxos do PROC (chamados fora deles ficam de fora, com a contagem); motivo sem par vira "Outro".
  'S5',
  'S6',
  'S7',
  // Pedido 105 (D6a, Decisão 18b do pedido 099): S11 real pela regra do fluxo do chamado (campo nativo no PROC, etapa "Causa Raiz" nos fluxos
  // antigo e intermediário); chamado sem fluxo fica de fora, contado; a conversão em Registro de Problema sai nula com o motivo.
  'S11',
  // Pedido 077 (L5, K-211): a tendência do fluxo lê só o BusinessMap real.
  'TENDENCIA_FLUXO',
  // Pedido 077 (L7, K-211): a tendência da sustentação lê só o Acelerato real.
  'TENDENCIA_SUST',
  // Pedido 110 (plano 110-plano-taticas-estrategicas, L1, decisão D-T7): o T7 Fluxo de frentes e o EI_FL2 leem só a base real (frentes do BusinessMap; nenhum cálculo muda); abaixo de 20 frentes não publica estatística. Versão de critério `criterio-2026-11-20-t7-dado-real`.
  'T7',
  'EI_FL2',
  // Pedido 110 (plano 110-plano-taticas-estrategicas, L2): a Previsão de término (E5) lê só a base real (a frente adicionada após o início segue a regra do K-376; nenhum cálculo muda). Versão de critério `criterio-2026-11-20-e5-dado-real`.
  'E5',
  // Pedido 110 (plano 110-plano-taticas-estrategicas, L3, Q-5): E1, E9 e EI_FL3 leem só a base real, com segmento único (todos os projetos, sem separar Iniciativa e Melhoria). Versão de critério `criterio-2026-11-20-e1-e9-segmento-unico`.
  'E1',
  'E9',
  'EI_FL3',
  // Pedido 111 (K-494, E4.64; plano T e E, L5): o E4 lê só a base real; manter e evoluir vêm das fatias do T3 das entregas filhas (Evoluir = Produto e Habilitador; Q-13, Q-13b), o projeto aparece nas duas naturezas na proporção das filhas entregues e o sem entrega concluída sai numa contagem à parte. Estava fora do mapa desde a L5 até o front mostrar o n fracionário e a contagem à parte. Nenhum cálculo muda.
  'E4',
  // Pedido 112 (K-471, pedido 118 E6.70): o E6 Datas do portfólio lê a base real (prazo do projeto na versão vigente na entrada da coluna Comprometido; 29 colunas Comprometido com papel compromisso em 7 quadros; a coluna 3098 do quadro 79 não muda cálculo, workflow 323 fora pela H-22). Versão de critério `criterio-2026-11-26-e6-prazo-que-some-e-volta` (Q-18). Abaixo de 20 projetos não publica.
  'E6',
  // Pedido 110 (E2.321, P-110-52): a Visão geral usa o dado real; só compõe as partes de métricas reais (O/T/S e as esperas FL1 e SUST), e o Estratégico, FL2 e FL3 saem sem dado com o motivo.
  'VISAO_GERAL',
  // Pedido 113 (E18.45, O27): o O27 lê a base real (campo Causa Raiz dos bugs do BusinessMap); de 1 a 19 bugs com causa sai a amostra pequena (ADR 0039).
  'O27',
])

/**
 * @deprecated Sem uso. Fica só para não retirar um export do contrato 0.5.0 já publicado; sai na próxima versão que já quebrar o contrato.
 */
export const MOTIVO_AGUARDANDO_CAMPO = 'aguardando campo no quadro'

/**
 * Pedido 105 (K-372, decisão do dono de 16/11): motivo definitivo da parte por causa raiz do O17. O campo "Causa raiz" do fluxo de
 * Problemas do Acelerato é texto livre, que nunca entra na base (ADR 0020); a causa raiz de incidente não é contada.
 */
export const MOTIVO_O17_CAUSA_RAIZ_SEM_DADO_REAL =
  'A causa raiz do incidente é registrada em texto livre no Acelerato e por isso não é contada.'

/** Pedido 105 (E7.214): dia em que a contagem da responsabilidade do atraso começa (campo 51 do BusinessMap, 2026-11-16), exibido como 16/11/2026. */
export const O12_INICIO_RESPONSABILIDADE = '16/11/2026'
/**
 * Pedido 105 (E7.214): motivo da parte de responsabilidade do O12 enquanto nenhum card vencido tem o campo 51 preenchido (0 cards hoje). Frase em minúsculas
 * sem ponto final, completada pelo componente. Sem preenchimento a parte não é publicada: nunca 0 nem meta avaliada.
 */
export const MOTIVO_O12_RESPONSABILIDADE_SEM_DADO_REAL = `aguardando o preenchimento do campo "Responsabilidade do Atraso" nos cards vencidos; a contagem começa em ${O12_INICIO_RESPONSABILIDADE}`
/**
 * Pedido 105 (E7.214): ligado, o campo "Responsabilidade do Atraso" (51, dropdown) é coletado pelo `value_id` em `responsabilidade_atraso`, e o O12 publica
 * `porResponsabilidade` e `vencidosCausaInterna` assim que algum card vencido vem classificado; até lá segue `null` com o motivo e
 * `statusMeta = 'sem-referencia'` (nunca 0). Versão de critério `afeta = ['O12', 'VISAO_GERAL']`.
 */
export const RESPONSABILIDADE_ATRASO_COM_FONTE = true
/**
 * Pedido 099 (A4, Q-099-4) e 105 (E7.102): motivo da divisão do O8 por tamanho. O tempo em execução é real (pelas transições); o tamanho vem do
 * `size` nativo do card pela régua de cada time (seis faixas); enquanto a régua aprovada não estiver carregada, nenhum card tem tamanho e a
 * divisão sai sem dado real. Com algum card com tamanho o motivo é nulo (plano de tamanho, seção 4). Texto provisório, revisado pela UX.
 */
export const MOTIVO_O8_POR_TAMANHO_SEM_DADO_REAL =
  'aguardando a régua de tamanho aprovada: nenhum card tem tamanho pela régua do time'

/**
 * Pedido 105 (D6a): motivo da conversão do S11 em Registro de Problema. Desde o E7.101 a conversão sai do campo "Avaliação de Problema" e o
 * serviço não usa mais este motivo (resta para o resultado antigo com `conversao` nula; a conversão nunca é publicada como 0). Texto provisório, revisado pela UX. Frase completa (maiúscula e ponto final), exibida como está pelo componente.
 */
export const MOTIVO_S11_CONVERSAO_SEM_DADO_REAL =
  'Aguardando o vínculo do chamado com o Registro de Problema.'
/** Pedido 099 (L18, E3.298): motivo do S1 sem `ref_alvo_prioridade` carregada; nenhum prazo é presumido. */
export const MOTIVO_ALVOS_NAO_CARREGADOS =
  'alvos de prazo por prioridade não carregados (ref_alvo_prioridade); o dono roda o ac:ref-sync'
/**
 * Pedido 105 (D2, P1 = B): S5, S6 e S7 valem só para os cinco fluxos do PROC, lista versionada em `acelerato-dominio.json` (campo `fluxo_proc`) e
 * carregada pelo `ac:ref-sync`. Sem a lista na base nada é presumido: o estado é "sem dado real" com este motivo.
 */
export const MOTIVO_FLUXOS_PROC_NAO_CARREGADOS =
  'fluxos do PROC não carregados (ref_dominio, campo fluxo_proc); o dono roda o ac:ref-sync'
/**
 * Pedido 105 (E7.238, S1 B do dono): o S1 mede só a escala P1 a P5 da matriz e precisa saber a escala de cada chamado (`dim_chamado.escala_p`, migração 0040).
 * Chamado com prioridade e sem a coluna preenchida = reprojeção ainda não rodada: nada é presumido e o estado é "sem dado real" com este motivo.
 */
export const MOTIVO_ESCALA_NAO_PROJETADA =
  'escala da prioridade dos chamados não projetada (dim_chamado.escala_p); o dono roda o ac:reprojetar-escala'
export const MOTIVO_CALCULO_NAO_DEFINIDO = 'cálculo ainda não definido para o Acelerato'
/** Pedido 065: interruptor da publicação real dos bloqueios; ligado no pedido 075 (lote 6b) depois da prova de `fato_bloqueio` com linhas reais. */
export const BLOQUEIOS_COM_DADO_REAL = true
/**
 * Pedido 069, L9-a (K-220): interruptor que vira `true`, com versão de critério `afeta = ['S3', 'S7']`, quando
 * `prioridade_ajustada_manualmente` vier da fonte (L9-c). Falso: o S3 publica `ajustesManuais: null`. Ligado no pedido 105 (D2): o campo
 * "Prioridade ajustada manualmente?" já está projetado em `dim_chamado`; só "Sim" conta (a coleta não separa "Não" de campo vazio: nota do S7).
 */
export const AJUSTE_PRIORIDADE_COM_FONTE = true

/**
 * Pedido 118, K-816 (dono, 2026-11-27 17:26, K-804 = a): o SLE do T2 (só BusinessMap) publicado em 2026-11-17 vale como provisório, antes dos 60 dias
 * de dados limpos, e recalcula em janeiro de 2027. O contrato leva a data (ISO) e o mês; o front escreve a frase. `null` quando o recálculo entrar:
 * o teste de `server/tests/sle-businessmap.test.ts` fica vermelho enquanto a linha nova do arquivo e a constante não concordarem. Acelerato fora.
 */
export const SLE_BM_PROVISORIO: {
  readonly publicadoEm: string
  readonly recalcularEm: string
} | null = {
  publicadoEm: '2026-11-17',
  recalcularEm: '2027-01',
}

/**
 * K-549 F1e (D-1): constante ÚNICA do início do histórico de passagens de mão das demandas na base, como instante ISO com fuso.
 * A virada, o motivo e as datas exibidas saem dela; nenhum outro lugar repete a data.
 */
export const O26_INICIO_HISTORICO_PASSAGENS_ISO = '2026-11-09T00:00:00-03:00'
/** K-549 F1e: a janela da métrica, 12 semanas (84 dias). */
export const O26_JANELA_DIAS = 84

const MS_POR_DIA = 86_400_000

/** Instante da virada do O26: início do histórico + 84 dias (2027-02-01T00:00:00-03:00), em milissegundos. */
export function o26ViradaMs(): number {
  return Date.parse(O26_INICIO_HISTORICO_PASSAGENS_ISO) + O26_JANELA_DIAS * MS_POR_DIA
}

/** Virada como instante ISO em UTC (2027-02-01T03:00:00.000Z). */
export const O26_VIRADA_ISO = new Date(o26ViradaMs()).toISOString()

/** Data pura (aaaa-mm-dd) vale a meia-noite no fuso da constante; texto com hora e fuso passa como está. */
function comFuso(texto: string): string {
  const fuso = /([+-]\d{2}:\d{2})$/.exec(O26_INICIO_HISTORICO_PASSAGENS_ISO)?.[1] ?? 'Z'
  return /^\d{4}-\d{2}-\d{2}$/.test(texto) ? `${texto}T00:00:00${fuso}` : texto
}

/** dd/mm/aaaa do dia local (no fuso da constante) de um instante. Sem Intl: o fuso fixo vem do próprio texto ISO. */
function diaLocal(ms: number): string {
  const m = /([+-])(\d{2}):(\d{2})$/.exec(O26_INICIO_HISTORICO_PASSAGENS_ISO)
  const deslocamento = m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) : 0
  const d = new Date(ms + deslocamento * 60_000)
  const dd = String(d.getUTCDate()).padStart(2, '0')
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
  return `${dd}/${mm}/${d.getUTCFullYear()}`
}

/** Pedido 105 (E7.55): início do histórico de passagens de mão das demandas na base, exibido como 09/11/2026 (derivado da constante ISO). */
export const O26_INICIO_HISTORICO_PASSAGENS = diaLocal(
  Date.parse(O26_INICIO_HISTORICO_PASSAGENS_ISO),
)
/** Pedido 105 (E7.55): início do histórico mais 12 semanas, a janela da métrica, exibido como 01/02/2027 (derivado da constante ISO). */
export const O26_DATA_DADO_REAL = diaLocal(o26ViradaMs())
/**
 * Pedido 105 (E7.55, decisão 2 do dono de 16/11): o O26 (passagens de mão) segue sem dado real até juntar 12 semanas de histórico de
 * passagens das demandas. Texto revisado pela UX; K-773: a demanda é o sujeito da frase, sem gente (regra inviolável). Frase completa (maiúscula e ponto final), exibida como está pelo componente.
 */
export const MOTIVO_O26_HISTORICO_PASSAGENS = `A base guarda as passagens de mão das demandas desde ${O26_INICIO_HISTORICO_PASSAGENS}; a métrica precisa de 12 semanas de histórico e passa a ter dado real a partir de ${O26_DATA_DADO_REAL}.`
/** K-773: nome antigo (falava em responsável), mantido como alias do mesmo texto até o front trocar para o nome novo. */
export const MOTIVO_O26_HISTORICO_RESPONSAVEIS = MOTIVO_O26_HISTORICO_PASSAGENS

/**
 * Pedido 113 (E18.45): o O27 entrou no mapa real e a constante deixou de ser usada pelo mapa de motivos; fica exportada (o front a conhece).
 * Pedido 105 (E7.218, O27): o O27 só entra no mapa real depois da carga real do campo Causa Raiz (bm:ref-sync, recoleta completa dos bugs e
 * bm:projetar); até lá, publicar seria uma coluna inteira de "não informada". Frase em minúsculas sem ponto final.
 */
export const MOTIVO_O27_AGUARDANDO_CARGA =
  'aguardando a carga do campo Causa Raiz dos bugs do BusinessMap'

/**
 * K-545 (decisão 2): o O22 só publica número depois da carga do passado do primeiro toque (carga_toque do tipo carga, com sucesso e sem
 * pendentes); antes disso, 0 tocados seria número que não descreve a base real (ADR 0030). Frase em minúsculas sem ponto final; texto provisório, a UX revisa.
 */
export const MOTIVO_O22_AGUARDANDO_CARGA =
  'aguardando a carga do histórico do primeiro toque dos cards'

/**
 * Fictícias com motivo. FL1: campo ainda por criar na WS1 (H-13); O23 segue mock até a F6b, sem motivo próprio; o O26 tem o seu (E7.55).
 * Sustentação: a EI_SUST saiu no pedido 105 (E7.243). S5, S6 e S7 (D2) e S11 (D6a) saíram no pedido 105.
 */
export const MOTIVO_ORIGEM_MOCK: Partial<Record<MetricaId, string>> = {
  O26: MOTIVO_O26_HISTORICO_PASSAGENS,
}

/** Motivo genérico da métrica fora do mapa real que não tem motivo próprio (O23, O24, FL2, FL3, Visão geral e a tendência da sustentação). */
export const MOTIVO_FONTE_REAL_NAO_DEFINIDA = 'fonte real ainda não definida'

/**
 * Pedido 060 (P3): estado da métrica fora do mapa real. A API não calcula nada para ela: responde 200 com este corpo, sem número, sem
 * percentil, sem histograma, só o motivo em texto. `estado` é o discriminante (nenhum DTO de resultado tem esse campo).
 */
export const ESTADO_SEM_DADO_REAL = 'sem-dado-real' as const
export const semDadoRealSchema = z
  .object({
    estado: z.literal(ESTADO_SEM_DADO_REAL),
    metrica: z.string(),
    motivo: z.string().min(1),
  })
  .strict()
  .meta({ id: 'SemDadoReal' })
export type SemDadoReal = z.infer<typeof semDadoRealSchema>

/**
 * `corte` (K-549 F1e, opcional): instante de referência (data ou ISO). Só o O26 o usa: com corte na virada (início + 84 dias) ou depois dela, é `real`;
 * antes, `sem-dado`. Sem corte, o O26 segue `sem-dado` (comportamento anterior).
 */
export function origemDaMetrica(id: MetricaId, corte?: Date | string): OrigemDaMetrica {
  if (id === 'O26' && corte !== undefined) {
    const ms = corte instanceof Date ? corte.getTime() : Date.parse(comFuso(corte))
    return Number.isFinite(ms) && ms >= o26ViradaMs() ? 'real' : 'sem-dado'
  }
  return METRICAS_ORIGEM_REAL.has(id) ? 'real' : 'sem-dado'
}

/** Motivo da falta de dado real, quando o mapa guarda um; null para métrica real ou sem motivo registrado. */
export function motivoDaOrigemSemDado(id: MetricaId): string | null {
  return origemDaMetrica(id) === 'sem-dado' ? (MOTIVO_ORIGEM_MOCK[id] ?? null) : null
}

/** Motivo do estado "sem dado real": o do mapa, ou o genérico. Nunca vazio. */
export function motivoSemDadoReal(id: MetricaId): string {
  return motivoDaOrigemSemDado(id) ?? MOTIVO_FONTE_REAL_NAO_DEFINIDA
}

/** Corpo da resposta "sem dado real" da métrica `id` (pedido 060, P3). */
export function corpoSemDadoReal(id: MetricaId): SemDadoReal {
  return {
    estado: ESTADO_SEM_DADO_REAL,
    metrica: id,
    motivo: motivoSemDadoReal(id),
  }
}

/** K-754: texto do cartão do O1 quando a fonte de horas veio vazia (`semFonteHoras`). Vive só aqui. */
export const TEXTO_HORAS_SEM_FONTE =
  'Sem informação do limite: as horas ainda não chegaram, então o número de pessoas do time é desconhecido.'

/** Notas que o cartão mostra por indicação do contrato (H-15 e H-24). Os textos vivem só aqui. */
export const TEXTO_NOTA_CARTAO = {
  'sem-classe':
    'Cartões sem prioridade ficam fora da separação por prioridade e são contados à parte.',
  'sle-nao-definido': 'SLE não definido.',
} as const
export type NotaCartaoId = keyof typeof TEXTO_NOTA_CARTAO
export const NOTA_CARTAO_IDS = [
  'sem-classe',
  'sle-nao-definido',
] as const satisfies readonly NotaCartaoId[]
export const notaCartaoIdSchema = z.enum(NOTA_CARTAO_IDS)

/**
 * Pedido 069, L9-a (K-220): notas só da sustentação (S3 e S2), em enum à parte para não mudar o contrato de O1, O2 e O3.
 * Os textos vivem só aqui, como os de `TEXTO_NOTA_CARTAO`.
 */
export const TEXTO_NOTA_SUSTENTACAO = {
  'ajuste-prioridade-sem-dado-real':
    'Ajustes manuais de prioridade: sem dado real (a coleta ainda não traz o campo "Prioridade ajustada manualmente?").',
  'excecao-sla-sem-fonte':
    'Chamados abertos no sistema depois do atendimento ficam de fora do cálculo. Hoje essa marca não vem do Acelerato, então nenhum chamado sai do cálculo por esse motivo.',
} as const
export type NotaSustentacaoId = keyof typeof TEXTO_NOTA_SUSTENTACAO
export const NOTA_SUSTENTACAO_IDS = [
  'ajuste-prioridade-sem-dado-real',
  'excecao-sla-sem-fonte',
] as const satisfies readonly NotaSustentacaoId[]
export const notaSustentacaoIdSchema = z.enum(NOTA_SUSTENTACAO_IDS)
/**
 * Pedido 099 (D9): nota só do S12, em enum à parte para não mudar o contrato do S2, do S3 e da tendência (o enum da sustentação não cresce).
 */
export const TEXTO_NOTA_S12 = {
  'excecao-sla-s12-sem-fonte':
    'Chamados abertos no sistema depois do atendimento: sem dado (hoje essa marca não vem do Acelerato).',
} as const
export type NotaS12Id = keyof typeof TEXTO_NOTA_S12
export const NOTA_S12_IDS = ['excecao-sla-s12-sem-fonte'] as const satisfies readonly NotaS12Id[]
export const notaS12IdSchema = z.enum(NOTA_S12_IDS)
/**
 * Pedido 099 (D4, Q-099-5b = A): nota só do S1, em enum à parte (o enum da sustentação não cresce). O primeiro atendimento é o
 * primeiro comentário da tabela do Acelerato, que não separa o atendente da resposta automática. O texto vive só aqui.
 */
export const TEXTO_NOTA_S1 = {
  'primeiro-atendimento-inclui-automatica':
    'Primeiro atendimento: inclui respostas automáticas; o processo pede o primeiro atendimento significativo do atendente.',
} as const
export type NotaS1Id = keyof typeof TEXTO_NOTA_S1
export const NOTA_S1_IDS = [
  'primeiro-atendimento-inclui-automatica',
] as const satisfies readonly NotaS1Id[]
export const notaS1IdSchema = z.enum(NOTA_S1_IDS)
/**
 * Pedido 105 (D2): notas do S5, do S7 e (a de ajuste) do S3, em enum à parte (o enum da sustentação não cresce). O S5 não tem fonte para "Risco de estouro de SLA"
 * (o campo do Acelerato não traz esse valor): a faixa sai com n = 0. O S7 não separa "Não" de campo vazio no ajuste de prioridade.
 */
export const TEXTO_NOTA_MOTIVOS = {
  's5-risco-sla-sem-fonte':
    'Risco de estouro de SLA: sem fonte (o campo "Motivo da escalação" do Acelerato não traz este valor); a faixa aparece com zero.',
  's7-nao-igual-vazio':
    'Ajustes manuais de prioridade: a coleta não separa "Não" de campo vazio; só "Sim" conta como ajuste.',
} as const
export type NotaMotivosId = keyof typeof TEXTO_NOTA_MOTIVOS
export const NOTA_MOTIVOS_IDS = [
  's5-risco-sla-sem-fonte',
  's7-nao-igual-vazio',
] as const satisfies readonly NotaMotivosId[]
export const notaMotivosIdSchema = z.enum(NOTA_MOTIVOS_IDS)
/**
 * Pedido 113 (E18.138, decisão 44b do dono): nota só do T12, em enum à parte (os outros enums não crescem). Duas notas: `-todas` quando toda demanda está sem área
 * solicitante (campo Gerência (41) ainda não carregou) e `-parte` quando só uma parte está. O texto vive só aqui.
 */
export const TEXTO_NOTA_T12 = {
  't12-area-nao-informada-todas':
    'Hoje todas as demandas aparecem na linha "Área não informada": a separação por área chega com o campo Gerência.',
  't12-area-nao-informada-parte':
    'Parte das demandas ainda não tem área e aparece na linha "Área não informada" até o campo Gerência carregar.',
} as const
export type NotaT12Id = keyof typeof TEXTO_NOTA_T12
export const NOTA_T12_IDS = [
  't12-area-nao-informada-todas',
  't12-area-nao-informada-parte',
] as const satisfies readonly NotaT12Id[]
export const notaT12IdSchema = z.enum(NOTA_T12_IDS)
/** Texto de qualquer nota que o cartão mostra (os dos seis enums). */
export const TEXTO_NOTA_QUALQUER: Readonly<
  Record<
    NotaCartaoId | NotaSustentacaoId | NotaS12Id | NotaS1Id | NotaMotivosId | NotaT12Id,
    string
  >
> = {
  ...TEXTO_NOTA_T12,
  ...TEXTO_NOTA_CARTAO,
  ...TEXTO_NOTA_SUSTENTACAO,
  ...TEXTO_NOTA_S12,
  ...TEXTO_NOTA_S1,
  ...TEXTO_NOTA_MOTIVOS,
}

/** Notas fixas por métrica (H-15: O6 e SLE, o T2). A do O3 (H-24) é dinâmica: vem no resultado (`notas`). */
export const NOTAS_FIXAS_DO_CARTAO: Partial<Record<MetricaId, readonly NotaCartaoId[]>> = {
  O6: ['sem-classe'],
  T2: ['sem-classe'],
}
