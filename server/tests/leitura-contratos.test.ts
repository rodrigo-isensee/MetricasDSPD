import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { METRICA_IDS, fonteDaMetrica, respostaApontamentoSchema, semDadoRealSchema, type MetricaId } from '@metricas-dspd/contratos';
import { SCHEMAS_RESULTADO, SCHEMAS_RESULTADO_LEITURA } from '@metricas-dspd/contratos/validacao';
import { acelerato, businessmap, CALENDARIO_PADRAO, calcularMetrica, pesquisa } from '@metricas-dspd/metricas';
import { gerarBaseMock, gerarPesquisaMock } from '@metricas-dspd/mock';
import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import { describe, expect, it } from 'vitest';
import { S_PADRAO } from '../src/plataforma/db/esquemas.js';
import { tratarErro } from '../src/plataforma/erros.js';
import { rotasMetricas } from '../src/modulos/metricas/index.js';
import { rotasOperacao } from '../src/modulos/operacao/index.js';
import { rotasReferencia } from '../src/modulos/referencia/index.js';
import { criarDublePg, type Respondedor } from './duble-pg.js';

// K-548 S1 (K548-4, ADR 0036 D3, parecer 112-k548-s1): R2 (strip provado por gerador em todo objeto), R3 (servidor segue estrito, por rota e por import) e R6.
const EXTRA = '__extra_chave';
type Cam = (string | number)[];

/** Um caminho por forma (índice de array vira `*`): o primeiro objeto de cada forma recebe a chave extra, em todo nível. */
function caminhosDeObjeto(v: unknown, cam: Cam = [], vistos = new Map<string, Cam>()): Cam[] {
  if (Array.isArray(v)) v.forEach((x, i) => { caminhosDeObjeto(x, [...cam, i], vistos); });
  else if (typeof v === 'object' && v !== null) {
    const forma = cam.map((c) => (typeof c === 'number' ? '*' : c)).join('.');
    if (!vistos.has(forma)) vistos.set(forma, cam);
    for (const [k, x] of Object.entries(v)) caminhosDeObjeto(x, [...cam, k], vistos);
  }
  return [...vistos.values()];
}
function comExtra(corpo: unknown, cam: Cam): unknown {
  const copia = structuredClone(corpo) as Record<string | number, unknown>;
  let alvo: Record<string | number, unknown> = copia;
  for (const c of cam) alvo = alvo[c] as Record<string | number, unknown>;
  alvo[EXTRA] = { nome: 'Fulano' };
  return copia;
}

