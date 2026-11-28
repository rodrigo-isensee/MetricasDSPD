import type { RecorteSustentacao } from '@metricas-dspd/contratos';
import { pino } from 'pino';
import { CAMPOS_RECORTE } from '../acelerato/index.js';
import { opcoesLog } from '../../plataforma/log.js';
import { esquemasDoAmbiente, type Esquemas } from '../../plataforma/db/esquemas.js';
import type { Consultavel } from '../../plataforma/db/pool.js';
import { CAMPO_SETOR_QUADRO, CODIGO_QUADRO, rotuloDeSetorSeguro, setorFechado } from './setor.js';
import { SETORES_SUSTENTACAO, textoSeguro } from './dominio-acelerato.js';
import { CORTE_CARDS, CORTE_CHAMADOS } from './cortes.js';

/** Logger estruturado do módulo (mesmas opções e redação do server); só avisos. */
const logReferencia = pino(opcoesLog('warn'));

export type OpcaoLinha = { id: string; nome: string };

/** Equipes de time (não coordenação/gerência) com vigência aberta, sem quadros de teste. */
export async function lerEquipesBM(db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<string[]> {
  const r = await db.query<{ equipe: string }>(
    `SELECT DISTINCT equipe FROM ${S.bm}.ref_quadro
     WHERE vigente_ate IS NULL AND nivel = 'time' AND eh_teste = false ORDER BY equipe`);
  return r.rows.map((x) => x.equipe);
}

/** Times ativos da tabela de times (vigência aberta): alimenta o cálculo (limite do O1). Sem filtro de workflow habilitado, para não mudar o histórico sem marca T2.6 (E2.396, A1); o filtro de habilitado vive só em `lerTimesOpcoes`. Nenhuma agregação por time. */
export async function lerTimesAtivos(db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<string[]> {
  const r = await db.query<{ nome: string }>(
    `SELECT DISTINCT t.nome FROM ${S.bm}.ref_time t
     WHERE t.vigente_ate IS NULL AND t.ativo = true ORDER BY t.nome`);
  return r.rows.map((x) => x.nome);
}


/** Time ativo para o filtro: `nome` é a chave gravada em `dim_card.equipe` (o id do filtro nasce dele); `rotulo` é o que o usuário lê; `quadroId` liga ao setor. */
export type TimeOpcao = { nome: string; rotulo: string; quadroId: string | null };

/**
 * Times ativos com rótulo legível e quadro (E2.269). A carga inicial gravou 47 times como "Workflow <id>" (provisório, plano 052 F0);
 * enquanto a correção de nome não entra em `ref_time`, o rótulo vem do nome do workflow lido do BusinessMap (`ref_workflow.nome`).
 * O quadro vem de `ref_time_workflow` (vigente, situação time). Só entra time cujo workflow vigente está habilitado no BusinessMap (E2.389,
 * `ref_workflow.habilitado`; nulo = ainda não lido, conta como habilitado para não esvaziar o filtro; time sem workflow ligado segue como estava).
 * Workflow desabilitado só tira a opção do filtro: vigências, cards e métricas do time ficam intactos. Sem nome melhor, o rótulo segue o do time. Nenhuma coluna de pessoa.
 */
export async function lerTimesOpcoes(db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<TimeOpcao[]> {
  const r = await db.query<{ nome: string; rotulo: string; quadro_id: string | null }>(
    `SELECT DISTINCT ON (t.nome) t.nome,
            CASE WHEN t.nome ~ '^Workflow [0-9]+$' THEN COALESCE(NULLIF(btrim(w.nome), ''), t.nome) ELSE t.nome END AS rotulo,
            tw.quadro_id
     FROM ${S.bm}.ref_time t
     LEFT JOIN ${S.bm}.ref_time_workflow tw ON tw.time_id = t.time_id AND tw.vigente_ate IS NULL AND tw.situacao = 'time'
     LEFT JOIN ${S.bm}.ref_workflow w ON w.quadro_id = tw.quadro_id AND w.workflow_id = tw.workflow_id AND w.vigente_ate IS NULL
     WHERE t.vigente_ate IS NULL AND t.ativo = true AND w.habilitado IS DISTINCT FROM false
     ORDER BY t.nome, tw.workflow_id`);
  return r.rows.map((x) => ({ nome: x.nome, rotulo: x.rotulo, quadroId: x.quadro_id }));
}


/** Sistemas vigentes do domínio `sistema` da referência do BusinessMap (código -> rótulo). */
export async function lerSistemasBM(db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<OpcaoLinha[]> {
  const r = await db.query<{ codigo: string; rotulo: string }>(
    `SELECT codigo, rotulo FROM ${S.bm}.ref_dominio
     WHERE campo = 'sistema' AND vigente_ate IS NULL ORDER BY ordem, codigo`);
  return r.rows.map((x) => ({ id: x.codigo, nome: x.rotulo }));
}

/**
 * Setores vigentes (L10a do 097, E7): `ref_dominio` campo `setor_quadro` (codigo = id do quadro, rotulo = nome sem sobrenome). Lê o banco com a mesma
 * desconfiança do arquivo: ignora código não numérico e rótulo com sobrenome ou arroba. Nunca lê o nome do quadro.
 */
export async function lerSetoresBM(db: Consultavel, S: Esquemas = esquemasDoAmbiente(), registrar: (mensagem: string) => void = (m) => { logReferencia.warn(m); }): Promise<OpcaoLinha[]> {
  const r = await db.query<{ codigo: string; rotulo: string }>(
    `SELECT codigo, rotulo FROM ${S.bm}.ref_dominio
     WHERE campo = $1 AND vigente_ate IS NULL ORDER BY ordem, codigo`, [CAMPO_SETOR_QUADRO]);
  const dentro = r.rows.filter((x) => CODIGO_QUADRO.test(x.codigo) && x.rotulo.trim().length > 0 && rotuloDeSetorSeguro(x.rotulo));
  // P-110-50 (K-342): lista fechada. O que está fora é descartado e registrado (só o código do quadro, nunca o rótulo), sem quebrar a leitura.
  const fora = dentro.filter((x) => !setorFechado(x.codigo, x.rotulo));
  if (fora.length > 0) registrar(`setor_quadro fora da lista fechada descartado: quadros ${fora.map((x) => x.codigo).join(', ')}`);
  return dentro.filter((x) => setorFechado(x.codigo, x.rotulo)).map((x) => ({ id: x.codigo, nome: x.rotulo }));
}

const ROTULO_RECORTE = textoSeguro(120);

/**
 * Recorte vigente da Sustentação (K-215): rótulos de `organizacao_recorte`, `tipo_recorte` e `equipe` do `ref_dominio` do Acelerato, em ordem (ordem, codigo).
 * Lê só `campo` e `rotulo` (chave numérica e pessoa nunca saem). Rótulo que não passa em `textoSeguro` (controle, formatação invisível, arroba) é ignorado.
 * Qualquer lista vazia: `null` (nunca lista vazia no contrato).
 */
export async function lerRecorteAC(db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<RecorteSustentacao | null> {
  const r = await db.query<{ campo: string; rotulo: string }>(
    `SELECT campo, rotulo FROM ${S.ac}.ref_dominio
     WHERE campo = ANY($1::text[]) AND vigente_ate IS NULL ORDER BY campo, ordem, codigo`, [[...CAMPOS_RECORTE]]);
  const lista = (campo: string): string[] => r.rows.filter((x) => x.campo === campo && ROTULO_RECORTE.safeParse(x.rotulo).success).map((x) => x.rotulo);
  const recorte: RecorteSustentacao = { organizacoes: lista('organizacao_recorte'), tipos: lista('tipo_recorte'), equipes: lista('equipe') };
  return recorte.organizacoes.length > 0 && recorte.tipos.length > 0 && recorte.equipes.length > 0 ? recorte : null;
}

/**
 * Setor de cada equipe do Acelerato (pedido 116, B2): junta `setor_equipe` (codigo = chave da equipe, rotulo = setor) ao `equipe` de mesmo codigo, só vigentes.
 * Lista fechada (P-116-1): par com setor fora de `SETORES_SUSTENTACAO` ou com sobrenome/arroba é descartado e avisado só pelo código. Sem pessoa; a chave só sai daqui para o aviso.
 */
export async function lerSetoresAC(db: Consultavel, S: Esquemas = esquemasDoAmbiente(), registrar: (mensagem: string) => void = (m) => { logReferencia.warn(m); }): Promise<{ equipe: string; setor: string }[]> {
  const r = await db.query<{ codigo: string; equipe: string; setor: string }>(
    `SELECT s.codigo, e.rotulo AS equipe, s.rotulo AS setor FROM ${S.ac}.ref_dominio s
     JOIN ${S.ac}.ref_dominio e ON e.campo = 'equipe' AND e.codigo = s.codigo AND e.vigente_ate IS NULL
     WHERE s.campo = 'setor_equipe' AND s.vigente_ate IS NULL ORDER BY s.codigo`);
  const pares = r.rows.filter((x) => typeof x.setor === 'string' && typeof x.equipe === 'string');
  const dentro = (x: { setor: string }): boolean => SETORES_SUSTENTACAO.includes(x.setor.trim()) && rotuloDeSetorSeguro(x.setor);
  const fora = pares.filter((x) => !dentro(x));
  if (fora.length > 0) registrar(`setor_equipe fora da lista fechada descartado: equipes ${fora.map((x) => x.codigo).join(', ')}`);
  return pares.filter(dentro).map((x) => ({ equipe: x.equipe, setor: x.setor.trim() }));
}

/** Categorias de tipo presentes nas stories (L6 do 097, E4): o filtro de tipo só vale para story. Mesmo corte de `lerCards`. Nenhuma pessoa, nenhuma contagem. */
export async function lerTiposBM(db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<string[]> {
  const r = await db.query<{ tipo: string | null }>(
    `SELECT DISTINCT tipo FROM ${S.bm}.dim_card WHERE ${CORTE_CARDS} AND granularidade = 'story'`);
  return r.rows.map((x) => x.tipo).filter((t): t is string => typeof t === 'string');
}

/** Equipes presentes nos chamados do Acelerato (L7a do 097, E4): `DISTINCT equipe` no mesmo corte de `lerChamados`. Nenhuma pessoa, nenhuma contagem. */
export async function lerEquipesAC(db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<string[]> {
  const r = await db.query<{ equipe: string | null }>(
    `SELECT DISTINCT equipe FROM ${S.ac}.dim_chamado WHERE ${CORTE_CHAMADOS}`);
  // K-288: a ordem de bytes (UTF-8) fica só aqui, sem ORDER BY no SQL (DISTINCT + ORDER BY exigiria a expressão no select e prenderia a collation), para que dois nomes de mesmo slug resolvam sempre para o mesmo (o primeiro), sem depender da collation do banco.
  return r.rows.map((x) => x.equipe).filter((t): t is string => typeof t === 'string')
    .sort((a, b) => Buffer.compare(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8')));
}

/** Prioridades presentes nos chamados do Acelerato (L6 do 097, E4). Mesmo corte de `lerChamados` (recorte, equipe e abertura). */
export async function lerPrioridadesAC(db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<string[]> {
  const r = await db.query<{ prioridade: string | null }>(
    `SELECT DISTINCT prioridade FROM ${S.ac}.dim_chamado WHERE ${CORTE_CHAMADOS} AND prioridade IS NOT NULL`);
  return r.rows.map((x) => x.prioridade).filter((t): t is string => typeof t === 'string');
}

/**
 * Primeira data civil (America/Sao_Paulo) com dado na base de cada fonte; `null` se a base está vazia. O início do
 * Acelerato usa o mesmo corte de `lerChamados` (CORTE_CHAMADOS): chamado fora do recorte, sem equipe ou sem abertura não
 * recua a janela. As fontes nunca se misturam.
 */
export async function lerInicioBM(db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<string | null> {
  const r = await db.query<{ inicio: string | null }>(
    `SELECT to_char(min(criado_em) AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD') AS inicio FROM ${S.bm}.dim_card WHERE ${CORTE_CARDS}`);
  return r.rows[0]?.inicio ?? null;
}
export async function lerInicioAC(db: Consultavel, S: Esquemas = esquemasDoAmbiente()): Promise<string | null> {
  const r = await db.query<{ inicio: string | null }>(
    `SELECT to_char(min(aberto_em) AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD') AS inicio FROM ${S.ac}.dim_chamado WHERE ${CORTE_CHAMADOS}`);
  return r.rows[0]?.inicio ?? null;
}

/**
 * Id da versão de critério mais recente já vigente em `ate` (AAAA-MM-DD), de qualquer fonte; `null` se não há. Só conta
 * versão que afeta alguma métrica, o mesmo critério de `lerVersoes`: a versão de partida da tabela de times (migração
 * 0017) não leva métrica e não vira `versaoCriterio`.
 */
export async function lerVersaoCriterioVigente(db: Consultavel, ate: string, S: Esquemas = esquemasDoAmbiente()): Promise<string | null> {
  const r = await db.query<{ versao_id: string }>(
    `SELECT versao_id FROM ${S.core}.ref_versao_criterio
     WHERE vigente_desde <= $1 AND versao_id IN (SELECT versao_id FROM ${S.core}.ref_versao_criterio_metrica)
     ORDER BY vigente_desde DESC, versao_id DESC LIMIT 1`, [ate]);
  return r.rows[0] === undefined ? null : String(r.rows[0].versao_id);
}

export type CalendarioDaReferencia = { feriados: string[]; offsetMinutos: number };

/**
 * Calendário vigente de um domínio e classe na referência (`ref_calendario_aplicacao` com `vigente_ate` nulo): feriados e deslocamento.
 * `null` = sem carga na referência (quem chama decide o padrão). Ponto único de leitura da aba Apontamento e das métricas (pedido 069, L7-b;
 * ADR 0027): o domínio é sempre parâmetro, então BusinessMap e Acelerato nunca leem o calendário um do outro.
 */
export async function lerCalendarioVigente(
  db: Consultavel, S: Esquemas | undefined, dominio: 'businessmap' | 'acelerato', classe: string,
): Promise<CalendarioDaReferencia | null> {
  const E = S ?? esquemasDoAmbiente();
  const a = await db.query<{ calendario_id: string; offset_minutos: number }>(
    `SELECT a.calendario_id, c.offset_minutos FROM ${E.core}.ref_calendario_aplicacao a
     JOIN ${E.core}.ref_calendario c ON c.calendario_id = a.calendario_id
     WHERE a.dominio = $1 AND a.classe = $2 AND a.vigente_ate IS NULL`, [dominio, classe]);
  const cal = a.rows[0];
  if (cal === undefined) return null;
  const f = await db.query<{ data: string }>(`SELECT data FROM ${E.core}.ref_feriado WHERE calendario_id = $1::smallint ORDER BY data`, [cal.calendario_id]);
  return { feriados: f.rows.map((x) => x.data), offsetMinutos: cal.offset_minutos };
}

export type TurnoDaReferencia = { inicioMin: number; fimMin: number };

/**
 * Turnos vigentes do calendário de um domínio e classe (pedido 099, D3b, Decisão 13): lista única para os dias úteis (segunda a sexta).
 * `[]` = o calendário aplicado não tem turnos gravados (quem chama usa o padrão do domínio). Função separada de `lerCalendarioVigente` de
 * propósito: a aba Apontamento (papel que não lê `ref_calendario_turno`) chama só aquela. Recusa (erro) se os dias 1 a 5 tiverem turnos
 * diferentes ou se houver turno em sábado ou domingo: a biblioteca tem um só conjunto de turnos.
 */
export async function lerTurnosVigentes(
  db: Consultavel, S: Esquemas | undefined, dominio: 'businessmap' | 'acelerato', classe: string,
): Promise<TurnoDaReferencia[]> {
  const E = S ?? esquemasDoAmbiente();
  const r = await db.query<{ dia_semana: number; inicio_min: number; fim_min: number }>(
    `SELECT t.dia_semana, t.inicio_min, t.fim_min FROM ${E.core}.ref_calendario_aplicacao a
     JOIN ${E.core}.ref_calendario_turno t ON t.calendario_id = a.calendario_id AND t.vigente_ate IS NULL
     WHERE a.dominio = $1 AND a.classe = $2 AND a.vigente_ate IS NULL ORDER BY t.dia_semana, t.inicio_min`, [dominio, classe]);
  if (r.rows.length === 0) return [];
  const porDia = new Map<number, string>();
  for (const t of r.rows) {
    const d = Number(t.dia_semana);
    if (d < 1 || d > 5) throw new Error(`calendário ${dominio}/${classe}: turno em dia ${d} (só segunda a sexta é aceito)`);
    porDia.set(d, `${porDia.get(d) ?? ''}${Number(t.inicio_min)}-${Number(t.fim_min)};`);
  }
  const assinaturas = new Set(porDia.values());
  if (porDia.size !== 5 || assinaturas.size !== 1) throw new Error(`calendário ${dominio}/${classe}: os turnos de segunda a sexta não são iguais`);
  return r.rows.filter((t) => Number(t.dia_semana) === 1).map((t) => ({ inicioMin: Number(t.inicio_min), fimMin: Number(t.fim_min) }));
}
