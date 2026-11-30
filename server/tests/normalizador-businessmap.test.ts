import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { reduzirCamposCustomizados } from '../src/modulos/businessmap/allow-list.js';
import { FORA_DE_TODO_CALCULO, TIMES_PROPRIOS } from '../migrations/0019_bm_carga_inicial_times.js';
import {
  agrupar, dataAcordada, diaDe, eventosDeExclusao, FUSO_DO_PRAZO, instanteDoBm, projetarCard, FUSO_PADRAO_BM, type EntradaCard, type LinhaColuna, type Referencia, type TransicaoStg,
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
  workflows: agrupar([wf('S', 'story'), wf('F', 'feature'), wf(WF_FORA, 'story'), wf('T2', 'story'), wf('N', 'nenhum'), wf('P', 'projeto', { quadro_id: '35' })], (w) => `${w.quadro_id}|${w.workflow_id}`),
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
    { ...V, tipo_id: '14', nome: 'Projeto', eh_item: true, categoria: 'produto' }, { ...V, tipo_id: '15', nome: 'Épico', eh_item: true, categoria: 'produto' },
  ], (t) => t.tipo_id),
  camposLista: new Map(),
  tipoProjeto: '14', // K-731: id do tipo Projeto (lido de ref_tipo_card pelo nome)
  tiposNomeReal: true, // estado ligado da chave BM_TIPOS_NOME_REAL; o desligado está em projetor-tipos-nome-real.test.ts
};

const tr = (coluna: string, inicio: string, extra: Partial<TransicaoStg> = {}): TransicaoStg => ({
  coluna, quadro: 'Q', workflow: null, inicio: instanteDoBm(inicio)!, ...extra,
});
const card = (extra: Record<string, unknown> = {}): Record<string, unknown> => ({
  card_id: 7, title: 'Card de teste', type_id: 10, created_at: '2026-03-01T12:00:00Z', board_id: 'Q', workflow_id: 'S', column_id: 3, ...extra,
});
const entrada = (c: Record<string, unknown>, transicoes: TransicaoStg[] = [], extra: Partial<EntradaCard> = {}): EntradaCard => ({
  id: '7', card: c, coletadoEm: new Date('2026-10-30T10:00:00Z'), excluidoDetectado: false, transicoes, tipoDoPai: () => undefined, ...extra,
});
const proj = (c: Record<string, unknown>, t: TransicaoStg[] = [], extra: Partial<EntradaCard> = {}, ref: Referencia = REF) => projetarCard(entrada(c, t, extra), ref)!;
const em = (d: Date | null): string | null => (d === null ? null : d.toISOString());

describe('instanteDoBm e diaDe', () => {
  it('aceita ISO com Z, com fuso, com fração e a forma com espaço (sem fuso vale o padrão); recusa o resto', () => {
    expect(FUSO_PADRAO_BM).toBe('+00:00');
    const z = instanteDoBm('2026-10-01T10:00:00Z')!;
    expect(new Date(z).toISOString()).toBe('2026-10-01T10:00:00.000Z');
    expect(instanteDoBm('2026-10-01 10:00:00')).toBe(z);
    expect(instanteDoBm('2026-10-01T10:00:00.123Z')).toBe(z);
    expect(instanteDoBm('2026-10-01T07:00:00-03:00')).toBe(z);
    expect(instanteDoBm('2026-10-01 10:00')).toBe(z);
    for (const ruim of [null, 7, '', 'ontem', '2026-10-01', '2026-13-01T10:00:00Z', '2026-10-32T10:00:00Z', '2026-10-01T24:00:00Z', '2026-10-01T10:60:00Z', '2026-00-10T10:00:00Z']) expect(instanteDoBm(ruim)).toBeNull();
  });
  it('A5 do review: `Z` explícito vale sempre +00:00; a constante só vale para data sem fuso', () => {
    // a constante é fixa em tempo de execução: o teste prova que o `Z` não passa por ela (a troca dela não desloca o `Z`)
    const fonte = readFileSync(new URL('../src/modulos/businessmap/normalizador.ts', import.meta.url), 'utf8');
    expect(fonte).toMatch(/=== 'Z' \? '\+00:00'/);
    expect(fonte).not.toMatch(/=== 'Z' \? FUSO_PADRAO_BM/);
    expect(new Date(instanteDoBm('2026-10-01T10:00:00Z')!).toISOString()).toBe('2026-10-01T10:00:00.000Z');
    expect(new Date(instanteDoBm('2026-10-01 10:00:00')!).toISOString()).toBe(`2026-10-01T10:00:00.000Z`);
    expect(instanteDoBm('2026-10-01T10:00:00z')).toBeNull();
  });
  it('o dia vigente é o civil do fuso -03:00', () => {
    expect(diaDe(instanteDoBm('2026-10-01T01:00:00Z')!)).toBe('2026-09-30');
    expect(diaDe(instanteDoBm('2026-10-01T12:00:00Z')!)).toBe('2026-10-01');
  });
});

