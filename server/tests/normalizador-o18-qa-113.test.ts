import { describe, expect, it } from 'vitest';
import { FORA_DE_TODO_CALCULO, TIMES_PROPRIOS } from '../migrations/0019_bm_carga_inicial_times.js';
import {
  agrupar, projetarCard, type EntradaCard, type LinhaColuna, type Referencia,
} from '../src/modulos/businessmap/normalizador.js';

// Nomes de time e workflow fora vêm das constantes da migração 0019 (não de times inventados).
const [TIME_A, TIME_B, TIME_C] = TIMES_PROPRIOS.map((t) => t[2]) as [string, string, string];
const WF_FORA = FORA_DE_TODO_CALCULO[0]![0];
// F4 do plano 052: normalizador puro. Cada decisão H tem caso próprio. Ids e nomes inventados; nenhum dado real.
const V = { vigente_de: '2020-01-01', vigente_ate: null };
const col = (id: string, wf: string, extra: Partial<LinhaColuna>): LinhaColuna => ({
  ...V, quadro_id: 'Q', coluna_id: id, workflow_id: wf, section: null, eh_descarte: false, papel: null, tipo_coluna: null, ordem: 0, ...extra,
});
const COLUNAS: LinhaColuna[] = [
  col('1', 'S', { section: 1, papel: 'backlog', tipo_coluna: 'fila', ordem: 1 }),
  col('2', 'S', { section: 2, papel: 'compromisso', tipo_coluna: 'fila', ordem: 2 }),
  col('3', 'S', { section: 3, papel: 'trabalho', tipo_coluna: 'execucao', ordem: 3 }),
  col('4', 'S', { section: 3, papel: 'trabalho', tipo_coluna: 'fila', ordem: 4 }),
  col('5', 'S', { section: 4, papel: 'entrega', tipo_coluna: 'execucao', ordem: 5 }),
  col('6', 'S', { section: 4, eh_descarte: true, ordem: 6 }),
  col('7', 'S', { section: 5, papel: 'entrega', tipo_coluna: 'fila', ordem: 7 }),
  col('11', 'F', { section: 3, papel: 'trabalho', tipo_coluna: 'execucao', ordem: 1 }),
  col('21', WF_FORA, { section: 3, papel: 'trabalho', tipo_coluna: 'execucao', ordem: 1 }),
  col('31', 'T2', { section: 3, papel: 'trabalho', tipo_coluna: 'execucao', ordem: 1 }),
  col('41', 'N', { section: 3, papel: 'trabalho', tipo_coluna: 'execucao', ordem: 1 }),
  col('51', 'Z', { section: 3, papel: 'trabalho', tipo_coluna: 'execucao', ordem: 1 }),
  col('61', 'S', { section: null, papel: null, tipo_coluna: null, ordem: 9 }),
];
const wf = (workflow_id: string, nivel: string, extra: Record<string, unknown> = {}) => ({ ...V, quadro_id: 'Q', workflow_id, nivel, ...extra });
const REF: Referencia = {
  colunas: agrupar(COLUNAS, (c) => `${c.quadro_id}|${c.coluna_id}`),
  workflows: agrupar([wf('S', 'story'), wf('F', 'feature'), wf(WF_FORA, 'story'), wf('T2', 'story'), wf('N', 'nenhum'), wf('P', 'projeto')], (w) => `${w.quadro_id}|${w.workflow_id}`),
  timesDoWorkflow: agrupar([
    { ...V, workflow_id: 'S', time_id: 1, situacao: 'time' }, { ...V, workflow_id: 'F', time_id: 1, situacao: 'time' },
    { ...V, workflow_id: WF_FORA, time_id: null, situacao: 'fora' }, { ...V, workflow_id: 'N', time_id: 1, situacao: 'time' },
    // dois times na história do workflow T2: até 2026-06-01 o 2 e depois o 3 (mudança de processo: vale a partir da data)
    { vigente_de: '2020-01-01', vigente_ate: '2026-06-01', workflow_id: 'T2', time_id: 2, situacao: 'time' },
    { vigente_de: '2026-06-01', vigente_ate: null, workflow_id: 'T2', time_id: 3, situacao: 'time' },
    { ...V, workflow_id: 'Z', time_id: 99, situacao: 'time' },
  ], (t) => t.workflow_id),
  times: agrupar([
    { ...V, time_id: 1, nome: TIME_A }, { ...V, time_id: 2, nome: TIME_B }, { ...V, time_id: 3, nome: TIME_C },
  ], (t) => String(t.time_id)),
  tipos: agrupar([
    { ...V, tipo_id: '10', nome: 'Bug', eh_item: true, categoria: 'bug_interno' }, { ...V, tipo_id: '11', nome: 'História', eh_item: true, categoria: 'produto' },
    { ...V, tipo_id: '12', nome: 'Sprint', eh_item: false, categoria: null }, { ...V, tipo_id: '13', nome: 'Sem categoria', eh_item: true, categoria: null },
  ], (t) => t.tipo_id),
  camposLista: new Map(),
  tipoProjeto: null,
};

const proj = (c: Record<string, unknown>, extra: Partial<EntradaCard> = {}) => projetarCard({
  id: '7', card: c, coletadoEm: new Date('2026-10-30T10:00:00Z'), excluidoDetectado: false, transicoes: [], tipoDoPai: () => undefined, ...extra,
}, REF)!;
const card = (extra: Record<string, unknown> = {}): Record<string, unknown> => ({
  card_id: 7, title: 'Card de teste', type_id: 10, created_at: '2026-03-01T12:00:00Z', board_id: 'Q', workflow_id: 'S', column_id: 3, ...extra,
});
const tipos: Record<string, string> = { '900': '11', '500': '11', '600': '10', '700': '12' };
const origem = (v: unknown) => proj(card({ linked_cards: v }), { tipoDoPai: (id: string) => tipos[id] });

describe('QA 113 O18 (36b): o pai vale primeiro; sem pai, o relacionado', () => {
  it('pai 900 e relacionado 500: liga à 900 (sem varias_entregas_bug: grupos não se misturam)', () => {
    const r = origem([{ card_id: 500, link_type: 'relative' }, { card_id: 900, link_type: 'parent' }]);
    expect(r.dim.origem_bug).toBe('900');
    expect(r.notas).not.toContain('varias_entregas_bug');
  });
  it('só relacionados 900 e 500: liga à 500 e marca varias_entregas_bug', () => {
    const r = origem([{ card_id: 900, link_type: 'relative' }, { card_id: 500, link_type: 'relative' }]);
    expect(r.dim.origem_bug).toBe('500');
    expect(r.notas).toContain('varias_entregas_bug');
  });
  it('pai inválido (bug ou não item) não tira o relacionado válido', () => {
    expect(origem([{ card_id: 600, link_type: 'parent' }, { card_id: 900, link_type: 'relative' }]).dim.origem_bug).toBe('900');
    expect(origem([{ card_id: 700, link_type: 'parent' }, { card_id: 900, link_type: 'relative' }]).dim.origem_bug).toBe('900');
  });
  it('sem vínculo válido: fora (nulo e bug_sem_entrega); lista vazia e ausente também', () => {
    const r = origem([{ card_id: 600, link_type: 'parent' }, { card_id: 999, link_type: 'relative' }, { card_id: 900, link_type: 'child' }]);
    expect(r.dim.origem_bug).toBeNull();
    expect(r.notas).toContain('bug_sem_entrega');
    expect(origem([]).dim.origem_bug).toBeNull();
    expect(origem(undefined).dim.origem_bug).toBeNull();
  });
});
