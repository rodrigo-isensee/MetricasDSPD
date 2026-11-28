import type { Esquemas } from '../../plataforma/db/esquemas.js';
import { emTransacao, type PoolLike } from '../../plataforma/db/pool.js';
import { comTravaDaFonte } from '../../plataforma/db/trava.js';
import {
  Contadores, camposEtapa, registroChamado, registroContagem, registroEtapas, registroSaida, reincidente90d, type ChamadoLido, type DominiosEtapa, type EtapaLida, type ListasRecorte, type OrdemFluxo,
} from './allow-list.js';
import { comSessaoMysql, type DepsCliente, type SessaoMysql } from './cliente-mysql.js';
import { modoDeReconhecimento, type AmbienteColeta, type ConfigAcelerato } from './config.js';
import {
  exigirVersaoDaNatureza, exigirVersaoDasListas, exigirVersaoDoCodigo, hashesDasListas, montarParametros, naturezaSha256, parametrosDiferentes, registrarContagens, registrarFalha, registrarSucesso, ultimoSucesso,
  type Contagem, type CriterioDoCodigo, type ParametrosColeta, type TarefaAcelerato,
} from './controle.js';
import { ErroColeta, comoErroColeta, exigirEsquemaSemSeedNoPool, repetivel } from './erros.js';
import { NOMES_CAMPO_FATIA_F1, NOMES_ETAPA_LISTA, NOMES_ETAPA_PREENCHIDO } from './listas-fechadas.js';
import { carregarNaturezaPorPrefixo } from './projetor.js';
import { carregarDominiosEtapaLidos, carregarListasLidas, carregarOrdemFluxo } from './referencia.js';
import { DATA_MINIMA, prefixoParaLike, Q1_CHAMADOS, Q2_ETAPAS, Q3_CAMPOS, Q4_FORA_ORGANIZACOES, Q5_SAIDA, Q6_CAMPOS_ETAPA_LISTA, Q7_CAMPOS_ETAPA_PREENCHIDO, TAMANHO_PAGINA, expandir } from './sql.js';
import {
  chamadosConhecidos, gravarChamado, gravarEtapa, ultimasDeChamados, ultimasDeEtapas, type MarcasStaging, type Registro,
} from './staging.js';
import { instanteParaTexto, textoParaInstante } from './tempo.js';
import type { TlsPreparado } from './tls.js';

/**
 * Coletor do Acelerato, F1 (ADR 0023, itens 1 a 6; plano 056 §4): lê a tabela MySQL só leitura até o staging, sem dado de
 * pessoa. Duas fases: (1) lê toda a origem para a memória, dentro de UMA sessão só leitura (com até 3 tentativas para rede
 * e tempo esgotado); (2) grava tudo no PostgreSQL numa transação só, com a linha de `ctl_coleta` já no resultado final.
 * Falha em qualquer fase: nada é gravado no staging, e a falha vira uma linha de controle só com o código.
 */
export type ModoColeta = 'incremental' | 'releitura';
export type LogColeta = {
  info: (obj: Record<string, unknown>, msg: string) => void;
  error: (obj: Record<string, unknown>, msg: string) => void;
  warn: (obj: Record<string, unknown>, msg: string) => void;
};
export type DepsColeta = {
  pool: PoolLike;
  config: ConfigAcelerato;
  tls: TlsPreparado;
  S: Esquemas;
  agora: () => Date;
  log: LogColeta;
  cliente?: DepsCliente;
  /** Espera entre tentativas; o teste injeta uma que não espera. */
  dormir?: (ms: number) => Promise<void>;
  /** Mudança de lista, de SQL ou de origem reconhecida por uma pessoa (T2.6): sem isto, e fora da homologação (`ambiente`), a coleta é recusada. */
  reconhecerMudanca?: boolean;
  /** K-593: ambiente da coleta (`DSPD_AMBIENTE`). Ausente vale `producao`: a trava de mudança de critério fica ligada. */
  ambiente?: AmbienteColeta;
  /** Entradas de critério com `codigo` (E10, Lote 3); sem elas, reconhecer mudança de SQL, colunas ou campos é recusado. */
  criteriosDoCodigo?: readonly CriterioDoCodigo[];
};