describe('projetarCard: marcos, transições e eventos (H-9, H-10, H-11, H-23, biblioteca)', () => {
  it('card sem criação utilizável não é projetado (nada é inventado)', () => {
    expect(projetarCard(entrada(card({ created_at: 'ontem' })), REF)).toBeNull();
  });

  it('H-9, H-10 e 4.1: compromisso, início e entrega pela primeira entrada; transições encadeadas com tipo de coluna e direção', () => {
    const p = proj(card(), [
      tr('5', '2026-03-10T10:00:00Z'), tr('1', '2026-03-02T10:00:00Z'), tr('2', '2026-03-03T10:00:00Z'), tr('3', '2026-03-04T10:00:00Z'),
      tr('4', '2026-03-05T10:00:00Z'), tr('3', '2026-03-06T10:00:00Z'), tr('2', '2026-03-07T10:00:00Z'),
    ]);
    expect(p.dim).toMatchObject({
      card_id: '7', tipo: 'Bug interno', granularidade: 'story', equipe: TIME_A, quadro_id: 'Q', coluna_atual_id: '3', titulo: 'Card de teste', card_pai: null,
      motivo_descarte: null, arquivado_em: null, excluido_em: null,
    });
    expect([p.dim.criado_em, p.dim.comprometido_em, p.dim.iniciado_em, p.dim.concluido_em].map(em)).toEqual([
      '2026-03-01T12:00:00.000Z', '2026-03-03T10:00:00.000Z', '2026-03-04T10:00:00.000Z', '2026-03-10T10:00:00.000Z']);
    expect(p.transicoes.map((t) => [t.coluna_origem_id, t.coluna_destino_id, t.tipo_coluna, t.direcao])).toEqual([
      [null, '1', 'fila', 'avanco'], ['1', '2', 'fila', 'avanco'], ['2', '3', 'execucao', 'avanco'], ['3', '4', 'fila', 'avanco'],
      ['4', '3', 'execucao', 'retorno'], ['3', '2', 'fila', 'retorno'], ['2', '5', 'execucao', 'avanco'],
    ]);
    expect(p.transicoes[0]).toMatchObject({ card_id: '7', quadro_id: 'Q', id_origem: `7:1:${instanteDoBm('2026-03-02T10:00:00Z')}` });
    expect(p.eventos.map((e) => e.tipo)).toEqual(['criado']);
  });

  it('113 (relógios novos): saiu_backlog_em é a primeira entrada fora do backlog, com o papel do dia; só no backlog fica nulo', () => {
    const p = proj(card(), [tr('1', '2026-03-02T10:00:00Z'), tr('2', '2026-03-03T10:00:00Z'), tr('1', '2026-03-04T10:00:00Z')]);
    expect(em(p.dim.saiu_backlog_em)).toBe('2026-03-03T10:00:00.000Z');
    expect(em(proj(card(), [tr('1', '2026-03-02T10:00:00Z')]).dim.saiu_backlog_em)).toBeNull();
  });

  it('H-23: quem pulou a seção 2 compromete na primeira entrada da seção 3; quem pulou a 4 entrega na 5', () => {
    const p = proj(card(), [tr('1', '2026-03-02T10:00:00Z'), tr('3', '2026-03-04T10:00:00Z'), tr('7', '2026-03-08T10:00:00Z')]);
    expect([p.dim.comprometido_em, p.dim.concluido_em].map(em)).toEqual(['2026-03-04T10:00:00.000Z', '2026-03-08T10:00:00.000Z']);
  });

  it('H-11: entrar em Descartado descarta (mesmo na seção 4), não entrega e vale como arquivamento para a biblioteca; o nativo vale pelo instante', () => {
    const porColuna = proj(card({ archived_at: '2026-03-20T00:00:00Z' }), [tr('3', '2026-03-04T10:00:00Z'), tr('6', '2026-03-09T10:00:00Z')]);
    expect(porColuna.dim).toMatchObject({ motivo_descarte: 'coluna_descartado', concluido_em: null });
    expect(em(porColuna.dim.arquivado_em)).toBe('2026-03-09T10:00:00.000Z');
    expect(porColuna.eventos.map((e) => e.tipo)).toEqual(['criado', 'arquivado']);
    const nativo = proj(card({ discarded_at: '2026-03-08T00:00:00Z' }), [tr('3', '2026-03-04T10:00:00Z'), tr('6', '2026-03-09T10:00:00Z')]);
    expect(nativo.dim.motivo_descarte).toBe('descarte_nativo');
    expect(em(nativo.dim.arquivado_em)).toBe('2026-03-08T00:00:00.000Z');
    const colunaPrimeiro = proj(card({ discarded_at: '2026-03-12T00:00:00Z' }), [tr('6', '2026-03-09T10:00:00Z')]);
    expect(colunaPrimeiro.dim.motivo_descarte).toBe('coluna_descartado');
    const soArquivado = proj(card({ archived_at: '2026-03-20T00:00:00Z' }), [tr('5', '2026-03-09T10:00:00Z')]);
    expect(soArquivado.dim).toMatchObject({ motivo_descarte: null });
    expect(em(soArquivado.dim.arquivado_em)).toBe('2026-03-20T00:00:00.000Z');
  });

  it('K-567 (A2): a cadeia de versões gera excluido_detectado e restaurado em cada virada de marca, no instante da coleta da versão', () => {
    const t = (h: number): Date => new Date(`2026-10-30T${String(h).padStart(2, '0')}:00:00Z`);
    const cadeiaDeMarcas = [
      { excluidoDetectado: false, coletadoEm: t(1) }, { excluidoDetectado: true, coletadoEm: t(2) }, { excluidoDetectado: true, coletadoEm: t(3) },
      { excluidoDetectado: false, coletadoEm: t(4) }, { excluidoDetectado: true, coletadoEm: t(5) }, { excluidoDetectado: false, coletadoEm: t(6) },
    ];
    expect(eventosDeExclusao('7', cadeiaDeMarcas).map((e) => [e.tipo, e.ocorrido_em.toISOString()])).toEqual([
      ['excluido_detectado', '2026-10-30T02:00:00.000Z'], ['restaurado', '2026-10-30T04:00:00.000Z'],
      ['excluido_detectado', '2026-10-30T05:00:00.000Z'], ['restaurado', '2026-10-30T06:00:00.000Z'],
    ]);
    const p = proj(card(), [], { cadeiaDeMarcas, excluidoDetectado: false });
    expect(p.eventos.map((e) => e.tipo)).toEqual(['criado', 'excluido_detectado', 'restaurado', 'excluido_detectado', 'restaurado']);
    expect(p.dim.excluido_em).toBeNull();
  });
  it('K-567: cadeia que começa marcada gera excluido_detectado; cadeia sem marca não gera nada; a cadeia manda mais que a última versão', () => {
    expect(eventosDeExclusao('7', [{ excluidoDetectado: true, coletadoEm: new Date('2026-10-30T10:00:00Z') }]).map((e) => e.tipo)).toEqual(['excluido_detectado']);
    expect(eventosDeExclusao('7', [{ excluidoDetectado: false, coletadoEm: new Date('2026-10-30T10:00:00Z') }])).toEqual([]);
    expect(proj(card(), [], { excluidoDetectado: true, cadeiaDeMarcas: [{ excluidoDetectado: false, coletadoEm: new Date('2026-10-30T10:00:00Z') }] }).eventos.map((e) => e.tipo)).toEqual(['criado']);
  });
  it('card excluído detectado (F5) entra como evento e como excluido_em, no instante da coleta', () => {
    const p = proj(card(), [], { excluidoDetectado: true });
    expect(p.eventos.map((e) => e.tipo)).toEqual(['criado', 'excluido_detectado']);
    expect(em(p.dim.excluido_em)).toBe('2026-10-30T10:00:00.000Z');
  });

  it('K-567 L3a: fora_do_recorte vem da staging; ausente é false; não vira exclusão (sem evento nem excluido_em)', () => {
    expect(proj(card(), []).dim.fora_do_recorte).toBe(false);
    expect(proj(card(), [], { foraDoRecorte: false }).dim.fora_do_recorte).toBe(false);
    const fora = proj(card(), [], { foraDoRecorte: true });
    expect(fora.dim.fora_do_recorte).toBe(true);
    expect(fora.dim.excluido_em).toBeNull();
    expect(fora.eventos.map((e) => e.tipo)).toEqual(['criado']);
    expect(fora.dim.motivo_descarte).toBeNull();
  });

  it('card sem transição usa o workflow do próprio card; coluna sem referência existe no histórico, sem tipo nem marco', () => {
    const p = proj(card({ column_id: null, title: '' }), []);
    expect(p.dim).toMatchObject({ granularidade: 'story', equipe: TIME_A, coluna_atual_id: null, titulo: null, comprometido_em: null });
    const sem = proj(card(), [tr('999', '2026-03-04T10:00:00Z')]);
    expect(sem.transicoes[0]).toMatchObject({ coluna_destino_id: '999', tipo_coluna: null, direcao: 'avanco' });
    const semQuadro = proj(card({ board_id: undefined }), [{ coluna: '3', quadro: null, workflow: null, inicio: 1 }]);
    expect(semQuadro.transicoes[0]).toMatchObject({ quadro_id: null, tipo_coluna: null });
  });
});

