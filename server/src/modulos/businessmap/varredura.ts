import { createHash } from 'node:crypto';
import { esquemasDoAmbiente, type Esquemas } from '../../plataforma/db/esquemas.js';
import { emTransacao, type Consultavel, type PoolLike } from '../../plataforma/db/pool.js';
import { comTravaDaFonte } from '../../plataforma/db/trava.js';
import { ErroBusinessMap, falhaGravada, type ClienteHttp } from '../../plataforma/http.js';
import { INICIO_DOS_DADOS, instanteInicioDosDados } from '@metricas-dspd/metricas/core';
import { fecharColeta, type StatusFinal } from '../operacao/index.js';
import { ORIENTACAO_RECONHECER, recusaSemReconhecimento, quadrosSha256 } from './controle-coleta.js';
import { ErroColetaBm, ESTADOS, exigirEsquemaSemSeedNoPool, type EstadoCard } from './coleta.js';
import { desembrulhar } from './spike-forma.js';
import { lerTodasAsPaginas } from './toque-leitura.js';

// F5 do plano 052 (T2.2, parte 2; K-530): varredura semanal de PRESENÇA dos cards e reconciliação de contagem. Só GET `/cards` com `fields`
// mínimo (`card_id`, `archived_at`, `discarded_at`: nenhuma pessoa, título nem descrição), nos três estados de cada quadro configurado, sob a
// trava da fonte. Nada é apagado nem sobrescrito: o card que sumiu da ferramenta ganha uma NOVA versão de `stg_card` (cópia da última com
// `excluido_detectado = true`, `anterior_sk` = a última); o projetor lê o que ficou como atual. A contagem da ferramenta contra a da base vai a
// `ctl_reconciliacao` (append-only por privilégio; uma linha por dia, quadro e tipo: a primeira do dia vale).
// K-567 L3b (6a e 29a): o card que some da lista de todos os quadros é conferido por `card_ids` (`card_id,board_id`): achado num quadro fora da
// lista ganha versão nova com `fora_do_recorte = true` (não é excluído); não achado vira excluído; achado num quadro da lista não é marcado.
// Com todos os quadros lidos por inteiro, o card cujo último quadro gravado saiu da lista e que nenhum quadro da lista mostra também vira
// `fora_do_recorte` (29a), sem a guarda de massa (a lista só muda com o reconhecimento do dono) e com a contagem por quadro de origem.

export const VERSAO_COLETOR_VARREDURA = 'bm-varredura/1';
export const TAREFA_VARREDURA = 'varredura';
/** Guarda de exclusão em massa (a mesma do worklog, ADR 0025 item 6): acima disto (em %) dos cards da base, nenhuma exclusão é gravada. */
export const LIMITE_MASSA_PERCENTUAL = 20;
export const TIPOS_RECONCILIACAO = ['cards_no_recorte', 'arquivados_no_recorte'] as const;
const FUSO = 'America/Sao_Paulo';
const LOTE_MARCACAO = 500;
/** `divergencia_pct` é `numeric(7,4)`: o teto de 999,9999 evita estourar a coluna quando a base é muito maior que a ferramenta. */
const TETO_DIVERGENCIA = 999.9999;

export interface DepsVarredura {
  cliente: Pick<ClienteHttp, 'get'>;
  /** Papel `dspd_coletor`. */
  pool: PoolLike;
  S?: Esquemas;
  quadros: readonly number[];
  /** Só para o hash que vai a `ctl_coleta`; nunca gravado em claro. */
  hostBase: string;
  agora: () => Date;
  paginaTamanho?: number;
  /** Parâmetro técnico da guarda de massa (padrão 20). */
  limiteMassaPercentual?: number;
}

export interface ResumoQuadroVarredura {
  quadro: number;
  /** `false` se alguma leitura do quadro falhou: nenhuma linha de reconciliação dele e nenhuma exclusão da execução. */
  completo: boolean;
  lidos: Record<EstadoCard, number>;
  reconciliacao: { tipo: string; contagemFerramenta: number; contagemBase: number; divergenciaPct: number; gravada: boolean }[];
}

