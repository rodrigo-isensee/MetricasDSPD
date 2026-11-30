import { createHash } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import {
  CAMPOS_CUSTOMIZADOS_FORA, CAMPOS_PEDIDO_CARDS, EXPAND_COLETA, ErroColetaBm, coletarCards, codigoDe, dominiosDaColeta, inicioDaCarga,
  filtroDeData, type DepsColeta, type ModoColeta,
} from '../src/modulos/businessmap/coleta.js';
import { dominioSha256, hashesDaColeta, numericosSha256, quadrosSha256 } from '../src/modulos/businessmap/controle-coleta.js';
import { ErroReferencia } from '../src/modulos/businessmap/referencia.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { EXPAND_CARDS, ErroBusinessMap, criarClienteHttp, type EventoHttp } from '../src/plataforma/http.js';
import { EXPAND_API_CARDS, FIELDS_API_CARDS, MENSAGEM_400, bancoFalso, consultaValida, subirServidorBm, type Cartao, type OpcoesBanco, type ServidorBm } from './businessmap-coleta-duble.js';

// F3 do plano 052: coleta dos cards contra o servidor falso (nada vai ao BusinessMap real) e o banco falso com estado.
const CHAVE = 'chave-f3-de-teste-0123456789';
const AGORA = new Date('2026-11-02T12:00:00Z');
const S = montarEsquemas('');
const MARCADORES = ['pessoa@exemplo.com', 'ACELERATO-MARCADOR', 'RESPONSAVEL-CR-MARCADOR', 'DESCRICAO-MARCADOR', 'owner_user_id', 'co_owner_ids', 'NOME-MARCADOR', 'ATTR-MARCADOR', 'usuario-marcador'];

const abertos: ServidorBm[] = [];
afterEach(async () => {
  for (const s of abertos.splice(0)) await s.fechar();
});

/** Card como a API devolve: com pessoa, descrição e os campos customizados 36 e 42, que nunca podem chegar ao staging. */
const card = (id: number | string | null, extra: Cartao = {}): Cartao => ({
  card_id: id, title: `Card ${String(id)}`, type_id: 3, created_at: '2024-01-01T10:00:00Z', last_modified: '2026-10-30T10:00:00Z', column_id: 2530,
  owner_user_id: 5, co_owner_ids: [6, 7], email: 'pessoa@exemplo.com', description: 'DESCRICAO-MARCADOR',
  custom_fields: [{ field_id: 36, value: 'ACELERATO-MARCADOR' }, { field_id: 42, value: 'RESPONSAVEL-CR-MARCADOR' }],
  linked_cards: [{ card_id: 99, link_type: 'parent', title: 'TITULO-DO-VINCULO' }], ...extra,
});
const USUARIOS = {
  '5': { user_id: 5, realname: 'NOME-MARCADOR-5', email: 'pessoa@exemplo.com', username: 'usuario-marcador', attributes: { x: 'ATTR-MARCADOR' } },
  '6': { user_id: 6, realname: 'NOME-MARCADOR-6', attributes: { x: 'ATTR-MARCADOR' } },
};

interface Montagem { servidor: ServidorBm; banco: ReturnType<typeof bancoFalso>; logs: EventoHttp[]; deps: DepsColeta }
async function montar(cenario: Parameters<typeof subirServidorBm>[0], banco: OpcoesBanco = {}, quadros: number[] = [35], extra: Partial<DepsColeta> = {}): Promise<Montagem> {
  const servidor = await subirServidorBm(cenario);
  abertos.push(servidor);
  const bd = bancoFalso(banco);
  const logs: EventoHttp[] = [];
  const cliente = criarClienteHttp(
    { urlBase: servidor.url, apikey: CHAVE, limitePorMinuto: 1000, timeoutMs: 2000 },
    { dormir: () => Promise.resolve(), log: (e) => logs.push(e) },
  );
  return { servidor, banco: bd, logs, deps: { cliente, pool: bd.pool, S, quadros, hostBase: 'bm.exemplo.test', agora: () => AGORA, ...extra } };
}
const carga: ModoColeta = { tipo: 'carga_inicial' };
const cards = (m: Montagem): URLSearchParams[] => m.servidor.pedidos.filter((p) => p.caminho === '/cards').map((p) => p.consulta);
const textoDoBanco = (m: Montagem): string => JSON.stringify(m.banco.chamadas.map((c) => [c.texto, c.valores]));

describe('F3: carga inicial de 12 meses (Q-2, Q-2b, Q-2c)', () => {
  it('ativos sem filtro de data (card antigo entra); arquivados e descartados só pela data de arquivamento ou descarte, a partir de hoje menos 12 meses', async () => {
    const m = await montar({
      cards: {
        '35|active': [card(1, { created_at: '2023-01-01T00:00:00Z' })],
        '35|archived': [card(2, { archived_at: '2025-10-01T00:00:00Z' }), card(3, { archived_at: '2026-03-01T00:00:00Z' })],
        '35|discarded': [card(4, { discarded_at: '2025-06-01T00:00:00Z' }), card(5, { discarded_at: '2026-01-01T00:00:00Z' })],
      },
      porPagina: 100, users: USUARIOS, status: {}, corpos: {},
    });
    const r = await coletarCards(m.deps, carga);
    expect(m.banco.estado.stg.map((s) => [s.idOrigem, s.arquivado])).toEqual([['1', false], ['3', true], ['5', false]]);
    const q = cards(m);
    expect(q.map((x) => x.get('state'))).toEqual(['active', 'archived', 'discarded']);
    expect(q[0]!.has('archived_from') || q[0]!.has('discarded_from') || q[0]!.has('last_modified_from')).toBe(false);
    expect(q[1]!.get('archived_from')).toBe('2025-11-02T00:00:00Z');
    expect(q[2]!.get('discarded_from')).toBe('2025-11-02T00:00:00Z');
    expect(q[1]!.has('last_modified_from') || q[1]!.has('discarded_from')).toBe(false);
    for (const x of q) {
      expect(x.get('fields')).toBe(CAMPOS_PEDIDO_CARDS);
      expect(x.get('expand')).toBe(EXPAND_COLETA);
      expect(x.get('board_ids')).toBe('35');
    }
    expect(r).toMatchObject({ estado: 'sucesso', modo: 'carga_inicial', inicioCarga: '2025-11-02', retomada: false, falhas: {} });
    expect(r.streams.map((s) => [s.estado, s.lidos, s.inseridos, s.jaExistentes, s.falhas])).toEqual([['active', 1, 1, 0, 0], ['archived', 1, 1, 0, 0], ['discarded', 1, 1, 0, 0]]);
    expect(m.banco.estado.contagens.filter((c) => c.entidade.startsWith('card_')).map((c) => [c.entidade, c.lidos, c.inseridos])).toEqual([['card_35_active', 1, 1], ['card_35_archived', 1, 1], ['card_35_discarded', 1, 1]]);
  });

  it('só GET, só /tags, /cards e /users; fields e expand fixos; host e quadros só em hash; chave fora de log, banco e resultado', async () => {
    const m = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: USUARIOS, status: {}, corpos: {} });
    const r = await coletarCards(m.deps, carga);
    expect(m.servidor.pedidos.every((p) => p.metodo === 'GET')).toBe(true);
    expect([...new Set(m.servidor.pedidos.map((p) => p.caminho))]).toEqual(['/tags', '/cards', '/users']);
    const aberta = m.banco.estado.aberta!;
    expect(aberta.parametros).toMatchObject({ tipo: 'carga_inicial', inicio_carga: '2025-11-02', iniciada_em: '2026-11-02T12:00:00Z', paginas: {} });
    expect(String(aberta.parametros.host_sha256)).toMatch(/^[0-9a-f]{64}$/);
    expect(String(aberta.parametros.quadros_sha256)).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(aberta.params)).not.toContain('bm.exemplo.test');
    expect(aberta.params.slice(0, 4)).toEqual([AGORA, null, 0, 'bm-f3/2']);
    const tudo = `${JSON.stringify(m.logs)}${textoDoBanco(m)}${JSON.stringify(r)}`;
    expect(tudo).not.toContain(CHAVE);
    expect(tudo).not.toContain('127.0.0.1');
  });

  it('staging só pela allow-list: nenhum e-mail, descrição, id de pessoa nem os fields 36 e 42 chegam ao payload, ao log ou à falha', async () => {
    const m = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: USUARIOS, status: {}, corpos: {} });
    await coletarCards(m.deps, carga);
    expect(m.banco.estado.stg).toHaveLength(1);
    const payload = JSON.parse(m.banco.estado.stg[0]!.payload) as Record<string, unknown>;
    expect(payload).toMatchObject({ card_id: 1, title: 'Card 1', linked_cards: [{ card_id: 99, link_type: 'parent' }], custom_fields: [] });
    expect(Object.keys(payload)).not.toEqual(expect.arrayContaining(['owner_user_id', 'co_owner_ids', 'email', 'description']));
    for (const marca of MARCADORES.filter((x) => !x.startsWith('NOME-') && x !== 'usuario-marcador')) expect(m.banco.estado.stg[0]!.payload).not.toContain(marca);
    expect(JSON.stringify(m.banco.estado.falhas)).not.toMatch(/MARCADOR/);
    expect(CAMPOS_PEDIDO_CARDS).not.toMatch(/custom_fields|linked_cards|description|email/);
  });

  it('fields 36 (ID Acelerato) e 42 (Responsável CR) estão fora do mapa de domínios, mesmo se alguém os puser lá', async () => {
    expect(CAMPOS_CUSTOMIZADOS_FORA).toEqual(['36', '42']);
    const linhas = [
      { campo: 'campo_customizado', codigo: '36', rotulo: 'area_solicitante' }, { campo: 'campo_customizado', codigo: '42', rotulo: 'area_solicitante' },
      { campo: 'area_solicitante', codigo: 'a1', rotulo: 'Area Um' },
    ];
    const m = await dominiosDaColeta(bancoFalso({ refDominio: linhas }).pool, S);
    for (const f of ['36', '42']) expect(m.has(f)).toBe(false);
  });

  it('sem linha vigente no ref_dominio o mapa é vazio e nenhum campo customizado entra no staging (igual a antes do 069)', async () => {
    expect((await dominiosDaColeta(bancoFalso().pool, S)).size).toBe(0);
    const m = await montar({ cards: { '35|active': [card(1, { custom_fields: [{ field_id: 7, value: 'x' }] })] }, porPagina: 100, users: USUARIOS, status: {}, corpos: {} });
    await coletarCards(m.deps, carga);
    expect(JSON.parse(m.banco.estado.stg[0]!.payload)).toMatchObject({ custom_fields: [] });
  });

  it('069 CA-069-3 e CA-069-4: com 42 e 36 inseridos no ref_dominio por SQL, o staging só tem o campo mapeado, com código ou desconhecido; marcadores fora de tudo', async () => {
    const refDominio = [
      { campo: 'campo_customizado', codigo: '7', rotulo: 'area_solicitante' },
      { campo: 'campo_customizado', codigo: '42', rotulo: 'area_solicitante' },
      { campo: 'campo_customizado', codigo: '36', rotulo: 'sistema' },
      { campo: 'area_solicitante', codigo: 'a1', rotulo: 'Area Um' },
      { campo: 'sistema', codigo: 's1', rotulo: 'ACELERATO-MARCADOR' },
    ];
    const m = await montar({
      cards: { '35|active': [
        card(1, { custom_fields: [{ field_id: 36, value: 'ACELERATO-MARCADOR' }, { field_id: 42, value: 'Area Um' }, { field_id: 7, value: 'Area Um' }] }),
        card(2, { custom_fields: [{ field_id: 7, value: 'MARCADOR-PESSOA-069' }, { field_id: 42, value: 'RESPONSAVEL-CR-MARCADOR' }] }),
      ] },
      porPagina: 100, users: USUARIOS, status: {}, corpos: {},
    }, { refDominio });
    const r = await coletarCards(m.deps, carga);
    const campos = m.banco.estado.stg.map((s) => (JSON.parse(s.payload) as { custom_fields: unknown }).custom_fields);
    expect(campos).toEqual([[{ field_id: '7', valor: 'a1' }], [{ field_id: '7', valor: 'desconhecido' }]]);
    const tudo = `${JSON.stringify(m.logs)}${JSON.stringify(m.banco.estado)}${JSON.stringify(r)}`;
    for (const marcador of ['MARCADOR-PESSOA-069', 'RESPONSAVEL-CR-MARCADOR', 'ACELERATO-MARCADOR']) expect(tudo).not.toContain(marcador);
  });

  it('página por página: cada página guarda a última concluída e o total (retomável)', async () => {
    const m = await montar({ cards: { '35|active': [1, 2, 3, 4, 5].map((i) => card(i)) }, porPagina: 2, users: {}, status: {}, corpos: {} });
    await coletarCards(m.deps, carga);
    expect(m.banco.estado.checkpoints.filter((c) => c.chave === '35|active')).toEqual([{ chave: '35|active', ultima: 1, total: 3 }, { chave: '35|active', ultima: 2, total: 3 }, { chave: '35|active', ultima: 3, total: 3 }]);
    expect(cards(m).filter((x) => x.get('state') === 'active').map((x) => x.get('page'))).toEqual(['1', '2', '3']);
    expect(m.banco.estado.stg).toHaveLength(5);
  });

  it('vários quadros: três leituras por quadro, cada uma com a sua contagem', async () => {
    const m = await montar({ cards: { '35|active': [card(1)], '23|active': [card(2)] }, porPagina: 100, users: {}, status: {}, corpos: {} }, {}, [35, 23]);
    const r = await coletarCards(m.deps, carga);
    expect(r.streams.map((s) => `${s.quadro}|${s.estado}`)).toEqual(['35|active', '35|archived', '35|discarded', '23|active', '23|archived', '23|discarded']);
    expect(m.banco.estado.stg.map((s) => [s.idOrigem, s.quadro])).toEqual([['1', '35'], ['2', '23']]);
  });

  it('marca d\'água só em sucesso: a carga fecha com a hora do início', async () => {
    const m = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: {}, status: {}, corpos: {} });
    const r = await coletarCards(m.deps, carga);
    expect(m.banco.estado.marca).toEqual({ coletaId: 77, ate: AGORA });
    expect(m.banco.estado.fechamentos).toEqual([{ coletaId: 77, status: 'sucesso', erro: null }]);
    expect(r.coletaId).toBe(77);
  });
});

