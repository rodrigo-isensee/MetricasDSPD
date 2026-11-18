import { describe, expect, it, vi } from 'vitest';
import { drenarOutboxBusinessMap, consumidoresBusinessMap } from '../src/modulos/operacao/index.js';
import { TIPO_COLETA_CONCLUIDA } from '../src/plataforma/eventos/index.js';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import type { PoolLike } from '../src/plataforma/db/pool.js';

const pool = {} as PoolLike;
const S = montarEsquemas('t');
const agora = new Date('2026-11-18T10:00:00Z');
const zero = { processados: 0, reagendados: 0, falhas: 0, apagados: 0 };

describe('drenagem da outbox no fim do job BusinessMap', () => {
  it('registra só coleta.concluida da fonte businessmap (mesmo registro do worker)', () => {
    const c = consumidoresBusinessMap({ warn: vi.fn() });
    expect(c.tipos('businessmap')).toEqual([TIPO_COLETA_CONCLUIDA]);
    expect(c.tipos('acelerato')).toEqual([]);
  });

  it('chama processarOutbox uma vez, na fonte businessmap, com o registro de consumidores', async () => {
    const processar = vi.fn().mockResolvedValue({ ...zero, processados: 2 });
    const info = vi.fn();
    const r = await drenarOutboxBusinessMap({ pool, S, agora: () => agora, log: { warn: vi.fn(), info }, processar });
    expect(r).toEqual({ ...zero, processados: 2 });
    expect(processar).toHaveBeenCalledTimes(1);
    const [p, o] = processar.mock.calls[0]!;
    expect(p).toBe(pool);
    expect(o).toMatchObject({ fonte: 'businessmap', agora, S });
    expect(o.consumidores.tipos('businessmap')).toEqual([TIPO_COLETA_CONCLUIDA]);
    expect(info).toHaveBeenCalledOnce();
  });

  it('o consumidor avisa em log quando a coleta terminou em falha ou parcial, e só nesses casos', async () => {
    const warn = vi.fn();
    const processar = vi.fn().mockImplementation(async (_p, o) => {
      const consumir = o.consumidores.obter('businessmap', TIPO_COLETA_CONCLUIDA);
      await consumir({ eventoId: 'e1', fonte: 'businessmap', tipo: TIPO_COLETA_CONCLUIDA, payload: { coletaId: '7', status: 'parcial' }, tentativas: 1 });
      await consumir({ eventoId: 'e2', fonte: 'businessmap', tipo: TIPO_COLETA_CONCLUIDA, payload: { coletaId: '8', status: 'sucesso' }, tentativas: 1 });
      return zero;
    });
    await drenarOutboxBusinessMap({ pool, S, agora: () => agora, log: { warn }, processar });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]![1]).toBe('coleta concluída com problema');
  });

  it('falha na drenagem vira warn e não lança (não muda o resultado da coleta)', async () => {
    const warn = vi.fn();
    const r = await drenarOutboxBusinessMap({ pool, S, agora: () => agora, log: { warn }, processar: vi.fn().mockRejectedValue(new TypeError('x')) });
    expect(r).toBeNull();
    expect(warn).toHaveBeenCalledWith({ erro: 'TypeError' }, 'falha ao drenar a outbox');
    const r2 = await drenarOutboxBusinessMap({ pool, S, agora: () => agora, log: { warn }, processar: vi.fn().mockRejectedValue('texto') });
    expect(r2).toBeNull();
    expect(warn).toHaveBeenLastCalledWith({ erro: 'desconhecido' }, 'falha ao drenar a outbox');
  });

  it('sem `processar` injetado usa o processarOutbox real (padrão); pool sem query falha e vira warn', async () => {
    const warn = vi.fn();
    const r = await drenarOutboxBusinessMap({ pool, S, agora: () => agora, log: { warn } });
    expect(r).toBeNull();
    expect(warn).toHaveBeenCalledOnce();
    expect(warn.mock.calls[0]![1]).toBe('falha ao drenar a outbox');
  });
});
