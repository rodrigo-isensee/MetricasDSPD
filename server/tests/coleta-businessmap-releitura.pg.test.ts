import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type pg from 'pg';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { coletarCards, linhasDaColeta, VERSAO_COLETOR, type DepsColeta, type ModoColeta } from '../src/modulos/businessmap/coleta.js';
import { dominioSha256, hashesDaColeta } from '../src/modulos/businessmap/controle-coleta.js';
import { montarEsquemas, prefixoDeTeste, type Esquemas } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import { criarClienteHttp } from '../src/plataforma/http.js';
import { cenarioVazio, subirServidorBm, type Cartao, type ServidorBm } from './businessmap-coleta-duble.js';
import { poolDe, url } from './pg/ctx.js';

const d = describe.skipIf(!url);

/**
 * A8 (K-888): a consulta da lacuna é lida do roteiro (docs/engineering/fluxo-homologacao.md, primeiro bloco sql depois de "Releitura por campo novo"),
 * não copiada aqui; o roteiro e o teste não divergem. `dspd_bm` vira o esquema do caso; `menor` sai como texto para não depender do fuso.
 */
const SQL_LACUNA = ((): string => {
  const doc = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'engineering', 'fluxo-homologacao.md'), 'utf8');
  const depois = doc.slice(doc.indexOf('Releitura por campo novo (K-234 L4)'));
  const m = /```sql\n([\s\S]*?)```/.exec(depois);
  if (m === null) throw new Error('consulta da lacuna não encontrada em docs/engineering/fluxo-homologacao.md');
  return m[1]!.trim().replace(/;$/, '');
})();

/**
 * K-573 (pedido 112, desenho 073-e9 §7, L4, testes (a) a (e) e A8): a retomada da releitura por campo novo e a consulta da lacuna do roteiro de homologação,
 * contra o SQL real (`ultimaCarga`, `conferirParametros`, `menorInicioCarga`) e a coleta de verdade; o BusinessMap é o servidor falso, só GET. Cada caso usa
 * o próprio conjunto de schemas, removido ao final.
 */