describe('F3: carga retomada e execução interrompida', () => {
  const anterior = (status: string, extra: Record<string, unknown> = {}) => ({
    status,
    parametros: {
      tipo: 'carga_inicial', inicio_carga: '2025-10-15', iniciada_em: '2026-11-01T08:00:00Z',
      paginas: { '35|active': { ultima: 2, total: 3 }, '35|archived': { ultima: 1, total: 1 } }, ...extra,
    },
  });
  const ativos = { '35|active': [1, 2, 3, 4, 5].map((i) => card(i)), '35|discarded': [card(9, { discarded_at: '2026-01-01T00:00:00Z' })] };

  it('retoma da última página concluída (relê essa), pula o que já terminou e mantém o início e a marca da primeira tentativa', async () => {
    const m = await montar({ cards: ativos, porPagina: 2, users: {}, status: {}, corpos: {} }, { ultimaCarga: anterior('falha') });
    const r = await coletarCards(m.deps, carga);
    const q = cards(m);
    expect(q.filter((x) => x.get('state') === 'active').map((x) => x.get('page'))).toEqual(['2', '3']);
    expect(q.some((x) => x.get('state') === 'archived')).toBe(false);
    expect(q.find((x) => x.get('state') === 'discarded')!.get('discarded_from')).toBe('2025-10-15T00:00:00Z');
    expect(r).toMatchObject({ retomada: true, inicioCarga: '2025-10-15', estado: 'sucesso' });
    expect(m.banco.estado.aberta!.parametros).toMatchObject({ inicio_carga: '2025-10-15', iniciada_em: '2026-11-01T08:00:00Z', paginas: { '35|archived': { ultima: 1, total: 1 } } });
    expect(m.banco.estado.marca!.ate).toEqual(new Date('2026-11-01T08:00:00Z'));
    expect(m.banco.estado.stg.map((s) => s.idOrigem)).toEqual(['3', '4', '5', '9']);
  });

  it('a mesma carga relida não duplica: o que já está no staging vira "já existente"', async () => {
    const m = await montar({ cards: { '35|active': [card(1), card(2)] }, porPagina: 100, users: {}, status: {}, corpos: {} });
    await coletarCards(m.deps, carga);
    const r2 = await coletarCards(m.deps, carga);
    expect(m.banco.estado.stg).toHaveLength(2);
    expect(r2.streams[0]).toMatchObject({ lidos: 2, inseridos: 0, jaExistentes: 2 });
  });

  it('carga anterior concluída, ou com outro início, ou com parâmetros ilegíveis: começa do zero', async () => {
    const hoje = '2025-11-02';
    const sucesso = await montar({ cards: ativos, porPagina: 2, users: {}, status: {}, corpos: {} }, { ultimaCarga: anterior('sucesso') });
    expect(await coletarCards(sucesso.deps, carga)).toMatchObject({ retomada: false, inicioCarga: hoje });
    const outro = await montar({ cards: ativos, porPagina: 2, users: {}, status: {}, corpos: {} }, { ultimaCarga: anterior('parcial') });
    expect(await coletarCards(outro.deps, { tipo: 'carga_inicial', inicio: '2024-11-02' })).toMatchObject({ retomada: false, inicioCarga: '2024-11-02' });
    expect(cards(outro).find((x) => x.get('state') === 'archived')!.get('archived_from')).toBe('2024-11-02T00:00:00Z');
    const igual = await montar({ cards: ativos, porPagina: 2, users: {}, status: {}, corpos: {} }, { ultimaCarga: anterior('parcial') });
    expect(await coletarCards(igual.deps, { tipo: 'carga_inicial', inicio: '2025-10-15' })).toMatchObject({ retomada: true, inicioCarga: '2025-10-15' });
    const ilegivel = await montar({ cards: ativos, porPagina: 2, users: {}, status: {}, corpos: {} }, { ultimaCarga: { status: 'falha', parametros: { tipo: 'carga_inicial' } } });
    expect(await coletarCards(ilegivel.deps, carga)).toMatchObject({ retomada: false, inicioCarga: hoje });
  });

  it('ADR 0041 (L1): carga de OUTRA versão do coletor não é retomada (recomeça do início, iniciada_em novo); a da mesma versão é', async () => {
    const velha = await montar({ cards: ativos, porPagina: 2, users: {}, status: {}, corpos: {} }, { ultimaCarga: { ...anterior('falha'), versao_coletor: 'bm-f3/1' } });
    const r = await coletarCards(velha.deps, carga);
    expect(r).toMatchObject({ retomada: false, inicioCarga: '2025-11-02', estado: 'sucesso' });
    expect(cards(velha).filter((x) => x.get('state') === 'active').map((x) => x.get('page'))).toEqual(['1', '2', '3']);
    expect(velha.banco.estado.aberta!.parametros).toMatchObject({ inicio_carga: '2025-11-02', iniciada_em: '2026-11-02T12:00:00Z', paginas: {} });
    const igual = await montar({ cards: ativos, porPagina: 2, users: {}, status: {}, corpos: {} }, { ultimaCarga: { ...anterior('falha'), versao_coletor: 'bm-f3/2' } });
    expect(await coletarCards(igual.deps, carga)).toMatchObject({ retomada: true, inicioCarga: '2025-10-15' });
  });

  it('ADR 0041 (L1): a busca das interrompidas não filtra por versão do coletor (execução bm-f3/1 em andamento também é fechada como falha)', async () => {
    const m = await montar({ cards: {}, porPagina: 100, users: {}, status: {}, corpos: {} }, { interrompidas: ['40'] });
    await coletarCards(m.deps, carga);
    const busca = m.banco.chamadas.find((c) => c.texto.trimStart().startsWith('SELECT coleta_id') && c.texto.includes("AND status = 'em_andamento'"));
    expect(busca).toBeDefined();
    expect(busca!.texto).not.toContain('versao_coletor');
    expect(busca!.valores).toEqual([]);
    expect(m.banco.estado.fechamentos[0]).toEqual({ coletaId: '40', status: 'falha', erro: 'desconhecido: execução anterior interrompida' });
  });

  it('ADR 0041 (L1): block_times vai ao staging reduzido (sem comment nem user_id) e a chave fora da forma vira falha de controle só com o nome da chave', async () => {
    const BT = 'COMMENT-BT-MARCADOR';
    const bt = [
      { reason_id: 4, start: '2026-10-01T10:00:00Z', end: null, column_id: 7, lane_id: 3, comment: BT, user_id: 9, workflow_id: 1 },
      { reason_id: 'abc', start: '2026-10-02T10:00:00Z', end: '2026-10-03', column_id: 7, comment: { texto: BT } },
    ];
    const m = await montar({ cards: { '35|active': [card(1, { block_times: bt })] }, porPagina: 100, users: {}, status: {}, corpos: {} });
    const r = await coletarCards(m.deps, carga);
    expect(r.estado).toBe('sucesso');
    const payload = JSON.parse(m.banco.estado.stg[0]!.payload) as { block_times: Record<string, unknown>[] };
    expect(payload.block_times).toEqual([
      { reason_id: 4, start: '2026-10-01T10:00:00Z', end: null, column_id: 7, lane_id: 3 },
      { start: '2026-10-02T10:00:00Z', column_id: 7 },
    ]);
    expect(m.banco.estado.falhas).toEqual([{ entidade: 'card_35_active', idOrigem: '1', erro: 'tempo-bloqueio-forma-invalida (reason_id, end)' }]);
    expect(`${textoDoBanco(m)}${JSON.stringify(r)}${JSON.stringify(m.logs)}`).not.toContain(BT);
  });

  it('coleta que morreu sem fechar é fechada como falha antes da nova (nada é apagado)', async () => {
    const m = await montar({ cards: {}, porPagina: 100, users: {}, status: {}, corpos: {} }, { interrompidas: ['55', '56'] });
    await coletarCards(m.deps, carga);
    expect(m.banco.estado.fechamentos.slice(0, 2)).toEqual([
      { coletaId: '55', status: 'falha', erro: 'desconhecido: execução anterior interrompida' },
      { coletaId: '56', status: 'falha', erro: 'desconhecido: execução anterior interrompida' },
    ]);
    expect(textoDoBanco(m)).not.toMatch(/DELETE|TRUNCATE/);
  });

  it('inicioDaCarga: hoje menos 12 meses em UTC', () => {
    expect(inicioDaCarga(AGORA)).toBe('2025-11-02');
    expect(inicioDaCarga(AGORA, 6)).toBe('2026-05-02');
  });
});