describe('projetarCard: granularidade, equipe, tipo e pai (H-1, H-2, H-7, H-17, U-2)', () => {
  it('H-1: o nível sai do workflow do evento (feature = frente; projeto) e H-17: a categoria sai do tipo (produto = o nome real do tipo, pedido 113)', () => {
    expect(proj(card({ type_id: 11, workflow_id: 'F' }), [tr('11', '2026-03-04T10:00:00Z', { workflow: 'F' })]).dim).toMatchObject({ granularidade: 'frente', tipo: 'História', equipe: TIME_A });
    const projeto = proj(card({ workflow_id: 'P', type_id: 14, board_id: '35' }), [], {}, { ...REF, timesDoWorkflow: agrupar([{ ...V, workflow_id: 'P', time_id: 1, situacao: 'time' }], (t) => t.workflow_id) });
    expect(projeto.dim.granularidade).toBe('projeto');
  });

  it('A1 do review (H-1): frente e projeto recebem a granularidade sem time (a 0019 não dá time a iniciativa nem ao quadro 35); story sem time fica fora', () => {
    const sem = { ...REF, timesDoWorkflow: new Map() };
    const frente = proj(card({ type_id: 11, workflow_id: 'F' }), [tr('11', '2026-03-04T10:00:00Z', { workflow: 'F' })], {}, sem);
    expect(frente.dim).toMatchObject({ granularidade: 'frente', equipe: null, tipo: 'História' });
    expect(proj(card({ workflow_id: 'P', type_id: 14, board_id: '35' }), [], {}, sem).dim).toMatchObject({ granularidade: 'projeto', equipe: null });
    expect(proj(card(), [tr('3', '2026-03-04T10:00:00Z', { workflow: 'S' })], {}, sem).dim).toMatchObject({ granularidade: null, equipe: null });
    // workflow fora (H-7) de nível feature continua fora
    const foraFrente = { ...REF, workflows: agrupar([wf(WF_FORA, 'feature')], (w) => `${w.quadro_id}|${w.workflow_id}`) };
    expect(proj(card(), [tr('21', '2026-03-04T10:00:00Z', { workflow: WF_FORA })], {}, foraFrente).dim).toMatchObject({ granularidade: null, equipe: null });
  });

  it('K-731 (P-K668-FL3 = 1a): projeto é só o card do tipo Projeto no quadro do Gerente; outro tipo no 35, Projeto fora do 35 e referência sem o tipo ficam sem granularidade, com a nota', () => {
    const doProjeto = (extra: Record<string, unknown>, ref: Referencia = REF) => projetarCard(entrada(card({ workflow_id: 'P', type_id: 14, board_id: '35', ...extra })), ref)!;
    // Projeto no 35: é projeto (type_id numérico do card contra tipo_id em texto da referência), sem nota
    const ok = doProjeto({});
    expect(ok.dim.granularidade).toBe('projeto');
    expect(ok.notas).not.toContain('projeto_outro_tipo');
    expect(doProjeto({ type_id: '14' }).dim.granularidade).toBe('projeto');
    // Épico no 35: fica sem granularidade e conta a nota
    const epico = doProjeto({ type_id: 15 });
    expect(epico.dim).toMatchObject({ granularidade: null, equipe: null });
    expect(epico.notas).toContain('projeto_outro_tipo');
    // Projeto fora do 35 (o workflow de nível projeto do quadro do evento não existe fora do 35; o predicado vale pelo quadro atual do card)
    const foraDo35 = projetarCard(entrada(card({ workflow_id: 'P', type_id: 14, board_id: 'Q' }), [tr('3', '2026-03-04T10:00:00Z', { quadro: '35', workflow: 'P' })]), REF)!;
    expect(foraDo35.dim.granularidade).toBeNull();
    expect(foraDo35.notas).toContain('projeto_outro_tipo');
    // referência sem o tipo Projeto: ninguém é projeto, mesmo no 35 e com o id que seria o do tipo
    const semTipo = doProjeto({}, { ...REF, tipoProjeto: null });
    expect(semTipo.dim.granularidade).toBeNull();
    expect(semTipo.notas).toContain('tipo_projeto_ausente');
    expect(semTipo.notas).not.toContain('projeto_outro_tipo');
    // a regra só mexe no nível projeto: frente e story seguem como antes e não ganham a nota
    const frente = proj(card({ type_id: 11, workflow_id: 'F' }), [tr('11', '2026-03-04T10:00:00Z', { workflow: 'F' })], {}, { ...REF, tipoProjeto: null });
    expect(frente.dim.granularidade).toBe('frente');
    expect(frente.notas).not.toContain('tipo_projeto_ausente');
  });

  it('A6 do review (U-2): a categoria do tipo vem da referência do dia do evento medido, não do dia da criação', () => {
    const tipos = agrupar([
      { vigente_de: '2020-01-01', vigente_ate: '2026-06-01', tipo_id: '10', nome: 'Bug', eh_item: true, categoria: 'bug_interno' },
      { vigente_de: '2026-06-01', vigente_ate: null, tipo_id: '10', nome: 'Bug', eh_item: true, categoria: 'melhoria' },
    ], (t) => t.tipo_id);
    const p = proj(card({ created_at: '2026-03-01T12:00:00Z' }), [tr('5', '2026-07-10T10:00:00Z')], {}, { ...REF, tipos });
    expect(p.dim.tipo).toBe('Melhoria'); // ADR 0024: o rótulo do contrato, não o código
  });

  it('E13.20 (decisão 31a): produto vira o nome real do tipo (Item de trabalho, Gestão); as outras categorias seguem juntando (Kaizen e Processos = Melhoria)', () => {
    const tipos = agrupar([
      { ...V, tipo_id: '20', nome: 'Item de trabalho', eh_item: true, categoria: 'produto' },
      { ...V, tipo_id: '21', nome: 'Gestão', eh_item: true, categoria: 'produto' },
      { ...V, tipo_id: '22', nome: 'Kaizen', eh_item: true, categoria: 'melhoria' },
      { ...V, tipo_id: '23', nome: 'Processos', eh_item: true, categoria: 'melhoria' },
    ], (t) => t.tipo_id);
    const tipoDe = (id: string) => proj(card({ created_at: '2026-03-01T12:00:00Z' }), [tr('5', '2026-07-10T10:00:00Z')], {}, { ...REF, tipos: agrupar(tipos.get(id)!.map((x) => ({ ...x, tipo_id: '10' })), (t) => t.tipo_id) }).dim.tipo;
    expect(['20', '21', '22', '23'].map(tipoDe)).toEqual(['Item de trabalho', 'Gestão', 'Melhoria', 'Melhoria']);
    expect(['20', '21', '22', '23'].map(tipoDe)).not.toContain('Trabalho de produto');
  });

  it('U-2: o time e o nível são os do instante da entrega (card entregue depois de mudar de workflow conta no de antes); sem entrega, no de agora', () => {
    const entregueEmS = proj(card(), [tr('5', '2026-03-10T10:00:00Z', { workflow: 'S' }), tr('11', '2026-04-10T10:00:00Z', { workflow: 'F' })]);
    expect(entregueEmS.dim).toMatchObject({ granularidade: 'story', equipe: TIME_A });
    const abertoEmF = proj(card(), [tr('3', '2026-03-10T10:00:00Z', { workflow: 'S' }), tr('11', '2026-04-10T10:00:00Z', { workflow: 'F' })]);
    expect(abertoEmF.dim).toMatchObject({ granularidade: 'frente', equipe: TIME_A });
  });

  it('U-2 e U-1: o time da tabela vigente no dia do evento (antes e depois da mudança de time do workflow)', () => {
    const antes = proj(card(), [tr('31', '2026-05-20T10:00:00Z', { workflow: 'T2' })]);
    const depois = proj(card(), [tr('31', '2026-06-20T10:00:00Z', { workflow: 'T2' })]);
    expect([antes.dim.equipe, depois.dim.equipe]).toEqual([TIME_B, TIME_C]);
  });

  it('referência mais antiga que a primeira vigência vale a primeira (contada); sem nenhuma, o card fica fora', () => {
    const p = proj(card(), [tr('3', '2019-05-20T10:00:00Z', { workflow: 'S' })]);
    expect(p.dim).toMatchObject({ granularidade: 'story', equipe: TIME_A });
    expect(p.notas).toContain('referencia_anterior');
    const vazia = proj(card(), [tr('3', '2026-03-04T10:00:00Z', { workflow: 'S' })], {}, { ...REF, workflows: new Map(), timesDoWorkflow: new Map(), tipos: new Map() });
    expect(vazia.dim).toMatchObject({ granularidade: null, equipe: null, tipo: null });
    expect(vazia.notas).toEqual(expect.arrayContaining(['tipo_sem_referencia', 'workflow_sem_time', 'workflow_sem_nivel']));
  });

  it('H-7: workflow fora de todo cálculo fica na base, sem granularidade nem equipe; nível nenhum e time sem nome também', () => {
    const fora = proj(card(), [tr('21', '2026-03-04T10:00:00Z', { workflow: WF_FORA })]);
    expect(fora.dim).toMatchObject({ granularidade: null, equipe: null, tipo: 'Bug interno' });
    expect(fora.notas).toContain('workflow_fora');
    expect(proj(card(), [tr('41', '2026-03-04T10:00:00Z', { workflow: 'N' })]).dim.granularidade).toBeNull();
    const semNome = proj(card(), [tr('51', '2026-03-04T10:00:00Z', { workflow: 'Z' })], {}, { ...REF, workflows: agrupar([wf('Z', 'story')], (w) => `${w.quadro_id}|${w.workflow_id}`) });
    expect(semNome.dim).toMatchObject({ granularidade: null, equipe: null });
  });

  it('H-2: Sprint não é item (sem tipo nem granularidade); tipo fora da referência também fica fora', () => {
    const sprint = proj(card({ type_id: 12 }), [tr('3', '2026-03-04T10:00:00Z', { workflow: 'S' })]);
    expect(sprint.dim).toMatchObject({ tipo: null, granularidade: null, equipe: null });
    expect(sprint.notas).toContain('nao_item');
    expect(proj(card({ type_id: 'x' }), []).dim.tipo).toBeNull();
    expect(proj(card({ type_id: undefined }), []).dim.tipo).toBeNull();
    expect(proj(card({ workflow_id: undefined }), []).dim).toMatchObject({ granularidade: null, equipe: null });
  });

  it('O18 (pedido 105): bug pertence à entrega ligada por parent ou relative; bug com bug, child, não item e fora do staging não valem; várias: a de menor id', () => {
    const tipos: Record<string, string> = { '20': '11', '21': '11', '22': '10', '23': '12' };
    const porTipo = { tipoDoPai: (id: string) => tipos[id] };
    const origem = (vinculos: unknown, extra: Partial<EntradaCard> = porTipo, c: Record<string, unknown> = {}) => proj(card({ linked_cards: vinculos, ...c }), [], extra);
    expect(origem([{ card_id: 20, link_type: 'parent' }]).dim.origem_bug).toBe('20');
    expect(origem([{ card_id: 20, link_type: 'relative' }]).dim.origem_bug).toBe('20');
    const varias = origem([{ card_id: 21, link_type: 'parent' }, { card_id: 20, link_type: 'parent' }, { card_id: 20, link_type: 'relative' }]);
    expect(varias.dim.origem_bug).toBe('20');
    expect(varias.notas).toContain('varias_entregas_bug');
    // 36b: o pai vale mesmo com relacionado de id menor; sem pai, o relacionado de menor id
    tipos['900'] = '11'; tipos['500'] = '11';
    expect(origem([{ card_id: 500, link_type: 'relative' }, { card_id: 900, link_type: 'parent' }]).dim.origem_bug).toBe('900');
    expect(origem([{ card_id: 900, link_type: 'relative' }, { card_id: 500, link_type: 'relative' }]).dim.origem_bug).toBe('500');
    const comBug = origem([{ card_id: 22, link_type: 'parent' }, { card_id: 23, link_type: 'relative' }]);
    expect(comBug.dim.origem_bug).toBeNull();
    expect(comBug.notas).toContain('bug_sem_entrega');
    expect(origem([{ card_id: 20, link_type: 'child' }]).dim.origem_bug).toBeNull();
    expect(origem([{ card_id: 20, link_type: 'parent' }], { tipoDoPai: () => undefined }).dim.origem_bug).toBeNull();
    expect(origem([{ card_id: 7, link_type: 'parent' }], { tipoDoPai: () => '11' }).dim.origem_bug).toBeNull();
    expect(origem([null, { card_id: [1], link_type: 'parent' }, { card_id: 20 }]).dim.origem_bug).toBeNull();
    expect(origem('x').dim.origem_bug).toBeNull();
    // só bug tem entrega de origem: o card de produto ligado a outro não grava nada, nem nota
    const produto = origem([{ card_id: 20, link_type: 'parent' }], porTipo, { type_id: 11 });
    expect(produto.dim.origem_bug).toBeNull();
    expect(produto.notas).not.toContain('bug_sem_entrega');
    // item sem categoria: como origem vale como entrega (não é bug); como card ligado não é bug, então não tem origem
    expect(origem([{ card_id: 24, link_type: 'parent' }], { tipoDoPai: () => '13' }).dim.origem_bug).toBe('24');
    const semCategoria = origem([{ card_id: 20, link_type: 'parent' }], porTipo, { type_id: 13 });
    expect(semCategoria.dim.origem_bug).toBeNull();
    expect(semCategoria.notas).not.toContain('bug_sem_entrega');
    // o vínculo parent segue valendo para o card_pai do bug
    expect(origem([{ card_id: 20, link_type: 'parent' }]).dim.card_pai).toBe('20');
  });

  it('pai pelo vínculo nativo parent; vários pais: o de menor id; pai Sprint não vale (H-2); pai fora do staging vale como está', () => {
    const vinculos = [{ card_id: 30, link_type: 'parent' }, { card_id: 9, link_type: 'parent' }, { card_id: 50, link_type: 'child' }, { card_id: 9, link_type: 'parent' }, null, { card_id: 8, link_type: 'relative' }];
    const doProduto = proj(card({ linked_cards: vinculos }), [], { tipoDoPai: (id) => (id === '9' ? '11' : undefined) });
    expect(doProduto.dim.card_pai).toBe('9');
    expect(doProduto.notas).toContain('varios_pais');
    const doSprint = proj(card({ linked_cards: [{ card_id: 9, link_type: 'parent' }] }), [], { tipoDoPai: () => '12' });
    expect(doSprint.dim.card_pai).toBeNull();
    expect(doSprint.notas).toContain('pai_sprint');
    expect(proj(card({ linked_cards: [{ card_id: 9, link_type: 'parent' }] }), []).dim.card_pai).toBe('9');
    expect(proj(card({ linked_cards: [{ card_id: 9, link_type: 'parent' }] }), [], { tipoDoPai: () => 'desconhecido' }).dim.card_pai).toBe('9');
    expect(proj(card({ linked_cards: [{ card_id: [1], link_type: 'parent' }] }), []).dim.card_pai).toBeNull();
    expect(proj(card({ linked_cards: 'x' }), []).dim.card_pai).toBeNull();
  });

  it('agrupar junta por chave e preserva a ordem', () => {
    expect([...agrupar([1, 2, 3, 4], (n) => (n % 2 === 0 ? 'par' : 'impar'))]).toEqual([['impar', [1, 3]], ['par', [2, 4]]]);
  });
});