describe('K548-4 S1: leitura tolerante provada por gerador em todo objeto do corpo (R2)', () => {
  const base = gerarBaseMock({ escala: 0.05 });
  const ctx = {
    bm: businessmap.criarContextoBM(base.bm, base.config.hoje, CALENDARIO_PADRAO),
    ac: acelerato.criarContextoAC(base.ac, base.config.hoje, CALENDARIO_PADRAO),
    pesq: pesquisa.criarContextoPesquisa(gerarPesquisaMock(base.config), base.config.hoje),
  };
  const filtros = (id: MetricaId): unknown => {
    const f = fonteDaMetrica(id);
    return f === 'ambos' || f === 'pesquisa' ? {} : f === 'acelerato' ? { equipe: [], prioridade: [], periodo: { tipo: '12s' } } : { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' } };
  };
  let recusadas = 0;
  it.each(METRICA_IDS)('%s: com chave extra em cada nível a leitura aceita e devolve o corpo sem ela, e a estrita recusa', (id) => {
    const corpo = calcularMetrica(id, filtros(id) as never, ctx);
    const sem = SCHEMAS_RESULTADO_LEITURA[id].parse(corpo);
    expect(SCHEMAS_RESULTADO[id].safeParse(corpo).success).toBe(true);
    const caminhos = caminhosDeObjeto(corpo);
    expect(caminhos.length).toBeGreaterThan(0);
    for (const cam of caminhos) {
      const r = SCHEMAS_RESULTADO_LEITURA[id].safeParse(comExtra(corpo, cam));
      expect(r.success, `${id} em ${cam.join('.')}`).toBe(true);
      expect(r.data).toEqual(sem);
      expect(JSON.stringify(r.data)).not.toContain(EXTRA);
      // Objeto que o contrato ainda não fechou (`z.object` sem `.strict()`) já descarta a chave na estrita; o fechado a recusa.
      const e = SCHEMAS_RESULTADO[id].safeParse(comExtra(corpo, cam));
      if (e.success) expect(e.data, `estrita sem fechar em ${cam.join('.')}`).toEqual(sem);
      else recusadas++;
    }
  });
  it('a estrita recusa a chave extra nos objetos fechados (o gerador exercitou o caso de recusa)', () => {
    expect(recusadas).toBeGreaterThan(0);
  });
  it('R6: nenhum resultado das métricas tem a chave estado na raiz', () => {
    for (const id of METRICA_IDS) expect(calcularMetrica(id, filtros(id) as never, ctx), id).not.toHaveProperty('estado');
  });
});

describe('K548-4 S1: o servidor segue estrito (R3, AB5, AB6)', () => {
  const AGORA = new Date('2026-10-10T15:00:00Z');
  const coleta = (id: string, status: string) => ({ coleta_id: id, iniciado_em: new Date('2026-10-09T09:00:00Z'), finalizado_em: new Date('2026-10-09T09:01:00Z'), status, erro_resumo: null });
  const responder: Respondedor = (c) => {
    if (c.texto.includes('ref_quadro')) return [{ equipe: 'Plataforma Núcleo' }];
    if (c.texto.includes("campo = 'sistema'")) return [{ codigo: 'ERP', rotulo: 'ERP Central' }];
    if (c.texto.includes('SELECT DISTINCT tipo')) return [{ tipo: 'Melhoria' }];
    if (c.texto.includes('SELECT DISTINCT prioridade')) return [{ prioridade: 'P3' }];
    if (c.texto.includes('SELECT DISTINCT equipe') && c.texto.includes('dim_chamado')) return [{ equipe: 'SSSC TOTVS' }];
    if (c.texto.includes('ctl_coleta_contagem')) return [{ coleta_id: '1', entidade: 'card', lidos: 10, inseridos: 4, ja_existentes: 6 }];
    if (c.texto.includes('ref_versao_criterio v')) return [{ versao_id: '2', vigente_desde: '2026-03-02', descricao: 'Marco', metrica_id: 'O7' }];
    if (c.texto.includes('ctl_coleta') && c.texto.includes('finalizado_em FROM')) return [{ finalizado_em: new Date('2026-10-09T09:00:00Z') }];
    if (c.texto.includes('ctl_coleta')) return [coleta('1', 'sucesso')];
    if (c.texto.includes('dim_card')) return [{ inicio: '2026-01-05' }];
    if (c.texto.includes('dim_chamado')) return [{ inicio: null }];
    if (c.texto.includes('ref_versao_criterio')) return [{ versao_id: '7' }];
    return [];
  };
  const semDado = { estado: 'sem-dado-real', metrica: 'O1', motivo: 'sem fonte' };
  const servico = { calcular: () => Promise.resolve({ resultado: semDado, chave: 'k', dataReferencia: '2026-10-10', versaoCriterio: '1', semDadoReal: true }) };
  const injetar = (v: unknown, fundo: boolean): unknown => {
    if (Array.isArray(v)) return v.map((x) => injetar(x, fundo));
    if (typeof v !== 'object' || v === null || v instanceof Date) return v;
    const filhos = Object.entries(v).map(([k, x]) => [k, fundo ? injetar(x, fundo) : x]);
    return { ...Object.fromEntries(filhos), email: 'x@y.z' };
  };
  /** Fastify como o `buildApp` monta, com um gancho que, ligado, acrescenta a chave extra na raiz ou em todo objeto do payload. */
  async function montar() {
    const modo = { extra: 'nenhum' as 'nenhum' | 'todos' | 'raiz' };
    const app = Fastify();
    app.setValidatorCompiler(validatorCompiler);
    app.setSerializerCompiler(serializerCompiler);
    app.setErrorHandler(tratarErro);
    app.addHook('preSerialization', (_req, _rep, payload, pronto) => { pronto(null, modo.extra === 'nenhum' ? payload : injetar(payload, modo.extra === 'todos')); });
    const db = criarDublePg(responder).pool;
    await app.register(async (i) => {
      await rotasReferencia(i, { db, S: S_PADRAO, agora: () => AGORA, times: false });
      await rotasOperacao(i, { db, S: S_PADRAO, agora: () => AGORA });
      await rotasMetricas(i, { servico: servico as never, agora: () => AGORA });
    }, { prefix: '/api/v1' });
    return { app, modo };
  }
  const ROTAS = ['/api/v1/filtros/businessmap', '/api/v1/filtros/acelerato', '/api/v1/referencia', '/api/v1/fontes/businessmap/estado', '/api/v1/fontes/businessmap/coletas', '/api/v1/metricas/O1'];
  it.each(ROTAS)('%s: 200 sem a chave extra e 500 INTERNAL_ERROR sem o dado quando o handler devolve chave a mais (na raiz ou em todo nível)', async (url) => {
    const { app, modo } = await montar();
    expect((await app.inject(url)).statusCode).toBe(200);
    for (const m of ['raiz', 'todos'] as const) {
      modo.extra = m;
      const r = await app.inject(url);
      expect(r.statusCode, `${url} ${m}`).toBe(500);
      expect(r.json()).toEqual({ error: { code: 'INTERNAL_ERROR', message: 'Erro interno.' } });
      expect(r.body).not.toContain('x@y.z');
    }
  });
  it('/api/v1/criterios: o item não é fechado no contrato (strip), então a chave extra do handler nunca sai no corpo', async () => {
    const { app, modo } = await montar();
    modo.extra = 'todos';
    const r = await app.inject('/api/v1/criterios');
    expect(r.statusCode).toBe(200);
    expect(r.body).not.toContain('x@y.z');
  });
  it('AB6: resultado com estado sem-dado-real mais chaves do resultado de verdade continua recusado pela estrita do servidor', () => {
    expect(semDadoRealSchema.safeParse({ ...semDado, itens: [] }).success).toBe(false);
    expect(SCHEMAS_RESULTADO.O1.safeParse({ ...semDado }).success).toBe(false);
  });
  it('a resposta do apontamento, que a rota serializa, é a estrita: chave a mais é recusada (a rota em si: apontamento-rota.test.ts, K548-4 A1)', () => {
    expect(respostaApontamentoSchema.safeParse({ [EXTRA]: 1 }).success).toBe(false);
  });
});

describe('K548-4 S1: o servidor não importa a forma de leitura (R3)', () => {
  const arquivos = (d: string): string[] => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? arquivos(join(d, n)) : n.endsWith('.ts') ? [join(d, n)] : []));
  it('nenhum arquivo de server/src cita paraLeitura, leitura.ts nem export de forma de leitura', () => {
    const achados = arquivos(join(import.meta.dirname, '../src')).filter((f) => /paraLeitura|contratos[^'"]*\/leitura|_LEITURA\b|\b(resultadoO2PaginadoLeitura|semDadoRealLeitura|opcoesFiltro\w+Leitura|referenciaLeitura|versaoCriterioLeitura|estadoColetaLeitura|paginaColetasLeitura|respostaApontamentoLeitura)\b/.test(readFileSync(f, 'utf8')));
    expect(achados).toEqual([]);
  });
});