describe('F3: coleta incremental', () => {
  it('sem marca d\'água (carga inicial não concluída) recusa antes de abrir a coleta', async () => {
    const m = await montar({ cards: {}, porPagina: 100, users: {}, status: {}, corpos: {} }, { marca: null });
    await expect(coletarCards(m.deps, { tipo: 'incremental' })).rejects.toMatchObject({ name: 'ErroColetaBm', codigo: 'sem-marca' });
    expect(m.banco.estado.aberta).toBeUndefined();
    expect(m.servidor.pedidos).toEqual([]);
  });

  it('lê os três estados com last_modified_from = marca menos a sobreposição e grava a marca nova só em sucesso', async () => {
    const marca = new Date('2026-11-01T06:00:00Z');
    const m = await montar({
      cards: {
        '35|active': [card(1, { last_modified: '2026-11-01T05:30:00Z' }), card(2, { last_modified: '2026-11-01T04:00:00Z' })],
        '35|archived': [card(3, { last_modified: '2026-11-01T07:00:00Z' })],
      },
      porPagina: 100, users: {}, status: {}, corpos: {},
    }, { marca });
    const r = await coletarCards(m.deps, { tipo: 'incremental' });
    const q = cards(m);
    expect(q.map((x) => [x.get('state'), x.get('last_modified_from')])).toEqual([['active', '2026-11-01T05:00:00Z'], ['archived', '2026-11-01T05:00:00Z'], ['discarded', '2026-11-01T05:00:00Z']]);
    expect(q.some((x) => x.has('archived_from') || x.has('discarded_from'))).toBe(false);
    expect(m.banco.estado.stg.map((s) => s.idOrigem)).toEqual(['1', '3']);
    expect(m.banco.estado.aberta!.params.slice(0, 4)).toEqual([AGORA, marca, 3600, 'bm-f3/2']);
    expect(m.banco.estado.aberta!.parametros).toMatchObject({ tipo: 'incremental', paginas: {} });
    expect(m.banco.estado.aberta!.parametros).not.toHaveProperty('inicio_carga');
    expect(r).toMatchObject({ estado: 'sucesso', modo: 'incremental', inicioCarga: null });
    expect(m.banco.estado.marca!.ate).toEqual(AGORA);
  });
});