d('K-573: releitura por campo novo (retomada) e consulta da lacuna contra PostgreSQL', () => {
  const Q = 9031;
  const HOST = 'bm.exemplo.test';
  const DIA = '2026-11-01T12:00:00Z'; // último sucesso (base)
  const DEPOIS = '2026-11-05';
  const AGORA = new Date('2026-11-10T12:00:00Z');
  const PREFIXO_VERSAO = '069:ref-bm-campos:';
  const criados: Esquemas[] = [];
  const servidores: ServidorBm[] = [];
  let db: pg.Pool;
  let proximo = 0;
  const card = (): Cartao => ({ card_id: 931_000_000 + ++proximo, title: 'Card de teste', type_id: 3, last_modified: '2026-10-30T10:00:00Z' });

  const novo = async (): Promise<Esquemas> => {
    const p = prefixoDeTeste();
    criados.push(montarEsquemas(p));
    await migrar(url!, { prefixo: p });
    return criados[criados.length - 1]!;
  };
  const sql = (texto: string, params: unknown[] = []): Promise<unknown> => db.query(texto, params);
  const vigencia = (E: Esquemas, codigo: string, coluna: string, de: string): Promise<unknown> =>
    sql(`INSERT INTO ${E.bm}.ref_dominio (campo, codigo, vigente_de, vigente_ate, rotulo, ordem) VALUES ('campo_customizado', $1, $2, NULL, $3, 0)`, [codigo, de, coluna]);
  const versao = (E: Esquemas, desde: string): Promise<unknown> =>
    sql(`INSERT INTO ${E.core}.ref_versao_criterio (vigente_desde, dominio, descricao, motivo, referencia, registrado_em) VALUES ($1, 'businessmap', 'Teste K-573', 'Teste K-573', $2, now())`,
      [desde, `${PREFIXO_VERSAO}k573-${desde}`]);
  /** Última carga inicial com sucesso: a base da conferência (mapa antigo, sem campo novo) e o menor `inicio_carga`. */
  const base = (E: Esquemas, inicio: string): Promise<unknown> =>
    sql(`INSERT INTO ${E.bm}.ctl_coleta (tarefa, iniciado_em, finalizado_em, status, versao_coletor, marca_dagua_ate, parametros) VALUES ('coleta_incremental', $1::timestamptz, $1::timestamptz, 'sucesso', $2, $1::timestamptz, $3::jsonb)`,
      [DIA, VERSAO_COLETOR, JSON.stringify({ tipo: 'carga_inicial', inicio_carga: inicio, iniciada_em: DIA, paginas: {}, ...hashesDaColeta(HOST, [Q], []) })]);
  /** Carga que caiu na página 2 de 3 do quadro (a seguinte relê a 2, a última concluída, e lê a 3). */
  const queda = (E: Esquemas, parametros: object): Promise<unknown> =>
    sql(`INSERT INTO ${E.bm}.ctl_coleta (tarefa, iniciado_em, finalizado_em, status, versao_coletor, parametros) VALUES ('coleta_incremental', '2026-11-04T10:00:00Z', '2026-11-04T10:30:00Z', 'falha', $1, $2::jsonb)`,
      [VERSAO_COLETOR, JSON.stringify({ tipo: 'carga_inicial', iniciada_em: '2026-11-04T10:00:00Z', paginas: { [`${Q}|active`]: { ultima: 2, total: 3 } }, ...parametros })]);
  const montar = async (E: Esquemas): Promise<{ servidor: ServidorBm; deps: DepsColeta }> => {
    const servidor = await subirServidorBm({ ...cenarioVazio(), porPagina: 2, cards: { [`${Q}|active`]: [card(), card(), card(), card(), card()] } });
    servidores.push(servidor);
    const cliente = criarClienteHttp({ urlBase: servidor.url, apikey: 'chave-k573-de-teste-0123456789', limitePorMinuto: 1000, timeoutMs: 2000 }, { dormir: () => Promise.resolve() });
    return { servidor, deps: { cliente, pool: db, S: E, quadros: [Q], hostBase: HOST, agora: () => AGORA, reconhecerMudanca: true } };
  };
  const paginas = (m: { servidor: ServidorBm }): (string | null)[] =>
    m.servidor.pedidos.filter((p) => p.caminho === '/cards' && p.consulta.get('state') === 'active').map((p) => p.consulta.get('page'));
  const hashAtual = async (E: Esquemas): Promise<string> => dominioSha256(await linhasDaColeta(db, E));

  beforeAll(() => { db = poolDe(); });
  afterEach(async () => { for (const s of servidores.splice(0)) await s.fechar(); });
  afterAll(async () => {
    for (const E of criados) for (const s of [E.bm, E.ac, E.core]) await db.query(`DROP SCHEMA IF EXISTS ${s} CASCADE`);
    await db.end();
  });

  /** Base com o mapa antigo e o campo novo 101 reconhecido (versão datada): a execução seguinte é a releitura. */
  const comCampoNovo = async (): Promise<Esquemas> => {
    const E = await novo();
    await base(E, '2025-03-01');
    await vigencia(E, '101', 'sistema', DEPOIS);
    await versao(E, DEPOIS);
    return E;
  };
  const incremental: ModoColeta = { tipo: 'incremental' };

  it('(a) uma carga inicial caiu, depois entrou um campo novo e veio o reconhecimento: a releitura começa da página 1, não retoma a carga lida sem o campo', async () => {
    const E = await comCampoNovo();
    await queda(E, { inicio_carga: '2025-03-01' }); // sem `releitura` nem `dominio_sha256`: lida antes do campo
    const m = await montar(E);
    const r = await coletarCards(m.deps, incremental);
    expect(r).toMatchObject({ estado: 'sucesso', releitura: true, retomada: false, inicioCarga: '2025-03-01' });
    expect(paginas(m)).toEqual(['1', '2', '3']);
    const marca = await db.query<{ parametros: Record<string, unknown> }>(`SELECT parametros FROM ${E.bm}.ctl_coleta WHERE coleta_id = $1`, [r.coletaId]);
    expect(marca.rows[0]!.parametros).toMatchObject({ tipo: 'carga_inicial', releitura: true, inicio_carga: '2025-03-01', dominio_sha256: await hashAtual(E) });
  }, 60_000);

  it('(b) a releitura caiu no meio, no modo carga-inicial com --inicio posterior ao menor inicio_carga: a seguinte retoma pelas páginas, no inicio da releitura', async () => {
    const E = await comCampoNovo();
    await queda(E, { inicio_carga: '2025-03-01', releitura: true, dominio_sha256: await hashAtual(E) });
    const m = await montar(E);
    const r = await coletarCards(m.deps, { tipo: 'carga_inicial', inicio: '2025-11-02' });
    expect(r).toMatchObject({ estado: 'sucesso', releitura: true, retomada: true, inicioCarga: '2025-03-01' });
    expect(paginas(m)).toEqual(['2', '3']);
    const arquivados = m.servidor.pedidos.filter((p) => p.caminho === '/cards' && p.consulta.get('state') === 'archived');
    expect(arquivados.every((p) => p.consulta.get('archived_from') === '2025-03-01T00:00:00Z')).toBe(true); // o pedido (--inicio) não encurta a releitura
  }, 60_000);

  it('(c) a releitura caiu no meio e outro bm:ref-sync mudou o dominio_sha256 antes da execução seguinte: começa da página 1', async () => {
    const E = await comCampoNovo();
    await queda(E, { inicio_carga: '2025-03-01', releitura: true, dominio_sha256: await hashAtual(E) });
    await vigencia(E, '102', 'causa_raiz', '2026-11-06'); // outro campo novo depois da queda
    await versao(E, '2026-11-06');
    const m = await montar(E);
    expect(await hashAtual(E)).not.toBe((await db.query<{ h: string }>(`SELECT parametros ->> 'dominio_sha256' AS h FROM ${E.bm}.ctl_coleta WHERE status = 'falha'`)).rows[0]!.h);
    const r = await coletarCards(m.deps, incremental);
    expect(r).toMatchObject({ estado: 'sucesso', releitura: true, retomada: false, inicioCarga: '2025-03-01' });
    expect(paginas(m)).toEqual(['1', '2', '3']);
  }, 60_000);

  it('(d) a releitura caiu com inicio_carga diferente do efetivo (o pedido --inicio é anterior ao menor): não retoma, relê da página 1 desde o efetivo (mutante M6)', async () => {
    const E = await comCampoNovo();
    await queda(E, { inicio_carga: '2025-03-01', releitura: true, dominio_sha256: await hashAtual(E) }); // caiu com o inicio de antes
    const m = await montar(E);
    const r = await coletarCards(m.deps, { tipo: 'carga_inicial', inicio: '2025-01-01' }); // efetivo = 2025-01-01, diferente do da queda
    expect(r).toMatchObject({ estado: 'sucesso', releitura: true, retomada: false, inicioCarga: '2025-01-01' });
    expect(paginas(m)).toEqual(['1', '2', '3']);
    const arquivados = m.servidor.pedidos.filter((p) => p.caminho === '/cards' && p.consulta.get('state') === 'archived');
    expect(arquivados.every((p) => p.consulta.get('archived_from') === '2025-01-01T00:00:00Z')).toBe(true);
  }, 60_000);

  it('(e) carga caída com o dominio_sha256 atual e o mesmo inicio, mas sem a marca releitura: não retoma (mutante M5)', async () => {
    // M5 é quase equivalente na prática (hash igual ao atual implica execução anterior já em releitura, porque a base só avança em sucesso), mas a guarda
    // é explícita e o caso a prende: sem `releitura: true` a carga lida não vale para a releitura, ainda que o hash e o inicio coincidam.
    const E = await comCampoNovo();
    await queda(E, { inicio_carga: '2025-03-01', dominio_sha256: await hashAtual(E) });
    const m = await montar(E);
    const r = await coletarCards(m.deps, incremental);
    expect(r).toMatchObject({ estado: 'sucesso', releitura: true, retomada: false, inicioCarga: '2025-03-01' });
    expect(paginas(m)).toEqual(['1', '2', '3']);
  }, 60_000);

  describe('A8: a consulta da lacuna do roteiro (docs/engineering/fluxo-homologacao.md), contra o SQL real', () => {
    const lacuna = async (E: Esquemas): Promise<{ menor: string; lacuna_fechada: boolean }[]> => (await db.query<{ menor: string; lacuna_fechada: boolean }>(
      `SELECT menor::text AS menor, lacuna_fechada FROM (${SQL_LACUNA.replaceAll('dspd_bm.', `${E.bm}.`)}) roteiro`)).rows;
    it('o roteiro traz a consulta com o esquema dspd_bm (a troca pelo esquema do caso vale)', () => {
      expect(SQL_LACUNA).toContain('dspd_bm.ctl_coleta');
      expect(SQL_LACUNA.replaceAll('dspd_bm.', 'x.')).not.toContain('dspd_bm');
    });
    const carga = (E: Esquemas, terminouEm: string, inicio: string, status = 'sucesso'): Promise<unknown> =>
      sql(`INSERT INTO ${E.bm}.ctl_coleta (tarefa, iniciado_em, finalizado_em, status, versao_coletor, parametros) VALUES ('coleta_incremental', $1::timestamptz, $1::timestamptz, $3, 'teste-k573', $2::jsonb)`,
        [terminouEm, JSON.stringify({ tipo: 'carga_inicial', inicio_carga: inicio }), status]);

    it('sem carga inicial com sucesso não devolve linha (lacuna aberta)', async () => {
      const E = await novo();
      expect(await lacuna(E)).toEqual([]);
      await carga(E, '2026-11-20T12:00:00Z', '2025-01-01', 'falha');
      expect(await lacuna(E)).toEqual([]);
    }, 60_000);

    it('carga terminada em 16/11 (e até 16/11 23h59 de Brasília) conta como não fechada', async () => {
      const E = await novo();
      await carga(E, '2026-11-16T12:00:00-03:00', '2025-01-01');
      await carga(E, '2026-11-16T23:59:00-03:00', '2025-01-01');
      expect(await lacuna(E)).toEqual([{ menor: '2025-01-01', lacuna_fechada: false }]);
    }, 60_000);

    it('carga a partir de 17/11 00h de Brasília que começou no menor inicio_carga fecha; a que começou depois dele não fecha', async () => {
      const E = await novo();
      await carga(E, '2026-10-01T12:00:00Z', '2025-01-01'); // define o menor
      await carga(E, '2026-11-20T12:00:00Z', '2025-06-01'); // depois do corte, mas começou depois do menor
      expect(await lacuna(E)).toEqual([{ menor: '2025-01-01', lacuna_fechada: false }]);
      await carga(E, '2026-11-17T00:00:00-03:00', '2025-01-01'); // exatamente no corte, no menor
      expect(await lacuna(E)).toEqual([{ menor: '2025-01-01', lacuna_fechada: true }]);
    }, 60_000);
  });
});