export interface ResultadoVarredura {
  coletaId: number;
  estado: StatusFinal;
  dia: string;
  recorteDesde: string;
  quadros: ResumoQuadroVarredura[];
  excluidos: { candidatos: number; marcados: number; guardaDeMassa: boolean; adiadosPorLeituraIncompleta: boolean };
  /** K-567 L3b: `movidos` = candidatos achados em quadro fora da lista (6a); `quadroRetirado` = 29a (e por quadro de origem); `foraVisto` = marcado e visto num quadro da lista; `conferenciaFalhou` = nenhuma marca na execução. */
  foraDoRecorte: { movidos: number; marcados: number; quadroRetirado: number; quadroRetiradoPorQuadro: Record<string, number>; foraVisto: number; conferenciaFalhou: boolean };
  /** K-567: card marcado como excluído que reapareceu: `restaurados` (visto no mesmo quadro, versão nova sem a marca) e `outroQuadro` (só contados). */
  reaparecidos: { restaurados: number; outroQuadro: number };
  /** Códigos das falhas (nunca mensagens), com a contagem. */
  falhas: Record<string, number>;
}

const sha256 = (t: string): string => createHash('sha256').update(t).digest('hex');
export const diaCivil = (d: Date): string => new Intl.DateTimeFormat('en-CA', { timeZone: FUSO }).format(d);

/** |ferramenta - base| / ferramenta, em %, com 4 casas e teto da coluna. Ferramenta zero: 0 se a base também é zero, senão 100. */
export function divergenciaPct(ferramenta: number, base: number): number {
  if (ferramenta === 0) return base === 0 ? 0 : 100;
  return Math.min(TETO_DIVERGENCIA, Math.round((Math.abs(ferramenta - base) * 100 / ferramenta) * 10_000) / 10_000);
}

const idDeCard = (card: unknown): string | null => {
  const id = typeof card === 'object' && card !== null ? (card as Record<string, unknown>).card_id : undefined;
  return typeof id === 'number' && Number.isInteger(id) && id > 0 ? String(id) : null;
};

/** Dia (`archived_at`/`discarded_at`) dentro do recorte? Data ausente ou ilegível conta como dentro (não dá para provar que está fora). */
const dentroDoRecorte = (valor: unknown, desde: number): boolean => {
  const t = typeof valor === 'string' ? Date.parse(valor) : Number.NaN;
  return Number.isNaN(t) || t >= desde;
};

interface LeituraQuadro {
  completo: boolean;
  /** Todos os ids vistos no quadro, nos três estados (a presença). */
  todos: Set<string>;
  /** Ids que entram na contagem do recorte (ativos, e arquivados e descartados a partir do corte das métricas). */
  recorte: Set<string>;
  arquivadosNoRecorte: Set<string>;
  lidos: Record<EstadoCard, number>;
}

async function registrarFalha(db: Consultavel, S: Esquemas, coletaId: number, entidade: string, erro: string): Promise<void> {
  await db.query(`INSERT INTO ${S.bm}.ctl_coleta_falha (coleta_id, entidade, id_origem, erro) VALUES ($1, $2, NULL, $3)`, [coletaId, entidade, erro]);
}

async function registrarContagem(db: Consultavel, S: Esquemas, coletaId: number, entidade: string, c: { lidos: number; inseridos: number; jaExistentes: number; falhas: number }): Promise<void> {
  await db.query(
    `INSERT INTO ${S.bm}.ctl_coleta_contagem (coleta_id, entidade, lidos, inseridos, ja_existentes, falhas) VALUES ($1, $2, $3, $4, $5, $6)`,
    [coletaId, entidade, c.lidos, c.inseridos, c.jaExistentes, c.falhas]);
}

/** Execução anterior que morreu sem fechar (a trava da fonte garante que não há outra rodando): fecha como falha, sem apagar nada. */
async function fecharInterrompidas(pool: PoolLike, S: Esquemas, agora: Date): Promise<void> {
  const r = await pool.query<{ coleta_id: string }>(
    `SELECT coleta_id FROM ${S.bm}.ctl_coleta WHERE tarefa = '${TAREFA_VARREDURA}' AND status = 'em_andamento'`);
  for (const l of r.rows) {
    await emTransacao(pool, (db) => fecharColeta(db, { fonte: 'businessmap', coletaId: l.coleta_id, status: 'falha', erroResumo: 'desconhecido: execução anterior interrompida', agora }, S));
  }
}