describe('F3: falhas (só código e id, nunca texto)', () => {
  it('card sem id: falha só com o código e id nulo, coleta parcial e sem marca d\'água', async () => {
    const m = await montar({ cards: { '35|active': [card(1), card(null, { title: 'TITULO-MARCADOR' }), card('x')] }, porPagina: 100, users: {}, status: {}, corpos: {} });
    const r = await coletarCards(m.deps, carga);
    expect(r).toMatchObject({ estado: 'parcial', falhas: { 'card-sem-id': 2 } });
    expect(r.streams[0]).toMatchObject({ lidos: 3, inseridos: 1, falhas: 2 });
    expect(m.banco.estado.falhas).toEqual([
      { entidade: 'card_35_active', idOrigem: null, erro: 'card-sem-id' }, { entidade: 'card_35_active', idOrigem: null, erro: 'card-sem-id' },
    ]);
    expect(m.banco.estado.marca).toBeUndefined();
    expect(m.banco.estado.fechamentos).toEqual([{ coletaId: 77, status: 'parcial', erro: 'dados-invalidos: 2 falha(s) (card-sem-id)' }]);
    expect(JSON.stringify(m.banco.estado)).not.toContain('TITULO-MARCADOR');
  });

  it('ADR 0020 B-4: payload inválido com marcador (id, título e transição) não aparece no log, em ctl_coleta_falha, no fechamento nem no resultado; só código, entidade e id', async () => {
    const MARCA = 'MARCADOR-K086-PAYLOAD';
    const m = await montar({
      cards: { '35|active': [card(1, { transitions: [{ column_id: MARCA, start: '', end: MARCA, comment: MARCA }] }), card(MARCA, { title: MARCA, description: MARCA }), card(null, { title: MARCA })] },
      porPagina: 100, users: {}, status: {}, corpos: {},
    });
    const r = await coletarCards(m.deps, carga);
    expect(m.banco.estado.falhas).toEqual([
      { entidade: 'card_35_active', idOrigem: '1', erro: 'transicao-invalida' },
      { entidade: 'card_35_active', idOrigem: null, erro: 'card-sem-id' },
      { entidade: 'card_35_active', idOrigem: null, erro: 'card-sem-id' },
    ]);
    expect(m.logs.length).toBeGreaterThan(0);
    for (const saida of [JSON.stringify(m.logs), JSON.stringify(m.banco.estado.falhas), JSON.stringify(m.banco.estado.fechamentos), JSON.stringify(r)]) expect(saida).not.toContain(MARCA);
  });

  it('ADR 0020 B-4: erro de banco com marcador na mensagem não vai ao log nem ao fechamento da coleta', async () => {
    const MARCA = 'MARCADOR-K086-BANCO';
    const m = await montar({ cards: { '35|active': [card(1, { title: MARCA })] }, porPagina: 100, users: {}, status: {}, corpos: {} }, { falharAoGravar: true });
    await expect(coletarCards(m.deps, carga)).rejects.toThrow();
    expect(JSON.stringify(m.banco.estado.fechamentos)).not.toContain(MARCA);
    expect(JSON.stringify(m.logs)).not.toContain(MARCA);
    expect(JSON.stringify(m.banco.estado.falhas)).not.toContain(MARCA);
  });

  it('item da lista que nem objeto é conta como card sem id; resposta sem bloco de paginação vale como página única', async () => {
    const m = await montar({ cards: { '35|active': [card(1), null as never, 'texto' as never] }, porPagina: 100, users: {}, status: {}, corpos: {}, semPaginacao: true });
    const r = await coletarCards(m.deps, carga);
    expect(r).toMatchObject({ estado: 'parcial', falhas: { 'card-sem-id': 2 } });
    expect(r.streams[0]).toMatchObject({ lidos: 3, inseridos: 1, falhas: 2 });
    expect(cards(m).filter((x) => x.get('state') === 'active')).toHaveLength(1);
  });

  it('erro de leitura que não é fatal (HTTP 404) só perde aquela leitura; as outras seguem', async () => {
    const m = await montar({ cards: { '35|active': [card(1)], '35|discarded': [card(9, { discarded_at: '2026-01-01T00:00:00Z' })] }, porPagina: 100, users: {}, status: { '35|archived': 404 }, corpos: {} });
    const r = await coletarCards(m.deps, carga);
    expect(r).toMatchObject({ estado: 'parcial', falhas: { http: 1 } });
    expect(r.streams.map((s) => [s.estado, s.lidos, s.falhas])).toEqual([['active', 1, 0], ['archived', 0, 1], ['discarded', 1, 0]]);
    expect(m.banco.estado.falhas).toEqual([{ entidade: 'card_35_archived', idOrigem: null, erro: 'http' }]);
    expect(m.banco.estado.fechamentos[0]!.erro).toBe('desconhecido: 1 falha(s) (http)');
    expect(m.banco.estado.marca).toBeUndefined();
  });

  it('K-613: 429 curto esgotado grava indisponivel (HTTP 429) e a coleta segue para o próximo stream; o 429 longo continua fatal', async () => {
    const esperas: number[] = [];
    const m = await montar({ cards: { '35|active': [card(1)], '35|discarded': [card(9, { discarded_at: '2026-01-01T00:00:00Z' })] }, porPagina: 100, users: {}, status: { '35|archived': 429 }, corpos: {} }, {}, [35],
      { dormir: (ms) => { esperas.push(ms); return Promise.resolve(); } });
    const r = await coletarCards(m.deps, carga);
    expect(r).toMatchObject({ estado: 'parcial', falhas: { indisponivel: 1 } });
    expect(r.streams.map((s) => [s.estado, s.lidos, s.falhas])).toEqual([['active', 1, 0], ['archived', 0, 1], ['discarded', 1, 0]]);
    // K-644: 1 leitura + 3 repetições (padrão), cada espera limitada ao teto; o número de leituras fica em `tentativas`
    expect(m.banco.estado.falhas).toEqual([{ entidade: 'card_35_archived', idOrigem: null, erro: 'indisponivel (HTTP 429)', tentativas: 4 }]);
    expect(esperas).toEqual([60_000, 60_000, 60_000]);
    const longo = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: {}, status: {}, corpos: {} }, {}, [35]);
    const cliente = { ...longo.deps.cliente, get: () => Promise.reject(new ErroBusinessMap('limite-requisicoes', 'x', 429)) } as unknown as DepsColeta['cliente'];
    const rl = await coletarCards({ ...longo.deps, cliente }, carga);
    expect(rl.streams.length).toBeLessThan(3);
    expect(rl.falhas).toMatchObject({ 'limite-requisicoes': 1 });
  });

  describe('K-644: 429 isolado espera e repete a página antes de falhar', () => {
    const erro429 = (ms?: number): ErroBusinessMap => new ErroBusinessMap('indisponivel', 'x', 429, 'HTTP 429', ms);
    /** Cliente que falha as primeiras `n` leituras de `/cards` com 429 esgotado e depois delega ao servidor falso. */
    const comFalhas = (m: Montagem, n: number, ms?: number): { chamadas: () => number } => {
      const real = m.deps.cliente.get;
      let falhou = 0;
      m.deps.cliente = { get: ((caminho: string, o: never) => (caminho === '/cards' && falhou < n ? (falhou += 1, Promise.reject(erro429(ms))) : real(caminho, o))) as never };
      return { chamadas: () => falhou };
    };

    it('429 seguido de sucesso não vira parcial: espera o Retry-After sugerido, relê a mesma página e a coleta fecha em sucesso sem falha gravada', async () => {
      const esperas: number[] = [];
      const m = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: USUARIOS, status: {}, corpos: {} }, {}, [35], { dormir: (ms) => { esperas.push(ms); return Promise.resolve(); } });
      const f = comFalhas(m, 2, 7000);
      const r = await coletarCards(m.deps, carga);
      expect(f.chamadas()).toBe(2);
      expect(r).toMatchObject({ estado: 'sucesso', falhas: {} });
      expect(r.streams.find((s) => s.estado === 'active')).toMatchObject({ lidos: 1, falhas: 0 });
      expect(m.banco.estado.falhas).toEqual([]);
      expect(esperas).toEqual([7000, 7000]);
    });

    it('A6: a repetição que dá certo deixa rastro (tentativa e espera, nada mais); sem repetição não há evento', async () => {
      const eventos: unknown[] = [];
      const m = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: USUARIOS, status: {}, corpos: {} }, {}, [35], { dormir: () => Promise.resolve(), registrarRetentativa: (e) => eventos.push(e) });
      comFalhas(m, 2, 7000);
      expect((await coletarCards(m.deps, carga)).estado).toBe('sucesso');
      expect(eventos).toEqual([{ evento: 'retentativa-429', tentativa: 1, esperaMs: 7000 }, { evento: 'retentativa-429', tentativa: 2, esperaMs: 7000 }, { evento: 'retentativa-429-ok', leituras: 3 }]);
      const limpa: unknown[] = [];
      const n = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: USUARIOS, status: {}, corpos: {} }, {}, [35], { registrarRetentativa: (e) => limpa.push(e) });
      expect((await coletarCards(n.deps, carga)).estado).toBe('sucesso');
      expect(limpa).toEqual([]);
    });

    it('a espera é limitada pelo teto do parâmetro (espera429MaxMs), mesmo com Retry-After maior', async () => {
      const esperas: number[] = [];
      const m = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: {}, status: {}, corpos: {} }, {}, [35], { espera429MaxMs: 5000, dormir: (ms) => { esperas.push(ms); return Promise.resolve(); } });
      comFalhas(m, 1, 120_000);
      expect((await coletarCards(m.deps, carga)).estado).toBe('sucesso');
      expect(esperas).toEqual([5000]);
    });

    it('429 além do teto de tentativas vira parcial e as leituras gastas ficam em ctl_coleta_falha.tentativas', async () => {
      const m = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: {}, status: {}, corpos: {} }, {}, [35], { tentativas429: 2, dormir: () => Promise.resolve() });
      const f = comFalhas(m, 99, 1000);
      const r = await coletarCards(m.deps, carga);
      expect(f.chamadas()).toBe(3 * 3); // 3 streams x (1 leitura + 2 repetições)
      expect(r).toMatchObject({ estado: 'falha', falhas: { indisponivel: 3 } });
      expect(m.banco.estado.falhas.map((x) => [x.entidade, x.erro, x.tentativas])).toEqual([
        ['card_35_active', 'indisponivel (HTTP 429)', 3], ['card_35_archived', 'indisponivel (HTTP 429)', 3], ['card_35_discarded', 'indisponivel (HTTP 429)', 3],
      ]);
    });

    it('tentativas429 = 0 desliga a repetição; erro que não é 429 esgotado (500, limite-requisicoes, autenticação) nunca é repetido', async () => {
      const m = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: {}, status: {}, corpos: {} }, {}, [35], { tentativas429: 0, dormir: () => Promise.reject(new Error('não deve esperar')) });
      comFalhas(m, 99);
      expect((await coletarCards(m.deps, carga)).falhas).toMatchObject({ indisponivel: 3 });
      expect(m.banco.estado.falhas.every((x) => x.tentativas === undefined)).toBe(true); // 1 leitura = padrão da coluna
      for (const e of [new ErroBusinessMap('indisponivel', 'x', 503, 'HTTP 503'), new ErroBusinessMap('limite-requisicoes', 'x', 429), new ErroBusinessMap('autenticacao', 'x', 401)]) {
        const n = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: {}, status: {}, corpos: {} }, {}, [35], { dormir: () => Promise.reject(new Error('não deve esperar')) });
        let chamadas = 0;
        n.deps.cliente = { get: ((caminho: string) => { if (caminho === '/cards') chamadas += 1; return caminho === '/cards' ? Promise.reject(e) : Promise.resolve({ data: [] }); }) as never };
        await coletarCards(n.deps, carga);
        expect(chamadas).toBe(e.tipo === 'indisponivel' ? 3 : 1); // 503 segue para os 3 streams, uma leitura cada; os fatais param no primeiro
      }
    });
  });

  it('autenticação (401) é fatal: para a execução, não pede nomes e fecha como falha com a categoria', async () => {
    const m = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: USUARIOS, status: { '35|active': 401 }, corpos: {} }, {}, [35, 23]);
    const r = await coletarCards(m.deps, carga);
    expect(r).toMatchObject({ estado: 'falha', falhas: { autenticacao: 1 }, usuarios: null });
    expect(m.servidor.pedidos.map((p) => p.caminho)).toEqual(['/tags', '/cards']);
    expect(m.banco.estado.fechamentos).toEqual([{ coletaId: 77, status: 'falha', erro: 'autenticacao: 1 falha(s) (autenticacao)' }]);
  });

  it('erro de banco: fecha como falha sem a mensagem e repassa o erro; falha ao fechar não esconde o erro original', async () => {
    const m = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: {}, status: {}, corpos: {} }, { falharAoGravar: true });
    await expect(coletarCards(m.deps, carga)).rejects.toThrow('falha simulada do banco');
    expect(m.banco.estado.fechamentos).toEqual([{ coletaId: 77, status: 'falha', erro: 'desconhecido: erro-interno' }]);
    const m2 = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: {}, status: {}, corpos: {} }, { falharAoGravar: true });
    const cli = m2.banco.cliente;
    const q = cli.query.bind(cli);
    let fechou = false;
    m2.deps.pool = {
      query: q, end: m2.banco.pool.end,
      connect: () => Promise.resolve({ ...cli, query: (t: string, v?: unknown[]) => { if (t.includes('SET status = $2')) { fechou = true; return Promise.reject(new Error('sem conexão')); } return q(t, v); } }),
    };
    await expect(coletarCards(m2.deps, carga)).rejects.toThrow('falha simulada do banco');
    expect(fechou).toBe(true);
  });

  it('a falha só de /users não derruba a coleta: sucesso, com o código em ctl_coleta_falha e sem id nem nome', async () => {
    const m = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: USUARIOS, status: { users: 404 }, corpos: {} });
    const r = await coletarCards(m.deps, carga);
    expect(r).toMatchObject({ estado: 'sucesso', usuarios: { falha: 'http', resolvidos: 0 }, falhas: {} });
    expect(m.banco.estado.falhas).toEqual([{ entidade: 'usuario', idOrigem: null, erro: 'http' }]);
    expect(m.banco.estado.marca!.ate).toEqual(AGORA);
    expect(m.banco.estado.usuarios).toEqual([]);
  });

  it('codigoDe: só o código do erro, nunca a mensagem', () => {
    expect(codigoDe(new ErroBusinessMap('autenticacao', 'GET /x respondeu 401'))).toBe('autenticacao');
    expect(codigoDe(new ErroReferencia('motivo', 'ref_coluna 25|1'))).toBe('referencia-motivo');
    expect(codigoDe(new Error('senha=123'))).toBe('erro-interno');
  });
});