export type ResultadoColeta =
  | { estado: 'em-uso' }
  | {
      estado: 'ok';
      coletaId: number;
      modo: ModoColeta;
      chamados: { lidos: number; inseridos: number; jaExistentes: number };
      etapas: { lidos: number; inseridos: number; jaExistentes: number };
      foraDoRecorte: number;
      ausentes: number;
      /** Chamados das equipes do recorte, com categoria de incidente, fora das organizações do recorte (só contagem; K-598); `null` se não foi medido nesta coleta. */
      foraOrganizacoes: number | null;
      contagens: Record<string, number>;
      sincronizadoEmMax: string | null;
      marcaDagua: string | null;
      semNovidade: boolean;
    };

export const esperar = (ms: number): Promise<void> => new Promise<void>((r) => { setTimeout(r, ms); });
const ESPERAS_MS = [1000, 4000] as const;
const TENTATIVAS = 3;
const LOTE_IDS = 1000;

type ChamadoCompleto = { chamado: ChamadoLido; etapas: EtapaLida[] };
type Leitura = {
  chamados: ChamadoCompleto[];
  contadores: Contadores;
  foraOrganizacoes: number | null;
  presentes: Set<string>;
  saida: { fora: Set<string>; ausentes: Set<string> };
  maxAtualizacao: string | null;
  maxSincronizado: string | null;
};

const agrupar = (linhas: readonly Record<string, unknown>[]): Map<string, Record<string, unknown>[]> => {
  const m = new Map<string, Record<string, unknown>[]>();
  for (const l of linhas) {
    const k = String(l.ticket_key);
    const g = m.get(k);
    if (g) g.push(l); else m.set(k, [l]);
  }
  return m;
};
const lotes = <T>(itens: readonly T[], n: number): T[][] => {
  const r: T[][] = [];
  for (let i = 0; i < itens.length; i += n) r.push(itens.slice(i, i + n));
  return r;
};
const chaves = (m: ReadonlyMap<number, string>): number[] => [...m.keys()];

type PedidoLeitura = {
  listas: ListasRecorte; dominiosEtapa: DominiosEtapa; ordemFluxo: OrdemFluxo; inicio: string; medirForaOrganizacoes: boolean; prefixosIncidente: readonly string[]; conhecidos: ReadonlyMap<string, MarcasStaging> | null;
};

async function prefixosDeIncidente(db: PoolLike, S: Esquemas): Promise<string[]> {
  const natureza = await carregarNaturezaPorPrefixo(db, S);
  const prefixos = [...natureza.entries()].filter(([, n]) => n === 'incidente').map(([p]) => p);
  if (prefixos.length === 0) throw new ErroColeta('listas-vazias', { entidade: 'ref_dominio', coluna: 'natureza_prefixo' });
  return prefixos;
}

