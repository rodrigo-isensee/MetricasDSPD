import { gerarBaseMock } from '@metricas-dspd/mock';
import { describe, expect, it } from 'vitest';
import { ServicoMetricas } from '../src/modulos/metricas/index.js';
import { bancoDoMock } from './base-duble.js';
import { criarDublePg, type Respondedor } from './duble-pg.js';

// Pedido 119, L9 (E1.103, R12-3): `contextosDaCapacidade` entrega à aba os contextos do BusinessMap e do Acelerato pelo pool do `dspd_api` (a mesma carga das métricas) e recusa o
// bloco do Acelerato quando o MTTR não se calcula (sem alvos de prioridade ou sem a escala projetada): 503, nunca um MTTR inventado.
const AGORA = new Date('2026-10-10T15:00:00Z');
const base = gerarBaseMock({ escala: 0.1 });
const coleta = { coleta_id: '9', iniciado_em: new Date('2026-10-10T09:00:00Z'), finalizado_em: new Date('2026-10-10T09:10:00Z'), status: 'sucesso', erro_resumo: null };
/** O banco do mock não traz as coletas do Acelerato: uma bem-sucedida, hoje cedo. */
const comColeta = (r: Respondedor): Respondedor => (c) => (c.texto.includes("tarefa = 'coleta_incremental'") && c.texto.includes('ctl_coleta') && !c.texto.includes('ctl_coleta_contagem') ? [coleta] : r(c));
const servico = (r: Respondedor) => new ServicoMetricas({ modoMock: true, db: criarDublePg(comColeta(r)).pool });

describe('ServicoMetricas.contextosDaCapacidade', () => {
  it('devolve o contexto do BusinessMap, o do Acelerato, a extensão da S8 e o frescor do Acelerato', async () => {
    const r = await servico(bancoDoMock(base)).contextosDaCapacidade(AGORA);
    expect(r.bm.idx.porId.size).toBeGreaterThan(0);
    expect(r.ac.idx).toBeDefined();
    expect(r.frescorAC.selo).toBe('atual');
    expect(r.frescorAC.ultimaColetaOk).toBe('2026-10-10T06:10:00-03:00');
  }, 60_000);
  it('sem nenhuma coleta do Acelerato: o corte é agora e o frescor sai sem-coleta, sem hora', async () => {
    const s = new ServicoMetricas({ modoMock: true, db: criarDublePg(bancoDoMock(base, { semColeta: true })).pool });
    const r = await s.contextosDaCapacidade(AGORA);
    expect(r.frescorAC).toEqual({ selo: 'sem-coleta', ultimaColetaOk: null });
  }, 60_000);
  it('base real com chamado sem a escala P1 a P5 projetada: 503, como a S1 (nada é presumido)', async () => {
    const interno = comColeta(bancoDoMock(base));
    // chamados lidos sem `escala_p` (reprojeção pendente)
    const semEscala: Respondedor = (c) => {
      const r = interno(c);
      return c.texto.includes('FROM dspd_ac.dim_chamado') && Array.isArray(r) ? r.map((l) => ({ ...(l as object), escala_p: null })) : r;
    };
    const s = new ServicoMetricas({ db: criarDublePg(semEscala).pool });
    await expect(s.contextosDaCapacidade(AGORA)).rejects.toMatchObject({ status: 503, code: 'REFERENCIA_AUSENTE' });
  }, 60_000);
  it('sem alvos de prioridade: 503 REFERENCIA_AUSENTE, sem corpo de dado', async () => {
    const interno = bancoDoMock(base);
    const s = servico((c) => (c.texto.includes('ref_alvo_prioridade') ? [] : interno(c)));
    await expect(s.contextosDaCapacidade(AGORA)).rejects.toMatchObject({ status: 503, code: 'REFERENCIA_AUSENTE' });
  }, 60_000);
});
