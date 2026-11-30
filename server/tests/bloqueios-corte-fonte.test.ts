import { describe, expect, it } from 'vitest';
import { ServicoMetricas } from '../src/modulos/metricas/index.js';
import type { LinhaBloqueio } from '../src/modulos/metricas/repositorio.js';
import { REAL, banco, card } from './apoio/painel-real-f6.js';
import { criarDublePg } from './duble-pg.js';

// K-757 L4, QA A2 (E1.637): o corte de 01/11/2026 vale só na fonte `tempos`; na `comparacao` o bloqueio fica como foi lido (ramo `fonte` em servico.ts).
const HOJE = new Date('2026-11-20T15:00:00Z');
const FILTROS = { equipe: [], tipo: [], sistema: [], periodo: { tipo: '12s' as const } };
const ABERTO: LinhaBloqueio = { card_id: 'A', motivo: 'não classificado', coluna_em_que_bloqueou: '3', fornecedor: null, inicio: new Date('2026-10-05T12:00:00Z'), fim: null, duracao_horas_uteis: null };
type Itens = { itens: { cardId: string; bloqueadoHaDiasUteis: number }[] };

/** Base real mínima com um bloqueio aberto desde 05/10/2026; `tempos` liga a carga inicial `bm-f3/2` desde o início dos dados. */
const diasBloqueado = async (tempos: boolean): Promise<number> => {
  const base = banco({ cards: [card('A', 'História')], bloqueios: [ABERTO], coleta: '2026-11-19T12:00:00Z' });
  const d = criarDublePg((c) => (c.texto.includes("'carga_inicial'") ? (tempos ? [{ parametros: { inicio_carga: '2025-01-01' } }] : []) : base(c)));
  const r = await new ServicoMetricas({ db: d.pool, S: REAL }).calcular('BLOQUEADOS', FILTROS as never, { dataReferencia: '2026-11-20' }, HOJE);
  const { itens } = r.resultado as Itens;
  expect(itens.map((i) => i.cardId)).toEqual(['A']);
  return itens[0]!.bloqueadoHaDiasUteis;
};

describe('corte de 01/11/2026 no serviço, por fonte do bloqueio', () => {
  it('fonte tempos corta: o bloqueio aberto conta só depois de 01/11', async () => {
    const comparacao = await diasBloqueado(false);
    const tempos = await diasBloqueado(true);
    expect(tempos).toBeGreaterThan(0);
    expect(tempos).toBeLessThan(comparacao);
  });
  it('fonte comparacao não corta: o bloqueio conta desde o início real, em outubro', async () => {
    // 05/10 a 20/11 em dias úteis: mais de 25; depois do corte (01/11 a 20/11) são menos de 15.
    expect(await diasBloqueado(false)).toBeGreaterThan(25);
    expect(await diasBloqueado(true)).toBeLessThan(15);
  });
});