describe('F3: nomes dos responsáveis (Q-8 = B) pela coleta', () => {
  it('ids dos cards vão a /users só com fields=user_id,realname e user_ids; o nome só chega a dim_responsavel; e-mail, usuário e attributes em lugar nenhum', async () => {
    const m = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: USUARIOS, status: {}, corpos: {} });
    const r = await coletarCards(m.deps, carga);
    const u = m.servidor.pedidos.filter((p) => p.caminho === '/users');
    expect(u).toHaveLength(1);
    expect([...u[0]!.consulta.keys()].sort()).toEqual(['fields', 'user_ids']);
    expect(u[0]!.consulta.get('fields')).toBe('user_id,realname');
    expect(u[0]!.consulta.get('user_ids')).toBe('5,6,7');
    expect(m.banco.estado.usuarios).toEqual([{ ids: ['5', '6'], nomes: ['NOME-MARCADOR-5', 'NOME-MARCADOR-6'], agora: AGORA }]);
    expect(r.usuarios).toEqual({ pedidos: 3, resolvidos: 2, naoResolvidos: 1, falha: null });
    expect(m.banco.estado.contagens.find((c) => c.entidade === 'usuario_nao_resolvido')).toMatchObject({ lidos: 0, inseridos: 0, jaExistentes: 0, falhas: 1 });
    const fora = JSON.stringify([m.banco.estado.stg, m.banco.estado.falhas, m.banco.estado.contagens, m.logs, m.banco.estado.aberta, r]);
    for (const marca of ['NOME-MARCADOR', 'pessoa@exemplo.com', 'usuario-marcador', 'ATTR-MARCADOR']) expect(fora).not.toContain(marca);
    const sql = m.banco.chamadas.filter((c) => !/^(INSERT INTO|UPDATE) dspd_bm\.dim_responsavel/.test(c.texto));
    expect(JSON.stringify(sql)).not.toMatch(/NOME-MARCADOR|usuario-marcador|ATTR-MARCADOR/);
  });

  it('card sem responsável não chama /users', async () => {
    const m = await montar({ cards: { '35|active': [card(1, { owner_user_id: undefined, co_owner_ids: undefined })] }, porPagina: 100, users: USUARIOS, status: {}, corpos: {} });
    const r = await coletarCards(m.deps, carga);
    expect(m.servidor.pedidos.some((p) => p.caminho === '/users')).toBe(false);
    expect(r.usuarios).toEqual({ pedidos: 0, resolvidos: 0, naoResolvidos: 0, falha: null });
  });
});

describe('F4: responsáveis em memória para o projetor da mesma execução', () => {
  it('só quando quem chama passa o mapa: ids por card, sem entrada para card sem os campos, e nada disso em banco, log ou resultado', async () => {
    const responsaveis = new Map<string, string[]>();
    const m = await montar({ cards: { '35|active': [card(1), card(2, { owner_user_id: undefined, co_owner_ids: undefined })] }, porPagina: 100, users: USUARIOS, status: {}, corpos: {} }, {}, [35], { responsaveis });
    const r = await coletarCards(m.deps, carga);
    expect([...responsaveis]).toEqual([['1', ['5', '6', '7']]]);
    expect(JSON.stringify([m.banco.estado, m.logs, r])).not.toContain('"5","6","7"');
    // sem o mapa, nada é guardado (o comando só liga com --projetar)
    const sem = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: USUARIOS, status: {}, corpos: {} });
    await expect(coletarCards(sem.deps, carga)).resolves.toMatchObject({ estado: 'sucesso' });
  });
});

describe('F3: referência da F2 chamada pelo comando', () => {
  it('a etapa roda depois de abrir a coleta e antes dos cards; o resultado vai ao relatório', async () => {
    const ordem: string[] = [];
    let pedidosNaEtapa = -1;
    const m = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: {}, status: {}, corpos: {} }, {}, [35], {
      etapaReferencia: (id) => { ordem.push(`ref:${id}`); pedidosNaEtapa = abertos[0]!.pedidos.length; return Promise.resolve({ inseridas: 3 }); },
    });
    const r = await coletarCards(m.deps, carga);
    expect(ordem).toEqual(['ref:77']);
    expect(pedidosNaEtapa).toBe(0);
    expect(r.referencia).toEqual({ inseridas: 3 });
    expect(r.estado).toBe('sucesso');
  });

  it('falha da referência (mudança sem motivo) não impede a coleta dos cards: parcial, só com o código', async () => {
    const m = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: {}, status: {}, corpos: {} }, {}, [35], {
      etapaReferencia: () => Promise.reject(new ErroReferencia('motivo', '1 mudança(s) de significado sem motivo: ref_coluna 25|2532', ['ref_coluna:25|2532'])),
    });
    const r = await coletarCards(m.deps, carga);
    expect(r).toMatchObject({ estado: 'parcial', referencia: null, motivosPendentes: ['ref_coluna:25|2532'], falhas: { 'referencia-motivo': 1 } });
    expect(m.banco.estado.falhas).toEqual([{ entidade: 'referencia', idOrigem: 'ref_coluna:25|2532', erro: 'referencia-motivo' }]); // K-614: a chave (só ids) vai ao controle
    expect(m.banco.estado.stg).toHaveLength(1);
  });

  it('K-614: uma linha por chave pendente; chave fora do formato não é gravada e, sem chave, fica a linha única', async () => {
    const m = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: {}, status: {}, corpos: {} }, {}, [35], {
      etapaReferencia: () => Promise.reject(new ErroReferencia('motivo', 'x', ['ref_coluna:25|1', 'ref_tipo_card:7', 'com espaço'])),
    });
    await coletarCards(m.deps, carga);
    expect(m.banco.estado.falhas).toEqual([
      { entidade: 'referencia', idOrigem: 'ref_coluna:25|1', erro: 'referencia-motivo' },
      { entidade: 'referencia', idOrigem: 'ref_tipo_card:7', erro: 'referencia-motivo' },
    ]);
    const v = await montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: {}, status: {}, corpos: {} }, {}, [35], {
      etapaReferencia: () => Promise.reject(new ErroReferencia('motivo', 'x')),
    });
    await coletarCards(v.deps, carga);
    expect(v.banco.estado.falhas).toEqual([{ entidade: 'referencia', idOrigem: null, erro: 'referencia-motivo' }]);
  });

  it('ErroColetaBm carrega o código', () => {
    expect(new ErroColetaBm('uso', 'x')).toMatchObject({ name: 'ErroColetaBm', codigo: 'uso' });
  });
});