/** Uma passada de leitura da origem, com contadores novos (uma nova tentativa recomeça do zero). */
async function ler(s: SessaoMysql, p: PedidoLeitura): Promise<Leitura> {
  const { listas } = p;
  const L: Leitura = {
    chamados: [], contadores: new Contadores(), foraOrganizacoes: null, presentes: new Set(),
    saida: { fora: new Set(), ausentes: new Set() }, maxAtualizacao: null, maxSincronizado: null,
  };
  const tamanhos = { tipos: listas.tipos.size, organizacoes: listas.organizacoes.size, equipes: listas.equipes.size };
  let cursor = { data: p.inicio, chave: 0 };
  for (;;) {
    const linhas = await s.consultar(expandir(Q1_CHAMADOS, tamanhos), [
      ...chaves(listas.tipos), ...chaves(listas.organizacoes), ...chaves(listas.equipes), p.inicio, cursor.data, cursor.data, cursor.chave,
    ]);
    if (linhas.length === 0) break;
    const pagina = linhas.map((l) => registroChamado(l, listas, L.contadores));
    const ids = pagina.map((c) => Number(c.idOrigem));
    const etapas = agrupar(await s.consultar(expandir(Q2_ETAPAS, { chaves: ids.length }), ids));
    const campos = agrupar(await s.consultar(expandir(Q3_CAMPOS, { chaves: ids.length, nomes: NOMES_CAMPO_FATIA_F1.length }), [...ids, ...NOMES_CAMPO_FATIA_F1]));
    const etapaLista = agrupar(await s.consultar(expandir(Q6_CAMPOS_ETAPA_LISTA, { chaves: ids.length, nomes: NOMES_ETAPA_LISTA.length }), [...ids, ...NOMES_ETAPA_LISTA]));
    const etapaPreenchido = agrupar(await s.consultar(expandir(Q7_CAMPOS_ETAPA_PREENCHIDO, { chaves: ids.length, nomes: NOMES_ETAPA_PREENCHIDO.length }), [...ids, ...NOMES_ETAPA_PREENCHIDO]));
    for (const chamado of pagina) {
      const doChamado = registroEtapas(etapas.get(chamado.idOrigem) ?? [], listas, L.contadores);
      if (doChamado.length === 0) L.contadores.somar('chamado_sem_etapas');
      chamado.payload.campos = {
        reincidente_90d: reincidente90d(campos.get(chamado.idOrigem) ?? [], L.contadores),
        ...camposEtapa(etapaLista.get(chamado.idOrigem) ?? [], etapaPreenchido.get(chamado.idOrigem) ?? [], p.dominiosEtapa, p.ordemFluxo, L.contadores),
      };
      L.chamados.push({ chamado, etapas: doChamado });
      L.presentes.add(chamado.idOrigem);
      if (L.maxAtualizacao === null || chamado.dataAtualizacao > L.maxAtualizacao) L.maxAtualizacao = chamado.dataAtualizacao;
      if (chamado.sincronizadoEm !== null && (L.maxSincronizado === null || chamado.sincronizadoEm > L.maxSincronizado)) L.maxSincronizado = chamado.sincronizadoEm;
    }
    if (linhas.length < TAMANHO_PAGINA) break;
    const ultimo = pagina[pagina.length - 1]!;
    const proximo = { data: ultimo.dataAtualizacao, chave: Number(ultimo.idOrigem) };
    if (proximo.data === cursor.data && proximo.chave === cursor.chave) throw new ErroColeta('erro-origem', { entidade: 'chamado' });
    cursor = proximo;
  }
  if (p.medirForaOrganizacoes) {
    const r = await s.consultar(expandir(Q4_FORA_ORGANIZACOES, { ...tamanhos, prefixos: p.prefixosIncidente.length }), [...chaves(listas.tipos), ...chaves(listas.equipes), ...chaves(listas.organizacoes), ...p.prefixosIncidente.map(prefixoParaLike)]);
    L.foraOrganizacoes = registroContagem(r[0]);
  }
  if (p.conhecidos !== null) await lerSaida(s, p.conhecidos, listas, L);
  return L;
}

/** Saída do recorte (releitura): ids conhecidos e não vistos (inclusive os já ausentes, que podem reaparecer), só por chave; presente fora do recorte ou ausente da tabela. */
async function lerSaida(s: SessaoMysql, conhecidos: ReadonlyMap<string, MarcasStaging>, listas: ListasRecorte, L: Leitura): Promise<void> {
  const naoVistos = [...conhecidos.entries()].filter(([id]) => !L.presentes.has(id)).map(([id]) => id);
  for (const lote of lotes(naoVistos, LOTE_IDS)) {
    const linhas = (await s.consultar(expandir(Q5_SAIDA, { ids: lote.length }), lote.map(Number))).map(registroSaida);
    const achados = new Set<string>();
    for (const l of linhas) {
      achados.add(l.idOrigem);
      const dentro = l.tipo !== null && l.organizacao !== null && l.equipe !== null
        && listas.tipos.has(l.tipo) && listas.organizacoes.has(l.organizacao) && listas.equipes.has(l.equipe);
      if (dentro) L.contadores.somar('saida_inconsistente'); else L.saida.fora.add(l.idOrigem);
    }
    for (const id of lote) if (!achados.has(id)) L.saida.ausentes.add(id);
  }
  // Recarga suspeita (M7): acima de 5% (estritamente maior: ausentes * 20 > conhecidos) a coleta para sem gravar as ausências.
  // Só as ausências NOVAS contam: quem já estava marcado ausente e continua ausente não entra na conta (R2: os ausentes são reconsultados).
  const novasAusencias = [...L.saida.ausentes].filter((id) => !conhecidos.get(id)!.ausente).length;
  if (novasAusencias * 20 > conhecidos.size) throw new ErroColeta('recarga-suspeita', { entidade: 'chamado' });
}