/** Lista os ids de um quadro nos três estados, página por página. Falha de leitura (indisponível, tempo, formato) marca o quadro incompleto e segue. */
async function lerQuadro(d: DepsVarredura, S: Esquemas, coletaId: number, quadro: number, desde: number, falhas: string[]): Promise<LeituraQuadro> {
  const l: LeituraQuadro = { completo: true, todos: new Set(), recorte: new Set(), arquivadosNoRecorte: new Set(), lidos: { active: 0, archived: 0, discarded: 0 } };
  for (const estado of ESTADOS) {
    try {
      let total = 1;
      for (let pagina = 1; pagina <= total; pagina += 1) {
        const corpo = await d.cliente.get('/cards', {
          consulta: { board_ids: String(quadro), state: estado, fields: 'card_id,archived_at,discarded_at', per_page: d.paginaTamanho ?? 100, page: pagina },
        });
        const env = desembrulhar(corpo);
        total = env.paginas ?? 1;
        for (const card of env.itens) {
          const id = idDeCard(card);
          if (id === null) throw new ErroBusinessMap('formato', 'card sem id'); // lista com id ilegível não prova presença: o quadro fica incompleto
          const c = card as Record<string, unknown>;
          l.lidos[estado] += 1;
          l.todos.add(id);
          const dentro = estado === 'active' || dentroDoRecorte(estado === 'archived' ? c.archived_at : c.discarded_at, desde);
          if (dentro) l.recorte.add(id);
          if (estado === 'archived' && dentro) l.arquivadosNoRecorte.add(id);
        }
      }
    } catch (e) {
      if (!(e instanceof ErroBusinessMap)) throw e;
      l.completo = false;
      falhas.push(e.tipo);
      await registrarFalha(d.pool, S, coletaId, `varredura_${quadro}_${estado}`, falhaGravada(e));
      // autenticação e limites não passam na próxima leitura: as demais do quadro seriam inúteis
      if (!['indisponivel', 'tempo-esgotado', 'http', 'formato'].includes(e.tipo)) break;
    }
  }
  return l;
}

interface CardDaBase { id_origem: string; quadro_id: string; arquivado: boolean; archived_at: string | null; discarded_at: string | null }

/** Mesma regra da ferramenta (`lerQuadro`), decidida pelo estado gravado: arquivado usa só `archived_at`; senão, com `discarded_at`, usa ele; ativo sempre conta (data ausente ou ilegível conta como dentro). */
const baseNoRecorte = (c: CardDaBase, desde: number): boolean =>
  c.arquivado ? dentroDoRecorte(c.archived_at, desde) : c.discarded_at !== null ? dentroDoRecorte(c.discarded_at, desde) : true;

/** Última versão de cada card (de qualquer quadro) que não está marcada (excluído nem fora do recorte), só dos quadros configurados. */
async function cardsDaBase(db: Consultavel, S: Esquemas, quadros: readonly number[]): Promise<CardDaBase[]> {
  const r = await db.query<CardDaBase>(
    `SELECT u.id_origem, u.quadro_id, u.arquivado, s.payload ->> 'archived_at' AS archived_at, s.payload ->> 'discarded_at' AS discarded_at FROM (
       SELECT DISTINCT ON (id_origem) id_origem, quadro_id, arquivado, excluido_detectado, fora_do_recorte, stg_sk FROM ${S.bm}.stg_card ORDER BY id_origem, stg_sk DESC
     ) u JOIN ${S.bm}.stg_card s ON s.stg_sk = u.stg_sk WHERE NOT u.excluido_detectado AND NOT u.fora_do_recorte AND u.quadro_id = ANY($1::text[])`, [quadros.map(String)]);
  return r.rows;
}

type Marca = 'excluido' | 'fora_do_recorte' | 'reaparecido';
interface ItemMarca { id: string; /** Quadro novo (6a: o `board_id` conferido); ausente = o quadro da última versão. */ quadro?: string }

