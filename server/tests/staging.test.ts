import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { gravarStgCard, type EntradaStgCard } from '../src/modulos/businessmap/staging.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { criarDublePg } from './duble-pg.js';

const sha = (s: string): Buffer => createHash('sha256').update(s).digest();
const entrada = (p: Partial<EntradaStgCard> = {}): EntradaStgCard => ({
  idOrigem: 'c1', card: { card_id: 1 }, coletaId: 7, agora: new Date('2026-10-01T00:00:00Z'),
  quadroId: 'q1', arquivado: false, excluidoDetectado: false, ...p,
});
const ehSelect = (c: { texto: string }): boolean => c.texto.startsWith('SELECT');

describe('gravarStgCard', () => {
  it('primeira versão: anterior_sk nulo, ON CONFLICT com alvo explícito e DO NOTHING, schema qualificado', async () => {
    const { pool, chamadas } = criarDublePg((c) => (ehSelect(c) ? [] : [{ stg_sk: '1' }]));
    expect(await gravarStgCard(pool, entrada({ arquivado: true, excluidoDetectado: true }), montarEsquemas('t_'))).toBe('inserido');
    const ins = chamadas[1]!;
    expect(ins.texto).toContain('INSERT INTO t_dspd_bm.stg_card');
    expect(ins.texto).toContain('ON CONFLICT ON CONSTRAINT uq_stg_card DO NOTHING RETURNING stg_sk');
    expect(ins.texto).not.toMatch(/DO UPDATE/);
    expect(ins.valores[1]).toBeNull();
    expect(ins.valores[3]).toBe('{"card_id":1}');
    expect(ins.valores[2]).toEqual(sha('{"card_id":1}'));
    expect(ins.valores.slice(5, 7)).toEqual([true, true]);
  });
  it('schema do ambiente quando não informado', async () => {
    const { pool, chamadas } = criarDublePg((c) => (ehSelect(c) ? [] : [{ stg_sk: '1' }]));
    await gravarStgCard(pool, entrada());
    expect(chamadas[0]!.texto).toContain('dspd_bm.stg_card');
  });
  it('payload igual à última versão: já existente, sem INSERT', async () => {
    const { pool, chamadas } = criarDublePg(() => [{ stg_sk: '3', payload_sha256: sha('{"card_id":1}'), excluido_detectado: false }]);
    expect(await gravarStgCard(pool, entrada())).toBe('ja_existente');
    expect(chamadas).toHaveLength(1);
  });
  it('K-567 L3b: hash igual com marca diferente (excluido_detectado ou fora_do_recorte) vira versão nova, encadeada na última (a volta ao recorte)', async () => {
    for (const marca of [{ excluido_detectado: true, fora_do_recorte: false }, { excluido_detectado: false, fora_do_recorte: true }]) {
      const { pool, chamadas } = criarDublePg((c) => (ehSelect(c) ? [{ stg_sk: '3', payload_sha256: sha('{"card_id":1}'), ...marca }] : [{ stg_sk: '4' }]));
      expect(await gravarStgCard(pool, entrada())).toBe('inserido');
      expect(chamadas[1]!.valores[1]).toBe('3');
    }
  });
  it('K-567 L3b: hash igual e as duas marcas iguais continua já existente; a marca da entrada que difere da última também gera versão', async () => {
    const igual = criarDublePg(() => [{ stg_sk: '3', payload_sha256: sha('{"card_id":1}'), excluido_detectado: true, fora_do_recorte: true }]);
    expect(await gravarStgCard(igual.pool, entrada({ excluidoDetectado: true, foraDoRecorte: true }))).toBe('ja_existente');
    expect(igual.chamadas).toHaveLength(1);
    const difere = criarDublePg((c) => (ehSelect(c) ? [{ stg_sk: '3', payload_sha256: sha('{"card_id":1}'), excluido_detectado: false, fora_do_recorte: false }] : [{ stg_sk: '4' }]));
    expect(await gravarStgCard(difere.pool, entrada({ foraDoRecorte: true }))).toBe('inserido');
    expect(difere.chamadas[1]!.valores.slice(6, 8)).toEqual([false, true]);
  });
  it('K-567 L3b: sem foraDoRecorte na entrada grava false (a coleta só lê quadros da lista)', async () => {
    const { pool, chamadas } = criarDublePg((c) => (ehSelect(c) ? [] : [{ stg_sk: '1' }]));
    await gravarStgCard(pool, entrada());
    expect(chamadas[1]!.texto).toContain('fora_do_recorte');
    expect(chamadas[1]!.valores.slice(6, 8)).toEqual([false, false]);
  });
  it('K-567: hash igual com a marca de exclusão diferente da entrada vira versão nova, encadeada na última', async () => {
    const { pool, chamadas } = criarDublePg((c) => (ehSelect(c) ? [{ stg_sk: '3', payload_sha256: sha('{"card_id":1}'), excluido_detectado: true }] : [{ stg_sk: '4' }]));
    expect(await gravarStgCard(pool, entrada({ excluidoDetectado: false }))).toBe('inserido');
    expect(chamadas[1]!.valores[1]).toBe('3');
    expect(chamadas[1]!.valores[6]).toBe(false);
  });
  it('K-567: hash igual e marca igual (nas duas pontas) segue já existente', async () => {
    for (const marca of [true, false]) {
      const { pool, chamadas } = criarDublePg(() => [{ stg_sk: '3', payload_sha256: sha('{"card_id":1}'), excluido_detectado: marca }]);
      expect(await gravarStgCard(pool, entrada({ excluidoDetectado: marca }))).toBe('ja_existente');
      expect(chamadas).toHaveLength(1);
    }
  });
  it('payload novo encadeia na última versão', async () => {
    const { pool, chamadas } = criarDublePg((c) => (ehSelect(c) ? [{ stg_sk: '3', payload_sha256: sha('y') }] : [{ stg_sk: '4' }]));
    expect(await gravarStgCard(pool, entrada())).toBe('inserido');
    expect(chamadas[1]!.valores[1]).toBe('3');
  });
  it('conflito (zero linhas): relê e vira já existente se a outra transação gravou o mesmo conteúdo', async () => {
    let selects = 0;
    const { pool } = criarDublePg((c) => {
      if (ehSelect(c)) return ++selects === 1 ? [] : [{ stg_sk: '1', payload_sha256: sha('{"card_id":1}'), excluido_detectado: false }];
      return [];
    });
    expect(await gravarStgCard(pool, entrada())).toBe('ja_existente');
  });
  it('erro que não é conflito propaga', async () => {
    const { pool } = criarDublePg((c) => (ehSelect(c) ? [] : new Error('boom')));
    await expect(gravarStgCard(pool, entrada())).rejects.toThrow('boom');
  });
  it('conflito persistente após 5 tentativas falha', async () => {
    const { pool, chamadas } = criarDublePg(() => []);
    await expect(gravarStgCard(pool, entrada())).rejects.toThrow('conflito persistente');
    expect(chamadas).toHaveLength(10);
  });
});