describe('C2a: data_acordada a partir do deadline nativo (parse estrito, 099-o12-deadline §2)', () => {
  it('forma válida AAAA-MM-DD vira o mesmo dia, sem nota', () => {
    const p = proj(card({ deadline: '2026-10-30' }));
    expect(p.dim.data_acordada).toBe('2026-10-30');
    expect(p.notas).not.toContain('deadline_fora_da_forma');
  });

  it('ausente ou nulo fica nulo, sem nota', () => {
    for (const c of [card(), card({ deadline: null })]) {
      const p = proj(c);
      expect(p.dim.data_acordada).toBeNull();
      expect(p.notas).not.toContain('deadline_fora_da_forma');
    }
  });

  it('texto, número, data impossível e data e hora sem deslocamento viram nulo com a nota, sem converter e sem o valor', () => {
    const ruins = ['2026-10-30 10:00:00', '2026-10-30T10:00:00', '2026-10-30T25:00:00Z', 'amanhã', '30/10/2026', '2026-02-30', '2026-13-01', '2026-02-30T10:00:00Z', '0000-01-01', '0000-12-31', '0000-06-01T12:00:00Z', 20261030, true, ''];
    for (const deadline of ruins) {
      const p = proj(card({ deadline }));
      expect(p.dim.data_acordada).toBeNull();
      expect(p.notas.filter((n) => n === 'deadline_fora_da_forma')).toHaveLength(1);
      expect(JSON.stringify(p.notas)).not.toContain('2026-10-30');
    }
  });

  it('Q-RO-6c: data e hora com deslocamento vira o dia civil de Brasília (FUSO_DO_PRAZO, L13 c do dono), exceto meia-noite UTC em ponto', () => {
    expect(FUSO_DO_PRAZO).toBe('America/Sao_Paulo');
    const casos: [string, string][] = [
      ['2026-10-30T02:59:59Z', '2026-10-29'],
      ['2026-10-30T03:00:00Z', '2026-10-30'],
      ['2026-10-30T12:00:00.000Z', '2026-10-30'],
      ['2026-10-30T23:59:59Z', '2026-10-30'],
      ['2026-10-30T00:00:00-03:00', '2026-10-30'],
      ['2026-10-30T22:30:00-03:00', '2026-10-30'],
      ['2026-10-30T23:00:00-04:00', '2026-10-31'], // 03:00Z de 31, 00:00 em Brasília
      ['2026-10-30T01:00:00+02:00', '2026-10-29'],
    ];
    for (const [entrada, dia] of casos) {
      const notas: string[] = [];
      expect(dataAcordada(entrada, notas)).toBe(dia);
      expect(notas).toEqual([]);
    }
  });

  it('L13 c: meia-noite UTC em ponto fica no dia gravado; um instante depois já vira o dia de Brasília', () => {
    for (const entrada of ['2026-10-30T00:00:00Z', '2026-10-30T00:00Z', '2026-10-30T00:00:00.000Z', '2026-10-30T00:00:00.000000000Z']) {
      const notas: string[] = [];
      expect(dataAcordada(entrada, notas)).toBe('2026-10-30');
      expect(notas).toEqual([]);
    }
    expect(dataAcordada('2026-10-30T00:00:00.001Z', [])).toBe('2026-10-29');
    expect(dataAcordada('2026-10-30T00:00:01Z', [])).toBe('2026-10-29');
    expect(dataAcordada('2026-10-30T00:01:00Z', [])).toBe('2026-10-29');
    // com deslocamento a regra é a do dia de Brasília, mesmo que o instante em UTC fosse meia-noite
    expect(dataAcordada('2026-10-29T21:00:00-03:00', [])).toBe('2026-10-29');
  });

  it('data e hora no projetor: o prazo meia-noite UTC fica no dia gravado, outro horário vira o dia de Brasília, e nenhuma forma de hora vaza para a tabela', () => {
    expect(proj(card({ deadline: '2026-10-30T01:00:00Z' })).dim.data_acordada).toBe('2026-10-29');
    const p = proj(card({ deadline: '2026-10-30T00:00:00Z' }));
    expect(p.dim.data_acordada).toBe('2026-10-30');
    expect(p.notas).not.toContain('deadline_fora_da_forma');
  });
});

