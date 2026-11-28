import { esquemasDoAmbiente, type Esquemas } from '../../plataforma/db/esquemas.js';
import { emTransacao, type PoolLike } from '../../plataforma/db/pool.js';
import { comTravaDaFonte } from '../../plataforma/db/trava.js';
import type { ClienteHttp } from '../../plataforma/http.js';
import { coletarCards, ErroColetaBm, type DepsColeta, inicioDaCarga, type ModoColeta, type ResultadoColeta } from './coleta.js';
import type { ResultadoApontamento } from './apontamento/coleta.js';
import type { ResumoToque } from './toque-coleta.js';
import type { Conferencia } from './conferencia.js';
import { projetarBusinessMap, type ResultadoProjecao } from './projetor.js';
import {
  lerReferenciaReal, registrarFolhasSemConferencia, sincronizarReferencia, type Motivo, type MotivosPorChave, type Resultado,
} from './referencia.js';

// Comando manual da coleta do BusinessMap (F3, plano 052; sem registro na agenda, H-20 = C): `bm:coleta carga-inicial|incremental`.
// Orquestra a trava da fonte, a carga da referência da F2 (A2 da segurança e A2 do review da F2) e a coleta dos cards.

export interface ArgsColeta {
  modo: 'carga-inicial' | 'incremental';
  inicio?: string;
  motivo?: Motivo | MotivosPorChave;
  /** Projeta o staging logo depois da coleta, na mesma execução: é o que leva os responsáveis lidos em memória ao projetor (I-2). */
  projetar?: boolean;
  /** K-234: reconhece mudança de endereço ou de quadros; a lista mudada passa pela conferência de versão e o campo novo relê os cards antigos (L4), como em `DepsColeta.reconhecerMudanca`. */
  reconhecerMudanca?: boolean;
}

const TABELAS_REF = 'ref_quadro|ref_workflow|ref_coluna|ref_tipo_card';
const MOTIVO_CHAVE = new RegExp(`^--motivo-chave=(${TABELAS_REF}):([0-9A-Za-z|_-]{1,64})=(processo|correcao)$`);
const USO = 'uso: bm:coleta carga-inicial|incremental [--inicio=AAAA-MM-DD (só carga-inicial)] [--motivo=processo|correcao | --motivo-chave=tabela:chave=processo|correcao ...] [--projetar] [--reconhecer-mudanca]';

/** Argumentos do comando. Qualquer coisa fora do formato é recusada com a linha de uso (sem eco do valor recebido). */
export function analisarArgumentos(argv: readonly string[]): ArgsColeta {
  const [modo, ...opcoes] = argv;
  if (modo !== 'carga-inicial' && modo !== 'incremental') throw new ErroColetaBm('uso', USO);
  let inicio: string | undefined;
  let global: Motivo | undefined;
  let projetar = false;
  let reconhecer = false;
  const porChave = new Map<string, Motivo>();
  for (const o of opcoes) {
    const i = /^--inicio=(\d{4}-\d{2}-\d{2})$/.exec(o);
    const g = /^--motivo=(processo|correcao)$/.exec(o);
    const k = MOTIVO_CHAVE.exec(o);
    if (o === '--projetar' && !projetar) projetar = true;
    else if (o === '--reconhecer-mudanca' && !reconhecer) reconhecer = true;
    else if (i !== null && modo === 'carga-inicial' && inicio === undefined && !Number.isNaN(Date.parse(i[1]!))) inicio = i[1]!;
    else if (g !== null && global === undefined) global = g[1] as Motivo;
    else if (k !== null) porChave.set(`${k[1]} ${k[2]}`, k[3] as Motivo);
    else throw new ErroColetaBm('uso', USO);
  }
  if (global !== undefined && porChave.size > 0) throw new ErroColetaBm('uso', `${USO} (use --motivo ou --motivo-chave, não os dois)`);
  return {
    modo, ...(inicio === undefined ? {} : { inicio }), ...(global !== undefined ? { motivo: global } : porChave.size > 0 ? { motivo: porChave } : {}),
    ...(projetar ? { projetar } : {}), ...(reconhecer ? { reconhecerMudanca: true } : {}),
  };
}