/**
 * K-567 (5a, A1 do review do 112): última versão dos cards marcados como excluídos cujo quadro gravado está na lista. Reaparece (volta a contar)
 * só o visto no MESMO quadro da última versão; o visto em outro quadro da lista só é contado (a coleta o relê, pois mudar de quadro muda o
 * `last_modified`). A volta é um INSERT por cópia com as duas marcas desligadas; não exige quadros completos (ver o card é prova positiva).
 * Só o card marcado como excluído volta por aqui; o marcado fora do recorte volta pela coleta (a releitura grava a versão sem a marca).
 */
async function restaurarReaparecidos(d: DepsVarredura, S: Esquemas, coletaId: number, leituras: ReadonlyMap<number, LeituraQuadro>): Promise<{ restaurados: number; outroQuadro: number }> {
  const r = await d.pool.query<{ id_origem: string; quadro_id: string }>(
    `SELECT id_origem, quadro_id FROM (
       SELECT DISTINCT ON (id_origem) id_origem, quadro_id, excluido_detectado FROM ${S.bm}.stg_card ORDER BY id_origem, stg_sk DESC
     ) u WHERE u.excluido_detectado AND u.quadro_id = ANY($1::text[])`, [d.quadros.map(String)]);
  const voltam: string[] = [];
  let outroQuadro = 0;
  for (const c of r.rows) {
    if (leituras.get(Number(c.quadro_id))?.todos.has(c.id_origem) === true) voltam.push(c.id_origem);
    else if ([...leituras.values()].some((l) => l.todos.has(c.id_origem))) outroQuadro += 1;
  }
  const restaurados = voltam.length === 0 ? 0 : await emTransacao(d.pool, (db) => marcarVersao(db, S, voltam.map((id) => ({ id })), 'reaparecido', coletaId, d.agora()));
  await registrarContagem(d.pool, S, coletaId, 'varredura_reaparecido', { lidos: voltam.length, inseridos: restaurados, jaExistentes: voltam.length - restaurados, falhas: 0 });
  await registrarContagem(d.pool, S, coletaId, 'varredura_reaparecido_outro_quadro', { lidos: outroQuadro, inseridos: 0, jaExistentes: outroQuadro, falhas: 0 });
  return { restaurados, outroQuadro };
}

/**
 * Grava a marca do card, ou a volta dela (K-567): uma versão nova por card, cópia da última com a marca pedida (`excluido_detectado` ou
 * `fora_do_recorte`, nunca as duas; `reaparecido` desliga as duas) e, no 6a, o `quadro_id` novo (o payload não muda). Nunca UPDATE nem DELETE;
 * `excluido` e `fora_do_recorte` só partem de última versão sem marca; `reaparecido` só da marcada como excluída; a restrição `uq_stg_card`
 * (id_origem, anterior_sk) impede a duplicata (outra execução na mesma versão). Devolve quantas versões entraram.
 */
async function marcarVersao(db: Consultavel, S: Esquemas, itens: readonly ItemMarca[], marca: Marca, coletaId: number, agora: Date): Promise<number> {
  // literais fixos no SQL: nunca valor de fora
  const excluido = marca === 'excluido';
  const fora = marca === 'fora_do_recorte';
  const partida = marca === 'reaparecido' ? 's.excluido_detectado' : 'NOT s.excluido_detectado AND NOT s.fora_do_recorte';
  let marcados = 0;
  for (let i = 0; i < itens.length; i += LOTE_MARCACAO) {
    const lote = itens.slice(i, i + LOTE_MARCACAO);
    const r = await db.query(
      `INSERT INTO ${S.bm}.stg_card (id_origem, anterior_sk, payload_sha256, payload, quadro_id, arquivado, excluido_detectado, fora_do_recorte, coletado_em, coleta_id)
       SELECT s.id_origem, s.stg_sk, s.payload_sha256, s.payload, COALESCE(n.quadro, s.quadro_id), s.arquivado, ${excluido ? 'true' : 'false'}, ${fora ? 'true' : 'false'}, $2, $3
         FROM unnest($1::text[], $4::text[]) AS n(id, quadro) JOIN ${S.bm}.stg_card s ON s.id_origem = n.id
        WHERE ${partida}
          AND s.stg_sk = (SELECT max(u.stg_sk) FROM ${S.bm}.stg_card u WHERE u.id_origem = s.id_origem)
       ON CONFLICT ON CONSTRAINT uq_stg_card DO NOTHING`,
      [lote.map((x) => x.id), agora, coletaId, lote.map((x) => x.quadro ?? null)]);
    marcados += r.rowCount ?? 0;
  }
  return marcados;
}