describe('L2-b: colunas de lista a partir de custom_fields e do mapa field_id -> coluna', () => {
  const COM_MAPA: Referencia = { ...REF, camposLista: new Map([['501', 'origem_demanda'], ['502', 'sistema'], ['503', 'severidade']]) };
  const LISTA = ['sistema', 'area_solicitante', 'fornecedor', 'objetivo_estrategico', 'tamanho_declarado',
    'responsabilidade_atraso', 'origem_demanda', 'fase_deteccao', 'causa_raiz', 'finalidade_principal'] as const;
  const cf = (...c: { field_id: unknown; valor: unknown }[]) => card({ custom_fields: c });

  it('campo mapeado preenche a coluna; o que não está no mapa fica nulo e não gera nota', () => {
    const p = proj(cf({ field_id: '501', valor: 'expedita' }, { field_id: 502, valor: 'sis-a' }, { field_id: '999', valor: 'x' }), [], {}, COM_MAPA);
    expect(p.dim).toMatchObject({ origem_demanda: 'expedita', sistema: 'sis-a', severidade: null, area_solicitante: null });
    expect(p.notas).not.toContain('campo_fora_do_dominio');
  });

  it('desconhecido (e valor que não é texto) vira nulo com a nota, sem o valor', () => {
    const p = proj(cf({ field_id: '501', valor: 'desconhecido' }, { field_id: '502', valor: 7 }, { field_id: '503', valor: '' }), [], {}, COM_MAPA);
    expect(p.dim.origem_demanda).toBeNull();
    expect(p.dim.sistema).toBeNull();
    expect(p.dim.severidade).toBeNull();
    expect(p.notas.filter((n) => n === 'campo_fora_do_dominio')).toHaveLength(2); // o 503 (severidade) não é mais coluna de lista (E7.100)
    expect(JSON.stringify(p.notas)).not.toContain('desconhecido');
  });

  it('K-393: campo sem seleção (nulo ou vazio) é campo_sem_selecao; desconhecido é campo_fora_do_dominio; valor nulo nos dois', () => {
    const p = proj(cf({ field_id: '501', valor: '' }, { field_id: '502', valor: null }), [], {}, COM_MAPA);
    expect(p.dim.origem_demanda).toBeNull();
    expect(p.dim.sistema).toBeNull();
    expect(p.notas.filter((n) => n === 'campo_sem_selecao')).toHaveLength(2);
    expect(p.notas).not.toContain('campo_fora_do_dominio');
  });

  it('K-631: da allow-list ao normalizador, campo sem seleção dá campo_sem_selecao e valor fora da lista dá campo_fora_do_dominio (contagem, nunca o valor)', () => {
    const dominios = new Map([['501', new Map([['1', 'expedita']])]]);
    const vazio = proj(cf(...reduzirCamposCustomizados([{ field_id: 501, values: [] }], dominios)!), [], {}, COM_MAPA);
    expect(vazio.notas).toContain('campo_sem_selecao');
    expect(vazio.notas).not.toContain('campo_fora_do_dominio');
    const fora = proj(cf(...reduzirCamposCustomizados([{ field_id: 501, values: [{ value_id: 99 }] }], dominios)!), [], {}, COM_MAPA);
    expect(fora.notas).toContain('campo_fora_do_dominio');
    expect(fora.notas).not.toContain('campo_sem_selecao');
    expect(vazio.dim.origem_demanda).toBeNull();
  });
  it('pedido 105 (E7.100): severidade, a prioridade do painel, não vem de campo customizado; só do priority nativo pelo mapa', () => {
    const p = proj(card({ priority: 2, custom_fields: [{ field_id: '503', valor: 'Crítica' }] }), [], {}, { ...COM_MAPA, prioridades: new Map([['2', 'Alta']]) });
    expect(p.dim.severidade).toBe('Alta');
    const sem = proj(card({ custom_fields: [{ field_id: '503', valor: 'Crítica' }] }), [], {}, COM_MAPA);
    expect(sem.dim.severidade).toBeNull(); // sem priority e sem mapa: nunca Média nem o valor do campo
  });

  it('E7.86: o field 48 preenche dim.causa_raiz; valor fora da lista fica nulo com a nota contada, sem o valor', () => {
    const ref: Referencia = { ...REF, camposLista: new Map([['48', 'causa_raiz']]) };
    expect(proj(cf({ field_id: '48', valor: 'falha_integracao' }), [], {}, ref).dim.causa_raiz).toBe('falha_integracao');
    const fora = proj(cf({ field_id: '48', valor: 'desconhecido' }), [], {}, ref);
    expect(fora.dim.causa_raiz).toBeNull();
    expect(fora.notas).toContain('campo_fora_do_dominio');
    expect(JSON.stringify(fora.notas)).not.toContain('desconhecido');
    expect(proj(card(), [], {}, ref).dim.causa_raiz).toBeNull();
  });

  it('119 C1 (E1.83): o field 52 preenche dim.finalidade_principal com o código do domínio; nulo, vazio e desconhecido ficam nulos, com a nota contada e sem o valor', () => {
    const ref: Referencia = { ...REF, camposLista: new Map([['52', 'finalidade_principal']]) };
    for (const codigo of ['evolucao_negocio', 'saude_tecnologica', 'eficiencia_engenharia']) {
      expect(proj(cf({ field_id: '52', valor: codigo }), [], {}, ref).dim.finalidade_principal).toBe(codigo);
    }
    const fora = proj(cf({ field_id: '52', valor: 'desconhecido' }), [], {}, ref);
    expect(fora.dim.finalidade_principal).toBeNull();
    expect(fora.notas).toContain('campo_fora_do_dominio');
    expect(JSON.stringify(fora.notas)).not.toContain('desconhecido');
    const sem = proj(cf({ field_id: '52', valor: null }), [], {}, ref);
    expect(sem.dim.finalidade_principal).toBeNull();
    expect(sem.notas).toContain('campo_sem_selecao');
    expect(proj(card(), [], {}, ref).dim.finalidade_principal).toBeNull();
    // sem o field no mapa, o campo não entra
    expect(proj(cf({ field_id: '52', valor: 'saude_tecnologica' }), [], {}, REF).dim.finalidade_principal).toBeNull();
  });

  it('K916-B1 (119): a chave esforco do staging vira dim.esforco_declarado (número bruto, zero fica zero); ausente, texto, negativo, acima de 9999 ou 3 casas ficam nulos, sem nota', () => {
    for (const v of [0, 2.2, 8.8, 70.4, 9999]) expect(proj(card({ esforco: v })).dim.esforco_declarado).toBe(v);
    for (const v of [undefined, null, '8.8', -1, 10000, 1.234, Number.NaN, {}, [8]]) {
      const p = proj(card({ esforco: v }));
      expect(p.dim.esforco_declarado, String(v)).toBeNull();
      expect(p.notas).toEqual(proj(card()).notas);
    }
    expect(proj(card()).dim.esforco_declarado).toBeNull();
  });

  it('105: fase_deteccao deixou de ser coluna de lista; campo mapeado a ela é ignorado e o dim traz nulo (a fase vem da projeção pela coluna do pai)', () => {
    const p = proj(cf({ field_id: '501', valor: 'Produção' }), [], {}, { ...REF, camposLista: new Map([['501', 'fase_deteccao']]) });
    expect(p.dim.fase_deteccao).toBeNull();
    expect(p.notas).not.toContain('campo_fora_do_dominio');
  });

  it('113 (K-623b L2b): a etapa também não vem do card; o dim traz nulo e a projeção pela coluna do pai a preenche', () => {
    expect(proj(card(), [], {}, REF).dim.etapa_deteccao).toBeNull();
  });

  it('coluna fora do enum no mapa é recusada (nada é gravado nem entra no dim)', () => {
    const ruim: Referencia = { ...REF, camposLista: new Map([['501', 'titulo'], ['502', 'responsaveis'], ['503', '__proto__']]) };
    const p = proj(cf({ field_id: '501', valor: 'x' }, { field_id: '502', valor: 'y' }, { field_id: '503', valor: 'z' }), [], {}, ruim);
    expect(p.dim.titulo).toBe('Card de teste');
    expect(Object.keys(p.dim)).not.toContain('responsaveis');
    expect(Object.keys(p.dim)).not.toContain('__proto__');
    expect(p.notas).not.toContain('campo_fora_do_dominio');
  });

  it('entrada malformada em custom_fields é ignorada', () => {
    for (const cfs of ['x', null, [null, 3, 'a', { valor: 'v' }, { field_id: [1], valor: 'v' }]]) {
      expect(LISTA.every((c) => proj(card({ custom_fields: cfs }), [], {}, COM_MAPA).dim[c] === null)).toBe(true);
    }
  });

  it('paridade: com o mapa vazio, mesmo com custom_fields no staging, o dim é o de antes do lote (todas as colunas de lista nulas)', () => {
    const t = [tr('3', '2026-03-04T10:00:00Z', { workflow: 'S' })];
    const sem = proj(card(), t);
    const com = proj(cf({ field_id: '501', valor: 'expedita' }), t);
    expect(com.dim).toEqual(sem.dim);
    expect(com.notas).toEqual(sem.notas);
    for (const c of LISTA) expect(sem.dim[c]).toBeNull();
    const antes = Object.fromEntries(Object.entries(sem.dim).filter(([k]) => !(LISTA as readonly string[]).includes(k)));
    expect(Object.keys(antes)).toEqual(['card_id', 'tipo', 'card_pai', 'criado_em', 'comprometido_em', 'iniciado_em', 'saiu_backlog_em', 'concluido_em', 'arquivado_em',
      'motivo_descarte', 'titulo', 'granularidade', 'equipe', 'quadro_id', 'coluna_atual_id', 'excluido_em', 'fora_do_recorte', 'data_acordada', 'origem_bug', 'classe_servico', 'etapa_deteccao', 'esforco_declarado', 'severidade']);
    expect(sem.dim.classe_servico).toBeNull();
  });
});

