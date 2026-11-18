import type { Esquemas } from '../../plataforma/db/esquemas.js';
import type { PoolLike } from '../../plataforma/db/pool.js';
import { RegistroConsumidores, processarOutbox, type ResultadoProcessar } from '../../plataforma/eventos/index.js';
import { consumidorColetaConcluida, TIPO_COLETA_CONCLUIDA, type AvisoColeta } from './concluida.js';

/** Registro da fonte BusinessMap, o mesmo do worker (`entradas/worker.ts`): `coleta.concluida` -> aviso em log. */
export const consumidoresBusinessMap = (log: AvisoColeta): RegistroConsumidores =>
  new RegistroConsumidores().registrar('businessmap', TIPO_COLETA_CONCLUIDA, consumidorColetaConcluida(log));

export type OpcoesDrenar = {
  pool: PoolLike; S: Esquemas; agora: () => Date; log: AvisoColeta & { info?: (obj: Record<string, unknown>, msg: string) => void };
  /** Injeção para teste; o padrão é `processarOutbox`. */
  processar?: typeof processarOutbox;
};

/**
 * Fim de um job de coleta do BusinessMap (pedido 110, E2.22): drena a outbox da fonte uma vez, sem worker ligado.
 * O `FOR UPDATE SKIP LOCKED` do poller evita processar em dobro se o worker (dev/homologação) estiver ativo.
 * Nunca lança: falha na drenagem vira `warn` e não muda o resultado nem o código de saída da coleta.
 */
export async function drenarOutboxBusinessMap(o: OpcoesDrenar): Promise<ResultadoProcessar | null> {
  try {
    const r = await (o.processar ?? processarOutbox)(o.pool, { fonte: 'businessmap', agora: o.agora(), consumidores: consumidoresBusinessMap(o.log), S: o.S });
    o.log.info?.({ ...r }, 'outbox drenada');
    return r;
  } catch (e) {
    o.log.warn({ erro: e instanceof Error ? e.name : 'desconhecido' }, 'falha ao drenar a outbox');
    return null;
  }
}