const inteiroPositivo = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v > 0;
const TAMANHO_CONFERENCIA = 200;

/**
 * 6a: onde está cada candidato? `GET /cards?card_ids=<até 200>&fields=card_id,board_id&state=<estado>`, nos três estados, só dos ainda não achados.
 * Devolve id -> `board_id` do que foi achado; o que não consta foi excluído. Resposta fora do formato (A2 do parecer de segurança) é erro de
 * formato: `card_id` só entre os pedidos e `board_id` só inteiro positivo (como `idDeCard`); nada é marcado com valor estranho.
 */
async function conferirOndeEstao(cliente: Pick<ClienteHttp, 'get'>, ids: readonly string[]): Promise<Map<string, string>> {
  const achados = new Map<string, string>();
  for (const estado of ESTADOS) {
    const faltam = ids.filter((id) => !achados.has(id));
    for (let i = 0; i < faltam.length; i += TAMANHO_CONFERENCIA) {
      const pedido = faltam.slice(i, i + TAMANHO_CONFERENCIA);
      const pedidos = new Set(pedido);
      const itens = await lerTodasAsPaginas(cliente, '/cards', { card_ids: pedido.join(','), fields: 'card_id,board_id', state: estado, per_page: String(TAMANHO_CONFERENCIA) });
      for (const item of itens) {
        const id = idDeCard(item);
        const quadro = typeof item === 'object' && item !== null ? (item as Record<string, unknown>).board_id : undefined;
        if (id === null || !pedidos.has(id) || !inteiroPositivo(quadro)) throw new ErroBusinessMap('formato', 'conferência de card fora do formato');
        achados.set(id, String(quadro));
      }
    }
  }
  return achados;
}

/** Última versão sem marca dos cards cujo quadro gravado NÃO está na lista (29a). */
async function cardsDeQuadroRetirado(db: Consultavel, S: Esquemas, quadros: readonly number[]): Promise<{ id_origem: string; quadro_id: string }[]> {
  const r = await db.query<{ id_origem: string; quadro_id: string }>(
    `SELECT id_origem, quadro_id FROM (
       SELECT DISTINCT ON (id_origem) id_origem, quadro_id, excluido_detectado, fora_do_recorte FROM ${S.bm}.stg_card ORDER BY id_origem, stg_sk DESC
     ) u WHERE NOT u.excluido_detectado AND NOT u.fora_do_recorte AND u.quadro_id <> ALL($1::text[])`, [quadros.map(String)]);
  return r.rows;
}

/** Ids cuja última versão está marcada como fora do recorte (sem exclusão): quem aparecer num quadro da lista é alerta de carga inicial que faltou. */
async function idsForaDoRecorte(db: Consultavel, S: Esquemas): Promise<string[]> {
  const r = await db.query<{ id_origem: string }>(
    `SELECT id_origem FROM (
       SELECT DISTINCT ON (id_origem) id_origem, excluido_detectado, fora_do_recorte FROM ${S.bm}.stg_card ORDER BY id_origem, stg_sk DESC
     ) u WHERE u.fora_do_recorte AND NOT u.excluido_detectado`);
  return r.rows.map((l) => l.id_origem);
}

/** Entidade de contagem por quadro de origem (`varchar(40)`): só dígitos entram no nome. */
const entidadeDoQuadro = (quadro: string): string => `varredura_quadro_retirado_${/^\d{1,12}$/.test(quadro) ? quadro : 'outro'}`;

/**
 * Varredura de presença e reconciliação de contagem. Exclusão só com TODOS os quadros lidos por inteiro (um card movido de quadro some da
 * lista de um e aparece na de outro) e só do que não aparece em nenhum deles; a guarda de massa segura a execução inteira; antes de marcar, a
 * conferência por `card_ids` separa o excluído do movido (6a). A reconciliação de
 * um quadro só é gravada se as três leituras dele fecharam. Quem chama segura a trava da fonte (`executarVarredura`).
 */