describe('C8a: severidade pelo priority nativo (1 Critical a 4 Low, escala decrescente)', () => {
  // Mapa escrito AQUI (fato da OpenAPI v2 do BusinessMap), não importado do código (B-1 da ADR 0020).
  const COM_PRIORIDADE: Referencia = { ...REF, prioridades: new Map([['1', 'Crítica'], ['2', 'Alta'], ['3', 'Média'], ['4', 'Baixa']]) };
  const sev = (priority: unknown, ref: Referencia = COM_PRIORIDADE) => projetarCard(entrada(card({ priority })), ref)!;
  it.each([[1, 'Crítica'], [2, 'Alta'], [3, 'Média'], [4, 'Baixa'], ['1', 'Crítica'], ['4', 'Baixa']])('priority %j vira %s', (priority, esperado) => {
    const p = sev(priority);
    expect(p.dim.severidade).toBe(esperado);
    expect(p.notas).not.toContain('priority_fora_do_mapa');
  });
  it('priority nulo ou ausente fica sem severidade (Q-099-33, recomendação A), sem nota e sem supor Média', () => {
    for (const p of [sev(null), sev(undefined)]) {
      expect(p.dim.severidade).toBeNull();
      expect(p.notas).not.toContain('priority_fora_do_mapa');
    }
  });
  it.each([[5], [0], [-1], [2.5], ['alta'], ['02'], [true], [{}], [NaN]])('priority %j fora do mapa fica sem severidade, com uma nota (nunca vira Baixa)', (priority) => {
    const p = sev(priority);
    expect(p.dim.severidade).toBeNull();
    expect(p.notas.filter((n) => n === 'priority_fora_do_mapa')).toHaveLength(1);
  });
  it('sem o mapa carregado (ref-sync não rodou) nada é projetado nem contado', () => {
    for (const ref of [REF, { ...REF, prioridades: new Map() }]) {
      const p = sev(1, ref);
      expect(p.dim.severidade).toBeNull();
      expect(p.notas).not.toContain('priority_fora_do_mapa');
    }
  });
  it('severidade vem só do priority pelo mapa (E7.100): campo customizado mapeado para ela é ignorado, com ou sem mapa; as outras colunas de lista seguem', () => {
    const ref: Referencia = { ...COM_PRIORIDADE, camposLista: new Map([['503', 'severidade'], ['502', 'sistema']]) };
    const c = card({ priority: 2, custom_fields: [{ field_id: '503', valor: 'x' }, { field_id: '502', valor: 'sis' }] });
    const p = projetarCard(entrada(c), ref)!;
    expect(p.dim.severidade).toBe('Alta');
    expect(p.dim.sistema).toBe('sis');
    expect(projetarCard(entrada(c), { ...ref, prioridades: undefined })!.dim.severidade).toBeNull();
  });
  it('priority nulo com mapa carregado apaga a severidade vinda de campo customizado, sem nota', () => {
    const ref: Referencia = { ...COM_PRIORIDADE, camposLista: new Map([['503', 'severidade']]) };
    const p = projetarCard(entrada(card({ priority: null, custom_fields: [{ field_id: '503', valor: 'x' }] })), ref)!;
    expect(p.dim.severidade).toBeNull();
    expect(p.notas).not.toContain('priority_fora_do_mapa');
  });
});

