import { describe, expect, it } from 'vitest';
import { lerConferencia } from '../src/modulos/businessmap/conferencia.js';
import { linhasWorkflow, planejar, type Linha, type Plano, type ReferenciaLida, type Vigentes } from '../src/modulos/businessmap/referencia.js';

// QA do K-274 B2 (ADR 0032): bordas do par sob exceção que o autor não cobre. Sem rede e sem banco.
const conf = lerConferencia();
const confSem = { ...conf, excecoes_nivel_workflow: [] };
const HOJE = '2026-11-02';
const INICIO = '2025-11-02';
const opts = { hoje: HOJE, inicioCarga: INICIO };
const chave = 'ref_workflow:79|333';
const vazio: Vigentes = { ref_quadro: [], ref_workflow: [], ref_coluna: [], ref_tipo_card: [] };

const lida = (quadro: number, wfs: { id: number; type: number; nome?: string; on?: number }[]): ReferenciaLida => ({
  quadros: [quadro], estruturas: new Map(), tipos: { data: [] },
  workflows: new Map<number, unknown>([[quadro, { data: wfs.map((w) => ({ workflow_id: w.id, name: w.nome ?? 'W' + String(w.id), type: w.type, ...(w.on === undefined ? {} : { is_enabled: w.on }) })) }]]),
});
const comoVigentes = (p: Plano): Vigentes => {
  const v: Vigentes = { ref_quadro: [], ref_workflow: [], ref_coluna: [], ref_tipo_card: [] };
  for (const op of p.operacoes) v[op.esp.tabela].push({ ...op.linha, vigente_de: op.vigenteDe, vigente_ate: null, motivo: op.motivo });
  return v;
};
/** Partida: carga anterior sem exceção; uma coluna para a carga seguinte não ser a inicial; o 333 trocado pelo que o caso pede. */
const partida = (l: ReferenciaLida, quadro: string, dele: Linha): Vigentes => {
  const v = comoVigentes(planejar(l, vazio, confSem, opts));
  v.ref_coluna = [{ quadro_id: quadro, coluna_id: '1', vigente_de: INICIO, vigente_ate: null }];
  v.ref_workflow = v.ref_workflow.map((x) => (x.workflow_id === '333' ? { ...x, ...dele } : x));
  return v;
};
const feature = { nivel: 'feature', tipo_api: 0, motivo: 'correcao' };
const DEPOIS = { ...opts, hoje: '2026-11-03' };
const pend = (p: Plano): string[] => p.pendentes.map((m) => m.tabela + ':' + m.chave);

describe('qa.k274-b2: exceção só vale para o par exato (quadro, workflow)', () => {
  it('o mesmo id 333 em outro quadro não recebe a exceção e o 333 do quadro 35 continua projeto', () => {
    expect(linhasWorkflow('25', lida(25, [{ id: 333, type: 0 }]).workflows.get(25), conf).linhas[0]).toMatchObject({ nivel: 'story' });
    expect(linhasWorkflow('35', lida(35, [{ id: 333, type: 0 }]).workflows.get(35), conf).linhas[0]).toMatchObject({ nivel: 'projeto' });
  });
});

describe('qa.k274-b2: carga e eventos', () => {
  it('carga inicial (nada vigente) com a exceção grava feature sem pendência nem marca', () => {
    const p = planejar(lida(79, [{ id: 333, type: 0 }]), vazio, conf, opts);
    expect(p.pendentes).toEqual([]);
    expect(p.metricasMarcadas).toEqual([]);
    expect(p.operacoes.find((o) => o.linha.workflow_id === '333')?.linha.nivel).toBe('feature');
  });

  it('motivo informado para outra chave não libera o 333: continua pendente', () => {
    const l = lida(79, [{ id: 333, type: 0 }]);
    const p = planejar(l, partida(l, '79', { nivel: 'story', tipo_api: 0, motivo: null }), conf, { ...opts, motivo: new Map([['ref_workflow 79|334', 'correcao' as const]]) });
    expect(pend(p)).toEqual([chave]);
  });

  it('renomear e mudar o type ao mesmo tempo no 333 sem motivo: recusa (o nome não esconde a mudança de nível)', () => {
    const l = lida(79, [{ id: 333, type: 2, nome: 'Outro nome' }]);
    const p = planejar(l, partida(lida(79, [{ id: 333, type: 0 }]), '79', feature), conf, opts);
    expect(pend(p)).toEqual([chave]);
  });

  it('só habilitado muda no 333 sob exceção: rótulo, motivo correcao, sem pendência e sem marca', () => {
    const l = lida(79, [{ id: 333, type: 0, on: 0 }]);
    const p = planejar(l, partida(lida(79, [{ id: 333, type: 0, on: 1 }]), '79', feature), conf, opts);
    expect(p.pendentes).toEqual([]);
    expect(p.mudancas).toEqual([{ tabela: 'ref_workflow', chave: '79|333', classe: 'rotulo' }]);
    expect(p.operacoes.map((o) => o.motivo)).toEqual(['correcao']);
    expect(p.metricasMarcadas).toEqual([]);
    expect(l.quadros).toEqual([79]);
  });

  it('falha fechada: vigente de outro workflow com nível divergente do type (edição à mão) recusa com a chave dele', () => {
    const l = lida(79, [{ id: 333, type: 0 }, { id: 334, type: 0 }]);
    const v = partida(l, '79', feature);
    v.ref_workflow = v.ref_workflow.map((x) => (x.workflow_id === '334' ? { ...x, nivel: 'feature' } : x));
    expect(pend(planejar(l, v, conf, opts))).toEqual(['ref_workflow:79|334']);
  });

  it('retirada com motivo fecha a vigência e a carga seguinte, no dia seguinte, não muda nada', () => {
    const l = lida(79, [{ id: 333, type: 0 }]);
    const v = partida(l, '79', feature);
    const p1 = planejar(l, v, confSem, { ...opts, motivo: 'correcao' });
    expect(p1.operacoes.map((o) => [o.linha.nivel, o.motivo])).toEqual([['story', 'correcao']]);
    const novo = comoVigentes(p1).ref_workflow;
    const p2 = planejar(l, { ...v, ref_workflow: v.ref_workflow.map((x) => novo.find((n) => n.workflow_id === x.workflow_id) ?? x) }, confSem, DEPOIS);
    expect([p2.operacoes, p2.pendentes]).toEqual([[], []]);
  });
});
