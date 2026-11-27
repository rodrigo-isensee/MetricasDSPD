import { ORIGENS_DEMANDA_CAMPO49 } from '@metricas-dspd/contratos';
import { gerarBaseMock } from '@metricas-dspd/mock';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { rotuloDaProjecao } from '../src/modulos/businessmap/normalizador.js';
import { SCHEMAS_RESULTADO, SCHEMAS_RESULTADO_LEITURA } from './apoio/contratos-0.6.0/validacao.js';
import { bancoDoMock } from './base-duble.js';
import { criarDublePg, type Chamada, type Resposta } from './duble-pg.js';

/**
 * K-667 (A8 do QA e A19 do review do 113; §5 de docs/architecture/113-tipos-nome-real-contrato.md): com BM_TIPOS_NOME_REAL desligada,
 * as respostas por tipo do servidor passam no schema do pacote publicado que o front com pin 0.6.0 usa (cópia em apoio/contratos-0.6.0).
 * A 0.6.0 é a última com `tipo` enum; as publicadas depois (0.7.0 em diante) aceitam texto e não provariam nada aqui.
 */
const AGORA = new Date('2026-10-10T15:00:00Z');
const NOMES_REAIS = ['História', 'Item de trabalho'];
const POR_NOME = 30;
const INICIO_JANELA = new Date('2026-07-18T00:00:00-03:00');
const POR_TIPO = ['O8', 'O9', 'O14'] as const;

/** Banco do mock em que 60 cards entregues de Melhoria passam a `produto`: o rótulo gravado é o que a projeção grava com a chave no estado dado. */
async function montar(nomeReal: boolean) {
  const base = gerarBaseMock({ escala: 0.25 });
  const banco = bancoDoMock(base);
  let trocados = 0;
  const responder = (c: Chamada): Resposta => {
    const linhas = banco(c) as Record<string, unknown>[];
    if (!c.texto.includes('FROM dspd_bm.dim_card')) return linhas as Resposta;
    return linhas.map((l) => {
      // O14 só publica `itens` (e o `porTipo` dentro) com 20 ou mais entregues com a origem preenchida: todo card concluído na janela a recebe.
      const noPeriodo = l.concluido_em instanceof Date && l.concluido_em >= INICIO_JANELA;
      const comOrigem = noPeriodo ? { ...l, origem_demanda: ORIGENS_DEMANDA_CAMPO49[0]!.codigo } : l;
      if (l.tipo !== 'Melhoria' || !noPeriodo || trocados >= POR_NOME * NOMES_REAIS.length) return comOrigem;
      const nome = NOMES_REAIS[Math.floor(trocados++ / POR_NOME)]!;
      return { ...comOrigem, tipo: rotuloDaProjecao('produto', nome, nomeReal) };
    }) as Resposta;
  };
  const app = await buildApp({ modoMock: true, db: criarDublePg(responder).pool, agora: () => AGORA, nivelLog: 'silent' });
  return { app, trocados: () => trocados };
}
const corpo = async (app: Awaited<ReturnType<typeof montar>>['app'], id: string) => {
  const r = await app.inject(`/api/v1/metricas/${id}`);
  expect(r.statusCode, id).toBe(200);
  return r.json() as unknown;
};

describe('K-667: respostas por tipo contra o schema publicado 0.6.0 (§5 do contrato dos tipos)', () => {
  it('chave desligada: O8, O9 e O14 trazem só o agregado e passam no schema estrito e no de leitura da 0.6.0', async () => {
    const { app, trocados } = await montar(false);
    for (const id of POR_TIPO) {
      const resposta = await corpo(app, id);
      const texto = JSON.stringify(resposta);
      // sem `itens` o O14 não leva o `porTipo` e o schema 0.6.0 não veria o tipo: a prova seria vazia
      if (id === 'O14') expect((resposta as { porOrigem: { itens: unknown[] } }).porOrigem.itens.length).toBeGreaterThan(0);
      expect(texto, id).toContain('"Trabalho de produto"');
      for (const nome of NOMES_REAIS) expect(texto, `${id} ${nome}`).not.toContain(nome);
      expect(SCHEMAS_RESULTADO[id]!.safeParse(resposta).success, `${id} estrito`).toBe(true);
      expect(SCHEMAS_RESULTADO_LEITURA[id]!.safeParse(resposta).success, `${id} leitura`).toBe(true);
    }
    expect(trocados()).toBe(POR_NOME * NOMES_REAIS.length);
    await app.close();
  });

  it('controle: com a chave ligada a mesma base traz o nome real e o schema 0.6.0 recusa (é o motivo da chave; o teste distingue os dois estados)', async () => {
    const { app } = await montar(true);
    for (const id of POR_TIPO) {
      const resposta = await corpo(app, id);
      if (id === 'O14') expect((resposta as { porOrigem: { itens: unknown[] } }).porOrigem.itens.length).toBeGreaterThan(0);
      expect(NOMES_REAIS.some((n) => JSON.stringify(resposta).includes(`"${n}"`)), id).toBe(true);
      expect(SCHEMAS_RESULTADO[id]!.safeParse(resposta).success, `${id} estrito`).toBe(false);
      expect(SCHEMAS_RESULTADO_LEITURA[id]!.safeParse(resposta).success, `${id} leitura`).toBe(false);
    }
    await app.close();
  });
});