export async function varrerPresenca(d: DepsVarredura): Promise<ResultadoVarredura> {
  if (d.quadros.length === 0) throw new ErroColetaBm('configuracao', 'BUSINESSMAP_QUADROS_IDS vazio');
  const S = d.S ?? esquemasDoAmbiente();
  await exigirEsquemaSemSeedNoPool(d.pool, S);
  const inicio = d.agora();
  const dia = diaCivil(inicio);
  await fecharInterrompidas(d.pool, S, inicio);
  // K-569 (ADR 0037): o corte geral das métricas vem da biblioteca (03:00Z = 00:00 de Brasília), o mesmo instante dos dois lados da contagem
  const desde = instanteInicioDosDados();
  const recorteDesde: string = INICIO_DOS_DADOS;
  // K-234 Lote 2b: endereço e quadros comparados com a base ANTES de qualquer GET; a recusa não grava o hash novo (a próxima conferência segue a base)
  const hashes = { host_sha256: sha256(d.hostBase), quadros_sha256: quadrosSha256(d.quadros) };
  const recusa = await recusaSemReconhecimento(d.pool, S, hashes);
  const aberta = await d.pool.query<{ coleta_id: string }>(
    `INSERT INTO ${S.bm}.ctl_coleta (tarefa, iniciado_em, status, sobreposicao_s, versao_coletor, parametros)
     VALUES ('${TAREFA_VARREDURA}', $1, 'em_andamento', 0, $2, $3::jsonb) RETURNING coleta_id`,
    [inicio, VERSAO_COLETOR_VARREDURA, JSON.stringify({ tipo: 'varredura', ...(recusa === null ? hashes : {}), recorte_desde: recorteDesde })]);
  const coletaId = Number(aberta.rows[0]!.coleta_id);
  if (recusa !== null) {
    const texto = `${recusa.codigo} (${recusa.chaves.join(', ')})`; // só nomes de chave
    await registrarFalha(d.pool, S, coletaId, 'coleta', recusa.codigo);
    await emTransacao(d.pool, (db) => fecharColeta(db, { fonte: 'businessmap', coletaId, status: 'falha', erroResumo: texto, agora: d.agora() }, S));
    throw new ErroColetaBm(recusa.codigo, `${texto}; ${ORIENTACAO_RECONHECER}`);
  }
  const falhas: string[] = [];
  try {
    const leituras = new Map<number, LeituraQuadro>();
    let lidos = 0;
    for (const quadro of d.quadros) {
      const l = await lerQuadro(d, S, coletaId, quadro, desde, falhas);
      leituras.set(quadro, l);
      for (const estado of ESTADOS) {
        lidos += l.lidos[estado];
        await registrarContagem(d.pool, S, coletaId, `varredura_${quadro}_${estado}`, { lidos: l.lidos[estado], inseridos: 0, jaExistentes: 0, falhas: 0 });
      }
    }
    // K-567: antes da base, para o card que voltou entrar na contagem da base e na reconciliação
    const reaparecidos = await restaurarReaparecidos(d, S, coletaId, leituras);
    const base = await cardsDaBase(d.pool, S, d.quadros);
    // quadro que volta sem nenhum card nos três estados, mas tinha cards na base: leitura incompleta (resposta vazia com status 200 não prova exclusão)
    for (const quadro of d.quadros) {
      const l = leituras.get(quadro)!;
      if (l.completo && ESTADOS.every((e) => l.lidos[e] === 0) && base.some((c) => c.quadro_id === String(quadro))) {
        l.completo = false;
        falhas.push('quadro_vazio');
        await registrarFalha(d.pool, S, coletaId, `varredura_${quadro}`, 'quadro_vazio');
      }
    }
    const todosCompletos = [...leituras.values()].every((l) => l.completo);
    const vistos = new Set<string>();
    for (const l of leituras.values()) for (const id of l.todos) vistos.add(id);
    const candidatos = todosCompletos ? base.filter((c) => !vistos.has(c.id_origem)).map((c) => c.id_origem) : [];

    let guardaDeMassa = false;
    let conferenciaFalhou = false;
    const paraExcluir: ItemMarca[] = [];
    const paraFora: ItemMarca[] = [];
    if (candidatos.length > 0) {
      if (candidatos.length * 100 > (d.limiteMassaPercentual ?? LIMITE_MASSA_PERCENTUAL) * base.length) {
        guardaDeMassa = true;
        falhas.push('exclusao_em_massa');
        await registrarFalha(d.pool, S, coletaId, 'varredura_exclusao', 'exclusao_em_massa');
      } else {
        // 6a: a guarda mediu os candidatos; só depois da conferência por `card_ids` se sabe quem foi excluído e quem foi para quadro de fora
        try {
          const achados = await conferirOndeEstao(d.cliente, candidatos);
          const naLista = new Set(d.quadros.map(String));
          for (const id of candidatos) {
            const quadro = achados.get(id);
            if (quadro === undefined) paraExcluir.push({ id });
            else if (!naLista.has(quadro)) paraFora.push({ id, quadro });
            // achado num quadro da lista: nada é marcado, a coleta relê o card (mudar de quadro muda o `last_modified`)
          }
        } catch (e) {
          if (!(e instanceof ErroBusinessMap)) throw e;
          conferenciaFalhou = true;
          falhas.push(e.tipo === 'formato' ? 'conferencia_formato' : 'conferencia');
          await registrarFalha(d.pool, S, coletaId, 'varredura_conferencia', falhaGravada(e));
        }
      }
    }
    // 29a: quadro retirado da lista (a lista só muda com o reconhecimento do dono). Sem GET; só com todos os quadros lidos por inteiro e sem falha de conferência
    const deQuadroRetirado = todosCompletos && !conferenciaFalhou
      ? (await cardsDeQuadroRetirado(d.pool, S, d.quadros)).filter((c) => !vistos.has(c.id_origem))
      : [];
    const retiradoPorQuadro: Record<string, number> = {};
    for (const c of deQuadroRetirado) retiradoPorQuadro[c.quadro_id] = (retiradoPorQuadro[c.quadro_id] ?? 0) + 1;
    const foraVisto = (await idsForaDoRecorte(d.pool, S)).filter((id) => vistos.has(id)).length;

    let marcados = 0;
    let marcadosFora = 0;
    let marcadosRetirado = 0;
    if (!conferenciaFalhou && paraExcluir.length + paraFora.length + deQuadroRetirado.length > 0) {
      const t = d.agora();
      await emTransacao(d.pool, async (db) => {
        if (paraExcluir.length > 0) marcados = await marcarVersao(db, S, paraExcluir, 'excluido', coletaId, t);
        if (paraFora.length > 0) marcadosFora = await marcarVersao(db, S, paraFora, 'fora_do_recorte', coletaId, t);
        if (deQuadroRetirado.length > 0) marcadosRetirado = await marcarVersao(db, S, deQuadroRetirado.map((c) => ({ id: c.id_origem })), 'fora_do_recorte', coletaId, t);
      });
    }
    // K-647: `lidos` fecha com inseridos + já existentes + falhas; o movido (6a) e o achado na lista não são exclusão (o movido conta em `varredura_fora_do_recorte`)
    const semResposta = guardaDeMassa || conferenciaFalhou;
    await registrarContagem(d.pool, S, coletaId, 'varredura_excluido_detectado', { lidos: semResposta ? candidatos.length : paraExcluir.length, inseridos: marcados, jaExistentes: semResposta ? 0 : paraExcluir.length - marcados, falhas: semResposta ? candidatos.length : 0 });
    await registrarContagem(d.pool, S, coletaId, 'varredura_fora_do_recorte', { lidos: paraFora.length, inseridos: marcadosFora, jaExistentes: paraFora.length - marcadosFora, falhas: 0 });
    await registrarContagem(d.pool, S, coletaId, 'varredura_quadro_retirado', { lidos: deQuadroRetirado.length, inseridos: marcadosRetirado, jaExistentes: deQuadroRetirado.length - marcadosRetirado, falhas: 0 });
    // A1 do parecer de segurança: o tamanho do efeito do 29a por quadro de origem, para o dono ver qual quadro saiu
    for (const [quadro, n] of Object.entries(retiradoPorQuadro)) {
      await registrarContagem(d.pool, S, coletaId, entidadeDoQuadro(quadro), { lidos: n, inseridos: 0, jaExistentes: 0, falhas: 0 });
    }
    await registrarContagem(d.pool, S, coletaId, 'varredura_fora_visto', { lidos: foraVisto, inseridos: 0, jaExistentes: 0, falhas: 0 });

    // reconciliação: o que a base tem do quadro (sem os recém-marcados) contra o que a ferramenta lista no recorte
    const retirados = new Set([...paraExcluir, ...paraFora].map((x) => x.id));
    const quadros: ResumoQuadroVarredura[] = [];
    for (const quadro of d.quadros) {
      const l = leituras.get(quadro)!;
      const resumo: ResumoQuadroVarredura = { quadro, completo: l.completo, lidos: l.lidos, reconciliacao: [] };
      quadros.push(resumo);
      if (!l.completo) continue;
      const doQuadro = base.filter((c) => c.quadro_id === String(quadro) && !retirados.has(c.id_origem));
      const doRecorte = doQuadro.filter((c) => baseNoRecorte(c, desde));
      const pares: [string, number, number][] = [
        ['cards_no_recorte', l.recorte.size, doRecorte.length],
        ['arquivados_no_recorte', l.arquivadosNoRecorte.size, doRecorte.filter((c) => c.arquivado).length],
      ];
      for (const [tipo, ferramenta, naBase] of pares) {
        const pct = divergenciaPct(ferramenta, naBase);
        const r = await d.pool.query(
          `INSERT INTO ${S.bm}.ctl_reconciliacao (dia, entidade, tipo, contagem_ferramenta, contagem_base, divergencia_pct)
           VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT ON CONSTRAINT ctl_reconciliacao_pkey DO NOTHING`,
          [dia, `card_${quadro}`, tipo, ferramenta, naBase, pct]);
        resumo.reconciliacao.push({ tipo, contagemFerramenta: ferramenta, contagemBase: naBase, divergenciaPct: pct, gravada: (r.rowCount ?? 0) > 0 });
      }
    }

    const estado: StatusFinal = falhas.length === 0 ? 'sucesso' : lidos > 0 ? 'parcial' : 'falha';
    await emTransacao(d.pool, (db) => fecharColeta(db, {
      fonte: 'businessmap', coletaId, status: estado, agora: d.agora(),
      erroResumo: estado === 'sucesso' ? null : `varredura: ${falhas.length} falha(s) (${[...new Set(falhas)].join(', ')})`.slice(0, 500),
    }, S));
    const porCodigo: Record<string, number> = {};
    for (const f of falhas) porCodigo[f] = (porCodigo[f] ?? 0) + 1;
    return {
      coletaId, estado, dia, recorteDesde, quadros, reaparecidos: { restaurados: reaparecidos.restaurados, outroQuadro: reaparecidos.outroQuadro },
      excluidos: { candidatos: candidatos.length, marcados, guardaDeMassa, adiadosPorLeituraIncompleta: !todosCompletos },
      foraDoRecorte: { movidos: paraFora.length, marcados: marcadosFora, quadroRetirado: marcadosRetirado, quadroRetiradoPorQuadro: retiradoPorQuadro, foraVisto, conferenciaFalhou },
      falhas: porCodigo,
    };
  } catch (e) {
    // erro de banco ou de programação: fecha como falha (sem a mensagem, que pode trazer valor) e repassa
    await emTransacao(d.pool, (db) => fecharColeta(db, { fonte: 'businessmap', coletaId, status: 'falha', erroResumo: 'desconhecido: erro-interno', agora: d.agora() }, S)).catch(() => undefined);
    throw e;
  }
}

/** Executa a varredura sob a trava da fonte; sem a trava, recusa (outra coleta do BusinessMap está rodando). */
export async function executarVarredura(d: DepsVarredura): Promise<ResultadoVarredura> {
  const r = await comTravaDaFonte(d.pool, 'businessmap', () => varrerPresenca(d));
  if (!r.executou) throw new ErroColetaBm('trava', 'outra coleta do BusinessMap em andamento');
  return r.valor;
}

/** Sem argumentos: qualquer um é recusado com a linha de uso (sem eco do valor recebido). */
export function analisarArgumentosVarredura(argv: readonly string[]): void {
  if (argv.length > 0) throw new ErroColetaBm('uso', 'uso: bm:varredura (sem argumentos)');
}