export interface DepsComando {
  cliente: Pick<ClienteHttp, 'get'>;
  /** K-644: rastro da repetição por 429 da coleta de cards (repassado a `coletarCards`). */
  registrarRetentativa?: DepsColeta['registrarRetentativa'];
  /** Papel `dspd_coletor`: cards, controle, `dim_responsavel` e a contagem da referência. */
  poolColetor: PoolLike;
  /** Papel `dspd_ref`: só a transação da carga da referência. */
  poolRef: PoolLike;
  conf: Conferencia;
  quadros: readonly number[];
  hostBase: string;
  agora: () => Date;
  paginaTamanho?: number;
  S?: Esquemas;
  /** Sal da lista de supressão, passado à coleta de cards (pedido 059, A1 da segurança): `/users` nunca recria quem foi eliminado. */
  sal?: string;
  /** Chave BM_TIPOS_NOME_REAL, repassada à projeção da mesma execução (P-113-TIPOS = 2a). */
  tiposNomeReal?: boolean;
  /**
   * Pedido 059 (ADR 0025 item 3): etapa do worklog, depois dos cards e da projeção e sob a MESMA trava da fonte. Só roda no incremental, com
   * `--projetar` (o escopo e a hierarquia vêm de `dim_card`, que só a projeção atualiza: A6 do review da coleta) e se a coleta de cards não
   * falhou. Falha dela por código (sem carga inicial do worklog, sem dicionário) não derruba o comando: vai em `apontamento.falha` (A5).
   * Quem monta a etapa (a entrada) liga a função de classificação e o sal da supressão; o pool do coletor chega por argumento, o mesmo da coleta.
   */
  etapaApontamento?: (poolColetor: PoolLike) => Promise<ResultadoApontamento>;
  /**
   * Pedido 105 (O22, ADR 0020 R6-9): etapa do primeiro toque, depois dos cards e da projeção, sob a MESMA trava da fonte e com teto de chamadas próprio. Só roda no
   * incremental com `--projetar` (o conjunto vem de `dim_card`) e se a coleta de cards não falhou. Falha conhecida dela vai em `toque.falha` por código.
   */
  etapaToque?: (poolColetor: PoolLike) => Promise<ResumoToque>;
  /** Saída do aviso para o operador (a entrada liga ao log e ao stderr); recebe só texto fixo. */
  avisar?: (codigo: string, mensagem: string) => void;
}

/**
 * A2 da segurança da F2: a carga da referência roda em UMA transação com o papel de referência (rollback sem linha nova nem fechada
 * se algo falhar); o `dspd_coletor` só escreve a contagem de folhas sem conferência; a estrutura lida não é logada em lugar nenhum.
 */
export function etapaReferencia(
  d: DepsComando, hoje: string, inicioCarga: string, motivo: ArgsColeta['motivo'], chavesSemPendencia: string[] = [],
): (coletaId: number, ctx?: { inicioCarga: string | null }) => Promise<Resultado> {
  const S = d.S ?? esquemasDoAmbiente();
  // A6 do review da F3: na retomada, a referência recebe o início da carga retomada (`ctx`), não o de hoje
  return async (coletaId, ctx) => {
    const lida = await lerReferenciaReal(d.cliente, d.quadros);
    const r = await emTransacao(d.poolRef, (db) => sincronizarReferencia(db, lida, d.conf, { hoje, inicioCarga: ctx?.inicioCarga ?? inicioCarga, motivo, agora: d.agora() }, S));
    await registrarFolhasSemConferencia(d.poolColetor, coletaId, r.semConferencia, S);
    chavesSemPendencia.push(...r.chavesSemPendencia);
    return r;
  };
}

/** Executa a coleta sob a trava da fonte; sem a trava, recusa (outra coleta do BusinessMap está rodando). */
/** A etapa do worklog não pôde rodar: só o código (`sem-marca`, `dicionario`, `configuracao`...), nunca a mensagem. Os cards já estão gravados. */
export interface FalhaEtapaApontamento { falha: string }
export type ResultadoComando = ResultadoColeta & {
  projecao: ResultadoProjecao | null; apontamento: ResultadoApontamento | FalhaEtapaApontamento | null; toque: ResumoToque | FalhaEtapaApontamento | null;
  /** Avisos fixos da execução (só códigos, nunca valor de segredo). K-382: `apontamento-sem-sal` = etapa do Apontamento pulada por falta de `PESSOA_ELIMINADA_SAL`. */
  avisos: string[];
};

export const AVISO_APONTAMENTO_SEM_SAL = 'apontamento-sem-sal';
/** K-650: `--motivo-chave` com chave que não casa com mudança de significado desta carga (a coleta segue; só avisa, com as chaves de referência, nunca valor de pessoa). */
export const AVISO_MOTIVO_CHAVE_SEM_PENDENCIA = 'motivo-chave-sem-pendencia';
/** K-573 (A do review E1.494): a execução foi a releitura dos cards antigos por campo novo; pesada como uma carga inicial, só GET. Texto fixo, sem dado. */
export const AVISO_RELEITURA = 'releitura';
export const MENSAGEM_RELEITURA = 'esta execução foi a RELEITURA dos cards antigos (campo novo reconhecido): leu todos os quadros desde o menor inicio_carga, com o volume e o tempo de uma carga inicial, só GET; se cair no meio, a próxima retoma pelas páginas; programe fora do horário de uso';
export const MENSAGEM_APONTAMENTO_SEM_SAL = 'etapa do Apontamento PULADA: PESSOA_ELIMINADA_SAL ausente (mínimo 32 bytes); o Apontamento fica sem dado até configurá-la';

