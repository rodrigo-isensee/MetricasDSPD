import { afterAll, describe, expect, it, vi } from 'vitest';
import { drenarOutboxBusinessMap } from '../src/modulos/operacao/index.js';
import { EXEMPLOS_EVENTOS, publicarEvento, TIPO_COLETA_CONCLUIDA, TIPO_EVENTO_WEBHOOK } from '../src/plataforma/eventos/index.js';
import { S, poolDe, url } from './pg/ctx.js';

// Pedido 110 (E2.22, volta 1): drenagem com a outbox REAL (papel `dspd_coletor`, o mesmo dos jobs), sem `processarOutbox` mockado.
const d = url ? describe : describe.skip;
d('drenagem da outbox do BusinessMap no Postgres', () => {
  const migrador = url ? poolDe() : (undefined as never);
  const coletor = url ? poolDe('dspd_coletor') : (undefined as never);
  afterAll(async () => { if (url) await Promise.all([migrador.end(), coletor.end()]); });
  // O banco grava disponivel_em = now(): o "agora" da drenagem precisa estar à frente do relógio real.
  const AGORA = new Date(Date.now() + 3_600_000);
  const status = async (id: string) => (await migrador.query<{ status: string }>(`SELECT status FROM ${S.core}.outbox WHERE evento_id = $1`, [id])).rows[0]!.status;

  it('coleta.concluida pendente vira processado; evento sem consumidor (bm.webhook.recebido) não vira; coleta.concluida do Acelerato fica intocado', async () => {
    const idColeta = await publicarEvento(coletor, { fonte: 'businessmap', tipo: TIPO_COLETA_CONCLUIDA, payload: { fonte: 'businessmap', coletaId: '901', status: 'parcial' } }, S);
    const idWebhook = await publicarEvento(coletor, { fonte: 'businessmap', tipo: TIPO_EVENTO_WEBHOOK, payload: EXEMPLOS_EVENTOS[TIPO_EVENTO_WEBHOOK] }, S);
    const idAc = await publicarEvento(coletor, { fonte: 'acelerato', tipo: TIPO_COLETA_CONCLUIDA, payload: { fonte: 'acelerato', coletaId: '902', status: 'sucesso' } }, S);
    expect(await status(idColeta)).toBe('pendente');

    const warn = vi.fn();
    // Banco compartilhado: pendentes de outros testes (lote de 20, ordem por evento_sk) vêm antes. Drena em rodadas
    // até o evento deste teste mudar (só tipos com consumidor são reservados, então converge); a regra de produção não muda.
    let processados = 0;
    for (let i = 0; i < 100 && (await status(idColeta)) === 'pendente'; i++) {
      const r = await drenarOutboxBusinessMap({ pool: coletor, S, agora: () => AGORA, log: { warn } });
      expect(r).not.toBeNull();
      processados += r!.processados;
      if (r!.processados === 0) break;
    }

    expect(processados).toBeGreaterThanOrEqual(1);
    expect(await status(idColeta)).toBe('processado');
    expect(await status(idWebhook)).toBe('pendente');
    expect(await status(idAc)).toBe('pendente');
    // o consumidor avisou do status parcial
    expect(warn.mock.calls.some((c) => c[1] === 'coleta concluída com problema')).toBe(true);
  });
});
