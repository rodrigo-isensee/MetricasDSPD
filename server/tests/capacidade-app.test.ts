import { respostaCapacidadeSchema } from '@metricas-dspd/contratos';
import { gerarBaseMock } from '@metricas-dspd/mock';
import { describe, expect, it, vi } from 'vitest';
import { buildApp } from '../src/app.js';
import { abrirPoolCapacidade } from '../src/modulos/capacidade/index.js';
import { bancoDoMock } from './base-duble.js';
import { criarDublePg, type Respondedor } from './duble-pg.js';

// Pedido 119, L9 (E1.103): a rota montada pelo `buildApp` (como a entrada `api` a monta): pool próprio da aba, contextos lidos do serviço de métricas com o pool do `dspd_api`.
const AGORA = new Date('2026-10-10T15:00:00Z');
const base = gerarBaseMock({ escala: 0.1 });
const coleta = { coleta_id: '9', iniciado_em: new Date('2026-10-10T09:00:00Z'), finalizado_em: new Date('2026-10-10T09:10:00Z'), status: 'sucesso', erro_resumo: null };
const comColeta = (r: Respondedor): Respondedor => (c) => (c.texto.includes("tarefa = 'coleta_incremental'") && !c.texto.includes('ctl_coleta_contagem') ? [coleta] : r(c));
/** O pool da aba: sem equipe correspondente, o recorte é vazio e o resto do contrato sai do contexto do `dspd_api`. */
const poolDaAba = (): ReturnType<typeof criarDublePg> => criarDublePg((c) => (c.texto.includes('SELECT DISTINCT equipe FROM') ? [{ equipe: 'Time Alfa' }] : []));

describe('rota da aba Capacidade montada pelo buildApp', () => {
  it('só existe com o pool do papel da aba; com ele, responde no contrato pelo serviço de métricas (dados do mock)', async () => {
    const sem = await buildApp({ db: criarDublePg(comColeta(bancoDoMock(base))).pool, agora: () => AGORA, nivelLog: 'silent', modoMock: true });
    const url = '/api/v1/tatico/capacidade?equipe=time-alfa&de=2026-09-01&ate=2026-09-30';
    expect((await sem.inject({ method: 'GET', url, headers: { host: 'localhost:3000' } })).statusCode).toBe(404);

    const aba = poolDaAba();
    const app = await buildApp({ db: criarDublePg(comColeta(bancoDoMock(base))).pool, agora: () => AGORA, nivelLog: 'silent', modoMock: true, capacidade: { pool: aba.pool, nomesReais: false } });
    const r = await app.inject({ method: 'GET', url, headers: { host: 'localhost:3000' } });
    expect(r.statusCode).toBe(200);
    expect(r.headers['cache-control']).toBe('no-store');
    const corpo = respostaCapacidadeSchema.parse(r.json());
    expect(corpo.businessmap.capacidade.nomesReais).toBe(false);
    expect(corpo.acelerato.frescor.selo).toBe('atual');
    expect(aba.chamadas.some((c) => c.texto.includes('dspd_ac'))).toBe(false); // o pool da aba nunca toca o Acelerato (R12-1, A3)
  }, 60_000);
});

describe('abrirPoolCapacidade (R12-2)', () => {
  it('abre o pool do papel da aba, com o nome da aplicação próprio; só conecta quando for usado', async () => {
    const pool = abrirPoolCapacidade('postgres://dspd_api_capacidade:x@127.0.0.1:1/metricas', vi.fn());
    expect((pool.options as { application_name?: string }).application_name).toBe('dspd-api-capacidade');
    await pool.end();
  });
});