export async function executarColeta(d: DepsComando, args: ArgsColeta): Promise<ResultadoComando> {
  if (d.quadros.length === 0) throw new ErroColetaBm('configuracao', 'BUSINESSMAP_QUADROS_IDS vazio');
  const agora = d.agora();
  const modo: ModoColeta = args.modo === 'carga-inicial' ? { tipo: 'carga_inicial', inicio: args.inicio } : { tipo: 'incremental' };
  const responsaveis = new Map<string, string[]>();
  const chavesSemPendencia: string[] = [];
  const r = await comTravaDaFonte(d.poolColetor, 'businessmap', async () => {
    const coleta = await coletarCards({
      cliente: d.cliente, pool: d.poolColetor, ...(d.S === undefined ? {} : { S: d.S }), quadros: d.quadros, hostBase: d.hostBase, agora: d.agora,
      ...(args.reconhecerMudanca === true ? { reconhecerMudanca: true } : {}),
      ...(d.registrarRetentativa === undefined ? {} : { registrarRetentativa: d.registrarRetentativa }),
      ...(d.paginaTamanho === undefined ? {} : { paginaTamanho: d.paginaTamanho }),
      etapaReferencia: etapaReferencia(d, agora.toISOString().slice(0, 10), args.inicio ?? inicioDaCarga(agora), args.motivo, chavesSemPendencia),
      ...(args.projetar === true ? { responsaveis } : {}),
      ...(d.sal === undefined ? {} : { sal: d.sal }),
    }, modo);
    // F4: com a coleta que gravou staging (sucesso ou parcial), projeta na mesma execução e sob a mesma trava
    const projecao = args.projetar === true && coleta.estado !== 'falha'
      ? await projetarBusinessMap({ pool: d.poolColetor, ...(d.S === undefined ? {} : { S: d.S }), agora: d.agora, responsaveis, ...(d.tiposNomeReal === true ? { tiposNomeReal: true } : {}) })
      : null;
    let apontamento: ResultadoApontamento | FalhaEtapaApontamento | null = null;
    if (args.modo === 'incremental' && args.projetar === true && coleta.estado !== 'falha' && d.etapaApontamento !== undefined) {
      try {
        apontamento = await d.etapaApontamento(d.poolColetor);
      } catch (e) {
        // A5 do review: os cards (e a projeção) já foram gravados; a falha conhecida do worklog fica só com o código e não esconde o resultado deles
        if (!(e instanceof ErroColetaBm)) throw e;
        apontamento = { falha: e.codigo };
      }
    }
    // K-382: o Apontamento era esperado (incremental com --projetar, cards ok) e a etapa não existe por falta do sal: avisa em vez de sumir calada
    const avisos: string[] = [];
    if (args.modo === 'incremental' && args.projetar === true && coleta.estado !== 'falha' && d.etapaApontamento === undefined && d.sal === undefined) {
      avisos.push(AVISO_APONTAMENTO_SEM_SAL);
      d.avisar?.(AVISO_APONTAMENTO_SEM_SAL, MENSAGEM_APONTAMENTO_SEM_SAL);
    }
    if (coleta.releitura) d.avisar?.(AVISO_RELEITURA, MENSAGEM_RELEITURA);
    if (chavesSemPendencia.length > 0) {
      avisos.push(AVISO_MOTIVO_CHAVE_SEM_PENDENCIA);
      d.avisar?.(AVISO_MOTIVO_CHAVE_SEM_PENDENCIA, `--motivo-chave sem mudança pendente (nada a registrar para): ${[...new Set(chavesSemPendencia)].join(', ')}`);
    }
    let toque: ResumoToque | FalhaEtapaApontamento | null = null;
    if (args.modo === 'incremental' && args.projetar === true && coleta.estado !== 'falha' && d.etapaToque !== undefined) {
      try {
        toque = await d.etapaToque(d.poolColetor);
      } catch (e) {
        if (!(e instanceof ErroColetaBm)) throw e;
        toque = { falha: e.codigo };
      }
    }
    return { ...coleta, projecao, apontamento, toque, avisos };
  });
  if (!r.executou) throw new ErroColetaBm('trava', 'outra coleta do BusinessMap em andamento');
  return r.valor;
}