describe('C2a: ano 0000 no deadline (099-C2A-001; sondas S1 e S2 do parecer de segurança)', () => {
  // Entradas literais das sondas, gravadas no corpus: o JS aceita o ano 0 e o PostgreSQL recusa; por isso a guarda do normalizador exige ano >= 1.
  const SONDAS = [
    `docker exec metricasdspd-postgres-1 psql -U postgres -d postgres -Atc "select '0000-01-01'::date"`,
    `node -e "const v='0000-01-01';const d=new Date(v+'T00:00:00Z');console.log(!Number.isNaN(d.getTime()), d.toISOString().slice(0,10)===v)"`,
  ];
  it('as duas condições do JS aceitam 0000-01-01 (S2), então a guarda própria é necessária; o normalizador o recusa', () => {
    expect(SONDAS).toHaveLength(2);
    const d = new Date('0000-01-01T00:00:00Z');
    expect(!Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === '0000-01-01').toBe(true);
    const p = proj(card({ deadline: '0000-01-01' }));
    expect(p.dim.data_acordada).toBeNull();
    expect(p.notas.filter((n) => n === 'deadline_fora_da_forma')).toHaveLength(1);
  });
  it('ano 0001 é aceito', () => {
    expect(proj(card({ deadline: '0001-01-01' })).dim.data_acordada).toBe('0001-01-01');
  });
  it('data e hora cujo dia civil sai do intervalo do date (ano 0 ou 10000 no fuso do prazo) vira null com a nota', () => {
    for (const deadline of ['0001-01-01T00:00:01Z', '9999-12-31T23:59:59-23:59']) {
      const p = proj(card({ deadline }));
      expect(p.dim.data_acordada).toBeNull();
      expect(p.notas.filter((n) => n === 'deadline_fora_da_forma')).toHaveLength(1);
    }
    // meia-noite UTC em ponto fica no dia gravado (L13 c), então não cai no ano 0
    expect(proj(card({ deadline: '0001-01-01T00:00:00Z' })).dim.data_acordada).toBe('0001-01-01');
  });
});

// Pedido 105 (E7.102): tamanho pelo `size` nativo e a régua do time do card. Faixas e chaves escritas AQUI (B-1 da ADR 0020).
describe('105: tamanho_declarado pela régua do time do card (size nativo)', () => {
  // time 1 (workflows S e F) com régua; time 2 (workflow T2 até junho) sem régua; time 3 (T2 depois de junho) com uma linha só
  const REGUA = { faixas: new Map([['1:0.5', 'PP'], ['1:1', 'PP'], ['1:2', 'P'], ['1:3', 'M'], ['1:5', 'G'], ['1:8', 'GG'], ['1:13', 'XG'], ['3:4', 'M']]), times: new Set(['1', '3']) };
  const COM_REGUA: Referencia = { ...REF, reguaTamanho: REGUA };
  const tam = (size: unknown, extra: Record<string, unknown> = {}, ref: Referencia = COM_REGUA) => proj(card({ size, ...extra }), [], {}, ref);

  it.each([[0.5, 'PP'], [1, 'PP'], [2, 'P'], [3, 'M'], [5, 'G'], [8, 'GG'], [13, 'XG'], ['3', 'M'], ['0.5', 'PP'], [1.0, 'PP'], ['1.500', null]])('size %j no time com régua vira %j', (size, faixa) => {
    const p = tam(size);
    expect(p.dim.tamanho_declarado).toBe(faixa);
    if (faixa !== null) expect(p.notas.filter((n) => n.startsWith('size_') || n === 'time_sem_regua')).toEqual([]);
  });

  it('card sem size (ausente, nulo, vazio ou 0) fica sem tamanho, com a nota size_sem_valor; nunca M por omissão', () => {
    for (const p of [proj(card(), [], {}, COM_REGUA), tam(null), tam(undefined), tam(''), tam(0), tam('0')]) {
      expect(p.dim.tamanho_declarado).toBeNull();
      expect(p.notas.filter((n) => n === 'size_sem_valor')).toHaveLength(1);
    }
  });

  it.each([[4], [21], [-1], [2.5], ['M'], ['dois'], [true], [{}], [NaN], [Infinity], ['1e3']])('size %j fora da régua fica sem tamanho, com uma nota (nunca encaixa no vizinho)', (size) => {
    const p = tam(size);
    expect(p.dim.tamanho_declarado).toBeNull();
    expect(p.notas.filter((n) => n === 'size_fora_da_regua')).toHaveLength(1);
  });

  it('time sem régua (workflow fora, time 2, workflow sem time) fica sem tamanho, com a nota time_sem_regua, mesmo com size que existe em outro time', () => {
    const doTime2 = proj(card({ size: 3, workflow_id: 'T2' }), [tr('31', '2026-05-20T10:00:00Z', { workflow: 'T2' })], {}, COM_REGUA);
    expect(doTime2.dim.tamanho_declarado).toBeNull();
    expect(doTime2.notas).toContain('time_sem_regua');
    const fora = proj(card({ size: 3, workflow_id: WF_FORA }), [tr('21', '2026-05-20T10:00:00Z', { workflow: WF_FORA })], {}, COM_REGUA);
    expect(fora.dim.tamanho_declarado).toBeNull();
    expect(fora.notas).toContain('time_sem_regua');
    const semTime = tam(3, { workflow_id: 'inexistente' });
    expect(semTime.dim.tamanho_declarado).toBeNull();
    expect(semTime.notas).toContain('time_sem_regua');
  });

  it('workflow de situação fora com time_id preenchido (dado fora da invariante) não recebe tamanho: o time só vale com situacao time', () => {
    const ref: Referencia = { ...COM_REGUA, timesDoWorkflow: agrupar([{ ...V, workflow_id: WF_FORA, time_id: 1, situacao: 'fora' }], (t) => t.workflow_id) };
    const p = proj(card({ size: 3, workflow_id: WF_FORA }), [tr('21', '2026-05-20T10:00:00Z', { workflow: WF_FORA })], {}, ref);
    expect(p.dim.tamanho_declarado).toBeNull();
    expect(p.notas).toContain('time_sem_regua');
  });

  it('a régua é por time: o mesmo size dá faixas diferentes (ou nenhuma) em times diferentes', () => {
    const t1 = proj(card({ size: 4, workflow_id: 'T2' }), [tr('31', '2026-06-20T10:00:00Z', { workflow: 'T2' })], {}, COM_REGUA);
    expect(t1.dim.tamanho_declarado).toBe('M'); // time 3 (depois de junho): 4 é M
    expect(tam(4).dim.tamanho_declarado).toBeNull(); // time 1: 4 não está na régua
    expect(tam(4).notas).toContain('size_fora_da_regua');
  });

  it('sem régua carregada (ausente ou vazia) ninguém tem tamanho e nenhuma nota é emitida (nada aprovado ainda)', () => {
    for (const ref of [REF, { ...REF, reguaTamanho: { faixas: new Map(), times: new Set<string>() } }]) {
      const p = tam(3, {}, ref);
      expect(p.dim.tamanho_declarado).toBeNull();
      expect(p.notas.filter((n) => n.startsWith('size_') || n === 'time_sem_regua')).toEqual([]);
    }
  });

  it('as notas são só contagem: nunca o valor do size nem o time', () => {
    const p = tam(21);
    expect(p.notas.every((n) => !/21|time_id|^1$/.test(n))).toBe(true);
  });

  it('o size de campo customizado não alimenta mais tamanho_declarado (uma fonte só): o mapa field_id -> coluna não a preenche', () => {
    const ref: Referencia = { ...COM_REGUA, camposLista: new Map([['501', 'tamanho_declarado']]) };
    const p = proj(card({ size: 3, custom_fields: [{ field_id: '501', valor: 'XG' }] }), [], {}, ref);
    expect(p.dim.tamanho_declarado).toBe('M');
  });
});