const somar = (a: { lidos: number; inseridos: number; jaExistentes: number }, r: 'inserido' | 'ja_existente'): void => {
  a.lidos += 1;
  if (r === 'inserido') a.inseridos += 1; else a.jaExistentes += 1;
};

/** Executa a coleta sob a trava da fonte. Falha vira linha de controle e é relançada como `ErroColeta`. */
export async function coletarAcelerato(d: DepsColeta, modo: ModoColeta): Promise<ResultadoColeta> {
  const iniciadoEm = d.agora();
  let tarefa: TarefaAcelerato = modo === 'incremental' ? 'coleta_incremental' : 'varredura';
  let tentativas = 1;
  try {
    // A2 do review do P1: a guarda do seed roda dentro da trava da fonte (como a da outra fonte), antes de qualquer leitura da origem ou escrita.
    const r = await comTravaDaFonte(d.pool, 'acelerato', async () => {
      await exigirEsquemaSemSeedNoPool(d.pool, d.S);
      return executar(d, modo, tarefa, iniciadoEm, (n) => { tentativas = n; }, (t) => { tarefa = t; });
    });
    if (!r.executou) return { estado: 'em-uso' };
    d.log.info({ modo, coletaId: r.valor.coletaId, chamados: r.valor.chamados, etapas: r.valor.etapas, semNovidade: r.valor.semNovidade }, 'coleta do Acelerato concluída');
    return r.valor;
  } catch (e) {
    const erro = comoErroColeta(e);
    d.log.error(erro.paraLog(), 'coleta do Acelerato falhou');
    // A guarda do seed recusa antes de escrever: nem a linha de falha entra num esquema com seed (o log acima já guarda o código).
    if (erro.codigo === 'esquema-com-seed') throw erro;
    // Registro da falha: só código, entidade e id_origem. Se nem isto grava, o log acima já tem o código.
    await registrarFalha(d.pool, d.S, { tarefa, iniciadoEm, finalizadoEm: d.agora(), erro, tentativas })
      .catch(() => { d.log.error({ codigo: erro.codigo }, 'falha da coleta não pôde ser registrada em ctl_coleta'); });
    throw erro;
  }
}