describe('K-234 L2: controle de mudança da coleta (hashes de endereço, quadros e lista da coleta)', () => {
  const L = (campo: string, codigo: string, rotulo = codigo, ordem = 1): { campo: string; codigo: string; rotulo: string; ordem: number } => ({ campo, codigo, rotulo, ordem });
  const lista = [L('sistema', 'a'), L('sistema', 'b'), L('motivo_bloqueio', 'x')];
  const doBanco = lista.filter((l) => l.campo === 'sistema'); // só o que o coletor lê
  const base = (o: Record<string, string> = {}): Record<string, string> => ({ ...hashesDaColeta('bm.exemplo.test', [35], doBanco), ...o });
  const seca = async (o: OpcoesBanco, extra: Partial<DepsColeta> = {}, quadros = [35]): Promise<Montagem> =>
    montar({ cards: { '35|active': [card(1)] }, porPagina: 100, users: USUARIOS, status: {}, corpos: {} }, o, quadros, extra);
  const recusada = (m: Montagem, resumo: string, codigo: string): void => {
    expect(m.servidor.pedidos).toHaveLength(0); // nenhum GET (nem tags, nem referência)
    expect(m.banco.estado.fechamentos).toEqual([{ coletaId: 77, status: 'falha', erro: resumo }]);
    expect(m.banco.estado.falhas).toEqual([{ entidade: 'coleta', idOrigem: null, erro: codigo }]);
    expect(m.banco.estado.stg).toEqual([]);
    expect(m.banco.estado.marca).toBeUndefined();
    expect(m.banco.estado.aberta!.parametros).not.toHaveProperty('dominio_sha256'); // a recusa não grava o hash novo
  };

  it('hashes: quadros em outra ordem ou repetidos dão o mesmo valor; lista por campo e código, sem a ordem; vazia é estável', () => {
    expect(quadrosSha256([36, 35, 35])).toBe(quadrosSha256([35, 36]));
    expect(quadrosSha256([35])).not.toBe(quadrosSha256([35, 36]));
    expect(dominioSha256([L('s', 'b'), L('s', 'a')])).toBe(dominioSha256([L('s', 'a', 'a', 9), L('s', 'b')]));
    expect(dominioSha256([L('s', 'a')])).not.toBe(dominioSha256([L('s', 'a'), L('s', 'b')]));
    expect(dominioSha256([L('s', 'a', 'A')])).not.toBe(dominioSha256([L('s', 'a', 'B')]));
    expect(dominioSha256([])).toBe(dominioSha256([]));
    // K916-C1 (A1 da segurança): a lista não carrega a constante (o hash da base antiga continua valendo); os numéricos têm hash próprio
    expect(dominioSha256([])).toBe(createHash('sha256').update('').digest('hex'));
    expect(numericosSha256()).toMatch(/^[0-9a-f]{64}$/);
    expect(numericosSha256()).not.toBe(dominioSha256([]));
    expect(hashesDaColeta('h', [1], [])).toMatchObject({ dominio_sha256: dominioSha256([]), numericos_sha256: numericosSha256() });
  });

  describe('K916-C1 (A1 da segurança): campo numérico novo, base no hash da versão anterior (sem numericos_sha256)', () => {
    // a última coleta de sucesso antes do deploy: host, quadros e lista, nada de numéricos
    const anterior = Object.fromEntries(Object.entries(base()).filter(([k]) => k !== 'numericos_sha256'));
    const marca = new Date('2026-11-01T12:00:00Z');

    it('sem a opção, recusa sem GET pelo nome numericos_sha256; a lista (dominio_sha256) não mudou', async () => {
      const m = await seca({ refDominio: lista, base: anterior, marca });
      await expect(coletarCards(m.deps, carga)).rejects.toMatchObject({ codigo: 'parametros-mudaram' });
      recusada(m, 'parametros-mudaram (numericos_sha256)', 'parametros-mudaram');
    });

    it('com --reconhecer-mudanca, sem vigência nova em ref_dominio e sem versão datada: relê os cards antigos só com GET e grava o hash novo', async () => {
      const m = await seca({ refDominio: lista, base: anterior, marca, menorInicio: '2025-03-01', historico: [], versoes: [] }, { reconhecerMudanca: true });
      expect(await coletarCards(m.deps, carga)).toMatchObject({ estado: 'sucesso', releitura: true, modo: 'carga_inicial', inicioCarga: '2025-03-01' });
      expect(m.servidor.pedidos.every((p) => p.metodo === 'GET')).toBe(true);
      expect(m.banco.estado.aberta!.parametros).toMatchObject({ releitura: true, numericos_sha256: numericosSha256(), dominio_sha256: dominioSha256(doBanco) });
      expect(m.banco.estado.falhas).toEqual([]);
    });

    it('base já com o hash dos numéricos: nada a reler; sem nenhuma base (primeira carga): não compara', async () => {
      const igual = await seca({ refDominio: lista, base: base(), marca }, { reconhecerMudanca: true });
      expect(await coletarCards(igual.deps, carga)).toMatchObject({ estado: 'sucesso' });
      expect(igual.banco.estado.aberta!.parametros).not.toHaveProperty('releitura');
      const primeira = await seca({ refDominio: lista, base: {} });
      expect(await coletarCards(primeira.deps, carga)).toMatchObject({ estado: 'sucesso' });
      expect(primeira.banco.estado.aberta!.parametros).not.toHaveProperty('releitura');
    });
  });

  it('K916-C1 (A1 do QA e do review): esforço inválido pelo caminho da coleta grava só esforco_invalido (entidade e id); o valor não vai a falha, fechamento, resultado, log nem SQL', async () => {
    const MARCA = 'MARCADOR-ESFORCO-777';
    const m = await montar({ cards: { '35|active': [card(1, { custom_fields: [{ field_id: 45, value: MARCA }] })] }, porPagina: 100, users: USUARIOS, status: {}, corpos: {} });
    const r = await coletarCards(m.deps, carga);
    expect(m.banco.estado.falhas).toEqual([{ entidade: 'card_35_active', idOrigem: '1', erro: 'esforco_invalido' }]);
    expect(m.logs.length).toBeGreaterThan(0);
    for (const saida of [JSON.stringify(m.logs), JSON.stringify(m.banco.estado.falhas), JSON.stringify(m.banco.estado.fechamentos), JSON.stringify(r), textoDoBanco(m)]) expect(saida).not.toContain(MARCA);
  });

  it('endereco-quadros: host mudado recusa sem GET, com a linha falha só com nomes de chave', async () => {
    const m = await seca({ refDominio: lista, base: base({ host_sha256: 'x'.repeat(64) }) });
    await expect(coletarCards(m.deps, carga)).rejects.toMatchObject({ codigo: 'parametros-mudaram' });
    recusada(m, 'parametros-mudaram (host_sha256)', 'parametros-mudaram');
  });

  it('lista-coleta: lista mudada sem a opção recusa sem GET; com a opção e vigência nova sem versão datada, reconhecimento-sem-versao', async () => {
    const velha = { dominio_sha256: dominioSha256([L('sistema', 'a')]) };
    const sem = await seca({ refDominio: lista, base: base(velha) });
    await expect(coletarCards(sem.deps, carga)).rejects.toMatchObject({ codigo: 'parametros-mudaram' });
    recusada(sem, 'parametros-mudaram (dominio_sha256)', 'parametros-mudaram');
    const m = await seca({ refDominio: lista, base: base(velha), historico: [{ campo: 'sistema', codigo: 'b', rotulo: 'b', vigenteDe: '2026-11-05' }], versoes: ['2026-11-04'] }, { reconhecerMudanca: true });
    await expect(coletarCards(m.deps, carga)).rejects.toMatchObject({ codigo: 'reconhecimento-sem-versao' });
    recusada(m, 'reconhecimento-sem-versao (dominio_sha256)', 'reconhecimento-sem-versao');
  });

  it('lista-sobrescrita: com a opção, lista mudada sem nenhuma vigência nova desde o dia do último sucesso recusa sem GET', async () => {
    const velha = { dominio_sha256: dominioSha256([L('sistema', 'a')]) };
    // a vigência de 2026-10-01 é anterior ao dia do último sucesso (2026-11-01): nada novo
    const m = await seca({ refDominio: lista, base: base(velha), historico: [{ campo: 'sistema', codigo: 'a', rotulo: 'a', vigenteDe: '2026-10-01' }] }, { reconhecerMudanca: true });
    await expect(coletarCards(m.deps, carga)).rejects.toMatchObject({ codigo: 'lista-sobrescrita' });
    recusada(m, 'lista-sobrescrita (dominio_sha256)', 'lista-sobrescrita');
  });

  it('lista-vigencia-fechada-no-dia: vigência fechada no próprio dia do último sucesso é data nova e exige versão', async () => {
    const velha = { dominio_sha256: dominioSha256([L('sistema', 'a')]) };
    const m = await seca({ refDominio: lista, base: base(velha), historico: [{ campo: 'sistema', codigo: 'a', rotulo: 'a', vigenteDe: '2026-10-01', vigenteAte: '2026-11-01' }] }, { reconhecerMudanca: true });
    await expect(coletarCards(m.deps, carga)).rejects.toMatchObject({ codigo: 'reconhecimento-sem-versao' });
  });

  it('lista-duas-datas: duas datas novas, só uma com versão datada, recusa reconhecimento-sem-versao (a falta de uma basta; mata some trocado por every)', async () => {
    const velha = { dominio_sha256: dominioSha256([L('sistema', 'a')]) };
    const historico = [
      { campo: 'sistema', codigo: 'b', rotulo: 'b', vigenteDe: '2026-11-03' }, { campo: 'sistema', codigo: 'c', rotulo: 'c', vigenteDe: '2026-11-05' },
    ];
    const m = await seca({ refDominio: lista, base: base(velha), historico, versoes: ['2026-11-03'] }, { reconhecerMudanca: true });
    await expect(coletarCards(m.deps, carga)).rejects.toMatchObject({ codigo: 'reconhecimento-sem-versao' });
    recusada(m, 'reconhecimento-sem-versao (dominio_sha256)', 'reconhecimento-sem-versao');
  });

  describe('K-234 L4: campo novo (A3, 31a) relê os cards antigos, só com GET, pelo caminho da carga inicial', () => {
    const CAMPO = (codigo: string, coluna: string): { campo: string; codigo: string; rotulo: string; ordem: number } => L('campo_customizado', codigo, coluna);
    const vigentes = [CAMPO('101', 'sistema'), L('sistema', 'a')];
    const velha = { dominio_sha256: 'z'.repeat(64) };
    const rodar = async (historico: NonNullable<OpcoesBanco['historico']>, o: { refDominio?: OpcoesBanco['refDominio']; versoes?: string[]; opcao?: boolean; modo?: ModoColeta; banco?: Partial<OpcoesBanco> } = {}): Promise<Montagem & { modo: ModoColeta }> => {
      const m = await seca({ refDominio: o.refDominio ?? vigentes, base: base(velha), historico, versoes: o.versoes ?? ['2026-11-05'], marca: new Date('2026-11-01T12:00:00Z'), menorInicio: '2025-03-01', ...o.banco }, { reconhecerMudanca: o.opcao ?? true });
      return Object.assign(m, { modo: o.modo ?? carga });
    };
    /** A releitura vira carga inicial desde `inicio`: `archived_from` e `discarded_from` com ele, `active` sem data, nada de `last_modified_from`; nada é recusado. */
    const pendente = async (m: Montagem & { modo: ModoColeta }, inicio = '2025-03-01'): Promise<Awaited<ReturnType<typeof coletarCards>>> => {
      const r = await coletarCards(m.deps, m.modo);
      expect(r).toMatchObject({ estado: 'sucesso', releitura: true, modo: 'carga_inicial', inicioCarga: inicio });
      const q = cards(m);
      expect(q.find((x) => x.get('state') === 'archived')!.get('archived_from')).toBe(`${inicio}T00:00:00Z`);
      expect(q.find((x) => x.get('state') === 'discarded')!.get('discarded_from')).toBe(`${inicio}T00:00:00Z`);
      expect(q.some((x) => x.has('last_modified_from'))).toBe(false);
      expect(m.banco.estado.aberta!.parametros).toMatchObject({ tipo: 'carga_inicial', releitura: true, inicio_carga: inicio });
      expect(m.banco.estado.falhas).toEqual([]);
      return r;
    };
    const passa = async (m: Montagem & { modo: ModoColeta }): Promise<void> => {
      expect(await coletarCards(m.deps, m.modo)).toMatchObject({ estado: 'sucesso' });
    };
    const novo = { campo: 'campo_customizado', codigo: '101', rotulo: 'sistema', vigenteDe: '2026-11-05' };

    it('campo-novo: com a opção e a versão datada, campo vigente depois do último sucesso relê desde o menor inicio_carga, na carga inicial e no incremental', async () => {
      await pendente(await rodar([novo]));
      const inc = await rodar([novo], { modo: { tipo: 'incremental' } });
      await pendente(inc);
      expect(inc.banco.estado.aberta!.params[2]).toBe(0); // sobreposicao_s: é carga, não incremental
      expect(inc.banco.estado.marca!.ate).toEqual(AGORA); // a marca anda como em toda carga inicial com sucesso
    });

    it('campo-novo-inicio: na carga inicial o inicio é o menor entre o pedido e o menor inicio_carga; sem carga com sucesso, vale o pedido ou o padrão', async () => {
      await pendente(await rodar([novo], { modo: { tipo: 'carga_inicial', inicio: '2026-01-01' } })); // pedido posterior: puxa para o menor
      await pendente(await rodar([novo], { modo: { tipo: 'carga_inicial', inicio: '2024-11-02' } }), '2024-11-02'); // pedido anterior vale
      await pendente(await rodar([novo], { banco: { menorInicio: undefined } }), '2025-11-02'); // sem carga com sucesso: o padrão (hoje menos 12 meses)
      await pendente(await rodar([novo], { banco: { menorInicio: undefined }, modo: { tipo: 'incremental' } }), '2025-11-02');
    });

    it('campo-novo-retomada (A7): só retoma a releitura que caiu com releitura:true, o mesmo dominio_sha256 e o mesmo inicio_carga; faltando um, começa da página 1', async () => {
      const mesmo = hashesDaColeta('bm.exemplo.test', [35], vigentes).dominio_sha256;
      const queda = (extra: Record<string, unknown>): Partial<OpcoesBanco> => ({
        ultimaCarga: { status: 'falha', parametros: { tipo: 'carga_inicial', inicio_carga: '2025-03-01', iniciada_em: '2026-11-01T08:00:00Z', paginas: { '35|active': { ultima: 2, total: 3 } }, releitura: true, dominio_sha256: mesmo, ...extra } },
      });
      const paginas = (m: Montagem): (string | null)[] => cards(m).filter((x) => x.get('state') === 'active').map((x) => x.get('page'));
      const ret = await rodar([novo], { banco: queda({}), modo: { tipo: 'carga_inicial', inicio: '2026-01-01' } }); // (b) --inicio posterior ao menor
      expect(await coletarCards(ret.deps, ret.modo)).toMatchObject({ retomada: true, releitura: true, inicioCarga: '2025-03-01' });
      expect(paginas(ret)).toEqual(['2']);
      expect(ret.banco.estado.marca!.ate).toEqual(new Date('2026-11-01T08:00:00Z')); // a marca é a do início da primeira tentativa
      for (const extra of [{ releitura: undefined }, { dominio_sha256: 'y'.repeat(64) }, { dominio_sha256: undefined }, { inicio_carga: '2025-04-01' }]) { // (a) carga lida antes do campo; (c) outro bm:ref-sync
        const m = await rodar([novo], { banco: queda(extra) });
        expect(await coletarCards(m.deps, m.modo)).toMatchObject({ retomada: false, releitura: true, inicioCarga: '2025-03-01' });
        expect(paginas(m)).toEqual(['1']);
        expect(m.banco.estado.aberta!.parametros).toMatchObject({ paginas: {}, iniciada_em: '2026-11-02T12:00:00Z' });
      }
    });

    it('campo-novo-sem-releitura: sem campo novo a carga inicial segue a regra de sempre (retoma pela carga anterior, sem a marca releitura)', async () => {
      const m = await seca({ refDominio: vigentes, ultimaCarga: { status: 'falha', parametros: { tipo: 'carga_inicial', inicio_carga: '2025-03-01', iniciada_em: '2026-11-01T08:00:00Z', paginas: { '35|active': { ultima: 2, total: 3 } } } } });
      expect(await coletarCards(m.deps, { tipo: 'carga_inicial', inicio: '2025-03-01' })).toMatchObject({ retomada: true, releitura: false });
      expect(m.banco.estado.aberta!.parametros).not.toHaveProperty('releitura');
    });

    it('campo-novo-mesmo-dia: campo gravado no dia do último sucesso conta como novo (a releitura a mais é o lado seguro)', async () => {
      await pendente(await rodar([{ ...novo, vigenteDe: '2026-11-01' }], { versoes: ['2026-11-01'] }));
    });

    it('campo-antigo: campo que já cobria o dia anterior ao último sucesso não recusa, mesmo com a lista mudada por outro valor', async () => {
      const antigo = { ...novo, vigenteDe: '2026-10-01' };
      await passa(await rodar([antigo, { campo: 'sistema', codigo: 'a', rotulo: 'a', vigenteDe: '2026-11-05' }]));
      // linha do mesmo field_id para outra coluna, aberta e fechada depois do dia: não é o par vigente (sistema), que já existia
      await passa(await rodar([antigo, { ...novo, rotulo: 'fornecedor', vigenteAte: '2026-11-05' }]));
      // linha do mesmo par fechada depois do dia do último sucesso ainda cobria o dia; a nova do mesmo par não é campo novo
      await passa(await rodar([{ ...novo, vigenteDe: '2026-10-01', vigenteAte: '2026-11-03' }, { ...novo, vigenteDe: '2026-11-05' }], { versoes: ['2026-11-03', '2026-11-05'] }));
    });

    it('campo-novo-fuso: o dia do último sucesso é o de Brasília (01h UTC de 02/11 ainda é 01/11)', async () => {
      const m = await seca({ refDominio: vigentes, base: base(velha), historico: [{ ...novo, vigenteDe: '2026-11-01' }], versoes: ['2026-11-01'], finalizadoBase: new Date('2026-11-02T01:00:00Z') }, { reconhecerMudanca: true });
      expect(await coletarCards(m.deps, carga)).toMatchObject({ releitura: true, estado: 'sucesso' }); // 01h UTC de 02/11 ainda é 01/11: o campo de 01/11 conta
    });

    it('campo-trocou-coluna (31a): mesmo field_id que passa a alimentar outra coluna conta como campo novo para a coluna nova', async () => {
      const historico = [{ ...novo, vigenteDe: '2026-10-01', vigenteAte: '2026-11-05' }, { ...novo, rotulo: 'fornecedor' }];
      await pendente(await rodar(historico, { refDominio: [CAMPO('101', 'fornecedor'), L('sistema', 'a')] }));
    });

    it('campo-fora-do-mapa: campo com coluna fora do enum ou field 36 não vale como campo novo', async () => {
      const historico = [{ ...novo, rotulo: 'inexistente' }, { ...novo, codigo: '36' }];
      await passa(await rodar(historico, { refDominio: [CAMPO('101', 'inexistente'), CAMPO('36', 'sistema'), L('sistema', 'a')] }));
    });

    it('campo-sem-opcao: sem a opção a recusa continua sendo parametros-mudaram, sem a conferência de campo', async () => {
      const m = await rodar([novo], { opcao: false });
      await expect(coletarCards(m.deps, carga)).rejects.toMatchObject({ codigo: 'parametros-mudaram' });
    });

    it('campo-novo-sem-base: sem nenhuma linha de sucesso com dominio_sha256 nada é conferido, nem campo novo', async () => {
      const m = await seca({ refDominio: vigentes, historico: [novo], linhasCtl: [{ coletaId: 1, tarefa: 'coleta_incremental', status: 'sucesso', parametros: {} }] }, { reconhecerMudanca: true });
      expect(await coletarCards(m.deps, carga)).toMatchObject({ estado: 'sucesso' });
    });
  });

  it('endereco-quadros: quadros mudados sozinhos, sem a opção, recusam sem GET (quadros_sha256 é chave comparada)', async () => {
    const m = await seca({ refDominio: lista, base: base({ quadros_sha256: 'y'.repeat(64) }) });
    await expect(coletarCards(m.deps, carga)).rejects.toMatchObject({ codigo: 'parametros-mudaram' });
    recusada(m, 'parametros-mudaram (quadros_sha256)', 'parametros-mudaram');
  });

  it('base: só linha de sucesso da tarefa com a chave vale; sem nenhuma, a primeira coleta não recusa (SQL de chavesMudadas pelo dublê)', async () => {
    const h = base();
    const ruim = { ...h, host_sha256: 'x'.repeat(64) };
    const tarefa = 'coleta_incremental';
    // parcial mais nova com hash diferente não vira base (status); linha de outra tarefa também não (tarefa)
    const m = await seca({ refDominio: lista, linhasCtl: [
      { coletaId: 1, tarefa, status: 'sucesso', parametros: h },
      { coletaId: 2, tarefa, status: 'parcial', parametros: ruim },
      { coletaId: 3, tarefa: 'projecao', status: 'sucesso', parametros: ruim },
    ] });
    expect(await coletarCards(m.deps, carga)).toMatchObject({ estado: 'sucesso' });
    // primeira coleta: a última linha de sucesso (de antes do deploy) não tem a chave e não pode virar base nula
    const primeira = await seca({ refDominio: lista, linhasCtl: [{ coletaId: 1, tarefa, status: 'sucesso', parametros: {} }] });
    expect(await coletarCards(primeira.deps, carga)).toMatchObject({ estado: 'sucesso' });
  });

  it('A4: com dois sucessos de hash diferente, só o mais novo vale como base (ORDER BY DESC e LIMIT 1)', async () => {
    const tarefa = 'coleta_incremental';
    const velho = { ...base(), host_sha256: 'x'.repeat(64) };
    // o mais novo é o que bate com a configuração; o mais velho (inserido por último) tem outro hash e recusaria se virasse base
    const m = await seca({ refDominio: lista, linhasCtl: [
      { coletaId: 2, tarefa, status: 'sucesso', parametros: base() },
      { coletaId: 1, tarefa, status: 'sucesso', parametros: velho },
    ] });
    expect(await coletarCards(m.deps, carga)).toMatchObject({ estado: 'sucesso' });
    // invertido: o mais novo tem o hash diferente e recusa
    const r = await seca({ refDominio: lista, linhasCtl: [
      { coletaId: 1, tarefa, status: 'sucesso', parametros: base() },
      { coletaId: 2, tarefa, status: 'sucesso', parametros: velho },
    ] });
    await expect(coletarCards(r.deps, carga)).rejects.toMatchObject({ codigo: 'parametros-mudaram' });
  });

  it('A3 (decisão): coleta com a opção que termina parcial não grava base nova; a seguinte, sem a opção, recusa de novo', async () => {
    const tarefa = 'coleta_incremental';
    // a base segue a última linha de SUCESSO: a parcial com o host novo (coletaId 2) não conta
    const m = await seca({ refDominio: lista, linhasCtl: [
      { coletaId: 1, tarefa, status: 'sucesso', parametros: base({ host_sha256: 'x'.repeat(64) }) },
      { coletaId: 2, tarefa, status: 'parcial', parametros: base() },
    ] });
    await expect(coletarCards(m.deps, carga)).rejects.toMatchObject({ codigo: 'parametros-mudaram' });
    recusada(m, 'parametros-mudaram (host_sha256)', 'parametros-mudaram');
  });

  it('A3 (decisão): toque incremental de sucesso depois da coleta parcial não vira base do endereço; a carga do toque (tipo carga) vira', async () => {
    // A1 da segurança e A7 do review (L2b): o toque incremental roda depois de coleta parcial e grava o host novo; a linha dele não consolida
    const tarefa = 'coleta_incremental';
    const linhas = (tipo: string) => [
      { coletaId: 1, tarefa, status: 'sucesso', parametros: base({ host_sha256: 'x'.repeat(64) }) },
      { coletaId: 2, tarefa, status: 'parcial', parametros: base() },
      { coletaId: 3, tarefa: 'carga_toque', status: 'sucesso', parametros: { tipo, host_sha256: base()['host_sha256']! } },
    ];
    const m = await seca({ refDominio: lista, linhasCtl: linhas('incremental') });
    await expect(coletarCards(m.deps, carga)).rejects.toMatchObject({ codigo: 'parametros-mudaram' });
    recusada(m, 'parametros-mudaram (host_sha256)', 'parametros-mudaram');
    const carregada = await seca({ refDominio: lista, linhasCtl: linhas('carga') });
    expect(await coletarCards(carregada.deps, carga)).toMatchObject({ estado: 'sucesso' });
  });

  it('endereco-quadros: com a opção, host e quadros mudados passam e gravam os hashes novos', async () => {
    const m = await seca({ refDominio: lista, base: base({ host_sha256: 'x'.repeat(64), quadros_sha256: 'y'.repeat(64) }) }, { reconhecerMudanca: true });
    expect(await coletarCards(m.deps, carga)).toMatchObject({ estado: 'sucesso' });
    expect(m.banco.estado.aberta!.parametros).toMatchObject(base());
  });

  it('projecao-nao-para: lista só de projeção (motivo_bloqueio) e quadros em outra ordem não recusam; sem linha com a chave, não compara', async () => {
    const m = await seca({ refDominio: lista, base: { ...base(), quadros_sha256: quadrosSha256([36, 35]) } }, {}, [35, 36]);
    expect(await coletarCards(m.deps, carga)).toMatchObject({ estado: 'sucesso' });
    const sem = await seca({ refDominio: lista });
    expect(await coletarCards(sem.deps, carga)).toMatchObject({ estado: 'sucesso' });
  });
});