describe('projetarCard: Sprint e vínculo dos filhos (105, E7.499, D-T8 "A")', () => {
  const sprint = (extra: Record<string, unknown> = {}) => proj(card({ card_id: 9, type_id: 12, ...extra }), [], { id: '9' });

  it('o card Sprint leva a janela de execução (primeiro início e primeira conclusão) e os filhos pelo vínculo child; sem título nem pessoa', () => {
    const p = sprint({
      first_start_time: '2026-05-04T12:16:59Z', first_end_time: '2026-06-01T11:52:58Z',
      linked_cards: [{ card_id: 30, link_type: 'child' }, { card_id: 31, link_type: 'child' }, { card_id: 30, link_type: 'child' }, { card_id: 5, link_type: 'parent' }, { card_id: 6, link_type: 'relative' }],
    });
    expect(p.sprint).toEqual({
      sprint_id: '9', quadro_id: 'Q', inicio_em: new Date('2026-05-04T12:16:59Z'), fim_em: new Date('2026-06-01T11:52:58Z'), descartada: false,
    });
    expect(p.vinculosSprint).toEqual([{ sprint_id: '9', filho_id: '30' }, { sprint_id: '9', filho_id: '31' }]);
    expect(JSON.stringify(p.sprint)).not.toContain('Card de teste');
  });

  it('Sprint sem as datas guarda nulos (nada é inferido); descartada ou excluída fica marcada; data inválida vira nulo', () => {
    expect(sprint().sprint).toMatchObject({ inicio_em: null, fim_em: null, descartada: false });
    expect(sprint({ first_start_time: 'ontem', first_end_time: 7 }).sprint).toMatchObject({ inicio_em: null, fim_em: null });
    expect(sprint({ discarded_at: '2026-05-09T12:00:00Z' }).sprint?.descartada).toBe(true);
    expect(proj(card({ card_id: 9, type_id: 12 }), [], { id: '9', excluidoDetectado: true }).sprint?.descartada).toBe(true);
  });

  it('o filho guarda o pai que é Sprint (vínculo parent); pai de outro tipo, desconhecido ou vínculo relativo não vale', () => {
    const filho = (vinculos: unknown, tipoDoPai: EntradaCard['tipoDoPai']) => proj(card({ type_id: 11, linked_cards: vinculos }), [], { tipoDoPai });
    const daSprint = filho([{ card_id: 9, link_type: 'parent' }, { card_id: 8, link_type: 'parent' }, { card_id: 4, link_type: 'relative' }], (id) => (id === '9' ? '12' : '11'));
    expect(daSprint.sprint).toBeNull();
    expect(daSprint.vinculosSprint).toEqual([{ sprint_id: '9', filho_id: '7' }]);
    expect(filho([{ card_id: 9, link_type: 'parent' }], () => undefined).vinculosSprint).toEqual([]);
    expect(filho([{ card_id: 9, link_type: 'relative' }], () => '12').vinculosSprint).toEqual([]);
    expect(filho('x', () => '12').vinculosSprint).toEqual([]);
  });

  it('tipo 12 sem referência de Sprint (eh_item verdadeiro ou ausente) não é Sprint', () => {
    const semRef = { ...REF, tipos: new Map() };
    expect(proj(card({ card_id: 9, type_id: 12 }), [], { id: '9' }, semRef).sprint).toBeNull();
    expect(proj(card({ card_id: 9, type_id: 11 }), [], { id: '9' }).sprint).toBeNull();
  });
});

describe('T-B2.3 (K-274 B2, ADR 0032): workflow 333 com exceção de nível, sem time', () => {
  const colunas333 = [col('331', '333', { section: 3, papel: 'trabalho', tipo_coluna: 'execucao', ordem: 1 })];
  const refDo333 = (depois: { nivel: string; motivo: string }): Referencia => ({
    ...REF,
    colunas: agrupar([...COLUNAS, ...colunas333], (c) => `${c.quadro_id}|${c.coluna_id}`),
    workflows: agrupar([
      wf('333', 'story', { vigente_de: '2026-11-10', vigente_ate: '2026-11-25' }),
      wf('333', depois.nivel, { vigente_de: '2026-11-25', vigente_ate: null, motivo: depois.motivo }),
    ], (w) => `${w.quadro_id}|${w.workflow_id}`),
  });
  const evento = [tr('331', '2026-11-11T10:00:00Z', { workflow: '333' })];

  it('vigência gravada como correcao: o card entra como frente, sem equipe, com a nota workflow_sem_time', () => {
    const p = proj(card({ workflow_id: '333' }), evento, {}, refDo333({ nivel: 'feature', motivo: 'correcao' }));
    expect(p.dim).toMatchObject({ granularidade: 'frente', equipe: null });
    expect(p.notas).toContain('workflow_sem_time');
  });

  it('vigência gravada como processo depois do evento: o mesmo card fica story, sem equipe, fora do fluxo (nunca no histograma de story)', () => {
    const p = proj(card({ workflow_id: '333' }), evento, {}, refDo333({ nivel: 'feature', motivo: 'processo' }));
    expect(p.dim).toMatchObject({ granularidade: null, equipe: null });
    expect(p.notas).toContain('workflow_sem_time');
  });
});