async function executar(
  d: DepsColeta, modoPedido: ModoColeta, tarefaPedida: TarefaAcelerato, iniciadoEm: Date, anotarTentativas: (n: number) => void, anotarTarefa: (t: TarefaAcelerato) => void,
): Promise<Extract<ResultadoColeta, { estado: 'ok' }>> {
  let modo = modoPedido, tarefa = tarefaPedida;
  const { listas, linhas } = await carregarListasLidas(d.pool, d.S);
  const ambiente = d.ambiente ?? 'producao';
  const anterior = await ultimoSucesso(d.pool, d.S, ambiente);

  const ordemFluxo = await carregarOrdemFluxo(d.pool, d.S);
  // Os domínios dos campos de etapa sobem para a partida: o hash é do mesmo retrato das listas que a leitura usa (K-224).
  const { dominios: dominiosEtapa, linhas: linhasDominiosEtapa } = await carregarDominiosEtapaLidos(d.pool, d.S);
  const hashes = hashesDasListas(linhas, linhasDominiosEtapa);

  // CA-8: mudança de origem, de lista (recorte, vocabulário, ordem das etapas do fluxo) ou de SQL sem reconhecimento recusa a coleta, antes de abrir qualquer conexão.
  const natureza = naturezaSha256(linhas);
  const base = montarParametros(d.config, null, ordemFluxo, hashes, natureza);
  let reconhecimento: ParametrosColeta['reconhecimento'];
  if (anterior.parametros !== null) {
    // K-235 (21a): `natureza_prefixo` só muda pelo `ac:ref-sync` (versão datada); passa sem reconhecimento, e a edição direta recusa em todo modo (inclusive o automático da homologação).
    await exigirVersaoDaNatureza(d.pool, d.S, base, anterior.parametros, anterior.finalizadoEm);
    const mudou = parametrosDiferentes(base, anterior.parametros);
    const como = modoDeReconhecimento(d.reconhecerMudanca === true, ambiente);
    if (como === 'nenhum') {
      if (mudou.length > 0) throw new ErroColeta('parametros-mudaram', { coluna: mudou.join(',') });
    } else {
      // Opção C (E10, P-E10-1): reconhecer só vale com vigência nova e versão de critério (`ac:ref-sync`); antes de qualquer conexão MySQL e do desvio abaixo.
      // K-593: na homologação o reconhecimento é automático (todas as chaves), pelo mesmo caminho; `lista-sobrescrita` e `reconhecimento-sem-versao` seguem travando.
      await exigirVersaoDasListas(d.pool, d.S, base, anterior.parametros, anterior.finalizadoEm);
      await exigirVersaoDoCodigo(d.pool, d.S, base, anterior.parametros, d.criteriosDoCodigo ?? []);
      if (mudou.length > 0) {
        reconhecimento = { modo: como, chaves: mudou };
        if (como === 'automatico-homologacao') d.log.warn({ ambiente, chaves: mudou }, 'mudança de critério reconhecida automaticamente (homologação)');
      }
      if (modo === 'incremental' && anterior.parametros.recorte_sha256 !== undefined && anterior.parametros.recorte_sha256 !== base.recorte_sha256) {
        // P-E3-2 (decisão do dono): reconhecer mudança de recorte (tipo, organização ou equipe) relê o recorte inteiro, no mesmo caminho da releitura semanal
        // (só leitura; só acrescenta versões). Sem a chave anterior (primeira coleta após o deploy da chave) não há mudança conhecida: não relê.
        modo = 'releitura';
        tarefa = 'varredura';
        anotarTarefa(tarefa);
      }
    }
  }

  const margemMs = d.config.margemHoras * 3_600_000;
  const comMarca = modo === 'incremental' && anterior.marca !== null;
  const inicioInstante = comMarca ? new Date(anterior.marca!.getTime() - margemMs) : null;
  const inicio = inicioInstante === null ? DATA_MINIMA : instanteParaTexto(inicioInstante);
  const conhecidos = modo === 'releitura' ? await chamadosConhecidos(d.pool, d.S) : null;
  // K-598: a contagem fora do recorte só olha categoria de incidente; os prefixos vêm de `natureza_prefixo` (a mesma lista da projeção). Sem nenhum, falha fechado.
  const medirForaOrganizacoes = modo === 'releitura' || anterior.marca === null;
  const prefixosIncidente = medirForaOrganizacoes ? await prefixosDeIncidente(d.pool, d.S) : [];
  const pedido: PedidoLeitura = { listas, dominiosEtapa, ordemFluxo, inicio, medirForaOrganizacoes, prefixosIncidente, conhecidos };

  const dormir = d.dormir ?? esperar;
  let leitura: Leitura | undefined;
  for (let n = 1; leitura === undefined; n++) {
    anotarTentativas(n);
    try {
      leitura = await comSessaoMysql(d.config, d.tls, (s) => ler(s, pedido), d.cliente);
    } catch (e) {
      const erro = comoErroColeta(e);
      if (!repetivel(erro) || n >= TENTATIVAS) throw erro;
      await dormir(ESPERAS_MS[n - 1]!);
    }
  }

  let marcaAte: Date | null = null;
  if (modo === 'incremental') {
    marcaAte = anterior.marca;
    if (leitura.maxAtualizacao !== null) {
      marcaAte = textoParaInstante(leitura.maxAtualizacao);
      if (marcaAte === null) throw new ErroColeta('dados-invalidos', { entidade: 'chamado', coluna: 'data_atualizacao' });
    }
  }
  const lido = leitura;
  return emTransacao(d.pool, async (db) => {
    const parametros = { ...montarParametros(d.config, lido.maxSincronizado, ordemFluxo, hashes, natureza), ...(reconhecimento !== undefined ? { reconhecimento } : {}), ...(ambiente === 'homologacao' ? { ambiente } : {}) };
    const coletaId = await registrarSucesso(db, d.S, {
      tarefa, iniciadoEm, finalizadoEm: d.agora(), marcaDe: inicioInstante, marcaAte,
      sobreposicaoS: modo === 'incremental' ? d.config.margemHoras * 3600 : 0, parametros,
    });
    const ctx = { db, S: d.S, coletaId, agora: d.agora() };
    const chamados = { lidos: 0, inseridos: 0, jaExistentes: 0 };
    const etapas = { lidos: 0, inseridos: 0, jaExistentes: 0 };
    const foraGravados = { lidos: 0, inseridos: 0, jaExistentes: 0 };
    const ausentesGravados = { lidos: 0, inseridos: 0, jaExistentes: 0 };
    const SEM_MARCA = { ausente: false, fora: false };

    for (const lote of lotes(lido.chamados, LOTE_IDS)) {
      const ids = lote.map((x) => x.chamado.idOrigem);
      const ultimas = await ultimasDeChamados(db, d.S, ids);
      const ultimasEtapas = await ultimasDeEtapas(db, d.S, ids);
      for (const { chamado, etapas: doChamado } of lote) {
        somar(chamados, (await gravarChamado(ctx, chamado.idOrigem, ultimas.get(chamado.idOrigem), chamado.payload, SEM_MARCA)).resultado);
        for (const e of doChamado) {
          somar(etapas, (await gravarEtapa(ctx, chamado.idOrigem, e.idOrigem, ultimasEtapas.get(`${chamado.idOrigem}|${e.idOrigem}`), e.payload, false)).resultado);
        }
      }
    }

    // Saída do recorte: nova versão com o MESMO payload da anterior e só a marca mudada (o hash inclui a marca).
    const marcarSaida = async (ids: ReadonlySet<string>, marcas: MarcasStaging, acumulado: typeof foraGravados): Promise<void> => {
      for (const lote of lotes([...ids], LOTE_IDS)) {
        const ultimas = await ultimasDeChamados(db, d.S, lote);
        const ultimasEtapas = marcas.ausente ? await ultimasDeEtapas(db, d.S, lote) : new Map();
        for (const id of lote) {
          const v = ultimas.get(id)!; // o id veio do próprio staging (ids conhecidos)
          somar(acumulado, (await gravarChamado(ctx, id, v, v.payload as Registro, marcas)).resultado);
        }
        // A marca entra no hash: etapa que já estava marcada é "já existente"; só a que não estava ganha versão nova.
        for (const e of ultimasEtapas.values()) await gravarEtapa(ctx, e.chamadoId, e.idOrigem, e, e.payload, true);
      }
    };
    await marcarSaida(lido.saida.fora, { ausente: false, fora: true }, foraGravados);
    await marcarSaida(lido.saida.ausentes, { ausente: true, fora: false }, ausentesGravados);

    const contagens: Contagem[] = [
      { entidade: 'chamado', lidos: chamados.lidos, inseridos: chamados.inseridos, jaExistentes: chamados.jaExistentes, falhas: 0 },
      { entidade: 'etapa', lidos: etapas.lidos, inseridos: etapas.inseridos, jaExistentes: etapas.jaExistentes, falhas: 0 },
      ...(modo === 'releitura' ? [
        { entidade: 'chamado_fora_do_recorte', lidos: foraGravados.lidos, inseridos: foraGravados.inseridos, jaExistentes: foraGravados.jaExistentes, falhas: 0 },
        { entidade: 'chamado_ausente', lidos: ausentesGravados.lidos, inseridos: ausentesGravados.inseridos, jaExistentes: ausentesGravados.jaExistentes, falhas: 0 },
      ] : []),
      ...lido.contadores.entradas().map(([entidade, n]) => ({ entidade, lidos: n, inseridos: 0, jaExistentes: 0, falhas: 0 })),
      ...(lido.foraOrganizacoes === null ? [] : [{ entidade: 'fora_recorte_incidente', lidos: lido.foraOrganizacoes, inseridos: 0, jaExistentes: 0, falhas: 0 }]),
    ];
    await registrarContagens(db, d.S, coletaId, contagens);

    return {
      estado: 'ok' as const, coletaId, modo, chamados, etapas, foraDoRecorte: lido.saida.fora.size, ausentes: lido.saida.ausentes.size,
      foraOrganizacoes: lido.foraOrganizacoes, contagens: Object.fromEntries(lido.contadores.entradas()),
      sincronizadoEmMax: lido.maxSincronizado, marcaDagua: marcaAte === null ? null : marcaAte.toISOString(),
      semNovidade: chamados.inseridos + etapas.inseridos + foraGravados.inseridos + ausentesGravados.inseridos === 0,
    };
  });
}
