import type pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { conferirParametros, dominioSha256, hashesDaColeta, menorInicioCarga, type HashesColeta, type RecusaDeParametros } from '../src/modulos/businessmap/controle-coleta.js';
import type { LinhaRefDominio } from '../src/modulos/businessmap/dominio-businessmap.js';
import { montarEsquemas, prefixoDeTeste, type Esquemas } from '../src/plataforma/db/esquemas.js';
import { migrar } from '../src/plataforma/db/migrar.js';
import { poolDe, url } from './pg/ctx.js';

const d = describe.skipIf(!url);

/**
 * K-234 Lote 3 (§3.3, §3.4 e §7 do desenho 073-e9; decisões 19a e 31a), no molde de `acelerato-e10-recusa.pg.test.ts`: o SQL real de `conferirParametros`
 * prova os filtros que o dublê não confere (domínio, prefixo e igualdade de data da versão; `n.campo` do campo novo; `ORDER BY` da base) e a semântica do
 * Postgres (`UNION`, `$2::date - 1`, `NULL` em `vigente_ate`, `starts_with`). Cada caso usa o próprio conjunto de schemas; removido ao final.
 */
d('K-234 Lote 3: reconhecimento da lista e campo novo contra PostgreSQL', () => {
  const PREFIXO_VERSAO = '069:ref-bm-campos:';
  const DIA = '2026-11-01'; // dia civil (Brasília) do último sucesso: 2026-11-01T12:00:00Z
  const DEPOIS = '2026-11-05';
  const criados: Esquemas[] = [];
  let db: pg.Pool;
  const velha = dominioSha256([{ campo: 'sistema', codigo: 'a', rotulo: 'a' }]);
  const atual = (linhas: readonly LinhaRefDominio[] = []): HashesColeta => hashesDaColeta('bm.exemplo.test', [1], [...linhas, { campo: 'sistema', codigo: 'novo', rotulo: 'novo' }]);

  const novo = async (): Promise<Esquemas> => {
    const p = prefixoDeTeste();
    criados.push(montarEsquemas(p));
    await migrar(url!, { prefixo: p });
    return criados[criados.length - 1]!;
  };
  /** Última coleta de sucesso com a lista antiga como base (`finalizado_em` dá o dia da base). */
  const base = (E: Esquemas, finalizadoEm: string, dominio: string = velha, tarefa = 'coleta_incremental'): Promise<unknown> =>
    db.query(`INSERT INTO ${E.bm}.ctl_coleta (tarefa, iniciado_em, finalizado_em, status, versao_coletor, parametros) VALUES ($1, $2::timestamptz, $2::timestamptz, 'sucesso', 'teste-ca8', $3::jsonb)`,
      [tarefa, finalizadoEm, JSON.stringify({ dominio_sha256: dominio })]);
  const vigencia = (E: Esquemas, campo: string, codigo: string, rotulo: string, de: string, ate: string | null = null): Promise<unknown> =>
    db.query(`INSERT INTO ${E.bm}.ref_dominio (campo, codigo, vigente_de, vigente_ate, rotulo, ordem) VALUES ($1, $2, $3, $4, $5, 0)`, [campo, codigo, de, ate, rotulo]);
  const versao = (E: Esquemas, dominio: 'businessmap' | 'acelerato', desde: string, referencia: string): Promise<unknown> =>
    db.query(`INSERT INTO ${E.core}.ref_versao_criterio (vigente_desde, dominio, descricao, motivo, referencia, registrado_em) VALUES ($3, $1, 'Teste CA-8 do BM', 'Teste do Lote 3', $2, now())`, [dominio, referencia, desde]);
  const contar = async (E: Esquemas): Promise<number> => Number((await db.query<{ n: string }>(`SELECT count(*) AS n FROM ${E.bm}.ref_dominio`)).rows[0]!.n);
  /** Confere com a opção e garante que nada é apagado de `ref_dominio`. */
  const conferir = async (E: Esquemas, linhas: readonly LinhaRefDominio[] = []): Promise<RecusaDeParametros | { releitura: true } | null> => {
    const antes = await contar(E);
    const r = await conferirParametros(db, E, atual(linhas), true, linhas);
    expect(await contar(E)).toBe(antes);
    return r.recusa ?? (r.releitura ? { releitura: true } : null); // recusa e releitura nunca vêm juntas
  };

  beforeAll(() => { db = poolDe(); });
  afterAll(async () => {
    for (const E of criados) for (const s of [E.bm, E.ac, E.core]) await db.query(`DROP SCHEMA IF EXISTS ${s} CASCADE`);
    await db.end();
  });

  it('bm:ref-sync muda a lista: sem a opção recusa parametros-mudaram; com a opção e a versão datada na data da vigência, passa', async () => {
    const E = await novo();
    await base(E, `${DIA}T12:00:00Z`);
    await vigencia(E, 'sistema', 'novo', 'novo', DEPOIS);
    await versao(E, 'businessmap', DEPOIS, `${PREFIXO_VERSAO}ok`);
    expect((await conferirParametros(db, E, atual(), false, [])).recusa).toEqual({ codigo: 'parametros-mudaram', chaves: ['dominio_sha256'] });
    expect(await conferir(E)).toBeNull();
  }, 60_000);

  it('edição direta sem versão recusa com reconhecimento-sem-versao', async () => {
    const E = await novo();
    await base(E, `${DIA}T12:00:00Z`);
    await vigencia(E, 'sistema', 'novo', 'novo', DEPOIS);
    expect(await conferir(E)).toEqual({ codigo: 'reconhecimento-sem-versao', chaves: ['dominio_sha256'] });
  }, 60_000);

  it('versão só do domínio acelerato na mesma data não vale (filtro de domínio)', async () => {
    const E = await novo();
    await base(E, `${DIA}T12:00:00Z`);
    await vigencia(E, 'sistema', 'novo', 'novo', DEPOIS);
    await versao(E, 'acelerato', DEPOIS, `${PREFIXO_VERSAO}ok`);
    expect(await conferir(E)).toEqual({ codigo: 'reconhecimento-sem-versao', chaves: ['dominio_sha256'] });
  }, 60_000);

  it('versão do businessmap com outro prefixo na mesma data não vale (filtro de prefixo)', async () => {
    const E = await novo();
    await base(E, `${DIA}T12:00:00Z`);
    await vigencia(E, 'sistema', 'novo', 'novo', DEPOIS);
    await versao(E, 'businessmap', DEPOIS, `056:ref-dominio:${PREFIXO_VERSAO}`);
    expect(await conferir(E)).toEqual({ codigo: 'reconhecimento-sem-versao', chaves: ['dominio_sha256'] });
  }, 60_000);

  it('versão do businessmap com o prefixo em outra data não vale (igualdade de data da versão, não <=)', async () => {
    const E = await novo();
    await base(E, `${DIA}T12:00:00Z`);
    await vigencia(E, 'sistema', 'novo', 'novo', DEPOIS);
    await versao(E, 'businessmap', '2026-11-04', `${PREFIXO_VERSAO}antes`); // anterior à vigência
    expect(await conferir(E)).toEqual({ codigo: 'reconhecimento-sem-versao', chaves: ['dominio_sha256'] });
  }, 60_000);

  it('duas datas novas, só uma com versão: recusa (a falta de uma basta)', async () => {
    const E = await novo();
    await base(E, `${DIA}T12:00:00Z`);
    await vigencia(E, 'sistema', 'novo', 'novo', '2026-11-03');
    await vigencia(E, 'sistema', 'outro', 'outro', DEPOIS);
    await versao(E, 'businessmap', '2026-11-03', `${PREFIXO_VERSAO}uma`);
    expect(await conferir(E)).toEqual({ codigo: 'reconhecimento-sem-versao', chaves: ['dominio_sha256'] });
    await versao(E, 'businessmap', DEPOIS, `${PREFIXO_VERSAO}duas`);
    expect(await conferir(E)).toBeNull();
  }, 60_000);

  it('vigente_ate no dia da base é data nova (limite >=); UPDATE de rótulo sem vigência nova recusa com lista-sobrescrita', async () => {
    const E = await novo();
    await base(E, `${DIA}T12:00:00Z`);
    await vigencia(E, 'sistema', 'a', 'a', '2026-10-01');
    expect(await conferir(E)).toEqual({ codigo: 'lista-sobrescrita', chaves: ['dominio_sha256'] }); // nenhuma data desde o dia da base
    await db.query(`UPDATE ${E.bm}.ref_dominio SET vigente_ate = $1 WHERE campo = 'sistema' AND codigo = 'a'`, [DIA]);
    expect(await conferir(E)).toEqual({ codigo: 'reconhecimento-sem-versao', chaves: ['dominio_sha256'] }); // fechada no dia da base: data nova, sem versão
  }, 60_000);

  it('a base é a última coleta de sucesso (ORDER BY coleta_id DESC), não a mais antiga', async () => {
    const E = await novo();
    await base(E, '2026-10-01T12:00:00Z', dominioSha256([{ campo: 'sistema', codigo: 'x', rotulo: 'x' }]));
    await base(E, `${DIA}T12:00:00Z`);
    await vigencia(E, 'sistema', 'a', 'a', '2026-10-15'); // depois da base antiga e antes da recente
    expect(await conferir(E)).toEqual({ codigo: 'lista-sobrescrita', chaves: ['dominio_sha256'] });
  }, 60_000);

  describe('campo novo (A3, 31a): pede a releitura (L4)', () => {
    const campo = (codigo: string, coluna: string): LinhaRefDominio => ({ campo: 'campo_customizado', codigo, rotulo: coluna });

    it('campo gravado depois da base, com a versão datada: pede a releitura, sem apagar nada', async () => {
      const E = await novo();
      await base(E, `${DIA}T12:00:00Z`);
      await vigencia(E, 'campo_customizado', '101', 'sistema', DEPOIS);
      await versao(E, 'businessmap', DEPOIS, `${PREFIXO_VERSAO}campo`);
      expect(await conferir(E, [campo('101', 'sistema')])).toEqual({ releitura: true });
    }, 60_000);

    it('campo que já cobria o dia anterior (vigente_ate nulo ou fechado depois da base) não recusa', async () => {
      const E = await novo();
      await base(E, `${DIA}T12:00:00Z`);
      await vigencia(E, 'campo_customizado', '101', 'sistema', '2026-10-01');
      await vigencia(E, 'campo_customizado', '102', 'causa_raiz', '2026-10-01', DEPOIS);
      await vigencia(E, 'sistema', 'novo', 'novo', DEPOIS); // a lista mudou: versão na data
      await versao(E, 'businessmap', DEPOIS, `${PREFIXO_VERSAO}lista`);
      expect(await conferir(E, [campo('101', 'sistema'), campo('102', 'causa_raiz')])).toBeNull();
    }, 60_000);

    it('só conta a linha do campo campo_customizado: o mesmo codigo e rótulo numa lista nova não vira campo novo (n.campo)', async () => {
      const E = await novo();
      await base(E, `${DIA}T12:00:00Z`);
      await vigencia(E, 'campo_customizado', '101', 'sistema', '2026-10-01'); // campo antigo
      await vigencia(E, 'sistema', '101', 'sistema', DEPOIS); // linha de lista nova com o mesmo código e rótulo
      await versao(E, 'businessmap', DEPOIS, `${PREFIXO_VERSAO}lista`);
      expect(await conferir(E, [campo('101', 'sistema')])).toBeNull();
    }, 60_000);

    it('campo que troca de coluna conta para a coluna nova (par codigo e rotulo)', async () => {
      const E = await novo();
      await base(E, `${DIA}T12:00:00Z`);
      await vigencia(E, 'campo_customizado', '101', 'sistema', '2026-10-01', DEPOIS);
      await vigencia(E, 'campo_customizado', '101', 'causa_raiz', DEPOIS);
      await versao(E, 'businessmap', DEPOIS, `${PREFIXO_VERSAO}troca`);
      expect(await conferir(E, [campo('101', 'causa_raiz')])).toEqual({ releitura: true });
    }, 60_000);

    it('campo novo fora do mapa vigente (coluna fora do enum) não recusa', async () => {
      const E = await novo();
      await base(E, `${DIA}T12:00:00Z`);
      await vigencia(E, 'campo_customizado', '101', 'coluna_fora_do_enum', DEPOIS);
      await versao(E, 'businessmap', DEPOIS, `${PREFIXO_VERSAO}fora`);
      expect(await conferir(E, [campo('101', 'coluna_fora_do_enum')])).toBeNull();
    }, 60_000);
  });

  it('menorInicioCarga (L4, A6): o menor inicio_carga das cargas iniciais com sucesso, sem falha, incremental nem data ilegível; sem nenhuma, null', async () => {
    const E = await novo();
    expect(await menorInicioCarga(db, E)).toBeNull();
    const linha = (status: string, parametros: object): Promise<unknown> =>
      db.query(`INSERT INTO ${E.bm}.ctl_coleta (tarefa, iniciado_em, status, versao_coletor, parametros) VALUES ('coleta_incremental', now(), $1, 'teste-l4', $2::jsonb)`, [status, JSON.stringify(parametros)]);
    await linha('falha', { tipo: 'carga_inicial', inicio_carga: '2024-01-01' });
    await linha('sucesso', { tipo: 'incremental', inicio_carga: '2024-02-01' });
    await linha('sucesso', { tipo: 'carga_inicial', inicio_carga: 'ontem' });
    expect(await menorInicioCarga(db, E)).toBeNull();
    await linha('sucesso', { tipo: 'carga_inicial', inicio_carga: '2025-11-02' });
    await linha('sucesso', { tipo: 'carga_inicial', inicio_carga: '2025-03-01' });
    expect(await menorInicioCarga(db, E)).toBe('2025-03-01');
  }, 60_000);
});
