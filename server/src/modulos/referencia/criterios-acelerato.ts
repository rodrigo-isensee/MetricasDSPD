import type { HashesDoCodigo } from '../acelerato/index.js';
import type { Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';

/**
 * Versões de critério do Acelerato (T2.6; plano 056 §0 D-7 e D-10; data-model §4): cada mudança de critério de cálculo vira uma linha em
 * `ref_versao_criterio` (domínio `acelerato`) com a data de vigência e as métricas afetadas, para os gráficos marcarem a quebra. Idempotente
 * pela `referencia`: registrar de novo não duplica. Escrita em `dspd_core` por quem tem privilégio de referência (o migrador); nunca pelo coletor.
 */
/** E10, Lote 3 (P-E10-3): hashes do SQL, das colunas e dos campos que o código tinha quando a entrada foi escrita; a CI compara com os atuais e a coleta confere ao reconhecer mudança. */
export type CodigoDoCriterio = HashesDoCodigo;
export type CriterioAcelerato = { referencia: string; descricao: string; motivo: string; metricas: readonly string[]; codigo?: CodigoDoCriterio; /** K-571 (decisão 29a): data de vigência própria (AAAA-MM-DD); declarada aqui, nunca inferida pelo comando. Sem ela, vale a data do comando. */ vigenteDesde?: string };

export const CRITERIOS_ACELERATO: readonly CriterioAcelerato[] = [
  {
    referencia: '056:D-7',
    descricao: 'Tempo por etapa do Acelerato vem do relógio da ferramenta (tempoSla), não de instantes de entrada e saída',
    motivo: 'Decisão do dono D-7 (pedido 056): a tabela só traz o total por etapa; exceção à D-3. Afeta S4, S9 e S10.',
    metricas: ['S4', 'S9', 'S10'],
  },
  {
    referencia: '056:D-10',
    descricao: 'S8 pelo campo "Este problema já ocorreu nos últimos 90 dias?", denominador = todos os criados',
    motivo: 'Decisão do dono D-10 (pedido 056): o campo cobre cerca de 2,7% dos chamados, então a taxa subestima. Afeta S8.',
    metricas: ['S8'],
  },
  {
    referencia: '066:S8-com-resposta',
    descricao: 'S8 conta só os incidentes com resposta (sim ou não) no campo "Este problema já ocorreu nos últimos 90 dias?"; sem resposta fica fora do denominador e abaixo de 20 não publica',
    motivo: 'Decisão do dono B (pedido 066, 2026-11-04): com 95% dos incidentes sem resposta, a D-10 (denominador = todos os criados) dava 0%. Substitui o denominador da D-10; a série inteira é recalculada pelo critério novo. Afeta S8.',
    metricas: ['S8'],
  },
  {
    referencia: '069:L9-b-campos-etapa',
    descricao: 'Coleta passa a ler, do campo de etapa do Acelerato, os campos da fatia F3 (valor só por domínio; texto livre só como "preenchido")',
    motivo: 'Pedido 069, lote L9-b (ADR 0023, item 4): o SQL versionado ganha duas consultas e os hashes mudam. Só staging: nenhuma métrica muda neste lote.',
    metricas: [],
  },
  {
    referencia: '069:L9-c-ordem-fluxo',
    descricao: 'Campo de etapa do Acelerato repetido em várias etapas: vale o valor preenchido da etapa que vem por último no desenho do fluxo; vazio não apaga',
    motivo: 'Decisão do dono B (pedido 069, 2026-11-05): a lista de campos da etapa não é cronológica; a posição vem da lista etapa_fluxo (pessoas e dono); etapa fora da lista ou empate deixa o campo nulo com contagem. Afeta S5, S6, S7, S9 e S11.',
    metricas: ['S5', 'S6', 'S7', 'S9', 'S11'],
  },
  {
    referencia: '105:S11-avaliacao-18b',
    descricao: 'S11 com dado real: no fluxo do PROC conta o campo "Avaliação de Problema" preenchido; nos fluxos antigo e intermediário, a passagem pela etapa "Causa Raiz"; contorno pelo de-para do motivo de encerramento',
    motivo: 'Decisão 18b do dono (pedido 099), aplicada pelo fluxo do chamado (pedido 105, D6a). Chamado sem fluxo ou com fluxo múltiplo fica fora e é contado; a conversão em Registro de Problema segue sem dado real. Afeta S11.',
    metricas: ['S11'],
  },
  {
    referencia: '105:S11-conversao-avaliacao',
    descricao: 'Conversão do S11 pelo campo "Avaliação de Problema": "Aberto" ÷ avaliações registradas, só nos fluxos do PROC; abaixo de 20 avaliações não publica',
    motivo: 'Decisão do dono (pedido 105, E7.101, 16/11): conversão pela decisão registrada no chamado, não pelo vínculo com o Registro de Problema. "Não aplicável e com justificativa" fica só no denominador; fluxos antigos ficam fora e são contados. Antes a conversão saía nula. Afeta S11.',
    metricas: ['S11'],
  },
  {
    referencia: '105:S8-so-respondidos',
    descricao: 'S8 conta só os incidentes com o campo "Este problema já ocorreu nos últimos 90 dias?" respondido (sim ou não); sem resposta sai do denominador e é contado no cartão; abaixo de 20 respondidos não publica',
    motivo: 'Decisão A do dono (pedido 105, S8, 16/11): substitui a D-10 (sem resposta = não reincidente). Hoje 195 incidentes, 186 sem resposta, 9 "não". Campo novo e opcional semResposta no contrato. Afeta S8.',
    metricas: ['S8'],
  },
  {
    referencia: '105:EI_SUST',
    descricao: 'EI_SUST com dado real pelo tempo por etapa: cliente = soma do tempo das etapas, fora as finais; time = cliente menos as esperas da D5a e a fila inicial; etapas não decididas contadas',
    motivo: 'Decisões do dono (pedido 105, E7.243): P-EI-1 B (time = total menos as esperas da D5a, as que pausam o SLA do S1), P-EI-2 A (Concluído, Encerramento, Causa Raiz e Revisão fora das duas visões, contadas); suposição P-EI-3 (a fila inicial conta como espera invisível). Antes a métrica não era publicada. Afeta EI_SUST.',
    metricas: ['EI_SUST'],
  },
  {
    referencia: '105:S1-escala-p',
    descricao: 'S1 mede só os chamados da escala P1 a P5 da matriz; chamados de outras escalas (DSPD-*, SSSC-*, prazos próprios) e sem prazo ficam fora e são contados',
    motivo: 'Decisão B do dono (pedido 105, E7.238, 16/11): a escala P1 a P5 cobre só 174 chamados; mais de 4.600 usam escalas com prazos próprios. Antes o S1 media todos contra os alvos da matriz. Afeta S1.',
    metricas: ['S1'],
  },
  {
    referencia: '105:S1-pausa-validacao',
    descricao: 'S1 pausa o relógio de SLA na etapa "Aguardando Validação": a comparação da etapa passa a ignorar caixa, espaços e acentos; a lista de etapas que pausam não muda',
    motivo: 'K-389 (A3 do review do EI_SUST, pedido 105, E7.412): a comparação era de caixa exata e a etapa real é "Aguardando Validação", então o SLA não pausava nela. Os chamados que passaram por essa etapa têm o tempo de SLA do S1 recalculado. Afeta S1.',
    metricas: ['S1'],
  },
  {
    referencia: '098:recorte-todos-os-times',
    descricao: 'Sustentação passa a todos os times do tipo DSPD - SSSC nas organizações 3 e 13; a série inteira é recalculada pelo recorte novo',
    motivo: 'Decisões do dono (pedido 098): P-098-1 (a) todos os times, 6 (organizações 3 e 13; a 8 fica fora) e 11 (a série inteira é recalculada). O recorte passa de 3 para 20 equipes e de 1 para 2 organizações. Afeta todas as métricas da Sustentação que leem dim_chamado.',
    metricas: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10', 'S11', 'S12', 'O17', 'EI_SUST', 'TENDENCIA_SUST'],
  },
  {
    referencia: '098:vocabulario-times-novos',
    descricao: 'Vocabulário dos times novos do Acelerato, parte 1: 29 categorias, 3 grafias de status e as prioridades PADRÃO valendo P4; chamados antes fora do domínio ou sem prioridade entram',
    motivo: 'Vigente desde 2026-11-19. Decisão do dono P-098-V1 = A (prioridades SSSC - PADRAO, PROJETO NOVA ERA - PADRÃO e CONTABILIDADE - PADRÃO valem P4, como NORMAL) e regra de 31/10 das categorias. Afeta S1, S2, S3, S4, S10 e a espera invisível (EI_SUST).',
    metricas: ['S1', 'S2', 'S3', 'S4', 'S10', 'EI_SUST'],
  },
  {
    referencia: '098:vocabulario-etapas-times-novos',
    descricao: 'Vocabulário dos times novos do Acelerato, parte 2: etapas de trabalho contam como tempo do time, Nova GMUD e To-Do como fila inicial, Projeto Concluído e Não Aprovado / Cancelado como fim, e Aguardando Atualização, RDM, Teste e Execução como espera não decidida',
    motivo: 'Vigente desde 2026-11-19. Decisões do dono Q1 = A e Q2 = A (pedido 098): as quatro esperas novas não pausam o prazo e seguem como tempo do time contado à parte, como Aguardando Mudança e Aguardando Aprovação. Afeta S1 (pelo tempo por etapa), S9 e a espera invisível (EI_SUST); o tempo por etapa deixa de perder essas etapas.',
    metricas: ['S1', 'S9', 'EI_SUST'],
  },
  {
    referencia: '073:E10-linha-de-base-d1a',
    descricao: 'Linha de base do código de coleta do Acelerato: campos de etapa da fatia F3 mudados e "Qual suporte foi acionado?" retirado da lista (D1a), vigentes desde 2026-11-12',
    motivo: 'Decisão 26a do dono (pedido 112, K-235, Lote 3 do E10): entrada só acrescentada, com os hashes de SQL, colunas e campos de 2026-11-22; vigência 2026-11-12, data da mudança D1a. Muda o valor decidido do S5. Afeta S5.',
    metricas: ['S5'],
    vigenteDesde: '2026-11-12',
    codigo: {
      sql_sha256: '1c6b8c32eaf276123dcd6842cc85af5780dd7a8fbafa53638feeeeccb825695a',
      colunas_sha256: '8ba17722a64ed293df019aef7924fd49a8ecf864659e54a56029358591706c68',
      campos_sha256: '3763d8670691f9e89c26b0b35d83ae0e81d71bdc53d191ef4ff9e9a825a63260',
    },
  },
  {
    referencia: '113:acelerato-so-incidente',
    descricao: 'Todo cálculo do Acelerato conta só incidente; requisição, problema e categorias sem natureza saem. Exceção: o S7 conta todos os chamados na reclassificação. A série inteira é recalculada',
    motivo: 'Decisão 7a do dono (pedido 113, 2026-11-23 15:02): todo cálculo do Acelerato conta só a categoria Incidente, em qualquer aba. Incidente pela regra da ADR 0031 §3 (natureza incidente). A regra mora no recorte comum da biblioteca. Exceção da decisão 15b: a reclassificação do S7 conta chamados de qualquer natureza; o ajuste de prioridade do S7 segue só com incidente.',
    metricas: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10', 'S11', 'S12', 'O17', 'EI_SUST', 'TENDENCIA_SUST'],
    vigenteDesde: '2026-11-24',
  },
  {
    referencia: '113:q4-fora-recorte-incidente-v2',
    descricao: 'Q4 versão 2: a contagem de chamados fora das organizações do recorte passa a contar só categorias de incidente (a versão 1 contava todas); a medição nova grava a entidade fora_recorte_incidente e a antiga fica como histórico',
    motivo: 'Decisões 8a e 25b do dono (pedido 113, K-598): o aviso de chamados fora do recorte conta só incidente, como todo o Acelerato. Entrada só acrescentada (marca T2.6), com os hashes de SQL, colunas e campos de 2026-11-24; o SQL mudou (Q4 com o teste de prefixo de categoria), colunas e campos não. Não muda o valor de nenhuma métrica; muda o número do aviso.',
    metricas: [],
    vigenteDesde: '2026-11-24',
    codigo: {
      sql_sha256: '5153a0f11a3bc5c2a1e137b3d148e9bbd5298aa4698748ad6c46327d7004dee8',
      colunas_sha256: '8ba17722a64ed293df019aef7924fd49a8ecf864659e54a56029358591706c68',
      campos_sha256: '3763d8670691f9e89c26b0b35d83ae0e81d71bdc53d191ef4ff9e9a825a63260',
    },
  },
  {
    referencia: '098:vocabulario-times-novos-vigencia-corrigida',
    descricao: 'Correção da data de vigência da marca 098:vocabulario-times-novos (vocabulário dos times novos, parte 1): vale desde 2026-11-19; a marca antiga fica como histórico',
    motivo: 'Decisão do dono (pedido 113, 27/11, P-K618-1, K-618): a marca foi gravada na homolog com 24/11, mas vale desde 19/11. Entrada só acrescentada (histórico não se sobrescreve). Mesmas métricas da marca corrigida.',
    metricas: ['S1', 'S2', 'S3', 'S4', 'S10', 'EI_SUST'],
    vigenteDesde: '2026-11-19',
  },
  {
    referencia: '098:vocabulario-etapas-times-novos-vigencia-corrigida',
    descricao: 'Correção da data de vigência da marca 098:vocabulario-etapas-times-novos (vocabulário dos times novos, parte 2): vale desde 2026-11-19; a marca antiga fica como histórico',
    motivo: 'Decisão do dono (pedido 113, 27/11, P-K618-1, K-618): a marca foi gravada na homolog com 24/11, mas vale desde 19/11. Entrada só acrescentada (histórico não se sobrescreve). Mesmas métricas da marca corrigida.',
    metricas: ['S1', 'S9', 'EI_SUST'],
    vigenteDesde: '2026-11-19',
  },
  {
    referencia: '118:EI_SUST-tres-partes',
    descricao: 'EI_SUST em três partes: fila inicial, tempo do time e espera fora do time, cada uma com a sua mediana; o índice único de fora da gestão e o aviso acima de 50% deixam de ser exibidos. As listas de etapas não mudam.',
    motivo: 'Decisão do dono P-705-1 = 1a (pedido 118, 26/11, K-705): a fila inicial é do time e não pode somar com a espera do solicitante num fora da gestão único (achado N21). Campos novos e opcionais no contrato, sem /api/v2. Afeta EI_SUST e VISAO_GERAL.',
    metricas: ['EI_SUST', 'VISAO_GERAL'],
    vigenteDesde: '2026-11-27',
  },
];

/**
 * K-308 (ADR 0027, item 7.2; Decisão 25a do dono, pedido 099): etapas sintéticas D-7 montadas com o dia útil de 8 h 48 da Sustentação. Fica FORA de
 * `CRITERIOS_ACELERATO` de propósito: quem a grava é só o comando `ac:reprojetar-etapas`, na mesma transação da reprojeção, para a marca T2.6 nunca
 * aparecer num dia em que os intervalos ainda são os de 8 h. A `056:D-7` continua gravada; esta soma uma marca.
 */
export const REFERENCIA_D7_528 = '099:D-7-528';
export const CRITERIO_D7_528: CriterioAcelerato = {
  referencia: REFERENCIA_D7_528,
  descricao: 'Etapas sintéticas D-7 montadas com o dia útil de 8 h 48 da Sustentação (o mesmo da medição); o tempo de cada etapa volta a ser o total do Acelerato',
  motivo: 'Decisão 25a do dono (pedido 099, K-308): desde a Decisão 13 o intervalo era montado em 8 h e medido em 8 h 48. A série inteira é reprojetada pelo critério novo.',
  metricas: ['S1', 'S4', 'S9', 'S10', 'EI_SUST'],
};

/** Grava o critério se a `referencia` ainda não existe no domínio `acelerato`. Devolve se gravou agora. */
async function registrarCriterio(db: Consultavel, S: Esquemas, c: CriterioAcelerato, vigenteDesde: string, agora: Date): Promise<boolean> {
  const existe = await db.query(`SELECT 1 FROM ${S.core}.ref_versao_criterio WHERE dominio = 'acelerato' AND referencia = $1`, [c.referencia]);
  if (existe.rows.length > 0) return false;
  const r = await db.query<{ versao_id: string }>(
    `INSERT INTO ${S.core}.ref_versao_criterio (vigente_desde, dominio, descricao, motivo, referencia, registrado_em)
     VALUES ($1, 'acelerato', $2, $3, $4, $5) RETURNING versao_id`, [vigenteDesde, c.descricao, c.motivo, c.referencia, agora.toISOString()]);
  const id = r.rows[0]!.versao_id;
  for (const m of c.metricas) await db.query(`INSERT INTO ${S.core}.ref_versao_criterio_metrica (versao_id, metrica_id) VALUES ($1, $2)`, [id, m]);
  return true;
}

/** Registra as que faltam. Cada marca leva a sua `vigenteDesde`; só as sem data própria usam `vigenteDesde` (AAAA-MM-DD) do comando. Devolve as referências gravadas agora. */
export async function registrarCriteriosAcelerato(db: Consultavel, S: Esquemas, vigenteDesde: string, agora: Date): Promise<string[]> {
  const gravadas: string[] = [];
  for (const c of CRITERIOS_ACELERATO) if (await registrarCriterio(db, S, c, c.vigenteDesde ?? vigenteDesde, agora)) gravadas.push(c.referencia);
  return gravadas;
}

/** Registra a `099:D-7-528` (só o comando de reprojeção chama). Idempotente. Devolve se gravou agora. */
export const registrarCriterioD7528 = (db: Consultavel, S: Esquemas, vigenteDesde: string, agora: Date): Promise<boolean> =>
  registrarCriterio(db, S, CRITERIO_D7_528, vigenteDesde, agora);
