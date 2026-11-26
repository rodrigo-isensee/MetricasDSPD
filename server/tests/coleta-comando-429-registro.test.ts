import { afterEach, describe, expect, it } from 'vitest';
import { executarColeta, type DepsComando } from '../src/modulos/businessmap/coleta-comando.js';
import type { EventoRetentativa429 } from '../src/modulos/businessmap/coleta.js';
import { lerConferencia } from '../src/modulos/businessmap/conferencia.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { criarClienteHttp, ErroBusinessMap } from '../src/plataforma/http.js';
import { bancoFalso, subirServidorBm, type ServidorBm } from './businessmap-coleta-duble.js';
import { criarDublePg, type Chamada, type Resposta } from './duble-pg.js';

// K-644 (cobertura): executarColeta repassa `registrarRetentativa` à coleta, e a espera padrão (sem `dormir` injetado) é um setTimeout real.
const estrutura = {
  data: {
    columns: { '3001': { name: 'Fazendo', section: 3, flow_type: 1, parent_column_id: 0, workflow_id: 300, limit: 0 }, '3002': { name: 'Feito', section: 4, flow_type: 1, parent_column_id: 0, workflow_id: 300, limit: 0 } },
    child_columns: {}, workflows: { '300': { name: 'WF', top_columns: [3001, 3002], bottom_columns: [3001, 3002] } },
  },
};
const CORPOS = { '/boards/35/currentStructure': estrutura, '/boards/35/workflows': { data: [{ workflow_id: 300, name: 'Projetos', type: 0 }] }, '/cardTypes': { data: [{ type_id: 1, name: 'Story' }] } };
const abertos: ServidorBm[] = [];
afterEach(async () => { for (const s of abertos.splice(0)) await s.fechar(); });

describe('K-644: executarColeta registra a repetição do 429 e espera de verdade', () => {
  it('um 429 isolado em /tags com Retry-After 0: repete a leitura, a coleta fecha com sucesso e o evento chega ao registrador', async () => {
    const servidor = await subirServidorBm({ cards: { '35|active': [{ card_id: 1, title: 'Card 1', last_modified: '2026-10-30T10:00:00Z' }] }, porPagina: 100, users: {}, status: {}, corpos: CORPOS });
    abertos.push(servidor);
    const real = criarClienteHttp({ urlBase: servidor.url, apikey: 'chave-de-teste-0123456789', limitePorMinuto: 1000, timeoutMs: 2000 }, { dormir: () => Promise.resolve() });
    let tags = 0;
    const cliente = { get: ((caminho: string, opcoes?: Parameters<typeof real.get>[1]) => {
      if (caminho.includes('/tags')) { tags += 1; if (tags === 1) return Promise.reject(new ErroBusinessMap('indisponivel', 'x', 429, 'HTTP 429', 0)); }
      return real.get(caminho, opcoes);
    }) as typeof real.get };
    const eventos: EventoRetentativa429[] = [];
    const deps: DepsComando = {
      cliente, poolColetor: bancoFalso({ marca: new Date('2026-11-01T00:00:00Z') }).pool, poolRef: criarDublePg((c: Chamada): Resposta => (/ref_versao_criterio WHERE/.test(c.texto) ? [] : /INSERT INTO \S*ref_versao_criterio \(/.test(c.texto) ? [{ versao_id: '7' }] : [])).pool, conf: lerConferencia(), quadros: [35], hostBase: 'bm.exemplo.test',
      agora: () => new Date('2026-11-02T12:00:00Z'), S: montarEsquemas(''), registrarRetentativa: (e) => { eventos.push(e); },
    };
    const r = await executarColeta(deps, { modo: 'incremental' });
    expect(tags).toBeGreaterThanOrEqual(2);
    expect(r.estado).toBe('sucesso');
    expect(eventos).toContainEqual({ evento: 'retentativa-429', tentativa: 1, esperaMs: 0 });
    expect(eventos).toContainEqual({ evento: 'retentativa-429-ok', leituras: 2 });
  });
});