describe('E2.83: forma da consulta que a API real aceita (falha da carga do dono em 2026-11-01)', () => {
  it('o servidor falso recusa com 400 co_owner_ids em fields e a data sem hora, e aceita a forma nova', async () => {
    const s = await subirServidorBm({ cards: { '35|archived': [card(1, { archived_at: '2026-01-01T00:00:00Z' })] }, porPagina: 100, users: {}, status: {}, corpos: {} });
    abertos.push(s);
    const pedir = async (q: Record<string, string>): Promise<{ status: number; texto: string }> => {
      const r = await fetch(`${s.url}/cards?${new URLSearchParams({ board_ids: '35', state: 'archived', ...q }).toString()}`);
      return { status: r.status, texto: await r.text() };
    };
    const antigaFields = await pedir({ fields: 'card_id,owner_user_id,co_owner_ids' });
    expect(antigaFields.status).toBe(400);
    expect(antigaFields.texto).toContain(MENSAGEM_400);
    expect((await pedir({ archived_from: '2025-11-01' })).status).toBe(400);
    expect((await pedir({ discarded_from: '2025-11-01' })).status).toBe(400);
    expect((await pedir({ fields: CAMPOS_PEDIDO_CARDS, expand: EXPAND_COLETA, archived_from: '2025-11-01T00:00:00Z' })).status).toBe(200);
  });

  it('fields e expand da coleta só com valores dos enums da API; co_owner_ids vai em expand, não em fields', () => {
    const fields = CAMPOS_PEDIDO_CARDS.split(',');
    expect(fields).not.toContain('co_owner_ids');
    expect(fields).toContain('owner_user_id');
    for (const f of fields) expect(FIELDS_API_CARDS.has(f)).toBe(true);
    const expand = EXPAND_COLETA.split(',');
    expect(expand).toContain('co_owner_ids');
    expect(expand).not.toEqual(expect.arrayContaining(['watcher_ids']));
    for (const e of expand) expect(EXPAND_API_CARDS.has(e)).toBe(true);
    expect(EXPAND_CARDS.test(EXPAND_COLETA)).toBe(true);
    expect(EXPAND_CARDS.test(`${EXPAND_COLETA},watcher_ids`)).toBe(false);
    expect(filtroDeData('2025-11-02')).toBe('2025-11-02T00:00:00Z');
  });

  it('carga inicial passa na validação da API nos três estados, sem 400, e os co-responsáveis seguem para responsaveis e /users', async () => {
    const responsaveis = new Map<string, string[]>();
    const m = await montar({
      cards: {
        '35|active': [card(1, { owner_user_id: 5, co_owner_ids: [6, 7] })],
        '35|archived': [card(2, { archived_at: '2026-03-01T00:00:00Z', owner_user_id: 5, co_owner_ids: [8] })],
        '35|discarded': [card(3, { discarded_at: '2026-01-01T00:00:00Z' })],
      },
      porPagina: 100, users: USUARIOS, status: {}, corpos: {},
    }, {}, [35], { responsaveis });
    const r = await coletarCards(m.deps, carga);
    expect(r).toMatchObject({ estado: 'sucesso', falhas: {} });
    for (const q of cards(m)) expect(consultaValida(q)).toBe(true);
    expect(r.streams.map((x) => x.lidos)).toEqual([1, 1, 1]);
    expect(Object.fromEntries(responsaveis)).toEqual({ '1': ['5', '6', '7'], '2': ['5', '8'], '3': ['5', '6', '7'] });
    const users = m.servidor.pedidos.find((p) => p.caminho === '/users')!;
    expect(users.consulta.get('user_ids')!.split(',').sort()).toEqual(['5', '6', '7', '8']);
    for (const s of m.banco.estado.stg) expect(s.payload).not.toMatch(/co_owner_ids|owner_user_id/);
  });

  it('a consulta antiga (co_owner_ids em fields, data pura) seria recusada pelo servidor falso: a regressão aparece no teste', () => {
    const antiga = new URLSearchParams({ fields: `${CAMPOS_PEDIDO_CARDS},co_owner_ids`, expand: 'custom_fields,linked_cards,transitions', archived_from: '2025-11-02' });
    expect(consultaValida(antiga)).toBe(false);
    expect(consultaValida(new URLSearchParams({ fields: CAMPOS_PEDIDO_CARDS, archived_from: '2025-11-02' }))).toBe(false);
    expect(consultaValida(new URLSearchParams({ fields: CAMPOS_PEDIDO_CARDS, expand: EXPAND_COLETA, archived_from: filtroDeData('2025-11-02') }))).toBe(true);
  });
});
